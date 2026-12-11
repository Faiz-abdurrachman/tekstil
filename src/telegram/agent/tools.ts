import { z } from "zod";
import { calculateFabricCutting } from "@/core/cutting-engine";
import { buildMarketingKit } from "@/core/marketing-templates";
import type { FabricItem } from "@/core/types";
import { summarizeSpans } from "@/ai/observability";
import { getAppBaseUrl } from "@/lib/app-url";
import { listAllFabrics, getFabricById } from "@/lib/storage";
import type { LlmToolDef } from "@/ai/llm-client";
import { renderKit, type KitChannel } from "../kit-render";

/**
 * Tool set for the Telegram marketing agent.
 *
 * Design rules:
 * - Deterministic tools compute real values; the LLM only routes and phrases.
 * - Every argument is validated with zod before use.
 * - Tools return compact JSON strings that are safe to feed back to the model.
 * - `render_poster` returns a marker; the actual PNG is attached by the bot
 *   layer (agent stays free of Telegram transport concerns).
 */

const MODEL_TYPES = ["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"] as const;
const SIZE_CODES = ["S", "M", "L", "XL", "XXL"] as const;
const FIT_STYLES = ["slim", "regular", "relaxed"] as const;
const KIT_CHANNELS = ["instagram", "tiktok", "shopee", "marketplace"] as const;

export interface AgentToolContext {
  chatId: number;
  isAdmin: boolean;
  /** Preselected fabric when the agent was invoked from a kit callback. */
  focusFabricId?: string;
  /** Posters produced during this turn, attached by the bot layer. */
  pendingPosters: Array<{ fabric_id: string; kind: KitChannel }>;
}

export interface AgentToolResult {
  /** JSON-serialisable payload fed back to the model. */
  data: unknown;
  /** Optional human-facing note appended to the final Telegram reply. */
  note?: string;
}

export const AGENT_TOOLS: LlmToolDef[] = [
  {
    type: "function",
    function: {
      name: "get_fabric",
      description:
        "Ambil satu kain berdasarkan kode (mis. WKR-2026-001) atau id. Mengembalikan nama motif, ukuran, harga, pewarna, dan status konfirmasi motif.",
      parameters: {
        type: "object",
        properties: {
          ref: { type: "string", description: "Kode kain (WKR-...) atau id kain" },
        },
        required: ["ref"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_fabrics",
      description: "Daftar kain terbaru di galeri (maksimal 10) beserta kode dan harga.",
      parameters: {
        type: "object",
        properties: {
          limit: { type: "integer", description: "Jumlah maksimum, default 5, maksimal 10" },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "build_captions",
      description:
        "Bangun caption pemasaran deterministik (Instagram feed & story, WA status, Shopee) untuk sebuah kain. Tidak memakai LLM untuk isi caption.",
      parameters: {
        type: "object",
        properties: {
          ref: { type: "string", description: "Kode atau id kain" },
        },
        required: ["ref"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "render_poster",
      description:
        "Siapkan Kit Jualan (gambar beberapa slide + caption) untuk sebuah kain. kind = platform: instagram, tiktok, shopee, marketplace.",
      parameters: {
        type: "object",
        properties: {
          ref: { type: "string", description: "Kode atau id kain" },
          kind: { type: "string", enum: [...KIT_CHANNELS], description: "Platform tujuan" },
        },
        required: ["ref", "kind"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "calculate_cutting",
      description:
        "Hitung kecukupan kain untuk sebuah model baju dan ukuran (rumus deterministik, 0% AI).",
      parameters: {
        type: "object",
        properties: {
          ref: { type: "string", description: "Kode atau id kain" },
          model_type: { type: "string", enum: [...MODEL_TYPES] },
          size_code: { type: "string", enum: [...SIZE_CODES] },
          sanggit_enabled: { type: "boolean", description: "Default false" },
          combo_solid_enabled: { type: "boolean", description: "Default false" },
          fit_style: { type: "string", enum: [...FIT_STYLES], description: "Default regular" },
        },
        required: ["ref", "model_type", "size_code"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_stats",
      description: "Statistik AI 24 jam terakhir (jumlah span, error, estimasi biaya).",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
];

const GetFabricArgs = z.object({ ref: z.string().min(1).max(64) });
const ListFabricsArgs = z.object({ limit: z.number().int().min(1).max(10).optional() });
const BuildCaptionsArgs = z.object({ ref: z.string().min(1).max(64) });
const RenderPosterArgs = z.object({
  ref: z.string().min(1).max(64),
  kind: z.enum(KIT_CHANNELS),
});
const CalculateCuttingArgs = z.object({
  ref: z.string().min(1).max(64),
  model_type: z.enum(MODEL_TYPES),
  size_code: z.enum(SIZE_CODES),
  sanggit_enabled: z.boolean().optional(),
  combo_solid_enabled: z.boolean().optional(),
  fit_style: z.enum(FIT_STYLES).optional(),
});

async function resolveFabricRef(ref: string, ctx: AgentToolContext): Promise<FabricItem | null> {
  const trimmed = ref.trim();
  if (ctx.focusFabricId && (trimmed === "" || /^kit$/i.test(trimmed))) {
    return getFabricById(ctx.focusFabricId);
  }
  const direct = await getFabricById(trimmed);
  if (direct) return direct;
  const needle = trimmed.toLowerCase();
  const all = await listAllFabrics();
  return all.find((f) => f.code.toLowerCase() === needle || f.id.toLowerCase() === needle) ?? null;
}

function fabricSummary(f: FabricItem): Record<string, unknown> {
  return {
    id: f.id,
    code: f.code,
    motif_name: f.motif_name,
    motif_status: f.motif_status,
    size_cm: `${f.length_cm}x${f.width_cm}`,
    price_idr: f.price_idr,
    dye_type: f.dye_type,
    scan_count: f.scan_count,
  };
}

export async function executeAgentTool(
  name: string,
  rawArgs: string,
  ctx: AgentToolContext
): Promise<AgentToolResult> {
  let parsed: unknown;
  try {
    parsed = rawArgs.trim() ? JSON.parse(rawArgs) : {};
  } catch {
    return { data: { ok: false, error: "INVALID_JSON_ARGS" } };
  }

  try {
    switch (name) {
      case "get_fabric": {
        const args = GetFabricArgs.parse(parsed);
        const fabric = await resolveFabricRef(args.ref, ctx);
        if (!fabric) return { data: { ok: false, error: "FABRIC_NOT_FOUND" } };
        return { data: { ok: true, fabric: fabricSummary(fabric) } };
      }

      case "list_fabrics": {
        const args = ListFabricsArgs.parse(parsed);
        const limit = args.limit ?? 5;
        const all = await listAllFabrics();
        return {
          data: {
            ok: true,
            fabrics: all.slice(0, limit).map(fabricSummary),
          },
        };
      }

      case "build_captions": {
        const args = BuildCaptionsArgs.parse(parsed);
        const fabric = await resolveFabricRef(args.ref, ctx);
        if (!fabric) return { data: { ok: false, error: "FABRIC_NOT_FOUND" } };
        const kit = buildMarketingKit(fabric, getAppBaseUrl());
        return { data: { ok: true, kit } };
      }

      case "render_poster": {
        const args = RenderPosterArgs.parse(parsed);
        const fabric = await resolveFabricRef(args.ref, ctx);
        if (!fabric) return { data: { ok: false, error: "FABRIC_NOT_FOUND" } };
        // Verify the kit can actually be rendered before promising it.
        const probe = await renderKit({
          fabric,
          channel: args.kind,
          appBaseUrl: getAppBaseUrl(),
        });
        if (!probe.ok) return { data: { ok: false, error: probe.error || "RENDER_FAILED" } };
        ctx.pendingPosters.push({ fabric_id: fabric.id, kind: args.kind });
        return {
          data: {
            ok: true,
            queued: { fabric_code: fabric.code, channel: args.kind, slides: 5 },
          },
          note: `Kit ${args.kind} untuk ${fabric.code} siap dikirim.`,
        };
      }

      case "calculate_cutting": {
        const args = CalculateCuttingArgs.parse(parsed);
        const fabric = await resolveFabricRef(args.ref, ctx);
        if (!fabric) return { data: { ok: false, error: "FABRIC_NOT_FOUND" } };
        const res = calculateFabricCutting({
          model_type: args.model_type,
          fit_style: args.fit_style ?? "regular",
          fabric_length_cm: fabric.length_cm,
          fabric_width_cm: fabric.width_cm,
          size_mode: "standard",
          size_code: args.size_code,
          sanggit_enabled: args.sanggit_enabled ?? false,
          combo_solid_enabled: args.combo_solid_enabled ?? false,
        });
        return {
          data: {
            ok: true,
            status: res.status,
            effective_size: res.effective_size,
            required_cm: res.required_cm,
            available_cm: res.available_cm,
            delta_cm: res.delta_cm,
            headline_id: res.headline_id,
            summary_id: res.summary_id,
            suggestions: res.suggestions.slice(0, 3).map((s) => ({
              label_id: s.label_id,
              detail_id: s.detail_id,
            })),
          },
        };
      }

      case "get_stats": {
        const s = summarizeSpans();
        return {
          data: {
            ok: true,
            total_spans: s.total_spans,
            error_spans: s.error_spans,
            total_est_cost_idr: s.total_est_cost_idr,
            by_name: s.by_name.slice(0, 6),
          },
        };
      }

      default:
        return { data: { ok: false, error: "UNKNOWN_TOOL" } };
    }
  } catch (err) {
    const message = err instanceof z.ZodError ? "INVALID_ARGS" : "TOOL_FAILED";
    return { data: { ok: false, error: message } };
  }
}
