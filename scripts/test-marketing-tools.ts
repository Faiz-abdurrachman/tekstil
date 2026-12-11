/**
 * CLI to trial-and-error the Telegram marketing agent tools locally, without
 * needing Telegram or a live chat.
 *
 * Usage (via `pnpm tools:marketing ...`):
 *   list [limit]
 *   fabric <KODE>
 *   captions <KODE>
 *   kit <KODE> <instagram|tiktok|shopee|marketplace>   (writes PNG slides to data/test-output/)
 *   cutting <KODE> <model_type> <size>
 *   stats
 *   agent "<perintah bebas>"        (requires OPENROUTER_API_KEY)
 *
 * This script reads .env.local so it behaves like the bot process.
 */
import fs from "fs";
import path from "path";
import { executeAgentTool, type AgentToolContext } from "../src/telegram/agent/tools";
import { runMarketingAgent } from "../src/telegram/agent/agent";
import { runInTrace, summarizeSpans } from "../src/ai/observability";
import { renderKit, type KitChannel } from "../src/telegram/kit-render";
import { getFabricById, listAllFabrics } from "../src/lib/storage";
import { isLlmConfigured, getLlmProvider, getLlmModel } from "../src/ai/llm-client";

const envLocalPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  for (const line of fs.readFileSync(envLocalPath, "utf-8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const OUT_DIR = path.join(process.cwd(), "data", "test-output");

function newCtx(): AgentToolContext {
  return { chatId: 0, isAdmin: true, pendingPosters: [] };
}

async function resolveFabric(ref: string) {
  const direct = await getFabricById(ref);
  if (direct) return direct;
  const needle = ref.trim().toLowerCase();
  const all = await listAllFabrics();
  return all.find((f) => f.code.toLowerCase() === needle || f.id.toLowerCase() === needle) ?? null;
}

function pretty(label: string, data: unknown): void {
  console.log(`\n=== ${label} ===`);
  console.log(JSON.stringify(data, null, 2));
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);

  if (!cmd || cmd === "help") {
    console.log(
      [
        "Perintah:",
        "  list [limit]",
        "  fabric <KODE>",
        "  captions <KODE>",
        "  kit <KODE> <instagram|tiktok|shopee|marketplace>",
        "  cutting <KODE> <model_type> <size> [--sanggit] [--combo]",
        "  stats",
        '  agent "<perintah bebas>"   (butuh LLM: Mux/OpenRouter/custom)',
      ].join("\n")
    );
    return;
  }

  if (cmd === "list") {
    const limit = args[0] ? Number(args[0]) : 5;
    const res = await executeAgentTool("list_fabrics", JSON.stringify({ limit }), newCtx());
    pretty(`list_fabrics (limit ${limit})`, res.data);
    return;
  }

  if (cmd === "fabric") {
    const ref = args[0];
    if (!ref) throw new Error("Butuh <KODE>");
    const res = await executeAgentTool("get_fabric", JSON.stringify({ ref }), newCtx());
    pretty(`get_fabric ${ref}`, res.data);
    return;
  }

  if (cmd === "captions") {
    const ref = args[0];
    if (!ref) throw new Error("Butuh <KODE>");
    const res = await executeAgentTool("build_captions", JSON.stringify({ ref }), newCtx());
    pretty(`build_captions ${ref}`, res.data);
    return;
  }

  if (cmd === "kit") {
    const ref = args[0];
    const channel = args[1] as KitChannel;
    if (!ref || !channel) throw new Error("Butuh <KODE> <instagram|tiktok|shopee|marketplace>");
    const fabric = await resolveFabric(ref);
    if (!fabric) throw new Error(`Kain ${ref} tidak ditemukan`);
    const res = await renderKit({
      fabric,
      channel,
      appBaseUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    });
    if (!res.ok || res.slides.length === 0) throw new Error(res.error || "render gagal");
    fs.mkdirSync(OUT_DIR, { recursive: true });
    for (const slide of res.slides) {
      const out = path.join(OUT_DIR, slide.filename);
      fs.writeFileSync(out, slide.buffer);
      console.log(`OK slide -> ${out} (${(slide.buffer.length / 1024).toFixed(0)} KB)`);
    }
    if (res.caption) console.log(`\nCaption:\n${res.caption}`);
    return;
  }

  if (cmd === "cutting") {
    const [ref, model_type, size_code] = args;
    if (!ref || !model_type || !size_code) throw new Error("Butuh <KODE> <model_type> <size>");
    const res = await executeAgentTool(
      "calculate_cutting",
      JSON.stringify({
        ref,
        model_type,
        size_code,
        sanggit_enabled: args.includes("--sanggit"),
        combo_solid_enabled: args.includes("--combo"),
      }),
      newCtx()
    );
    pretty(`calculate_cutting ${ref}`, res.data);
    return;
  }

  if (cmd === "stats") {
    const res = await executeAgentTool("get_stats", "{}", newCtx());
    pretty("get_stats", res.data);
    return;
  }

  if (cmd === "agent") {
    const text = args.join(" ").trim();
    if (!text) throw new Error('Butuh teks, contoh: agent "buat caption IG untuk WKR-2026-001"');
    if (!isLlmConfigured()) {
      console.error(
        `LLM belum dikonfigurasi. Isi MUX_API_KEY atau OPENROUTER_API_KEY di .env.local. Tools deterministik lain tetap bisa diuji.`
      );
      process.exit(2);
    }
    console.log(`Provider: ${getLlmProvider()} · model: ${getLlmModel()}`);
    const res = await runInTrace("telegram", () =>
      runMarketingAgent({ chatId: 0, isAdmin: true, userText: text }),
      { via: "cli" }
    );
    pretty("agent", {
      ok: res.ok,
      reply: res.reply,
      tool_calls: res.toolCalls,
      posters: res.pendingPosters,
      error: res.error,
    });
    const sum = summarizeSpans();
    const llm = sum.by_name.find((g) => g.name === "llm.chat");
    if (llm) console.log(`LLM: ${llm.count} call, ~Rp ${llm.est_cost_idr} (estimasi)`);
    for (const p of res.pendingPosters) {
      const fabric = await getFabricById(p.fabric_id);
      if (!fabric) continue;
      const kit = await renderKit({
        fabric,
        channel: p.kind,
        appBaseUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      });
      if (kit.ok) {
        fs.mkdirSync(OUT_DIR, { recursive: true });
        for (const slide of kit.slides) {
          const out = path.join(OUT_DIR, slide.filename);
          fs.writeFileSync(out, slide.buffer);
          console.log(`Slide tersimpan: ${out}`);
        }
      }
    }
    return;
  }

  console.error(`Perintah tidak dikenal: ${cmd}. Jalankan tanpa argumen untuk bantuan.`);
  process.exit(1);
}

main().catch((err) => {
  console.error("ERROR:", err instanceof Error ? err.message : err);
  process.exit(1);
});
