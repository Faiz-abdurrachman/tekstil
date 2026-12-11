import { generateCatalogImage, isImageGenConfigured } from "@/ai/openrouter-image";
import { resolveFabricTextureBase64 } from "@/ai/try-on";
import type { FabricItem } from "@/core/types";
import { getAppBaseUrl } from "@/lib/app-url";
import {
  addImageSpend,
  getImageBudgetRemainingIdr,
  hashImage,
  makeCacheKey,
  readCatalogImage,
  writeCatalogImage,
} from "./catalog-cache";
import {
  KIT_GARMENTS,
  PRESENTATION_LABELS,
  renderKit,
  type KitChannel,
  type KitGarment,
  type KitResult,
} from "./kit-render";

export interface KitMetrics {
  elapsedMs: number;
  generationMs: Partial<Record<KitGarment, number>>;
  costIdr: number;
  costSources: string[];
  cached: KitGarment[];
  model: string;
}

export type FullKitResult =
  | { ok: true; kit: KitResult; metrics: KitMetrics }
  | { ok: false; error: string; metrics: KitMetrics };

/** One paid image per cut, shared across all card sizes and subsequent requests. */
export async function buildFullKit(
  fabric: FabricItem,
  channel: KitChannel,
  chatId: number,
  onProgress?: (message: string) => Promise<void>,
  promoPercent: 0 | 5 | 10 | 15 = 0
): Promise<FullKitResult> {
  const started = Date.now();
  const model = process.env.OPENROUTER_IMAGE_MODEL?.trim() || "google/gemini-2.5-flash-image";
  const metrics: KitMetrics = {
    elapsedMs: 0,
    generationMs: {},
    costIdr: 0,
    costSources: [],
    cached: [],
    model,
  };
  const fail = (error: string): FullKitResult => {
    metrics.elapsedMs = Date.now() - started;
    return { ok: false, error, metrics };
  };

  const tex = await resolveFabricTextureBase64(fabric.id);
  if (!tex) return fail("Foto kain tidak tersedia. Mohon unggah kembali.");
  const source = `data:${tex.mimeType};base64,${tex.base64}`;
  const imageHash = hashImage(tex.base64);
  const garmentImages: Partial<Record<KitGarment, Buffer>> = {};

  for (const garment of KIT_GARMENTS) {
    const cacheKey = makeCacheKey({ fabricId: fabric.id, imageHash, presentation: garment, model });
    const cached = await readCatalogImage(cacheKey);
    if (cached) {
      garmentImages[garment] = cached.buffer;
      metrics.cached.push(garment);
      continue;
    }
    if (!isImageGenConfigured()) {
      return fail("Generator foto AI belum dikonfigurasi. Foto yang sudah tersimpan tetap bisa diunduh.");
    }
    if (getImageBudgetRemainingIdr(chatId) <= 0) {
      return fail(`Batas biaya gambar harian tercapai. ${metrics.cached.length} gambar tersimpan tetap dapat dipakai nanti.`);
    }
    if (onProgress) {
      await onProgress(`Membuat foto ${PRESENTATION_LABELS[garment]} (${KIT_GARMENTS.indexOf(garment) + 1}/4)…`);
    }
    const result = await generateCatalogImage({
      referenceImage: source,
      presentation: garment,
      channel: "instagram",
      aspectRatio: "4:5",
    });
    metrics.generationMs[garment] = result.latencyMs ?? 0;
    if (!result.ok || !result.buffer) {
      return fail(`Foto ${PRESENTATION_LABELS[garment]} gagal dibuat (${result.error ?? "tidak diketahui"}). Ketuk Coba Lagi; foto yang sudah jadi tidak dibuat ulang.`);
    }
    metrics.costIdr += result.costIdr ?? 0;
    metrics.costSources.push(result.costSource ?? "estimated");
    addImageSpend(chatId, result.costIdr ?? 0);
    try {
      await writeCatalogImage(cacheKey, { buffer: result.buffer, mimeType: result.mimeType || "image/png" });
    } catch {
      return fail(`Foto ${PRESENTATION_LABELS[garment]} jadi, tetapi gagal disimpan. Coba lagi setelah penyimpanan pulih (panggilan ini mungkin sudah dikenakan biaya).`);
    }
    garmentImages[garment] = result.buffer;
  }

  const kit = await renderKit({ fabric, channel, appBaseUrl: getAppBaseUrl(), garmentImages, promoPercent });
  if (!kit.ok || kit.slides.length !== 5) return fail(kit.error || "Lima kartu gagal disusun.");
  metrics.elapsedMs = Date.now() - started;
  return { ok: true, kit, metrics };
}

/** Reframe/download an existing kit without triggering a new billable call. */
export async function renderSavedKit(fabric: FabricItem, channel: KitChannel, promoPercent: 0 | 5 | 10 | 15 = 0): Promise<KitResult> {
  const model = process.env.OPENROUTER_IMAGE_MODEL?.trim() || "google/gemini-2.5-flash-image";
  const tex = await resolveFabricTextureBase64(fabric.id);
  if (!tex) return { ok: false, slides: [], error: "Foto kain tidak tersedia." };
  const imageHash = hashImage(tex.base64);
  const garmentImages: Partial<Record<KitGarment, Buffer>> = {};
  for (const garment of KIT_GARMENTS) {
    const key = makeCacheKey({ fabricId: fabric.id, imageHash, presentation: garment, model });
    const cached = await readCatalogImage(key);
    if (!cached) {
      return {
        ok: false,
        slides: [],
        error: `Foto ${PRESENTATION_LABELS[garment]} belum tersimpan. Ketuk Buat Kit Jualan dahulu.`,
      };
    }
    garmentImages[garment] = cached.buffer;
  }
  return renderKit({ fabric, channel, appBaseUrl: getAppBaseUrl(), garmentImages, promoPercent });
}
