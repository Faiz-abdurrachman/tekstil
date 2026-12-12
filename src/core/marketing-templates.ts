import type { FabricItem } from "@/core/types";

/**
 * Deterministic marketing caption builder (0% AI).
 * Every line is derived from verified FabricItem fields, so captions can never
 * invent a pakem name, a duration or a dye claim. Used by the Telegram
 * marketing assistant and the /pasar kit page.
 */

export interface MarketingKit {
  ig_feed_story: string;
  ig_feed_direct: string;
  ig_story: string;
  wa_status: string;
  shopee_title: string;
  shopee_description: string;
  hashtags: string;
}

const HASHTAGS =
  "#BatikTulis #BatikGiriloyo #BatikWukirsari #BatikTulisAsli #KainBatik #BatikYogyakarta #OOTDBatik #HandmadeIndonesia";

const SHOPEE_TITLE_MAX = 255;

export function formatRupiah(n: number): string {
  return `Rp${n.toLocaleString("id-ID")}`;
}

export function motifDisplayName(fabric: FabricItem): string {
  const name = fabric.motif_name?.trim() || "";
  const needsConfirmation =
    fabric.motif_status !== "confirmed" ||
    /belum dinamai|menunggu konfirmasi/i.test(name) ||
    name.length === 0;
  if (needsConfirmation) return "Kain Batik Tulis Khas Giriloyo";
  return name;
}

function dyeLabel(fabric: FabricItem): string {
  return fabric.dye_type === "alam" ? "pewarna alam" : "pewarna sintetis";
}

function dims(fabric: FabricItem): string {
  return `${fabric.length_cm} × ${fabric.width_cm} cm`;
}

export function buildMarketingKit(fabric: FabricItem, appBaseUrl: string): MarketingKit {
  const motif = motifDisplayName(fabric);
  const dimsLabel = dims(fabric);
  const price = formatRupiah(fabric.price_idr);
  const rekaUrl = `${appBaseUrl}/reka/${fabric.id}`;
  const kitUrl = `${appBaseUrl}/pasar/${fabric.id}`;
  const dye = dyeLabel(fabric);

  const storyBody =
    fabric.story_id?.trim() ||
    `Kain batik tulis tangan asli dari Giriloyo, Wukirsari, Bantul. Satu lembar, satu motif, dibuat dengan canting oleh perajin desa.`;

  const ig_feed_story = [
    storyBody,
    ``,
    `${motif} · ${dimsLabel} · ${dye[0].toUpperCase()}${dye.slice(1)}`,
    `Harga ${price} (kain lembaran, siap dijahit atau dikoleksi).`,
    ``,
    `Lihat jadinya sebagai kemeja atau outer dalam 3D 360°, lalu cek kecukupan kain bersama penjahit desa:`,
    rekaUrl,
    ``,
    `Pesan langsung lewat WhatsApp galeri. Satu lembar, satu karya, tidak diproduksi massal.`,
    HASHTAGS,
  ].join("\n");

  const ig_feed_direct = [
    `Batik tulis asli Giriloyo — ${motif}`,
    `${dimsLabel} · ${dye[0].toUpperCase()}${dye.slice(1)} · ${price}`,
    ``,
    `Tulis tangan, bukan printing. Bisa langsung dijahit jadi kemeja, outer, atau tunik.`,
    `Cek pratinjau baju 3D dan kecukupan kain: ${rekaUrl}`,
    ``,
    `Stok satu lembar. Hubungi galeri untuk memesan.`,
    HASHTAGS,
  ].join("\n");

  const ig_story = [
    `${motif} — batik tulis asli Giriloyo`,
    `${dimsLabel} · ${price}`,
    `Yuk, lihat baju 3D-nya: ${rekaUrl}`,
  ].join("\n");

  const wa_status = `${motif} (${dimsLabel}) ${price} — batik tulis asli Giriloyo. Lihat baju 3D-nya: ${rekaUrl}`;

  const shopee_title = `${motif} - Batik Tulis Asli Giriloyo - Kain Lembaran ${dimsLabel} - ${dye[0].toUpperCase()}${dye.slice(1)} - Handmade Bantul`.slice(
    0,
    SHOPEE_TITLE_MAX
  );

  const dyeNote =
    fabric.dye_type === "alam"
      ? "Catatan: warna dapat sedikit berbeda karena pencahayaan foto dan karakter alami pewarna alam."
      : "Catatan: warna dapat sedikit berbeda karena pencahayaan foto dan kalibrasi layar perangkat.";

  const shopee_description = [
    `${motif}`,
    `Batik tulis tangan asli dari Kampung Batik Giriloyo, Kalurahan Wukirsari, Bantul, Yogyakarta.`,
    ``,
    `Spesifikasi:`,
    `- Ukuran kain: ${dimsLabel}`,
    `- Harga: ${price}`,
    `- Pewarna: ${dye}`,
    `- Proses: ditulis manual dengan canting oleh perajin desa`,
    `- Kain lembaran (belum dijahit), satu lembar, satu motif unik`,
    ``,
    `Keunggulan batik tulis asli:`,
    `- Guratan canting tampak dari dua sisi kain (bolak-balik)`,
    `- Motif tidak berulang sempurna seperti batik printing pabrik`,
    `- Mendukung langsung perajin batik tulis perempuan Wukirsari`,
    ``,
    `Cek pratinjau baju 3D dan kecukupan kain sebelum memesan: ${rekaUrl}`,
    `Butuh dijahit? Penjahit mitra desa bisa mengerjakannya. Detail kit: ${kitUrl}`,
    ``,
    dyeNote,
    HASHTAGS,
  ].join("\n");

  return {
    ig_feed_story,
    ig_feed_direct,
    ig_story,
    wa_status,
    shopee_title,
    shopee_description,
    hashtags: HASHTAGS,
  };
}
