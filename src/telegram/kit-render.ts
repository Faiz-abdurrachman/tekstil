import { createCanvas, loadImage, type Image } from "@napi-rs/canvas";
import { buildMarketingKit, formatRupiah, motifDisplayName } from "@/core/marketing-templates";
import type { FabricItem } from "@/core/types";
import { resolveFabricTextureBase64 } from "@/ai/try-on";
import type { CatalogChannel, CatalogPresentation } from "@/ai/openrouter-image";

/**
 * Kit Jualan renderer for the Telegram seller flow.
 *
 * Slide 1 = the real batik cloth photo presented as a clean catalog card.
 * Slides 2–5 = optional AI garment illustrations made from the same cloth.
 *
 * No QR and no AI-generated text: every word (motif, size, price, dye, honesty
 * badge) is drawn deterministically from the approved FabricItem.
 */

export type KitChannel = CatalogChannel;

export const KIT_CHANNELS: KitChannel[] = ["instagram", "tiktok", "shopee", "marketplace"];

export const KIT_CHANNEL_LABELS: Record<KitChannel, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  shopee: "Shopee",
  marketplace: "Marketplace lain",
};

interface ChannelLayout {
  width: number;
  height: number;
  margin: number;
  heroTop: number;
  heroHeight: number;
}

// Reusable ratio 3:4-ish for IG; TikTok is vertical; Shopee and generic are square.
const LAYOUTS: Record<KitChannel, ChannelLayout> = {
  instagram: { width: 1080, height: 1350, margin: 72, heroTop: 150, heroHeight: 830 },
  tiktok: { width: 1080, height: 1920, margin: 72, heroTop: 180, heroHeight: 1240 },
  shopee: { width: 1000, height: 1000, margin: 60, heroTop: 60, heroHeight: 600 },
  marketplace: { width: 1080, height: 1350, margin: 72, heroTop: 150, heroHeight: 830 },
};

const CREAM = "#FFF8EE";
const INK = "#241912";
const ACCENT = "#A97C50";
const MUTED = "#5A4A3F";

export const PRESENTATION_LABELS: Record<CatalogPresentation, string> = {
  kain: "Kain Lembaran",
  kemeja_panjang: "Kemeja Lengan Panjang",
  kemeja_pendek: "Kemeja Lengan Pendek",
  outer_modern: "Outer / Kimono",
  tunik_dress: "Tunik / Dress",
};

export const KIT_GARMENTS = [
  "kemeja_panjang",
  "kemeja_pendek",
  "outer_modern",
  "tunik_dress",
] as const;
export type KitGarment = (typeof KIT_GARMENTS)[number];

type Ctx = ReturnType<ReturnType<typeof createCanvas>["getContext"]>;

function drawCover(ctx: Ctx, img: Image, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function drawContain(ctx: Ctx, img: Image, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = "#F1EDE5";
  ctx.fillRect(x, y, w, h);
  const scale = Math.min(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function wrapLines(ctx: Ctx, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = next;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

async function loadImageOrNull(buffer: Buffer): Promise<Image | null> {
  try {
    return await loadImage(buffer);
  } catch {
    return null;
  }
}

/** Draws one catalog slide for either the cloth (slide 1) or an AI garment (slide 2). */
function drawSlide(
  layout: ChannelLayout,
  hero: Image,
  opts: {
    motif: string;
    productLine: string;
    price: string;
    originalPrice?: string;
    isGarment: boolean;
    presentation: CatalogPresentation;
  }
): Buffer {
  const { width, height, margin, heroTop, heroHeight } = layout;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, width, height);

  // Brand line
  ctx.fillStyle = ACCENT;
  ctx.font = `600 ${Math.round(width * 0.028)}px sans-serif`;
  ctx.fillText("BATIK TULIS ASLI · GIRILOYO", margin, Math.round(heroTop * 0.58));

  // Hero image
  const heroW = width - margin * 2;
  if (opts.isGarment) drawContain(ctx, hero, margin, heroTop, heroW, heroHeight);
  else drawCover(ctx, hero, margin, heroTop, heroW, heroHeight);

  const infoTop = heroTop + heroHeight + Math.round(height * 0.05);
  const maxTextWidth = width - margin * 2;

  ctx.fillStyle = INK;
  ctx.font = `700 ${Math.round(width * 0.05)}px serif`;
  const title = wrapLines(ctx, opts.motif, maxTextWidth, 2);
  let y = infoTop;
  for (const line of title) {
    ctx.fillText(line, margin, y);
    y += Math.round(width * 0.058);
  }

  ctx.font = `400 ${Math.round(width * 0.028)}px sans-serif`;
  ctx.fillStyle = MUTED;
  const sub = wrapLines(ctx, opts.productLine, maxTextWidth, 2);
  y += Math.round(height * 0.008);
  for (const line of sub) {
    ctx.fillText(line, margin, y);
    y += Math.round(width * 0.036);
  }

  ctx.fillStyle = INK;
  ctx.font = `700 ${Math.round(width * 0.05)}px sans-serif`;
  ctx.fillText(`${opts.originalPrice ? "Promo kain" : "Harga kain"}: ${opts.price}`, margin, Math.min(y + Math.round(height * 0.03), height - margin));
  if (opts.originalPrice) {
    ctx.font = `400 ${Math.round(width * 0.023)}px sans-serif`;
    ctx.fillStyle = MUTED;
    ctx.fillText(`Harga awal: ${opts.originalPrice}`, margin, Math.min(y + Math.round(height * 0.057), height - margin * 0.54));
  }

  if (opts.isGarment) {
    ctx.font = `400 ${Math.round(width * 0.021)}px sans-serif`;
    ctx.fillStyle = MUTED;
    ctx.fillText("Simulasi gaya — motif asli ada di slide pertama.", margin, height - margin * 0.45);
  }

  return canvas.toBuffer("image/png");
}

export interface KitResult {
  ok: boolean;
  slides: Array<{ buffer: Buffer; filename: string }>;
  caption?: string;
  error?: string;
}

function channelCaption(fabric: FabricItem, channel: KitChannel, appBaseUrl: string): string {
  const kit = buildMarketingKit(fabric, appBaseUrl);
  const motif = motifDisplayName(fabric);
  const price = formatRupiah(fabric.price_idr);
  const rekaUrl = `${appBaseUrl}/reka/${fabric.id}`;

  switch (channel) {
    case "shopee":
      return `${kit.shopee_title}\n\n${kit.shopee_description}`;
    case "tiktok":
      return [
        `${motif} — batik tulis asli Giriloyo`,
        `${fabric.length_cm}x${fabric.width_cm} cm · ${price}`,
        "",
        "Satu lembar, satu motif. Bisa dijahit jadi kemeja, outer, atau tunik.",
        `Lihat jadi baju 3D: ${rekaUrl}`,
        "",
        kit.hashtags,
      ].join("\n");
    case "marketplace":
      return [
        kit.shopee_title,
        "",
        kit.shopee_description,
      ].join("\n");
    case "instagram":
    default:
      return kit.ig_feed_direct;
  }
}

export async function renderKit(input: {
  fabric: FabricItem;
  channel: KitChannel;
  appBaseUrl: string;
  /** AI garment illustration; when absent the kit is cloth-only (free). */
  heroBuffer?: Buffer;
  presentation?: CatalogPresentation;
  garmentImages?: Partial<Record<KitGarment, Buffer>>;
  promoPercent?: 0 | 5 | 10 | 15;
}): Promise<KitResult> {
  const { fabric, channel, appBaseUrl } = input;
  const promoPercent = input.promoPercent ?? 0;
  const pricedFabric = promoPercent ? { ...fabric, price_idr: Math.round(fabric.price_idr * (100 - promoPercent) / 100) } : fabric;
  const presentation = input.presentation ?? "kain";
  const layout = LAYOUTS[channel];

  const tex = await resolveFabricTextureBase64(fabric.id);
  if (!tex) {
    return { ok: false, slides: [], error: "Foto kain tidak ditemukan untuk kain ini." };
  }
  const clothImg = await loadImageOrNull(Buffer.from(tex.base64, "base64"));
  if (!clothImg) {
    return { ok: false, slides: [], error: "Foto kain tidak dapat dibaca." };
  }

  const motif = motifDisplayName(fabric);
  const price = formatRupiah(pricedFabric.price_idr);
  const originalPrice = promoPercent ? formatRupiah(fabric.price_idr) : undefined;
  const dims = `${fabric.length_cm}x${fabric.width_cm} cm`;
  const dye = fabric.dye_type === "alam" ? "Pewarna alam" : "Pewarna sintetis";
  const base = `${fabric.code}-${channel}`;

  const slides: Array<{ buffer: Buffer; filename: string }> = [];

  slides.push({
    buffer: drawSlide(layout, clothImg, {
      motif,
      productLine: `${dims} · ${dye} · kain lembaran`,
      price,
      originalPrice,
      isGarment: false,
      presentation: "kain",
    }),
    filename: `${base}-1-kain.png`,
  });

  const images: Partial<Record<KitGarment, Buffer>> = input.garmentImages ??
    (presentation !== "kain" && input.heroBuffer ? { [presentation]: input.heroBuffer } : {});
  for (const garment of KIT_GARMENTS) {
    const bytes = images[garment];
    if (!bytes) continue;
    const garmentImg = await loadImageOrNull(bytes);
    if (!garmentImg) return { ok: false, slides: [], error: `Gambar ${PRESENTATION_LABELS[garment]} tidak dapat dibaca.` };
    slides.push({
      buffer: drawSlide(layout, garmentImg, {
        motif,
        productLine: `${PRESENTATION_LABELS[garment]} · ilustrasi dari kain ${fabric.code}`,
        price,
        originalPrice,
        isGarment: true,
        presentation: garment,
      }),
      filename: `${base}-${slides.length + 1}-${garment}.png`,
    });
  }

  return {
    ok: true,
    slides,
    caption: channelCaption(pricedFabric, channel, appBaseUrl),
  };
}
