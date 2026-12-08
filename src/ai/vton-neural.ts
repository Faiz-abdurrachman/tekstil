import { Client } from "@gradio/client";
import type { FitStyle, GarmentModelType, PoseAngle } from "@/core/types";

export type NeuralVtonEnginePreference = "auto" | "leffa" | "idm_vton";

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

const spaceCooldown: Record<string, number> = {};

function getHfToken(): `hf_${string}` | undefined {
  const raw = process.env.HF_TOKEN?.trim();
  if (raw && raw.startsWith("hf_") && raw.length > 10) {
    return raw as `hf_${string}`;
  }
  return undefined;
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
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`IMAGE_FETCH_HTTP_${res.status}`);
  const contentType = res.headers.get("content-type") || "image/png";
  const arr = await res.arrayBuffer();
  return `data:${contentType.split(";")[0]};base64,${Buffer.from(arr).toString("base64")}`;
}

function extractGradioImageUrl(data: unknown): string | null {
  if (!Array.isArray(data) || data.length === 0) return null;
  const first = data[0] as Record<string, unknown> | string | null;
  if (typeof first === "string" && first.startsWith("http")) return first;
  if (first && typeof first === "object") {
    if (typeof first.url === "string" && first.url.startsWith("http")) return first.url;
    if (typeof first.path === "string" && first.path.startsWith("http")) return first.path;
  }
  return null;
}

function buildGarmentDescription(req: NeuralVtonRequest): string {
  const cutMap: Record<GarmentModelType, string> = {
    kemeja_panjang: "Indonesian batik tulis long-sleeve collared button-down shirt",
    kemeja_pendek: "Indonesian batik tulis short-sleeve collared button-down shirt",
    outer_modern:
      "Indonesian batik tulis open-front modern kimono cardigan outer jacket worn layered over a clean plain white crew-neck inner t-shirt",
    tunik_dress: "Indonesian batik tulis knee-length A-line tunic dress with mandarin collar",
  };
  const fitMap: Record<FitStyle, string> = {
    slim: "tailored slim fit",
    regular: "classic regular fit",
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

async function callLeffa(
  req: NeuralVtonRequest,
  hfToken?: `hf_${string}`
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const client = await withTimeout(
    Client.connect("franciszzj/Leffa", hfToken ? { token: hfToken } : undefined),
    15_000,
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
    75_000,
    "leffa_predict"
  );

  const imgUrl = extractGradioImageUrl(pred.data);
  if (!imgUrl) throw new Error("LEFFA_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl, hfToken);
  return {
    imageDataUrl,
    engineUsed: hfToken ? "Leffa Neural VTON (HF Token)" : "Leffa Neural VTON (ZeroGPU)",
  };
}

async function callIdmVton(
  req: NeuralVtonRequest,
  hfToken?: `hf_${string}`
): Promise<{ imageDataUrl: string; engineUsed: string }> {
  const client = await withTimeout(
    Client.connect("yisol/IDM-VTON", hfToken ? { token: hfToken } : undefined),
    15_000,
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
    75_000,
    "idmvton_predict"
  );

  const imgUrl = extractGradioImageUrl(pred.data);
  if (!imgUrl) throw new Error("IDMVTON_EMPTY_OUTPUT");
  const imageDataUrl = await fetchImageUrlAsDataUrl(imgUrl, hfToken);
  return {
    imageDataUrl,
    engineUsed: hfToken ? "IDM-VTON Neural (HF Token)" : "IDM-VTON Neural (ZeroGPU)",
  };
}

/**
 * Photorealistic Neural Virtual Try-On orchestrator (Leffa + IDM-VTON failover).
 * Replaces the shopper's existing shirt with authentic draped batik folds & matching lighting.
 */
export async function runNeuralVton(req: NeuralVtonRequest): Promise<NeuralVtonResponse> {
  const started = Date.now();
  const hfToken = getHfToken();
  const pref = req.preferredEngine ?? "auto";

  const order: Array<"leffa" | "idm_vton"> =
    pref === "idm_vton"
      ? ["idm_vton", "leffa"]
      : pref === "leffa"
        ? ["leffa", "idm_vton"]
        : ["leffa", "idm_vton"];

  const now = Date.now();
  const candidates = order.filter((e) => pref !== "auto" || (spaceCooldown[e] ?? 0) <= now);
  const enginesToTry = candidates.length > 0 ? candidates : order;

  let lastMsg = "";
  let sawQuota = false;

  for (const engine of enginesToTry) {
    try {
      const out =
        engine === "leffa"
          ? await callLeffa(req, hfToken)
          : await callIdmVton(req, hfToken);
      return {
        ok: true,
        imageDataUrl: out.imageDataUrl,
        engineUsed: out.engineUsed,
        latencyMs: Date.now() - started,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      lastMsg = msg;
      if (/ZeroGPU|quota|exceeded|limit|queue|429/i.test(msg)) {
        sawQuota = true;
        spaceCooldown[engine] = Date.now() + 3 * 60_000;
      } else if (/503|502|TIMEOUT|ECONN|fetch/i.test(msg)) {
        spaceCooldown[engine] = Date.now() + 90_000;
      }
    }
  }

  return {
    ok: false,
    latencyMs: Date.now() - started,
    errorCode: sawQuota ? "VTON_GPU_BUSY" : "AI_OVERLOADED",
    errorDetail: lastMsg.slice(0, 180),
  };
}
