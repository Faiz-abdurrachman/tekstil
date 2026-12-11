import { recordSpan } from "@/ai/observability";
import { estimateOpenRouterImageCostIdr } from "@/ai/pricing";
import { loadCatalogCardPrompt } from "@/ai/prompt-fallbacks";

/**
 * OpenRouter Image API client (image editing / generation).
 *
 * Uses the dedicated Images endpoint `POST /api/v1/images` (NOT chat
 * completions) with the source batik photo in `input_references`, per the
 * official OpenRouter docs. Returns inline base64 bytes so callers never depend
 * on a 24h signed URL.
 *
 * This module is intentionally separate from the text LLM client: image
 * generation is a different provider/model/pricing path and must never be
 * routed through the chat-completions transport used by the marketing agent.
 */

export type CatalogPresentation = "kain" | "kemeja_panjang" | "kemeja_pendek" | "outer_modern" | "tunik_dress";

interface PresentationSpec {
  label: string;
  guidance: string;
}

const PRESENTATIONS: Record<CatalogPresentation, PresentationSpec> = {
  kain: {
    label: "the batik cloth itself, folded and styled as a flat product sheet",
    guidance:
      "Present the whole batik cloth as the hero product, neatly folded or softly draped so the motif is clearly readable. Do not turn it into a garment.",
  },
  kemeja_panjang: {
    label: "a tailored Indonesian long-sleeve batik button-down shirt",
    guidance:
      "Show one tailored Indonesian long-sleeve collared batik shirt made from the exact fabric: crisp cuffs, clean hem, natural cotton drape, subtle seams and folds. No person inside it.",
  },
  kemeja_pendek: {
    label: "a tailored Indonesian short-sleeve batik button-down shirt",
    guidance:
      "Show one tailored Indonesian short-sleeve collared batik shirt made from the exact fabric, sleeves ending neatly above the elbow, natural cotton drape. No person inside it.",
  },
  outer_modern: {
    label: "a short contemporary open-front Indonesian batik outer jacket",
    guidance:
      "Show one SHORT open-front Indonesian batik outer jacket ending at the hip or upper thigh, with a straight cropped hem clearly above mid-thigh. Relaxed 3/4 sleeves and a clean front lapel. The torso must be visibly shorter than a tunic: never knee-length, calf-length, a long robe, or a dress. Show the full garment alone with no person inside it.",
  },
  tunik_dress: {
    label: "a graceful Indonesian batik tunic dress",
    guidance:
      "Show one elegant knee-length A-line Indonesian batik tunic dress with a mandarin stand collar and tailored 3/4 sleeves, presented as a standalone garment. No person inside it.",
  },
};

export const CATALOG_PRESENTATIONS = Object.keys(PRESENTATIONS) as CatalogPresentation[];

export function isCatalogPresentation(value: string): value is CatalogPresentation {
  return value in PRESENTATIONS;
}

function getImageModel(): string {
  const explicit = process.env.OPENROUTER_IMAGE_MODEL?.trim();
  if (explicit) return explicit;
  return "google/gemini-2.5-flash-image";
}

export function isImageGenConfigured(): boolean {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  return Boolean(key && key.length > 8);
}

export interface ImageGenInput {
  /** Source batik photo as a data URL (data:image/...) or http(s) URL. */
  referenceImage: string;
  presentation: CatalogPresentation;
  channel?: CatalogChannel;
  aspectRatio?: "1:1" | "4:5" | "9:16";
  timeoutMs?: number;
}

export interface ImageGenResult {
  ok: boolean;
  /** Inline image bytes when successful. */
  buffer?: Buffer;
  mimeType?: string;
  model?: string;
  /** Actual billed cost when reported, else an estimate (IDR). */
  costIdr?: number;
  costSource?: "usage.cost" | "estimated";
  latencyMs?: number;
  error?: string;
}

export type CatalogChannel = "instagram" | "tiktok" | "shopee" | "marketplace";

interface ChannelSpec {
  label: string;
  framing: string;
  aspectRatio: "1:1" | "4:5" | "9:16";
}

const CHANNELS: Record<CatalogChannel, ChannelSpec> = {
  instagram: {
    label: "Instagram feed",
    framing: "balanced centered square/portrait framing with clean negative space",
    aspectRatio: "1:1",
  },
  tiktok: {
    label: "TikTok vertical",
    framing: "clean vertical composition with safe top/bottom margins for UI overlays",
    aspectRatio: "9:16",
  },
  shopee: {
    label: "Shopee marketplace",
    framing: "ultra-clean high-clarity catalog framing with neat margins",
    aspectRatio: "1:1",
  },
  marketplace: {
    label: "generic marketplace",
    framing: "clean neutral catalog framing that works across marketplaces",
    aspectRatio: "1:1",
  },
};

export const CATALOG_CHANNELS = Object.keys(CHANNELS) as CatalogChannel[];

export function isCatalogChannel(value: string): value is CatalogChannel {
  return value in CHANNELS;
}

export function channelAspectRatio(channel: CatalogChannel): "1:1" | "4:5" | "9:16" {
  return CHANNELS[channel].aspectRatio;
}

function buildPrompt(presentation: CatalogPresentation, channel: CatalogChannel): string {
  const spec = PRESENTATIONS[presentation];
  const ch = CHANNELS[channel];
  const template = loadCatalogCardPrompt();
  return template
    .replaceAll("{{presentation}}", spec.label)
    .replaceAll("{{presentation_guidance}}", spec.guidance)
    .replaceAll("{{channel_label}}", ch.label)
    .replaceAll("{{channel_framing}}", ch.framing);
}

interface ImagesApiResponse {
  data?: Array<{ b64_json?: string; url?: string; media_type?: string; usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number; cost?: number };
  error?: { message?: string } | string;
}

/**
 * Generates one catalog visual for a batik fabric. Never throws; failures are
 * returned so the bot can fall back to the deterministic "Kain Asli" card.
 */
export async function generateCatalogImage(input: ImageGenInput): Promise<ImageGenResult> {
  const started = Date.now();
  if (!isImageGenConfigured()) {
    return { ok: false, error: "IMAGE_NOT_CONFIGURED", latencyMs: 0 };
  }
  if (!input.referenceImage) {
    return { ok: false, error: "NO_REFERENCE_IMAGE", latencyMs: 0 };
  }

  const model = getImageModel();
  const baseUrl = (process.env.OPENROUTER_BASE_URL?.trim() || "https://openrouter.ai/api/v1").replace(
    /\/$/,
    ""
  );
  const channel = input.channel ?? "instagram";
  const prompt = buildPrompt(input.presentation, channel);

  const body = {
    model,
    prompt,
    aspect_ratio: input.aspectRatio ?? channelAspectRatio(channel),
    n: 1,
    response_format: "b64_json",
    input_references: [
      {
        type: "image_url",
        image_url: { url: input.referenceImage },
      },
    ],
  };

  try {
    const res = await fetch(`${baseUrl}/images`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY?.trim()}`,
          "Content-Type": "application/json",
          "HTTP-Referer":
            process.env.NEXT_PUBLIC_APP_URL || "https://sanggit-wukirsari.vercel.app",
          "X-Title": "SANGGIT Telegram Catalog",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(input.timeoutMs ?? 55_000),
      });

    const json = (await res.json()) as ImagesApiResponse;
    const errMsg =
      typeof json.error === "string" ? json.error : json.error?.message || `HTTP_${res.status}`;

    if (!res.ok || json.error) {
      recordSpan(
        "image.catalog",
        started,
        "error",
        { model, presentation: input.presentation, channel, status: res.status },
        errMsg
      );
      return { ok: false, error: errMsg, model, latencyMs: Date.now() - started };
    }

    const first = json.data?.[0];
    let buffer: Buffer | null = null;
    let mimeType = first?.media_type || "image/png";

    if (first?.b64_json) {
      buffer = Buffer.from(first.b64_json, "base64");
    } else if (first?.url) {
      // Storage available: download promptly (signed URL expires in 24h).
      const dl = await fetch(first.url, { cache: "no-store" });
      if (dl.ok) {
        buffer = Buffer.from(await dl.arrayBuffer());
        mimeType = dl.headers.get("content-type")?.split(";")[0] || mimeType;
      }
    }

    if (!buffer || buffer.length < 1024) {
      recordSpan("image.catalog", started, "error", { model, presentation: input.presentation, channel }, "EMPTY_IMAGE");
      return { ok: false, error: "EMPTY_IMAGE", model, latencyMs: Date.now() - started };
    }

    const usage = first?.usage ?? json.usage;
    const reportedUsd = usage?.cost;
    const costIdr =
      typeof reportedUsd === "number" && reportedUsd > 0
        ? Math.round(reportedUsd * 16_500 * 100) / 100
        : estimateOpenRouterImageCostIdr(
             usage?.prompt_tokens ?? 0,
             usage?.completion_tokens ?? 0,
            model
          );

    recordSpan("image.catalog", started, "ok", {
      model,
      presentation: input.presentation,
      channel,
       tokens_in: usage?.prompt_tokens ?? 0,
       tokens_out: usage?.completion_tokens ?? 0,
      est_cost_idr: costIdr,
      cost_source: typeof reportedUsd === "number" && reportedUsd > 0 ? "usage.cost" : "estimated",
      bytes: buffer.length,
    });

    return {
      ok: true,
      buffer,
      mimeType,
      model,
      costIdr,
      costSource: typeof reportedUsd === "number" && reportedUsd > 0 ? "usage.cost" : "estimated",
      latencyMs: Date.now() - started,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "IMAGE_REQUEST_FAILED";
    recordSpan("image.catalog", started, "error", { model, presentation: input.presentation, channel }, message);
    return { ok: false, error: message, model, latencyMs: Date.now() - started };
  }
}
