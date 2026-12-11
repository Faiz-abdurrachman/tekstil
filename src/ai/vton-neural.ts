import { Client } from "@gradio/client";
import type { FitStyle, GarmentModelType, PoseAngle } from "@/core/types";
import { recordSpan } from "./observability";
import { estimateFalCostIdr } from "./pricing";

export type NeuralVtonEnginePreference =
  | "auto"
  | "fal_fashn"
  | "leffa"
  | "idm_vton"
  | "ootd";

export interface NeuralVtonRequest {
  buyerBase64: string;
  buyerMimeType: string;
  garmentBase64: string;
  garmentMimeType: string;
  modelType: GarmentModelType;
  fitStyle: FitStyle;
  poseAngle: PoseAngle;
  sanggitEnabled: boolean;
  comboSolidEnabled: boolean;
  preferredEngine?: NeuralVtonEnginePreference;
}

export interface NeuralVtonResponse {
  ok: boolean;
  imageDataUrl?: string;
  engineUsed?: string;
  latencyMs: number;
  errorCode?: "VTON_GPU_BUSY" | "AI_OVERLOADED";
  errorDetail?: string;
}

type EngineId = "fal_fashn" | "fal_kolors" | "idm_vton" | "leffa" | "ootd";

const spaceCooldown: Record<string, number> = {};

function getFalKey(): string | undefined {
  const raw = process.env.FAL_KEY?.trim();
  if (raw && raw.length > 12) return raw;
  return undefined;
}

function getHfToken(): `hf_${string}` | undefined {
  const raw = process.env.HF_TOKEN?.trim();
  if (raw && raw.startsWith("hf_") && raw.length > 10) {
    return raw as `hf_${string}`;
  }
  return undefined;
}

function extractErrorText(err: unknown): string {
  if (!err) return "UNKNOWN_VTON_ERROR";
  if (err instanceof Error) return err.message || err.name;
  if (typeof err === "string") return err;
  if (typeof err === "object") {
    const obj = err as Record<string, unknown>;
    const parts = [obj.title, obj.message, obj.detail, obj.stage].filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    );
    if (parts.length > 0) return parts.join(" — ");
    try {
      return JSON.stringify(err);
    } catch {
      return "OBJECT_ERROR";
    }
  }
  return String(err);
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`TIMEOUT:${label}`)), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const buf = Buffer.from(base64, "base64");
  return new Blob([buf], { type: mimeType || "image/jpeg" });
}

async function fetchImageUrlAsDataUrl(url: string, hfToken?: string): Promise<string> {
  const headers: Record<string, string> = {};
  if (hfToken) headers.Authorization = `Bearer ${hfToken}`;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`IMAGE_FETCH_HTTP_${res.status}`);
  const contentType = res.headers.get("content-type") || "image/png";
  const arr = await res.arrayBuffer();
  return `data:${contentType.split(";")[0]};base64,${Buffer.from(arr).toString("base64")}`;
}

function extractGradioImageUrl(data: unknown): string | null {
  if (!Array.isArray(data) || data.length === 0) return null;
  const first = data[0] as unknown;
  if (typeof first === "string" && first.startsWith("http")) return first;
  // Handle Gallery outputs (e.g. OOTDiffusion returns [[{ image: { url } }]])
  if (Array.isArray(first) && first.length > 0) {
    const item = first[0] as Record<string, unknown> | null;
    const nested = item?.image as Record<string, unknown> | string | undefined;
    if (typeof nested === "string" && nested.startsWith("http")) return nested;
    if (nested && typeof nested === "object") {
      if (typeof nested.url === "string" && nested.url.startsWith("http")) return nested.url;
      if (typeof nested.path === "string" && nested.path.startsWith("http")) return nested.path;
    }
  }
  if (first && typeof first === "object") {
    const obj = first as Record<string, unknown>;
    if (typeof obj.url === "string" && obj.url.startsWith("http")) return obj.url;
    if (typeof obj.path === "string" && obj.path.startsWith("http")) return obj.path;
  }
  return null;
}

function buildGarmentDescription(req: NeuralVtonRequest): string {
  const cutMap: Record<GarmentModelType, string> = {
    kemeja_panjang:
      "Indonesian batik tulis long-sleeve collared button-down dress shirt with crisp cuffs",
    kemeja_pendek:
      "Indonesian batik tulis short-sleeve collared button-down shirt ending neatly above the elbows",
    outer_modern:
      "Indonesian batik tulis open-front modern kimono cardigan outer jacket worn layered over a clean plain white crew-neck inner t-shirt",
    tunik_dress: "Indonesian batik tulis knee-length A-line tunic dress with mandarin collar",
  };
  const fitMap: Record<FitStyle, string> = {
    slim: "tailored slim fit",
    regular: "classic regular tailored fit",
    relaxed: "relaxed loose oversized drape",
  };
  const angleMap: Record<PoseAngle, string> = {
    front: "front view",
    side: "side profile view",
    back: "back view",
  };
  const combo = req.comboSolidEnabled
    ? "with contrasting solid dark matte sleeves and collar"
    : "with matching batik pattern on sleeves and torso";
  const sanggit = req.sanggitEnabled ? "symmetrical sanggit motif alignment" : "";
  return `${cutMap[req.modelType]}, ${fitMap[req.fitStyle]}, ${angleMap[req.poseAngle]}, ${combo}${sanggit ? `, ${sanggit}` : ""}`;
}

async function callIdmVton(
  req: NeuralVtonRequest,
  hfToken?: `hf_${string}`,
  deadlineMs?: number,
  perEngineCapMs?: number
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const remConnect = deadlineMs ? Math.max(3_000, deadlineMs - Date.now()) : 20_000;
  const client = await withTimeout(
    Client.connect("yisol/IDM-VTON", hfToken ? { token: hfToken } : undefined),
    Math.min(10_000, remConnect),
    "idmvton_connect"
  );

  const remRaw = deadlineMs ? Math.max(6_000, deadlineMs - Date.now()) : 95_000;
  const remPredict = perEngineCapMs ? Math.min(remRaw, perEngineCapMs) : remRaw;
  const pred = await withTimeout(
    client.predict("/tryon", {
      dict: {
        background: base64ToBlob(req.buyerBase64, req.buyerMimeType),
        layers: [],
        composite: null,
      },
      garm_img: base64ToBlob(req.garmentBase64, req.garmentMimeType),
      garment_des: buildGarmentDescription(req),
      is_checked: true,
      is_checked_crop: false,
      denoise_steps: 20,
      seed: req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42,
    }),
    remPredict,
    "idmvton_predict"
  );

  const imgUrl = extractGradioImageUrl(pred.data);
  if (!imgUrl) throw new Error("IDMVTON_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl, hfToken);
  return {
    imageDataUrl,
    engineUsed: hfToken ? "IDM-VTON Neural (HF Token)" : "IDM-VTON Neural",
  };
}

async function callLeffa(
  req: NeuralVtonRequest,
  hfToken?: `hf_${string}`,
  deadlineMs?: number,
  perEngineCapMs?: number
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const remConnect = deadlineMs ? Math.max(3_000, deadlineMs - Date.now()) : 18_000;
  const client = await withTimeout(
    Client.connect("franciszzj/Leffa", hfToken ? { token: hfToken } : undefined),
    Math.min(10_000, remConnect),
    "leffa_connect"
  );

  // Use Leffa's highest-fidelity viton_hd upper_body weights across all 4 batik cuts
  // (shirts, modern outer, and mid-thigh tunics worn over trousers) so the wearer's real
  // pants stay intact without DressCode ankle-tiling double-hem artifacts.
  const seed = req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42;
  const remRaw = deadlineMs ? Math.max(6_000, deadlineMs - Date.now()) : 85_000;
  const remPredict = perEngineCapMs ? Math.min(remRaw, perEngineCapMs) : remRaw;

  const pred = await withTimeout(
    client.predict("/leffa_predict_vt", {
      src_image_path: base64ToBlob(req.buyerBase64, req.buyerMimeType),
      ref_image_path: base64ToBlob(req.garmentBase64, req.garmentMimeType),
      ref_acceleration: true,
      step: 25,
      scale: 2.5,
      seed,
      vt_model_type: "viton_hd",
      vt_garment_type: "upper_body",
      vt_repaint: false,
    }),
    remPredict,
    "leffa_predict"
  );

  const imgUrl = extractGradioImageUrl(pred.data);
  if (!imgUrl) throw new Error("LEFFA_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl, hfToken);
  return {
    imageDataUrl,
    engineUsed: hfToken ? "Leffa Neural VTON (HF Token)" : "Leffa Neural VTON",
  };
}

async function callOotDiffusion(
  req: NeuralVtonRequest,
  hfToken?: `hf_${string}`,
  deadlineMs?: number,
  perEngineCapMs?: number
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const remConnect = deadlineMs ? Math.max(3_000, deadlineMs - Date.now()) : 18_000;
  const client = await withTimeout(
    Client.connect("levihsu/OOTDiffusion", hfToken ? { token: hfToken } : undefined),
    Math.min(10_000, remConnect),
    "ootd_connect"
  );

  const seed = req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42;
  const remRaw = deadlineMs ? Math.max(6_000, deadlineMs - Date.now()) : 85_000;
  const remPredict = perEngineCapMs ? Math.min(remRaw, perEngineCapMs) : remRaw;

  const pred = await withTimeout(
    client.predict("/process_hd", {
      vton_img: base64ToBlob(req.buyerBase64, req.buyerMimeType),
      garm_img: base64ToBlob(req.garmentBase64, req.garmentMimeType),
      n_samples: 1,
      n_steps: 20,
      image_scale: 2.0,
      seed,
    }),
    remPredict,
    "ootd_predict"
  );

  const imgUrl = extractGradioImageUrl(pred.data);
  if (!imgUrl) throw new Error("OOTD_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl, hfToken);
  return {
    imageDataUrl,
    engineUsed: hfToken ? "OOTDiffusion Neural (HF Token)" : "OOTDiffusion Neural",
  };
}

async function callFalFashnV16(
  req: NeuralVtonRequest,
  falKey: string,
  deadlineMs: number
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const isDress = req.modelType === "tunik_dress";
  const seed = req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42;
  const timeoutMs = Math.max(3_000, Math.min(65_000, deadlineMs - Date.now() - 1_500));

  const res = await fetch("https://fal.run/fal-ai/fashn/tryon/v1.6", {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model_image: `data:${req.buyerMimeType};base64,${req.buyerBase64}`,
      garment_image: `data:${req.garmentMimeType};base64,${req.garmentBase64}`,
      category: isDress ? "one-pieces" : "tops",
      mode: "quality",
      garment_photo_type: "flat-lay",
      segmentation_free: true,
      output_format: "png",
      seed,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`FAL_FASHN_HTTP_${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = (await res.json()) as {
    images?: Array<{ url?: string }>;
    image?: { url?: string };
  };
  const imgUrl = data.images?.[0]?.url || data.image?.url;
  if (!imgUrl) throw new Error("FAL_FASHN_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl);
  return {
    imageDataUrl,
    engineUsed: "FASHN Try-On v1.6 (fal.ai)",
  };
}

async function callFalKolors(
  req: NeuralVtonRequest,
  falKey: string,
  deadlineMs: number
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const timeoutMs = Math.max(3_000, Math.min(65_000, deadlineMs - Date.now() - 1_500));
  const res = await fetch("https://fal.run/fal-ai/kling/v1-5/kolors-virtual-try-on", {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      human_image_url: `data:${req.buyerMimeType};base64,${req.buyerBase64}`,
      garment_image_url: `data:${req.garmentMimeType};base64,${req.garmentBase64}`,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`FAL_KOLORS_HTTP_${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = (await res.json()) as {
    image?: { url?: string };
    images?: Array<{ url?: string }>;
  };
  const imgUrl = data.image?.url || data.images?.[0]?.url;
  if (!imgUrl) throw new Error("FAL_KOLORS_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl);
  return {
    imageDataUrl,
    engineUsed: "Kling Kolors VTON (fal.ai)",
  };
}

/**
 * Photorealistic Neural Virtual Try-On orchestrator:
 * - Tier 1 (Commercial, 5-12s, zero queue, auto-activates when FAL_KEY is set):
 *   FASHN Try-On v1.6 -> Kling Kolors VTON via fal.ai
 * - Tier 2 (Public Free Fallback):
 *   yisol/IDM-VTON -> franciszzj/Leffa -> levihsu/OOTDiffusion
 */
export async function runNeuralVton(req: NeuralVtonRequest): Promise<NeuralVtonResponse> {
  const started = Date.now();
  // Always finish under Vercel's 60s hard ceiling leaving >= 15s for graceful Tier-2 fallback
  const deadlineMs = started + (process.env.VERCEL ? 44_000 : 75_000);
  const falKey = getFalKey();
  const hfToken = getHfToken();
  const pref = req.preferredEngine ?? "auto";

  const falEngines: EngineId[] = falKey ? ["fal_fashn", "fal_kolors"] : [];
  const freeEngines: EngineId[] =
    pref === "leffa"
      ? ["leffa", "idm_vton", "ootd"]
      : pref === "ootd"
        ? ["ootd", "leffa", "idm_vton"]
        : pref === "idm_vton"
          ? ["idm_vton", "leffa", "ootd"]
          : ["leffa", "idm_vton", "ootd"];

  const order: EngineId[] =
    pref === "auto" || pref === "fal_fashn"
      ? [...falEngines, ...freeEngines]
      : [...freeEngines, ...falEngines];

  const now = Date.now();
  const candidates = order.filter((e) => pref !== "auto" || (spaceCooldown[e] ?? 0) <= now);
  const enginesToTry = candidates.length > 0 ? candidates : order;

  let lastMsg = "";
  let sawQuota = false;

  const invokeEngine = (engine: EngineId, perEngineCapMs?: number) => {
    if (engine === "fal_fashn" && falKey) return callFalFashnV16(req, falKey, deadlineMs);
    if (engine === "fal_kolors" && falKey) return callFalKolors(req, falKey, deadlineMs);
    if (engine === "leffa") return callLeffa(req, hfToken, deadlineMs, perEngineCapMs);
    if (engine === "ootd") return callOotDiffusion(req, hfToken, deadlineMs, perEngineCapMs);
    return callIdmVton(req, hfToken, deadlineMs, perEngineCapMs);
  };

  for (let idx = 0; idx < enginesToTry.length; idx++) {
    const engine = enginesToTry[idx];
    if (deadlineMs - Date.now() < 10_000) {
      if (!lastMsg) lastMsg = "TIME_BUDGET_REACHED";
      break;
    }
    const hasMoreEngines = idx < enginesToTry.length - 1;
    const perEngineCapMs = hasMoreEngines
      ? process.env.VERCEL
        ? 23_000
        : 34_000
      : undefined;
    const engineStartedAt = Date.now();
    try {
      const out = await invokeEngine(engine, perEngineCapMs);
      recordSpan(`vton.${engine}`, engineStartedAt, "ok", {
        engine,
        est_cost_idr: estimateFalCostIdr(engine),
      });
      return {
        ok: true,
        imageDataUrl: out.imageDataUrl,
        engineUsed: out.engineUsed,
        latencyMs: Date.now() - started,
      };
    } catch (err) {
      const msg = extractErrorText(err);
      recordSpan(`vton.${engine}`, engineStartedAt, "error", { engine }, msg.slice(0, 200));
      lastMsg = `${engine}: ${msg}`;

      // One fast retry for primary engines on transient socket drop ONLY if plenty of time remains.
      // fal calls are billed once accepted: only retry when the request never
      // reached the API (network/connect failure), never on an HTTP response.
      const isFal = engine === "fal_fashn" || engine === "fal_kolors";
      const preAcceptFailure =
        !isFal || /fetch failed|ECONN|ENOTFOUND|EAI_AGAIN|socket|network/i.test(msg);
      if (
        (engine === "fal_fashn" || engine === "leffa") &&
        preAcceptFailure &&
        deadlineMs - Date.now() > 24_000 &&
        !/ZeroGPU|quota|exceeded|limit|429|401|402|403|exhausted|TIMEOUT|FAL_\w+_HTTP/i.test(msg)
      ) {
        const retryStartedAt = Date.now();
        try {
          const retryOut = await invokeEngine(engine, perEngineCapMs);
          recordSpan(`vton.${engine}.retry`, retryStartedAt, "ok", {
            engine,
            est_cost_idr: estimateFalCostIdr(engine),
          });
          return {
            ok: true,
            imageDataUrl: retryOut.imageDataUrl,
            engineUsed: retryOut.engineUsed,
            latencyMs: Date.now() - started,
          };
        } catch (retryErr) {
          recordSpan(
            `vton.${engine}.retry`,
            retryStartedAt,
            "error",
            { engine },
            extractErrorText(retryErr).slice(0, 200)
          );
          lastMsg = `${engine} (retry): ${extractErrorText(retryErr)}`;
        }
      }

      if (/ZeroGPU|quota|exceeded|limit|queue|429|402|exhausted/i.test(lastMsg)) {
        sawQuota = true;
        spaceCooldown[engine] = Date.now() + 5 * 60_000;
      } else if (/503|502|TIMEOUT|ECONN|fetch/i.test(lastMsg)) {
        spaceCooldown[engine] = Date.now() + 90_000;
      }
    }
  }

  return {
    ok: false,
    latencyMs: Date.now() - started,
    errorCode: sawQuota ? "VTON_GPU_BUSY" : "AI_OVERLOADED",
    errorDetail: lastMsg.slice(0, 220),
  };
}
