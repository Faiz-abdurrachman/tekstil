import { Client } from "@gradio/client";
import type { FitStyle, GarmentModelType, PoseAngle } from "@/core/types";

export type NeuralVtonEnginePreference = "auto" | "leffa" | "idm_vton" | "ootd";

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

type EngineId = "idm_vton" | "leffa" | "ootd";

const spaceCooldown: Record<string, number> = {};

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
  hfToken?: `hf_${string}`
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const client = await withTimeout(
    Client.connect("yisol/IDM-VTON", hfToken ? { token: hfToken } : undefined),
    20_000,
    "idmvton_connect"
  );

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
      denoise_steps: 25,
      seed: req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42,
    }),
    95_000,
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
  hfToken?: `hf_${string}`
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const client = await withTimeout(
    Client.connect("franciszzj/Leffa", hfToken ? { token: hfToken } : undefined),
    18_000,
    "leffa_connect"
  );

  const isDress = req.modelType === "tunik_dress";
  const seed = req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42;

  const pred = await withTimeout(
    client.predict("/leffa_predict_vt", {
      src_image_path: base64ToBlob(req.buyerBase64, req.buyerMimeType),
      ref_image_path: base64ToBlob(req.garmentBase64, req.garmentMimeType),
      ref_acceleration: true,
      step: 30,
      scale: 2.5,
      seed,
      vt_model_type: isDress ? "dress_code" : "viton_hd",
      vt_garment_type: isDress ? "dresses" : "upper_body",
      vt_repaint: false,
    }),
    85_000,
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
  hfToken?: `hf_${string}`
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const client = await withTimeout(
    Client.connect("levihsu/OOTDiffusion", hfToken ? { token: hfToken } : undefined),
    18_000,
    "ootd_connect"
  );

  const isDress = req.modelType === "tunik_dress";
  const seed = req.fitStyle === "slim" ? 41 : req.fitStyle === "relaxed" ? 43 : 42;

  const pred = await withTimeout(
    isDress
      ? client.predict("/process_dc", {
          vton_img: base64ToBlob(req.buyerBase64, req.buyerMimeType),
          garm_img: base64ToBlob(req.garmentBase64, req.garmentMimeType),
          category: "Dress",
          n_samples: 1,
          n_steps: 20,
          image_scale: 2.0,
          seed,
        })
      : client.predict("/process_hd", {
          vton_img: base64ToBlob(req.buyerBase64, req.buyerMimeType),
          garm_img: base64ToBlob(req.garmentBase64, req.garmentMimeType),
          n_samples: 1,
          n_steps: 20,
          image_scale: 2.0,
          seed,
        }),
    85_000,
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

/**
 * Photorealistic Neural Virtual Try-On orchestrator (IDM-VTON -> Leffa -> OOTDiffusion failover).
 * Prioritizes yisol/IDM-VTON first because it remains reliably available even without HF_TOKEN
 * and supports detailed Indonesian batik garment descriptions (cut, sleeve length, fit, collar).
 */
export async function runNeuralVton(req: NeuralVtonRequest): Promise<NeuralVtonResponse> {
  const started = Date.now();
  const hfToken = getHfToken();
  const pref = req.preferredEngine ?? "auto";

  const order: EngineId[] =
    pref === "leffa"
      ? ["leffa", "idm_vton", "ootd"]
      : pref === "ootd"
        ? ["ootd", "idm_vton", "leffa"]
        : pref === "idm_vton"
          ? ["idm_vton", "leffa", "ootd"]
          : req.modelType === "tunik_dress" && hfToken
            ? ["leffa", "ootd", "idm_vton"]
            : ["idm_vton", "leffa", "ootd"];

  const now = Date.now();
  const candidates = order.filter((e) => pref !== "auto" || (spaceCooldown[e] ?? 0) <= now);
  const enginesToTry = candidates.length > 0 ? candidates : order;

  let lastMsg = "";
  let sawQuota = false;

  const invokeEngine = (engine: EngineId) =>
    engine === "idm_vton"
      ? callIdmVton(req, hfToken)
      : engine === "leffa"
        ? callLeffa(req, hfToken)
        : callOotDiffusion(req, hfToken);

  for (const engine of enginesToTry) {
    try {
      const out = await invokeEngine(engine);
      return {
        ok: true,
        imageDataUrl: out.imageDataUrl,
        engineUsed: out.engineUsed,
        latencyMs: Date.now() - started,
      };
    } catch (err) {
      const msg = extractErrorText(err);
      lastMsg = `${engine}: ${msg}`;

      // One fast retry for IDM-VTON on transient network/socket drop (not quota)
      if (engine === "idm_vton" && !/ZeroGPU|quota|exceeded|limit|429/i.test(msg)) {
        try {
          const retryOut = await invokeEngine(engine);
          return {
            ok: true,
            imageDataUrl: retryOut.imageDataUrl,
            engineUsed: retryOut.engineUsed,
            latencyMs: Date.now() - started,
          };
        } catch (retryErr) {
          lastMsg = `${engine} (retry): ${extractErrorText(retryErr)}`;
        }
      }

      if (/ZeroGPU|quota|exceeded|limit|queue|429/i.test(lastMsg)) {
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
