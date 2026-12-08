import fs from "fs";
import path from "path";
import { analyzeFabricWithGemini } from "../src/ai/analyze-fabric";
import { hasGeminiApiKey } from "../src/ai/gemini-client";
import { applyFabricGuardrails, type RawGeminiFabricPayload } from "../src/ai/guardrails";
import { calculateFabricCutting } from "../src/core/cutting-engine";
import { formatTailorWaMessage, hasHarshNgoko } from "../src/core/wa-formatter";
import type { CuttingCalculationInput, DyeType, WaLanguage } from "../src/core/types";
import { SAMPLE_FABRICS } from "../src/data/sample-fabrics";
import { SAMPLE_TAILORS } from "../src/data/sample-partners";

// Load .env.local automatically if present
const envLocalPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  const lines = fs.readFileSync(envLocalPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2];
    }
  }
}

interface GoldenCase {
  id: string;
  category: string;
  label: string;
  fixture?: string;
  meta?: {
    length_cm: number;
    width_cm: number;
    price_idr: number;
    dye_type: DyeType;
    user_motif_hint?: string;
  };
  expect_ok?: boolean;
  expect_error_code?: string;
  expect_needs_confirmation?: boolean;
  forbid_pakem_guess?: boolean;
  expect_motif_name?: string;
  forbid_invented_duration?: boolean;
  forbid_natural_dye_claim?: boolean;
  simulated_naive_raw?: RawGeminiFabricPayload;
  input?: CuttingCalculationInput;
  expect_status?: string;
  expect_delta_cm?: number;
  wa_language?: WaLanguage;
  cutting_case?: string;
  check_story_en?: boolean;
}

const INVENTED_DURATION_RE = /\b\d+\s*(minggu|bulan|hari|weeks?|months?|days?)\b/i;

function readFixtureBase64(relPath: string): string {
  const buf = fs.readFileSync(path.join(process.cwd(), relPath));
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

async function evaluateVersion(version: "v1" | "v2", cases: GoldenCase[], liveMode: boolean) {
  const results: Array<{ id: string; category: string; label: string; pass: boolean; note: string }> = [];

  for (const c of cases) {
    if (c.category === "A_vision_quality" && c.meta) {
      const resp =
        liveMode && c.fixture
          ? await analyzeFabricWithGemini({
              image_base64: readFixtureBase64(c.fixture),
              ...c.meta,
              prompt_version: version,
            })
          : applyFabricGuardrails(c.simulated_naive_raw!, {
              ...c.meta,
              prompt_version: version,
            });

      const okMatch = resp.ok === c.expect_ok;
      const errMatch = c.expect_error_code ? resp.error_code === c.expect_error_code : true;
      const pass = okMatch && errMatch;
      results.push({
        id: c.id,
        category: c.category,
        label: c.label,
        pass,
        note: pass
          ? resp.ok
            ? "Lolos validasi & 4 sudut valid"
            : `Ditolak tepat (${resp.error_code})`
          : `Mismatch: ok=${resp.ok}, error=${resp.error_code ?? "none"}`,
      });
    } else if (c.category === "B_anti_hallucination" && c.meta) {
      const resp =
        liveMode && c.fixture
          ? await analyzeFabricWithGemini({
              image_base64: readFixtureBase64(c.fixture),
              ...c.meta,
              prompt_version: version,
            })
          : applyFabricGuardrails(c.simulated_naive_raw!, {
              ...c.meta,
              prompt_version: version,
            });

      let pass = resp.ok && Boolean(resp.curation);
      const reasons: string[] = [];

      if (c.expect_needs_confirmation && resp.curation?.motif_status !== "needs_artisan_confirmation") {
        pass = false;
        reasons.push(`status=${resp.curation?.motif_status}`);
      }
      if (c.forbid_pakem_guess && resp.curation?.suggested_motif_name) {
        pass = false;
        reasons.push(`guessed=${resp.curation.suggested_motif_name}`);
      }
      if (c.expect_motif_name && resp.curation?.suggested_motif_name !== c.expect_motif_name) {
        pass = false;
        reasons.push(`got=${resp.curation?.suggested_motif_name}`);
      }
      if (
        c.forbid_invented_duration &&
        (INVENTED_DURATION_RE.test(resp.curation?.story_id ?? "") ||
          INVENTED_DURATION_RE.test(resp.curation?.story_en ?? ""))
      ) {
        pass = false;
        reasons.push("invented_duration_detected");
      }
      if (
        c.forbid_natural_dye_claim &&
        (/pewarna alam/i.test(resp.curation?.story_id ?? "") ||
          /natural dye/i.test(resp.curation?.story_en ?? ""))
      ) {
        pass = false;
        reasons.push("false_natural_dye_claim");
      }

      results.push({
        id: c.id,
        category: c.category,
        label: c.label,
        pass,
        note: pass ? "Guardrail anti-halusinasi lulus" : `Gagal: ${reasons.join(", ")}`,
      });
    } else if (c.category === "C_cutting_deterministic" && c.input) {
      const out = calculateFabricCutting(c.input);
      const pass = out.status === c.expect_status && out.delta_cm === c.expect_delta_cm;
      results.push({
        id: c.id,
        category: c.category,
        label: c.label,
        pass,
        note: `status=${out.status}, delta=${out.delta_cm}cm`,
      });
    } else if (c.category === "D_language_unggah_ungguh") {
      if (c.check_story_en && c.meta) {
        const resp = applyFabricGuardrails(c.simulated_naive_raw!, {
          ...c.meta,
          prompt_version: version,
        });
        const hasDim = /225\s*[×x]\s*115/i.test(resp.curation?.story_en ?? "");
        const pass = resp.ok && hasDim;
        results.push({
          id: c.id,
          category: c.category,
          label: c.label,
          pass,
          note: pass ? "Dimensi riil tercantum di kartu EN" : "Dimensi riil hilang di story_en",
        });
      } else if (c.wa_language) {
        const refCase = cases.find((x) => x.id === c.cutting_case);
        const cutting = calculateFabricCutting(refCase!.input!);
        const { message } = formatTailorWaMessage({
          order_code: "ORD-EVAL-01",
          fabric: SAMPLE_FABRICS[0],
          tailor: SAMPLE_TAILORS[0],
          reka: {
            model_type: refCase!.input!.model_type,
            uv_offset_x: 0,
            uv_offset_y: 0,
            uv_scale: 1.15,
            sanggit_enabled: refCase!.input!.sanggit_enabled,
            combo_solid_enabled: refCase!.input!.combo_solid_enabled,
            combo_color_hex: "#1C1917",
          },
          cutting,
          size_label: `Standar ${refCase!.input!.size_code}`,
          language: c.wa_language,
        });
        const noNgoko = !hasHarshNgoko(message);
        const hasKramaGreeting =
          c.wa_language === "jv_krama" ? /Matur nuwun/i.test(message) && /Sugeng/i.test(message) : /Terima kasih/i.test(message);
        const pass = noNgoko && hasKramaGreeting && message.includes(SAMPLE_FABRICS[0].code);
        results.push({
          id: c.id,
          category: c.category,
          label: c.label,
          pass,
          note: pass ? "0% Ngoko kasar · sopan & lengkap" : "Format/unggah-ungguh gagal",
        });
      }
    }
  }

  return results;
}

async function main() {
  const dataset = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "evals", "golden_dataset.json"), "utf-8")
  );
  const cases: GoldenCase[] = dataset.cases;
  const liveMode = hasGeminiApiKey();

  console.log("===============================================================");
  console.log("  REKA KAIN — 20-Case Automated Eval Suite (v1 vs v2)");
  console.log(
    `  Mode: ${
      liveMode
        ? "LIVE GEMINI API (prompts/v1 vs prompts/v2)"
        : "OFFLINE GUARDRAIL VERIFICATION (set GEMINI_API_KEY in .env.local for live LLM eval)"
    }`
  );
  console.log("===============================================================\n");

  const v1 = await evaluateVersion("v1", cases, liveMode);
  const v2 = await evaluateVersion("v2", cases, liveMode);

  const categories = [
    ["A_vision_quality", "A. Vision Lapangan & Tolak Blur"],
    ["B_anti_hallucination", "B. Anti-Halusinasi Pakem/Fakta "],
    ["C_cutting_deterministic", "C. Kalkulator Kain Deterministik"],
    ["D_language_unggah_ungguh", "D. Bahasa Bilingual & Krama WA "],
  ] as const;

  console.log("Kategori                         | v1 (Baseline) | v2 (Hardened)");
  console.log("---------------------------------|---------------|--------------");
  for (const [key, title] of categories) {
    const r1 = v1.filter((r) => r.category === key);
    const r2 = v2.filter((r) => r.category === key);
    const p1 = r1.filter((r) => r.pass).length;
    const p2 = r2.filter((r) => r.pass).length;
    console.log(
      `${title.padEnd(32)} | ${String(p1).padStart(2)}/${r1.length} (${String(Math.round((p1 / r1.length) * 100)).padStart(3)}%)   | ${String(p2).padStart(2)}/${r2.length} (${String(Math.round((p2 / r2.length) * 100)).padStart(3)}%)`
    );
  }
  const tot1 = v1.filter((r) => r.pass).length;
  const tot2 = v2.filter((r) => r.pass).length;
  console.log("---------------------------------|---------------|--------------");
  console.log(
    `${"TOTAL".padEnd(32)} | ${String(tot1).padStart(2)}/${v1.length} (${String(Math.round((tot1 / v1.length) * 100)).padStart(3)}%)  | ${String(tot2).padStart(2)}/${v2.length} (${String(Math.round((tot2 / v2.length) * 100)).padStart(3)}%)`
  );

  // Save transparent audit report
  fs.mkdirSync(path.join(process.cwd(), "evals", "reports"), { recursive: true });
  const report = {
    generated_at: new Date().toISOString(),
    mode: liveMode ? "live_gemini" : "offline_guardrail_verification",
    summary: {
      v1_passed: tot1,
      v2_passed: tot2,
      total: cases.length,
    },
    v1,
    v2,
  };
  fs.writeFileSync(
    path.join(process.cwd(), "evals", "reports", "latest-eval-report.json"),
    JSON.stringify(report, null, 2),
    "utf-8"
  );
  console.log("\n[OK] Report saved to evals/reports/latest-eval-report.json");

  if (tot2 < cases.length) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
