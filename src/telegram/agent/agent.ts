import { chatCompletion, isLlmConfigured, type LlmMessage } from "@/ai/llm-client";
import { recordSpan } from "@/ai/observability";
import { estimateLlmCostIdr } from "@/ai/pricing";
import { listAllFabrics } from "@/lib/storage";
import { AGENT_SYSTEM_PROMPT } from "./prompt";
import {
  AGENT_TOOLS,
  executeAgentTool,
  type AgentToolContext,
} from "./tools";
import type { KitChannel } from "../kit-render";

export interface AgentRunInput {
  chatId: number;
  isAdmin: boolean;
  userText: string;
  focusFabricId?: string;
}

export interface AgentRunResult {
  ok: boolean;
  reply: string;
  pendingPosters: Array<{ fabric_id: string; kind: KitChannel }>;
  toolCalls: string[];
  error?: string;
}

const MAX_STEPS = 3;

// Per-chat daily LLM budget (estimated IDR). Guards paid providers from abuse
// or runaway loops. 0 or unset = unlimited. In-memory per instance, like the
// rate limiter (good enough for a single demo process).
const DAY_MS = 24 * 60 * 60 * 1000;
const budgetByChat = new Map<number, { spentIdr: number; resetAt: number }>();

function getDailyBudgetIdr(): number {
  const n = Number(process.env.LLM_DAILY_BUDGET_IDR);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function getSpentToday(chatId: number): number {
  const entry = budgetByChat.get(chatId);
  if (!entry || entry.resetAt <= Date.now()) return 0;
  return entry.spentIdr;
}

function addSpend(chatId: number, costIdr: number): number {
  const now = Date.now();
  const entry = budgetByChat.get(chatId);
  const spent = entry && entry.resetAt > now ? entry.spentIdr + costIdr : costIdr;
  budgetByChat.set(chatId, { spentIdr: spent, resetAt: entry && entry.resetAt > now ? entry.resetAt : now + DAY_MS });
  return spent;
}

export function getRemainingBudgetIdr(chatId: number): number {
  const budget = getDailyBudgetIdr();
  if (budget <= 0) return Number.POSITIVE_INFINITY;
  return Math.max(0, budget - getSpentToday(chatId));
}

async function buildCatalogContext(): Promise<string> {
  try {
    const all = await listAllFabrics();
    const rows = all.slice(0, 8).map(
      (f) => `${f.code} | ${f.motif_name} | ${f.length_cm}x${f.width_cm}cm | Rp${f.price_idr}`
    );
    if (rows.length === 0) return "Belum ada kain di galeri.";
    return `Katalog terbaru:\n${rows.join("\n")}`;
  } catch {
    return "Katalog tidak dapat dimuat saat ini.";
  }
}

/**
 * Runs one agent turn: LLM ↔ tools loop (max MAX_STEPS), returning the final
 * Telegram reply plus any posters the bot layer must attach as images.
 * Never throws: on failure the caller should fall back to static guidance.
 */
export async function runMarketingAgent(input: AgentRunInput): Promise<AgentRunResult> {
  const ctx: AgentToolContext = {
    chatId: input.chatId,
    isAdmin: input.isAdmin,
    focusFabricId: input.focusFabricId,
    pendingPosters: [],
  };

  if (!isLlmConfigured()) {
    return {
      ok: false,
      reply: "",
      pendingPosters: [],
      toolCalls: [],
      error: "LLM_NOT_CONFIGURED",
    };
  }

  if (getRemainingBudgetIdr(input.chatId) <= 0) {
    return {
      ok: false,
      reply:
        "Batas biaya AI harian untuk chat ini sudah tercapai. Silakan gunakan /kit, /cek, /katalog, dan /stat (gratis), atau coba lagi besok.",
      pendingPosters: [],
      toolCalls: [],
      error: "LLM_BUDGET_EXCEEDED",
    };
  }

  const catalog = await buildCatalogContext();
  const messages: LlmMessage[] = [
    { role: "system", content: `${AGENT_SYSTEM_PROMPT}\n\n${catalog}` },
    { role: "user", content: input.userText },
  ];

  const toolCalls: string[] = [];

  for (let step = 0; step < MAX_STEPS; step += 1) {
    const startedAt = Date.now();
    const res = await chatCompletion({ messages, tools: AGENT_TOOLS });

    const stepCostIdr = estimateLlmCostIdr(
      res.usage?.prompt_tokens ?? 0,
      res.usage?.completion_tokens ?? 0,
      res.model
    );
    addSpend(input.chatId, stepCostIdr);
    recordSpan(
      "llm.chat",
      startedAt,
      res.ok ? "ok" : "error",
      {
        provider: res.provider,
        model: res.model,
        step,
        tokens_in: res.usage?.prompt_tokens ?? 0,
        tokens_out: res.usage?.completion_tokens ?? 0,
        est_cost_idr: stepCostIdr,
      },
      res.ok ? undefined : res.error
    );

    if (!res.ok) {
      return {
        ok: false,
        reply: "",
        pendingPosters: ctx.pendingPosters,
        toolCalls,
        error: res.error,
      };
    }

    const calls = res.tool_calls ?? [];
    if (calls.length === 0) {
      return {
        ok: true,
        reply: (res.content ?? "").trim() || "Selesai.",
        pendingPosters: ctx.pendingPosters,
        toolCalls,
      };
    }

    messages.push({
      role: "assistant",
      content: res.content ?? null,
      tool_calls: calls,
    });

    for (const call of calls) {
      toolCalls.push(call.function.name);
      const result = await executeAgentTool(call.function.name, call.function.arguments, ctx);
      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(result.data),
      });
    }
  }

  // Step budget exhausted: ask the model for a final text-only answer.
  messages.push({
    role: "user",
    content: "Berikan jawaban akhir yang ringkas berdasarkan hasil tool di atas.",
  });
  const startedAt = Date.now();
  const finalRes = await chatCompletion({ messages });
  const finalCostIdr = estimateLlmCostIdr(
    finalRes.usage?.prompt_tokens ?? 0,
    finalRes.usage?.completion_tokens ?? 0,
    finalRes.model
  );
  addSpend(input.chatId, finalCostIdr);
  recordSpan(
    "llm.chat",
    startedAt,
    finalRes.ok ? "ok" : "error",
    {
      provider: finalRes.provider,
      model: finalRes.model,
      step: "final",
      tokens_in: finalRes.usage?.prompt_tokens ?? 0,
      tokens_out: finalRes.usage?.completion_tokens ?? 0,
      est_cost_idr: finalCostIdr,
    },
    finalRes.ok ? undefined : finalRes.error
  );

  return {
    ok: finalRes.ok,
    reply: (finalRes.content ?? "").toString().trim() || "Maaf, saya belum bisa menyelesaikan permintaan itu.",
    pendingPosters: ctx.pendingPosters,
    toolCalls,
    error: finalRes.error,
  };
}
