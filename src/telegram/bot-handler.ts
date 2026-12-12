import fs from "fs";
import path from "path";
import { analyzeFabricWithGemini } from "@/ai/analyze-fabric";
import { isLlmConfigured } from "@/ai/llm-client";
import {
  generateCatalogImage,
  isCatalogChannel,
  isCatalogPresentation,
  isImageGenConfigured,
  type CatalogPresentation,
} from "@/ai/openrouter-image";
import { runInTrace, summarizeSpans, traceSpan } from "@/ai/observability";
import { resolveFabricTextureBase64 } from "@/ai/try-on";
import { runMarketingAgent } from "@/telegram/agent/agent";
import { buildFullKit, renderSavedKit } from "@/telegram/kit-service";
import {
  KIT_CHANNEL_LABELS,
  KIT_CHANNELS,
  PRESENTATION_LABELS,
  renderKit,
  type KitChannel,
} from "@/telegram/kit-render";
import {
  addImageSpend,
  getImageBudgetRemainingIdr,
  hashImage,
  makeCacheKey,
  readCachedImage,
  writeCachedImage,
} from "@/telegram/catalog-cache";
import { calculateFabricCutting, MODEL_LABELS } from "@/core/cutting-engine";
import { buildMarketingKit, motifDisplayName } from "@/core/marketing-templates";
import type { FabricItem, GarmentModelType, GarmentSizeCode } from "@/core/types";
import { SAMPLE_ARTISAN_GROUPS } from "@/data/sample-partners";
import { getAppBaseUrl, getPublicLinkReadiness } from "@/lib/app-url";
import { FABRIC_ID_REGEX, generateSafeId } from "@/lib/security";
import { isVercelBlobEnabled, listAllFabrics, getFabricById, saveFabric } from "@/lib/storage";
import { parseCekCommand, parseEditReply, parseFabricCaption } from "./caption-parser";
import { claimUpdate } from "./update-dedup";
import {
  deleteDraft,
  getDraftById,
  getEditingDraftForChat,
  putDraft,
  type TelegramFabricDraft,
  updateDraft,
} from "./draft-store";
import {
  isAllowedAdminChat,
  tgAnswerCallbackQuery,
  tgDownloadPhotoAsDataUrl,
  tgSendMediaGroupBuffers,
  tgSendDocumentBuffer,
  tgSendMessage,
  tgSendPhotoBuffer,
  type TelegramInlineButton,
  type TelegramUpdate,
} from "./telegram-api";

function formatRp(n: number): string {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

type PromoPercent = 0 | 5 | 10 | 15;
const PROMO_OPTIONS: PromoPercent[] = [0, 5, 10, 15];

function parsePromo(value: string | undefined): PromoPercent | null {
  const n = Number(value ?? "0");
  return PROMO_OPTIONS.find((option) => option === n) ?? null;
}

function promoFabric(fabric: FabricItem, percent: PromoPercent): FabricItem {
  return percent === 0 ? fabric : { ...fabric, price_idr: Math.round(fabric.price_idr * (100 - percent) / 100) };
}

function persistUploadedImage(id: string, dataUrl: string): string {
  // When cloud storage is enabled, keep the data URL so saveFabric() uploads it
  // to Vercel Blob. Writing to public/uploads/ would be ephemeral on serverless
  // and the catalog/3D page could not load the buyer-facing photo.
  if (isVercelBlobEnabled()) return dataUrl;
  try {
    if (!FABRIC_ID_REGEX.test(id)) return dataUrl;
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
    if (!match) return dataUrl;
    const ext = match[1].toLowerCase() === "png" ? "png" : "jpg";
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    const fileName = `tg_${id}.${ext}`;
    fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(match[2], "base64"));
    return `/uploads/${fileName}`;
  } catch {
    // Fallback cleanly to data URL on read-only serverless filesystems
    return dataUrl;
  }
}

function buildReviewSummary(d: TelegramFabricDraft): {
  text: string;
  keyboard: TelegramInlineButton[][];
} {
  const motifLine =
    d.motif_status === "confirmed"
      ? `Nama Motif: ${d.motif_name} (Terkonfirmasi)`
        : `Nama Motif: ${d.motif_name}\nNama belum pasti? Konfirmasi ke pembatik sebelum mengisi nama khusus.`;

  const text = [
    `Periksa data kain sebelum terbit`,
    `--------------------------------`,
    motifLine,
    `Ukuran: ${d.length_cm} x ${d.width_cm} cm`,
    `Harga kain lembaran: ${formatRp(d.price_idr)} (periksa sebelum terbit)`,
    `Pewarna: ${d.dye_type === "alam" ? "Pewarna Alam" : "Pewarna Sintetis"}`,
    d.metadata_missing ? "Ukuran, harga, dan pewarna di atas adalah nilai awal, bukan hasil analisis foto. Cek kain asli dan koreksi dengan tombol jika berbeda." : "",
    d.used_fallback ? `Cerita otomatis belum tersedia; cek foto dan data kain.` : ``,
    ``,
    `Pastikan harga dan ukuran benar sebelum tautan 3D dibagikan.`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const altLength = d.length_cm === 250 ? 225 : 250;
  const keyboard: TelegramInlineButton[][] = [
    [{ text: "✅ Sudah Benar, Terbitkan", callback_data: `approve:${d.draft_id}` }],
    [
      { text: "✏️ Nama / Ukuran Khusus", callback_data: `edit:${d.draft_id}` },
      { text: `Ubah ke ${altLength}x${d.width_cm} cm`, callback_data: `dim:${altLength}:${d.draft_id}` },
    ],
    [
      { text: "Harga -Rp 50.000", callback_data: `dprice:-50000:${d.draft_id}` },
      { text: "Harga +Rp 50.000", callback_data: `dprice:50000:${d.draft_id}` },
    ],
    [
      { text: "Harga -Rp 100.000", callback_data: `dprice:-100000:${d.draft_id}` },
      { text: "Harga +Rp 100.000", callback_data: `dprice:100000:${d.draft_id}` },
    ],
    [{ text: `Pewarna: ganti ke ${d.dye_type === "alam" ? "sintetis" : "alam"}`, callback_data: `ddye:${d.draft_id}` }],
    [105, 110, 115].map((width) => ({ text: `Lebar ${width}`, callback_data: `dwidth:${width}:${d.draft_id}` })),
    [{ text: "Batal / Foto Ulang", callback_data: `cancel:${d.draft_id}` }],
  ];

  return { text, keyboard };
}

/**
 * Persistent main menu. Designed for non-technical gallery staff: everything
 * reachable by tapping, no commands or codes to memorize.
 */
function mainMenuKeyboard(): TelegramInlineButton[][] {
  return [
    [{ text: "📸 Tambah Kain", callback_data: "menu:upload" }],
    [{ text: "🧵 Pilih Kain Saya", callback_data: "menu:katalog:0" }],
    [{ text: "📏 Cek Kain untuk Jahit", callback_data: "menu:cutting" }],
    [{ text: "ℹ️ Bantuan", callback_data: "menu:help" }],
  ];
}

async function sendMainMenu(chatId: number): Promise<void> {
  const lines = [
    "Selamat datang di Bot SANGGIT 🌿",
    "Batik Tulis Giriloyo · Wukirsari",
    "",
    "Kirim foto kain → periksa data → terbitkan.",
    "Lalu buat 5 gambar jualan dan bagikan tautan baju 3D ke pembeli.",
  ];
  await tgSendMessage(chatId, lines.join("\n"), mainMenuKeyboard());
}

async function handleHelpCommand(chatId: number): Promise<void> {
  await sendMainMenu(chatId);
  if (isAllowedAdminChat(chatId)) {
    await tgSendMessage(
      chatId,
      `ID Chat ini: ${chatId}\n` +
        `Ketuk tombol di atas untuk mulai. Anda tidak perlu mengetik kode kain.`
    );
  }
}

// --- Catalog carousel (one fabric per screen, photo inline) -----------------

const CATALOG_PAGE_SIZE = 1;

function catalogKeyboard(index: number, total: number, fabricId: string): TelegramInlineButton[][] {
  const prev = (index - 1 + total) % total;
  const next = (index + 1) % total;
  const nav: TelegramInlineButton[] = [];
  if (total > 1) {
    nav.push({ text: "⬅️", callback_data: `menu:katalog:${prev}` });
    nav.push({ text: `${index + 1}/${total}`, callback_data: "menu:noop" });
    nav.push({ text: "➡️", callback_data: `menu:katalog:${next}` });
  }
  const rows: TelegramInlineButton[][] = [];
  if (nav.length > 0) rows.push(nav);
  rows.push([{ text: "🎨 Buat Kit Jualan (5 gambar)", callback_data: `kit:${fabricId}` }]);
  rows.push([{ text: "✏️ Koreksi Harga Awal", callback_data: `pprice:0:${fabricId}` }]);
  rows.push([
    { text: "🧵 Lihat Baju 3D", callback_data: `kit_3d:${fabricId}` },
    { text: "🏠 Menu Utama", callback_data: "menu:home" },
  ]);
  return rows;
}

async function sendCatalogCard(chatId: number, index: number): Promise<void> {
  const all = await listAllFabrics();
  if (all.length === 0) {
    await tgSendMessage(chatId, "Belum ada kain di galeri. Mari unggah kain pertama.", mainMenuKeyboard());
    return;
  }
  const total = all.length;
  const safeIndex = ((index % total) + total) % total;
  // Work backwards from the newest fabric so the first card is the latest upload.
  const fabric = all[Math.min(safeIndex, total - 1)];
  const tex = await resolveFabricTextureBase64(fabric.id);
  const caption = [
    `${motifDisplayName(fabric)} (${fabric.code})`,
    `${fabric.length_cm}x${fabric.width_cm} cm · ${formatRp(fabric.price_idr)}`,
    fabric.motif_status === "confirmed" ? "" : "Motif belum dikonfirmasi pembatik.",
  ]
    .filter(Boolean)
    .join("\n");

  const keyboard = catalogKeyboard(safeIndex, total, fabric.id);
  if (tex) {
    const buffer = Buffer.from(tex.base64, "base64");
    const res = await tgSendPhotoBuffer(chatId, buffer, `${fabric.code}.jpg`, caption, keyboard);
    if (res.ok) return;
  }
  // Photo-less fabrics: still offer the controls via text.
  await tgSendMessage(chatId, caption, keyboard);
}

async function sendCuttingCatalog(chatId: number, index: number): Promise<void> {
  const fabrics = await listAllFabrics();
  if (!fabrics.length) {
    await tgSendMessage(chatId, "Belum ada kain. Kirim foto kain terlebih dahulu.", mainMenuKeyboard());
    return;
  }
  const i = ((index % fabrics.length) + fabrics.length) % fabrics.length;
  const fabric = fabrics[i];
  const tex = await resolveFabricTextureBase64(fabric.id);
  const buttons: TelegramInlineButton[][] = [
    [{ text: "✅ Cek Kain Ini", callback_data: `cut:model:${fabric.id}` }],
    ...(fabrics.length > 1 ? [[
      { text: "⬅️ Kain Sebelumnya", callback_data: `cut:page:${(i - 1 + fabrics.length) % fabrics.length}` },
      { text: "Kain Berikutnya ➡️", callback_data: `cut:page:${(i + 1) % fabrics.length}` },
    ]] : []),
    [{ text: "🏠 Menu Utama", callback_data: "menu:home" }],
  ];
  const caption = `Pilih kain untuk cek jahit (${i + 1}/${fabrics.length}):\n${motifDisplayName(fabric)} · ${fabric.length_cm}x${fabric.width_cm} cm`;
  if (tex) {
    const sent = await tgSendPhotoBuffer(chatId, Buffer.from(tex.base64, "base64"), `${fabric.code}.jpg`, caption, buttons);
    if (sent.ok) return;
  }
  await tgSendMessage(chatId, caption, buttons);
}

async function handleKatalogCommand(chatId: number): Promise<void> {
  await sendCatalogCard(chatId, 0);
}

// --- Kit builder: channel → garment → 2-slide kit -------------------------

const AI_GARMENTS: Array<{ id: CatalogPresentation; label: string }> = [
  { id: "kemeja_panjang", label: "👔 Kemeja" },
  { id: "tunik_dress", label: "👗 Baju Wanita" },
];

function channelKeyboard(fabricId: string): TelegramInlineButton[][] {
  const rows: TelegramInlineButton[][] = KIT_CHANNELS.map((ch) => [
    { text: KIT_CHANNEL_LABELS[ch], callback_data: `kch:${ch}:${fabricId}` },
  ]);
  rows.push([{ text: "🏠 Menu Utama", callback_data: "menu:home" }]);
  return rows;
}

function garmentKeyboard(channel: KitChannel, fabricId: string): TelegramInlineButton[][] {
  const aiEnabled = isImageGenConfigured();
  const rows: TelegramInlineButton[][] = [
    [{ text: "🧵 Kain Asli saja (gratis)", callback_data: `kgen:${channel}:kain:${fabricId}` }],
  ];
  for (const g of AI_GARMENTS) {
    rows.push([
      {
        text: `${g.label}${aiEnabled ? "" : " (AI belum aktif)"}`,
        callback_data: aiEnabled ? `kgen:${channel}:${g.id}:${fabricId}` : "menu:noop",
      },
    ]);
  }
  rows.push([{ text: "🔙 Ganti Platform", callback_data: `kit:${fabricId}` }]);
  return rows;
}

async function sendChannelPicker(chatId: number, fabric: FabricItem): Promise<void> {
  const lines = [
    `Buat Kit Jualan — ${motifDisplayName(fabric)} (${fabric.code})`,
    `${fabric.length_cm}x${fabric.width_cm} cm · ${formatRp(fabric.price_idr)}`,
    "",
    "Pilih platform tujuan.",
    "Satu kit berisi gambar beberapa slide + caption siap-pakai.",
  ];
  await tgSendMessage(chatId, lines.join("\n"), channelKeyboard(fabric.id));
}

async function sendGarmentPicker(
  chatId: number,
  fabric: FabricItem,
  channel: KitChannel
): Promise<void> {
  const lines = [
    `Kit ${KIT_CHANNEL_LABELS[channel]} — ${motifDisplayName(fabric)}`,
    "",
    "Slide 1 selalu foto kain asli.",
    "Kain Asli saja = 1 slide (gratis).",
    isImageGenConfigured()
      ? "Kemeja / Baju Wanita = 2 slide, slide kedua ilustrasi AI dari kain ini."
      : "Ilustrasi AI belum aktif; Kain Asli tetap bisa dibuat.",
  ];
  await tgSendMessage(chatId, lines.join("\n"), garmentKeyboard(channel, fabric.id));
}

async function renderAndSendKit(
  chatId: number,
  fabric: FabricItem,
  channel: KitChannel,
  presentation: CatalogPresentation,
  opts: { forceRegenerate?: boolean } = {}
): Promise<void> {
  const baseUrl = getAppBaseUrl();
  let heroBuffer: Buffer | undefined;
  let aiNote: string | undefined;

  if (presentation !== "kain") {
    if (!isImageGenConfigured()) {
      await tgSendMessage(
        chatId,
        "Ilustrasi AI belum aktif di server. Pilih Kain Asli (gratis, motif persis).",
        garmentKeyboard(channel, fabric.id)
      );
      return;
    }

    const tex = await resolveFabricTextureBase64(fabric.id);
    if (!tex) {
      await tgSendMessage(chatId, "Foto kain tidak ditemukan. Pilih Kain Asli atau unggah ulang.");
      return;
    }
    const sourceDataUrl = `data:${tex.mimeType};base64,${tex.base64}`;
    const model = process.env.OPENROUTER_IMAGE_MODEL?.trim() || "google/gemini-2.5-flash-image";
    // Channel is intentionally NOT part of the key: one illustration is reused
    // across Instagram/TikTok/Shopee and cropped to each card by the renderer.
    const cacheKey = makeCacheKey({
      fabricId: fabric.id,
      imageHash: hashImage(tex.base64),
      presentation,
      model,
    });

    const cached = opts.forceRegenerate ? null : readCachedImage(cacheKey);
    if (!cached && getImageBudgetRemainingIdr(chatId) <= 0) {
      await tgSendMessage(
        chatId,
        "Batas biaya ilustrasi AI harian untuk chat ini sudah tercapai. Kain Asli tetap bisa dibuat gratis; coba lagi besok.",
        garmentKeyboard(channel, fabric.id)
      );
      return;
    }
    if (cached) {
      heroBuffer = cached.buffer;
      aiNote = "Memakai ilustrasi tersimpan (tanpa biaya baru).";
    } else {
      await tgSendMessage(
        chatId,
        `Membuat ilustrasi ${PRESENTATION_LABELS[presentation]} dari foto kain... (sekitar 10-30 detik)`
      );
      const gen = await generateCatalogImage({
        referenceImage: sourceDataUrl,
        presentation,
        channel,
        aspectRatio: "1:1",
      });
      if (!gen.ok || !gen.buffer) {
        await tgSendMessage(
          chatId,
          `Ilustrasi AI gagal (${gen.error ?? "tidak diketahui"}). Anda tetap bisa memakai Kain Asli.`,
          garmentKeyboard(channel, fabric.id)
        );
        return;
      }
      heroBuffer = gen.buffer;
      writeCachedImage(cacheKey, { buffer: gen.buffer, mimeType: gen.mimeType || "image/png" });
      addImageSpend(chatId, gen.costIdr ?? 0);
      aiNote = `Biaya ilustrasi ± Rp ${Math.round(gen.costIdr ?? 0).toLocaleString("id-ID")} (${gen.costSource ?? "estimasi"}).`;
    }
  }

  const kit = await renderKit({ fabric, channel, appBaseUrl: baseUrl, heroBuffer, presentation });
  if (!kit.ok || kit.slides.length === 0) {
    await tgSendMessage(chatId, kit.error || "Gagal membuat kit. Coba lagi.", mainMenuKeyboard());
    return;
  }

  const header = [
    `Kit ${KIT_CHANNEL_LABELS[channel]} — ${fabric.code}`,
    presentation === "kain" ? "" : `(${PRESENTATION_LABELS[presentation]})`,
  ]
    .filter(Boolean)
    .join(" ");

  if (kit.slides.length > 1) {
    const sent = await tgSendMediaGroupBuffers(
      chatId,
      kit.slides.map((slide, i) => ({
        buffer: slide.buffer,
        filename: slide.filename,
        caption: i === 0 ? header : undefined,
      }))
    );
    if (!sent.ok) {
      await tgSendMessage(chatId, `Album gagal dikirim (${sent.description || "tidak diketahui"}). Coba lagi; gambar AI sudah tersimpan.`);
      return;
    }
  } else {
    const s0 = kit.slides[0];
    const res = await tgSendPhotoBuffer(chatId, s0.buffer, s0.filename, header);
    if (!res.ok) {
      await tgSendMessage(chatId, `Gambar gagal dikirim (${res.description || "tidak diketahui"}). Coba lagi.`);
      return;
    }
  }

  if (kit.caption) {
    await tgSendMessage(
      chatId,
      `Caption ${KIT_CHANNEL_LABELS[channel]} (tekan lama untuk salin):\n\n${kit.caption.slice(0, 3600)}`
    );
  }
  if (aiNote) await tgSendMessage(chatId, aiNote);

  const followup: TelegramInlineButton[][] = [];
  if (presentation !== "kain") {
    followup.push([
      { text: "🔁 Coba Ilustrasi Lagi", callback_data: `kregen:${channel}:${presentation}:${fabric.id}` },
    ]);
  }
  followup.push([{ text: "👔 Ganti Baju", callback_data: `kch:${channel}:${fabric.id}` }]);
  followup.push([{ text: "🛍️ Ganti Platform", callback_data: `kit:${fabric.id}` }]);
  followup.push([{ text: "🏠 Menu Utama", callback_data: "menu:home" }]);
  await tgSendMessage(chatId, "Kit selesai. Mau buat lagi?", followup);
}

const activeFullKits = new Set<string>();

function fullKitKeyboard(fabricId: string, promo: PromoPercent): TelegramInlineButton[][] {
  return [
    [{ text: "📥 Unduh 5 PNG kualitas penuh", callback_data: `kfiles:${fabricId}:${promo}` }],
    [
      { text: "📱 Story / TikTok", callback_data: `kfmt:tiktok:${fabricId}:${promo}` },
      { text: "🛒 Marketplace", callback_data: `kfmt:shopee:${fabricId}:${promo}` },
    ],
    [{ text: "🏷️ Ganti Harga Promo", callback_data: `kit:${fabricId}` }],
    [{ text: "🌐 Link Baju 3D", callback_data: `kit_3d:${fabricId}` }],
    [{ text: "🏠 Menu Utama", callback_data: "menu:home" }],
  ];
}

async function sendFullKitAlbum(chatId: number, fabric: FabricItem, channel: KitChannel, promo: PromoPercent): Promise<boolean> {
  const kit = await renderSavedKit(fabric, channel, promo);
  if (!kit.ok || kit.slides.length !== 5) {
    await tgSendMessage(chatId, kit.error || "Lima gambar belum tersedia. Ketuk Buat Kit Jualan dahulu.");
    return false;
  }
  const sent = await tgSendMediaGroupBuffers(chatId, kit.slides.map((slide, i) => ({
    buffer: slide.buffer,
    filename: slide.filename,
    caption: i === 0 ? `Kit Jualan ${fabric.code} · ${KIT_CHANNEL_LABELS[channel]} · 1/5 kain asli, 2–5 ilustrasi AI` : undefined,
  })));
  if (!sent.ok) {
    await tgSendMessage(chatId, `Album gagal dikirim oleh Telegram (${sent.description || "tidak diketahui"}). Gambar tersimpan; ketuk format lagi untuk mengirim ulang.`, fullKitKeyboard(fabric.id, promo));
    return false;
  }
  return true;
}

async function sendFullKitCaptions(chatId: number, fabric: FabricItem, promo: PromoPercent): Promise<void> {
  const baseUrl = getAppBaseUrl();
  const ready = getPublicLinkReadiness().ready;
  const priced = promoFabric(fabric, promo);
  const captions = buildMarketingKit(priced, baseUrl);
  const tiktok = `Batik tulis Giriloyo · ${motifDisplayName(fabric)}\nHarga kain${promo ? " promo" : ""}: ${formatRp(priced.price_idr)}\nLihat 4 model baju 3D: ${baseUrl}/reka/${fabric.id}\n${captions.hashtags}`;
  const shareable = (text: string) => ready
    ? text
    : text.replaceAll(`${baseUrl}/reka/${fabric.id}`, "[tautan 3D belum publik]")
        .replaceAll(`${baseUrl}/pasar/${fabric.id}`, "[tautan kit belum publik]");
  for (const [label, text] of [
    ["Instagram", captions.ig_feed_direct],
    ["TikTok", tiktok],
    ["Status WhatsApp", captions.wa_status],
    ["Judul Shopee", captions.shopee_title],
    ["Deskripsi Shopee / Marketplace", captions.shopee_description],
  ]) {
    await tgSendMessage(chatId, `${label} — tekan lama untuk salin:\n\n${promo ? `Promo kain ${promo}%: ${formatRp(priced.price_idr)} (harga awal ${formatRp(fabric.price_idr)}). Foto baju simulasi gaya.\n\n` : ""}${shareable(text)}`);
  }
}

async function createAndSendFullKit(chatId: number, fabric: FabricItem, channel: KitChannel = "instagram", promo: PromoPercent = 0): Promise<void> {
  if (process.env.VERCEL) {
    await tgSendMessage(chatId, "Kit 5 gambar sedang menunggu bot pekerja aktif. Halaman 3D sudah bisa dibuka; coba lagi setelah bot dipindahkan ke layanan yang selalu menyala.");
    return;
  }
  if (activeFullKits.has(fabric.id)) {
    await tgSendMessage(chatId, "Kit kain ini sedang dibuat. Hasilnya akan dikirim ke chat ini.");
    return;
  }
  activeFullKits.add(fabric.id);
  try {
    const started = Date.now();
    const baseUrl = getAppBaseUrl();
    await tgSendMessage(chatId, `Menyiapkan 5 gambar untuk ${fabric.code}: foto kain asli + 4 ilustrasi baju. Boleh tinggalkan chat; hasilnya akan dikirim di sini.\n${baseUrl.startsWith("https://") ? `Halaman 3D pembeli: ${baseUrl}/reka/${fabric.id}` : "Halaman 3D belum bisa dibagikan sampai web publik tersambung."}`);
    const result = await buildFullKit(fabric, channel, chatId, async (message) => {
      await tgSendMessage(chatId, message);
    }, promo);
    if (!result.ok) {
      await tgSendMessage(chatId, `${result.error}\nWaktu ${Math.round(result.metrics.elapsedMs / 1000)} dtk · biaya panggilan sesi ini Rp ${Math.round(result.metrics.costIdr).toLocaleString("id-ID")} (${result.metrics.costSources.includes("estimated") ? "estimasi" : "laporan penyedia"}).`, [
        [{ text: "🔁 Coba Lagi", callback_data: `kapply:${promo}:${fabric.id}` }],
        [{ text: "🌐 Lihat 3D", callback_data: `kit_3d:${fabric.id}` }],
      ]);
      return;
    }
    const delivered = await sendFullKitAlbum(chatId, fabric, channel, promo);
    if (!delivered) return;
    const albumElapsedMs = Date.now() - started;
    await sendFullKitCaptions(chatId, fabric, promo);
    const { metrics } = result;
    const times = Object.entries(metrics.generationMs).map(([garment, ms]) => `${PRESENTATION_LABELS[garment as CatalogPresentation]}: ${(ms / 1000).toFixed(1)} dtk`);
    await tgSendMessage(chatId, `Kit siap. Waktu hingga album terkirim ${(albumElapsedMs / 1000).toFixed(1)} dtk · pembuatan kartu ${(metrics.elapsedMs / 1000).toFixed(1)} dtk${times.length ? `\n${times.join(" · ")}` : ""}\nBiaya gambar baru Rp ${Math.round(metrics.costIdr).toLocaleString("id-ID")} (${metrics.costSources.length === 0 ? "semua dari cache" : metrics.costSources.every((s) => s === "usage.cost") ? "dilaporkan penyedia" : "sebagian estimasi"}).\nGambar tersimpan: ${metrics.cached.length}/4 tanpa biaya baru. Harga di kartu adalah harga ${promo ? `promo ${formatRp(promoFabric(fabric, promo).price_idr)} (awal ${formatRp(fabric.price_idr)})` : "awal"} kain lembaran, bukan harga baju jadi. Harga web tetap harga awal. Foto baju hanya ilustrasi; cek kecukupan kain di web sebelum menjanjikan jahitan.`, fullKitKeyboard(fabric.id, promo));
  } finally {
    activeFullKits.delete(fabric.id);
  }
}

async function handleCekCommand(chatId: number, text: string): Promise<void> {
  const parsed = parseCekCommand(text);
  if (!parsed.ok || !parsed.input) {
    await tgSendMessage(chatId, parsed.usage_hint || "Format /cek belum lengkap.");
    return;
  }

  const res = calculateFabricCutting(parsed.input);
  const badge =
    res.status === "cukup"
      ? "[CUKUP AMAN]"
      : res.status === "pas"
      ? "[PAS / MEPEK]"
      : "[TIDAK CUKUP 1 LEMBAR]";

  const lines = [
    `CEK KECUKUPAN KAIN (Rumus Pasti — 0% AI)`,
    `Model: ${MODEL_LABELS[parsed.input.model_type].id}`,
    `Ukuran: ${res.effective_size} · Kain: ${parsed.input.fabric_length_cm}x${parsed.input.fabric_width_cm} cm`,
    `Sanggit: ${parsed.input.sanggit_enabled ? "Ya" : "Tidak"} · Kombinasi Polos: ${parsed.input.combo_solid_enabled ? "Ya" : "Tidak"}`,
    ``,
    `${badge} ${res.headline_id}`,
    res.summary_id,
  ];

  if (res.suggestions.length > 0) {
    lines.push(``, `Saran Cepat:`);
    for (const s of res.suggestions.slice(0, 3)) {
      lines.push(`- ${s.label_id}: ${s.detail_id}`);
    }
  }

  await tgSendMessage(chatId, lines.join("\n"));
}

async function resolveFabricForKit(ref: string): Promise<FabricItem | null> {
  const direct = await getFabricById(ref);
  if (direct) return direct;
  const all = await listAllFabrics();
  const needle = ref.trim().toLowerCase();
  return all.find((f) => f.code.toLowerCase() === needle || f.id.toLowerCase() === needle) ?? null;
}

function kitKeyboard(fabricId: string): TelegramInlineButton[][] {
  return [
    [{ text: "🎨 Buat Kit Jualan (5 gambar)", callback_data: `kit:${fabricId}` }],
    [{ text: "🧵 Lihat Baju 3D", callback_data: `kit_3d:${fabricId}` }],
    [{ text: "🏠 Menu Utama", callback_data: "menu:home" }],
  ];
}

async function sendKitMenu(chatId: number, fabric: FabricItem): Promise<void> {
  const text = [
    `Kit Jualan — ${motifDisplayName(fabric)} (${fabric.code})`,
    `${fabric.length_cm}x${fabric.width_cm} cm · ${formatRp(fabric.price_idr)}`,
    "",
    "Ketuk Buat Kit Jualan untuk menerima 5 gambar dan caption siap salin di chat ini.",
    "Foto baju adalah ilustrasi AI; foto kain asli tetap di slide pertama.",
  ].join("\n");
  const tex = await resolveFabricTextureBase64(fabric.id);
  if (tex) {
    const res = await tgSendPhotoBuffer(
      chatId,
      Buffer.from(tex.base64, "base64"),
      `${fabric.code}.jpg`,
      text,
      kitKeyboard(fabric.id)
    );
    if (res.ok) return;
  }
  await tgSendMessage(chatId, text, kitKeyboard(fabric.id));
}

async function handleKitCommand(chatId: number, text: string): Promise<void> {
  if (!isAllowedAdminChat(chatId)) {
    await tgSendMessage(
      chatId,
      "Mohon maaf, fitur Kit Jualan dibatasi untuk admin galeri terdaftar. Anda tetap dapat menggunakan /katalog dan /cek."
    );
    return;
  }
  const arg = text.replace(/^\/kit(@\w+)?\s*/i, "").trim();
  if (!arg) {
    await sendCatalogCard(chatId, 0);
    return;
  }
  const fabric = await resolveFabricForKit(arg);
  if (!fabric) {
    await tgSendMessage(chatId, "Kain tidak ditemukan. Pilih kain dari galeri:", [[{ text: "🧵 Pilih Kain Saya", callback_data: "menu:katalog:0" }]]);
    return;
  }
  await sendKitMenu(chatId, fabric);
}

async function handleStatCommand(chatId: number): Promise<void> {
  if (!isAllowedAdminChat(chatId)) {
    await tgSendMessage(
      chatId,
      "Mohon maaf, statistik AI (/stat) dibatasi untuk admin galeri terdaftar."
    );
    return;
  }
  const s = summarizeSpans();
  const lines = [
    `Statistik AI 24 jam terakhir: ${s.total_spans} span, ${s.error_spans} error, simulasi biaya Paid-Tier Rp ${s.total_est_cost_idr.toLocaleString("id-ID")} (Free Tier/HF publik = Rp 0 aktual).`,
  ];
  if (s.by_name.length === 0) {
    lines.push("Belum ada panggilan AI yang terekam.");
  } else {
    for (const g of s.by_name.slice(0, 8)) {
      lines.push(
        `- ${g.name}: ${g.count}x, rata-rata ${g.avg_ms}ms, est. Rp ${g.est_cost_idr.toLocaleString("id-ID")}`
      );
    }
  }
  await tgSendMessage(chatId, lines.join("\n"));
}

async function handlePhotoUpload(
  chatId: number,
  fileId: string,
  caption?: string
): Promise<void> {
  if (!isAllowedAdminChat(chatId)) {
    await tgSendMessage(
      chatId,
      "Mohon maaf, fitur unggah kain ke galeri dibatasi untuk admin terdaftar. Anda tetap dapat menggunakan perintah /katalog dan /cek."
    );
    return;
  }

  await tgSendMessage(
    chatId,
    "Foto diterima. Sedang memeriksa kejernihan foto dan menyusun kartu cerita..."
  );

  const dl = await traceSpan("tg.download_photo", () => tgDownloadPhotoAsDataUrl(fileId));
  if (!dl.ok || !dl.dataUrl) {
    await tgSendMessage(chatId, dl.error || "Gagal mengunduh foto. Mohon kirim ulang.");
    return;
  }

  const meta = parseFabricCaption(caption);
  let analysis: Awaited<ReturnType<typeof analyzeFabricWithGemini>>;
  try {
    analysis = await analyzeFabricWithGemini({
      image_base64: dl.dataUrl,
      length_cm: meta.length_cm,
      width_cm: meta.width_cm,
      price_idr: meta.price_idr,
      dye_type: meta.dye_type,
      user_motif_hint: meta.user_motif_hint,
      prompt_version: "v2",
    });
  } catch (err) {
    console.error(
      "[Bot] analyzeFabricWithGemini gagal:",
      err instanceof Error ? err.message : String(err)
    );
    await tgSendMessage(
      chatId,
      "Mohon maaf, layanan AI sedang sibuk atau tidak dapat dijangkau.\n\nKain ini tetap bisa diterbitkan lewat halaman web /unggah dengan memilih \"Lanjutkan Foto Ini (Tanpa AI)\", atau kirim ulang fotonya beberapa saat lagi."
    );
    return;
  }

  if (!analysis.ok || !analysis.geometry || !analysis.curation) {
    const tips = (analysis.tips_id ?? []).map((t) => `- ${t}`).join("\n");
    await tgSendMessage(
      chatId,
      `Foto belum lolos pemeriksaan (${analysis.error_code ?? "PERLU ULANG"}):\n${analysis.message_id ?? "Mohon foto ulang."}\n\nSaran:\n${tips}`
    );
    return;
  }

  const draftId = generateSafeId("drf", 4);
  const draft: TelegramFabricDraft = {
    draft_id: draftId,
    chat_id: chatId,
    awaiting_edit: false,
    length_cm: meta.length_cm,
    width_cm: meta.width_cm,
    price_idr: meta.price_idr,
    dye_type: meta.dye_type,
    motif_name:
      analysis.curation.suggested_motif_name ||
      (meta.user_motif_hint || "Batik Tulis Wukirsari (Belum Dinamai)"),
    motif_status: analysis.curation.motif_status,
    ai_motif_confidence: analysis.curation.motif_confidence,
    confirmation_notice_id: analysis.curation.confirmation_notice_id,
    image_data_url: dl.dataUrl,
    corners_norm: analysis.geometry.corners_norm,
    palette_hex: analysis.curation.palette_hex,
    recommended_models: analysis.curation.recommended_models,
    story_id: analysis.curation.story_id,
    story_en: analysis.curation.story_en,
    used_fallback: analysis.used_fallback,
    metadata_missing: !caption?.trim(),
    created_at_ms: Date.now(),
  };

  putDraft(draft);
  const { text, keyboard } = buildReviewSummary(draft);
  await tgSendMessage(chatId, text, keyboard);
}

async function handleCallback(update: TelegramUpdate): Promise<void> {
  const cq = update.callback_query;
  if (!cq || !cq.data || !cq.message) return;

  const chatId = cq.message.chat.id;
  const parts = cq.data.split(":");
  const action = parts[0];

  if (action === "order_ok") {
    const orderCode = parts[1] || "ORD";
    await tgAnswerCallbackQuery(cq.id, "Pesanan jahit dikonfirmasi sanggup!");
    await tgSendMessage(
      chatId,
      `Tercatat: Penjahit mitra menyanggupi pesanan jahit ${orderCode}. Silakan lanjutkan koordinasi serah terima kain di galeri Wukirsari.`
    );
    return;
  }

  if (action === "order_check") {
    const orderCode = parts[1] || "ORD";
    await tgAnswerCallbackQuery(cq.id, "Ditandai perlu cek kain fisik.");
    await tgSendMessage(
      chatId,
      `Tercatat: Pesanan ${orderCode} ditandai perlu pemeriksaan kain fisik bersama pengurus galeri sebelum dipotong.`
    );
    return;
  }

  // --- Guided menu (tap-only UX) -----------------------------------------
  if (action === "menu") {
    const sub = parts[1];
    if (sub === "noop") {
      await tgAnswerCallbackQuery(cq.id);
      return;
    }
    if (sub === "home") {
      await tgAnswerCallbackQuery(cq.id, "Menu utama");
      await sendMainMenu(chatId);
      return;
    }
    if (sub === "help") {
      await tgAnswerCallbackQuery(cq.id);
      await tgSendMessage(
        chatId,
        "Kirim foto kain untuk menerbitkan ke katalog web pembeli.\n" +
          "Ketuk Pilih Kain untuk melihat galeri dan membuat Kit Jualan.\n" +
          "Kit berisi foto kain asli + 4 ilustrasi baju. Link 3D bisa dibagikan ke pembeli.\n\n" +
          "Pilih kain, diskon, dan cek jahit dengan tombol; tidak perlu mengetik kode."
      );
      return;
    }
    if (sub === "upload") {
      await tgAnswerCallbackQuery(cq.id);
      await tgSendMessage(
        chatId,
        "Kirim 1 foto kain batik langsung di chat ini.\n" +
          "Caption opsional: 250x110 1,2jt alam Sido Mukti\n" +
          "Tanpa caption: data awal akan ditampilkan untuk diperiksa sebelum terbit."
      );
      return;
    }
    if (sub === "cutting") {
      await tgAnswerCallbackQuery(cq.id);
      await sendCuttingCatalog(chatId, 0);
      return;
    }
    if (sub === "katalog") {
      const idx = Number(parts[2]) || 0;
      await tgAnswerCallbackQuery(cq.id);
      await sendCatalogCard(chatId, idx);
      return;
    }
  }

  if (action === "cut") {
    if (parts[1] === "page") {
      await tgAnswerCallbackQuery(cq.id);
      await sendCuttingCatalog(chatId, Number(parts[2]) || 0);
      return;
    }
    const fabric = parts[2] ? await getFabricById(parts[2]) : null;
    if (!fabric) {
      await tgAnswerCallbackQuery(cq.id, "Kain tidak ditemukan.");
      return;
    }
    await tgAnswerCallbackQuery(cq.id);
    if (parts[1] === "model") {
      const models: GarmentModelType[] = ["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"];
      await tgSendMessage(chatId, `Pilih model untuk kain ${fabric.code}:`, models.map((model) => [
        { text: MODEL_LABELS[model].id, callback_data: `cut:size:${fabric.id}:${model}` },
      ]));
      return;
    }
    const models: GarmentModelType[] = ["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"];
    const model = models.find((candidate) => candidate === parts[3]);
    if (!model) return;
    const sizes: GarmentSizeCode[] = ["S", "M", "L", "XL", "XXL"];
    if (parts[1] === "size") {
      await tgSendMessage(chatId, `Pilih ukuran untuk ${MODEL_LABELS[model].id}:`, sizes.map((size) => [
        { text: size, callback_data: `cut:result:${fabric.id}:${model}:${size}` },
      ]));
      return;
    }
    const size = sizes.find((candidate) => candidate === parts[4]);
    if (parts[1] === "result" && size) {
      const result = calculateFabricCutting({ model_type: model, fabric_length_cm: fabric.length_cm, fabric_width_cm: fabric.width_cm, size_mode: "standard", size_code: size, sanggit_enabled: false, combo_solid_enabled: false });
      await tgSendMessage(chatId, `Cek jahit ${fabric.code} · ${MODEL_LABELS[model].id} ukuran ${size}\n${fabric.length_cm}x${fabric.width_cm} cm · ${result.headline_id}\n${result.summary_id}\nPeriksa kain fisik bersama penjahit sebelum dipotong.`, [
        [{ text: "🔄 Coba Model Lain", callback_data: `cut:model:${fabric.id}` }],
        [{ text: "🏠 Menu Utama", callback_data: "menu:home" }],
      ]);
    }
    return;
  }

  // --- Kit flow: platform → garment → 2-slide kit -----------------------
  if (action === "kch" || action === "kgen" || action === "kregen") {
    const forceRegenerate = action === "kregen";
    const channelRaw = parts[1];
    // kch:<channel>:<fabricId>            (pick garment)
    // kgen/kregen:<channel>:<presentation>:<fabricId>
    const fabricId = action === "kch" ? parts[2] : parts[3];
    if (!isCatalogChannel(channelRaw)) {
      await tgAnswerCallbackQuery(cq.id, "Platform tidak dikenal.");
      return;
    }
    const channel = channelRaw as KitChannel;
    const fabric = fabricId ? await getFabricById(fabricId) : null;
    if (!fabric) {
      await tgAnswerCallbackQuery(cq.id, "Kain tidak ditemukan.");
      return;
    }

    if (action === "kch") {
      await tgAnswerCallbackQuery(cq.id);
      await sendGarmentPicker(chatId, fabric, channel);
      return;
    }

    const presentationRaw = parts[2];
    if (!isCatalogPresentation(presentationRaw)) {
      await tgAnswerCallbackQuery(cq.id, "Pilihan baju tidak dikenal.");
      return;
    }
    if (presentationRaw !== "kain" && !isAllowedAdminChat(chatId)) {
      await tgAnswerCallbackQuery(cq.id, "Ilustrasi AI dibatasi untuk admin galeri.");
      return;
    }
    await tgAnswerCallbackQuery(
      cq.id,
      presentationRaw === "kain" ? "Menyiapkan kit..." : "Menyiapkan ilustrasi AI..."
    );
    await renderAndSendKit(chatId, fabric, channel, presentationRaw, { forceRegenerate });
    return;
  }

  // All draft-mutation callbacks require admin authorization AND ownership of the target draft
  if (!isAllowedAdminChat(chatId)) {
    await tgAnswerCallbackQuery(cq.id, "Aksi ini dibatasi untuk admin galeri terdaftar.");
    return;
  }

  if (action === "kprice" || action === "kapply" || action === "pprice" || action === "pstep") {
    const fabricId = parts[2];
    const fabric = fabricId ? await getFabricById(fabricId) : null;
    if (!fabric) {
      await tgAnswerCallbackQuery(cq.id, "Kain tidak ditemukan.");
      return;
    }
    if (action === "pprice" || action === "pstep") {
      if (fabric.is_sample) {
        await tgAnswerCallbackQuery(cq.id, "Harga kain contoh tidak bisa dikoreksi.");
        return;
      }
      const delta = action === "pstep" ? Number(parts[1]) : 0;
      if (![0, -100000, -50000, 50000, 100000].includes(delta) || fabric.price_idr + delta < 50000 || fabric.price_idr + delta > 25000000) {
        await tgAnswerCallbackQuery(cq.id, "Harga di luar batas.");
        return;
      }
      const updated = delta ? await saveFabric({ ...fabric, price_idr: fabric.price_idr + delta }) : fabric;
      await tgAnswerCallbackQuery(cq.id, delta ? "Harga awal diperbarui." : "Pilih koreksi harga.");
      await tgSendMessage(chatId, `Harga awal kain ${updated.code}: ${formatRp(updated.price_idr)}. Pastikan sesuai harga yang disetujui penjual.`, [
        [{ text: "−Rp 100.000", callback_data: `pstep:-100000:${fabricId}` }, { text: "+Rp 100.000", callback_data: `pstep:100000:${fabricId}` }],
        [{ text: "−Rp 50.000", callback_data: `pstep:-50000:${fabricId}` }, { text: "+Rp 50.000", callback_data: `pstep:50000:${fabricId}` }],
        [{ text: "✅ Lanjut Pilih Promo", callback_data: `kit:${fabricId}` }],
      ]);
      return;
    }
    const percent = parsePromo(parts[1]);
    if (percent === null) {
      await tgAnswerCallbackQuery(cq.id, "Diskon tidak dikenal.");
      return;
    }
    if (action === "kprice") {
      await tgAnswerCallbackQuery(cq.id);
      await tgSendMessage(chatId, `Periksa harga kain ${fabric.code}:\nHarga awal: ${formatRp(fabric.price_idr)}\nDiskon: ${percent}%\nHarga promo: ${formatRp(promoFabric(fabric, percent).price_idr)}\n\nHarga ini hanya untuk kartu dan caption Telegram. Harga web tetap harga awal.`, [
        [{ text: "✅ Pakai Harga Ini & Buat Kit", callback_data: `kapply:${percent}:${fabricId}` }],
        [{ text: "🔙 Pilih Diskon Lain", callback_data: `kit:${fabricId}` }],
      ]);
      return;
    }
    await tgAnswerCallbackQuery(cq.id, "Menyiapkan 5 gambar jualan...");
    await createAndSendFullKit(chatId, fabric, "instagram", percent);
    return;
  }

  if (action === "kfmt" || action === "kfiles") {
    const channel = action === "kfmt" && isCatalogChannel(parts[1]) ? parts[1] : "instagram";
    const fabricId = action === "kfmt" ? parts[2] : parts[1];
    const fabric = fabricId ? await getFabricById(fabricId) : null;
    const promo = parsePromo(action === "kfmt" ? parts[3] : parts[2]);
    await tgAnswerCallbackQuery(cq.id, fabric ? "Menyiapkan gambar tersimpan…" : "Kain tidak ditemukan.");
    if (!fabric || promo === null) return;
    if (action === "kfmt") {
      if (await sendFullKitAlbum(chatId, fabric, channel, promo)) {
        await tgSendMessage(chatId, `Format ${KIT_CHANNEL_LABELS[channel]} siap. Caption yang dikirim sebelumnya dapat disalin untuk unggahan.`, fullKitKeyboard(fabric.id, promo));
      }
    } else {
      const kit = await renderSavedKit(fabric, "instagram", promo);
      if (!kit.ok || kit.slides.length !== 5) {
        await tgSendMessage(chatId, kit.error || "Kit belum tersedia.");
        return;
      }
      for (const [index, slide] of kit.slides.entries()) {
        const sent = await tgSendDocumentBuffer(chatId, slide.buffer, slide.filename, `${index + 1}/5 · PNG kualitas penuh`);
        if (!sent.ok) {
          await tgSendMessage(chatId, `Gagal mengirim berkas ${index + 1}/5 (${sent.description || "tidak diketahui"}). Silakan ketuk Unduh lagi.`);
          return;
        }
      }
    }
    return;
  }

  if (action.startsWith("kit")) {
    const fabricId = parts[1];
    const fabric = fabricId ? await getFabricById(fabricId) : null;
    if (!fabric) {
      await tgAnswerCallbackQuery(cq.id, "Kain tidak ditemukan.");
      return;
    }

    if (action === "kit") {
      await tgAnswerCallbackQuery(cq.id, "Pilih harga promo.");
      await tgSendMessage(chatId, `Harga awal kain ${fabric.code}: ${formatRp(fabric.price_idr)}. Pilih harga untuk kit jualan:`, [
        ...PROMO_OPTIONS.map((percent) => [{ text: percent ? `Diskon ${percent}% → ${formatRp(promoFabric(fabric, percent).price_idr)}` : `Tanpa diskon · ${formatRp(fabric.price_idr)}`, callback_data: `kprice:${percent}:${fabric.id}` }]),
        [{ text: "✏️ Koreksi Harga Awal", callback_data: `pprice:0:${fabric.id}` }],
        [{ text: "🔙 Pilih Kain Lain", callback_data: "menu:katalog:0" }],
      ]);
      return;
    }
    if (action === "kit_3d") {
      await tgAnswerCallbackQuery(cq.id, "Menyiapkan tautan 3D...");
      const readiness = getPublicLinkReadiness();
      const rekaUrl = `${readiness.baseUrl}/reka/${fabric.id}`;
      const kitUrl = `${readiness.baseUrl}/pasar/${fabric.id}`;
      // Sample fabrics ship in code, so they always resolve on production.
      // Custom fabrics only resolve if the bot uploaded them to the same Blob
      // bucket the Vercel web app reads from — verify before promising a link.
      let buyerReady = readiness.isHttps;
      if (buyerReady && fabric.is_sample !== true) {
        try {
          const response = await fetch(
            `${readiness.baseUrl}/api/fabrics/${encodeURIComponent(fabric.id)}`,
            { cache: "no-store", signal: AbortSignal.timeout(8_000) }
          );
          buyerReady = response.ok;
        } catch {
          buyerReady = false;
        }
      }
      if (!readiness.isHttps) {
        await tgSendMessage(
          chatId,
          `Tautan baju 3D belum publik.\n\nTautan saat ini (hanya bisa dibuka di perangkat bot):\n${rekaUrl}\n\nPenyebab: NEXT_PUBLIC_APP_URL masih "${readiness.baseUrl}", bukan alamat https yang bisa dibuka pembeli.\nPerbaikan: isi NEXT_PUBLIC_APP_URL dengan domain web produksi, mis. https://sanggit-wukirsari.vercel.app, lalu jalankan ulang bot.`
        );
        return;
      }
      if (!buyerReady) {
        await tgSendMessage(
          chatId,
          `Kain ${fabric.code} belum terbaca di web produksi, jadi tautan 3D-nya belum bisa dibuka pembeli.\n\nTautan (belum aktif):\n${rekaUrl}\n\nPenyebab: ${readiness.sharedStorage ? "kain ini belum tersinkron ke Blob" : "BLOB_READ_WRITE_TOKEN belum diisi di bot"}.\nPerbaikan: isi BLOB_READ_WRITE_TOKEN dengan token yang sama seperti web Vercel, lalu jalankan "pnpm blob:backfill" atau unggah ulang kain lewat bot ini.`
        );
        return;
      }
      // Buyer-ready: send the raw URLs on their own lines so a long-press copies
      // the exact link to paste into WhatsApp, plus an inline open-in-browser button.
      await tgSendMessage(
        chatId,
        [
          `Tautan baju 3D — ${fabric.code} (${motifDisplayName(fabric)})`,
          `Tekan lama pada tautan untuk menyalin, lalu tempel ke WhatsApp.`,
          ``,
          `Baju 3D + Try-On:`,
          rekaUrl,
          ``,
          `Kit jualan (kartu + caption):`,
          kitUrl,
        ].join("\n"),
        [[{ text: "🌐 Buka di browser", url: rekaUrl }]]
      );
      return;
    }
    await tgAnswerCallbackQuery(cq.id);
    await sendKitMenu(chatId, fabric);
    return;
  }

  if (action === "cancel") {
    const draftId = parts[1];
    const existing = getDraftById(draftId);
    if (!existing || existing.chat_id !== chatId) {
      await tgAnswerCallbackQuery(cq.id, "Draft tidak ditemukan atau sudah kadaluarsa.");
      return;
    }
    deleteDraft(draftId);
    await tgAnswerCallbackQuery(cq.id, "Draft dibatalkan.");
    await tgSendMessage(chatId, "Draft kain dibatalkan. Silakan kirim foto baru kapan saja.");
    return;
  }

  if (action === "edit") {
    const draftId = parts[1];
    const existing = getDraftById(draftId);
    if (!existing || existing.chat_id !== chatId) {
      await tgAnswerCallbackQuery(cq.id, "Draft sudah kadaluarsa (>30 menit).");
      return;
    }
    updateDraft(draftId, { awaiting_edit: true });
    await tgAnswerCallbackQuery(cq.id, "Silakan ketik nama motif / harga baru.");
    await tgSendMessage(
      chatId,
      `Balas dengan data yang ingin diubah, pisahkan dengan koma.\nContoh: Wahyu Tumurun Sogan, 250x110, 1.2jt, alam\nBoleh isi hanya harga atau ukuran saja.`
    );
    return;
  }

  if (action === "dim") {
    const newLen = Number(parts[1]) || 250;
    const draftId = parts[2];
    const existing = getDraftById(draftId);
    if (!existing || existing.chat_id !== chatId || newLen < 120 || newLen > 400) {
      await tgAnswerCallbackQuery(cq.id, "Draft sudah kadaluarsa atau ukuran tidak valid.");
      return;
    }
    const draft = updateDraft(draftId, { length_cm: newLen, awaiting_edit: false });
    if (!draft) {
      await tgAnswerCallbackQuery(cq.id, "Draft sudah kadaluarsa.");
      return;
    }
    await tgAnswerCallbackQuery(cq.id, `Ukuran diubah ke ${newLen}x${draft.width_cm} cm`);
    const { text, keyboard } = buildReviewSummary(draft);
    await tgSendMessage(chatId, text, keyboard);
    return;
  }

  if (action === "dprice" || action === "ddye" || action === "dwidth") {
    const draftId = action === "ddye" ? parts[1] : parts[2];
    const draft = draftId ? getDraftById(draftId) : null;
    if (!draft || draft.chat_id !== chatId) {
      await tgAnswerCallbackQuery(cq.id, "Draft sudah kadaluarsa.");
      return;
    }
    const delta = action === "dprice" ? Number(parts[1]) : 0;
    if (action === "dprice" && (![50000, -50000, 100000, -100000].includes(delta) || draft.price_idr + delta < 50000 || draft.price_idr + delta > 25000000)) {
      await tgAnswerCallbackQuery(cq.id, "Harga di luar batas.");
      return;
    }
    if (action === "dwidth" && ![105, 110, 115].includes(Number(parts[1]))) {
      await tgAnswerCallbackQuery(cq.id, "Lebar tidak valid.");
      return;
    }
    const updated = updateDraft(draft.draft_id, action === "ddye"
      ? { dye_type: draft.dye_type === "alam" ? "sintetis" : "alam", awaiting_edit: false }
      : action === "dwidth"
        ? { width_cm: Number(parts[1]), awaiting_edit: false }
        : { price_idr: draft.price_idr + delta, awaiting_edit: false });
    await tgAnswerCallbackQuery(cq.id, "Data diperbarui.");
    if (updated) {
      const { text, keyboard } = buildReviewSummary(updated);
      await tgSendMessage(chatId, text, keyboard);
    }
    return;
  }

  if (action === "approve") {
    const draftId = parts[1];
    const draft = getDraftById(draftId);
    if (!draft || draft.chat_id !== chatId) {
      await tgAnswerCallbackQuery(cq.id, "Draft sudah diterbitkan atau kadaluarsa.");
      return;
    }

    await tgAnswerCallbackQuery(cq.id, "Menerbitkan kain ke katalog...");

    const grp = SAMPLE_ARTISAN_GROUPS[0];
    const id = generateSafeId("kain_wkr", 4);
    const count = (await listAllFabrics()).length + 1;
    const code = `WKR-2026-${String(count).padStart(3, "0")}`;
    const savedImageUrl = persistUploadedImage(id, draft.image_data_url);
    const now = new Date().toISOString();

    const isUnnamedMotif =
      !draft.motif_name.trim() ||
      /belum dinamai|menunggu konfirmasi/i.test(draft.motif_name);
    const resolvedMotifStatus =
      draft.motif_status === "confirmed" && !isUnnamedMotif
        ? "confirmed"
        : "needs_artisan_confirmation";

    // ZERO personal Telegram PII stored into public FabricItem (Rule 04)
    const item: FabricItem = {
      id,
      code,
      group_id: grp.id,
      group_name: grp.display_name,
      dusun: grp.dusun,
      motif_name: draft.motif_name,
      motif_status: resolvedMotifStatus,
      ai_motif_confidence: draft.ai_motif_confidence,
      length_cm: draft.length_cm,
      width_cm: draft.width_cm,
      price_idr: draft.price_idr,
      dye_type: draft.dye_type,
      process_label:
        draft.dye_type === "alam"
          ? "Batik tulis tangan (pewarna alam)"
          : "Batik tulis tangan (pewarna sintetis)",
      original_image_url: savedImageUrl,
      texture_image_url: savedImageUrl,
      corners_norm: draft.corners_norm,
      palette_hex: draft.palette_hex,
      story_id: draft.story_id,
      story_en: draft.story_en,
      recommended_models: draft.recommended_models,
      publish_status: "published",
      scan_count: 1,
      created_at: now,
      approved_at: now,
    };

    const saved = await saveFabric(item);
    deleteDraft(draftId);

    // A local read hits memory even when Blob failed. The production /reka page
    // returns HTTP 200 for ANY id (it renders a client error), so it is not a
    // trustworthy signal — verify through the JSON API, which 404s for items the
    // web app cannot actually load.
    const readiness = getPublicLinkReadiness();
    let publicReady = false;
    if (readiness.isHttps && !saved.original_image_url.startsWith("data:")) {
      try {
        const response = await fetch(`${readiness.baseUrl}/api/fabrics/${encodeURIComponent(saved.id)}`, {
          cache: "no-store",
          signal: AbortSignal.timeout(8_000),
        });
        if (response.ok) {
          const data = (await response.json()) as { fabric?: { id?: string } };
          publicReady = data.fabric?.id === saved.id;
        }
      } catch {
        // Network/storage may be temporarily unavailable; avoid claiming success.
      }
    }
    if (!publicReady) {
      const reason = !readiness.isHttps
        ? `NEXT_PUBLIC_APP_URL masih "${readiness.baseUrl}". Isi dengan domain https produksi.`
        : !readiness.sharedStorage
          ? "BLOB_READ_WRITE_TOKEN belum diisi di bot, jadi kain tidak tersinkron ke web produksi."
          : "Kain tersimpan tetapi belum terbaca di web produksi.";
      await tgSendMessage(
        chatId,
        `Kain tersimpan di galeri bot, tetapi link web pembeli belum siap.\n${reason}\nSetelah env diperbaiki, unggah ulang kain lewat bot agar tautan 3D bisa dibuka pembeli.`
      );
    }

    const rekaUrl = `${readiness.baseUrl}/reka/${saved.id}`;
    const isHttps = readiness.isHttps;

    const caption = [
      publicReady ? "KAIN TERBIT DI SANGGIT" : "KAIN TERSIMPAN — PERIKSA LINK WEB",
      `${saved.motif_name} (${saved.code})`,
      `${saved.length_cm}x${saved.width_cm} cm · ${formatRp(saved.price_idr)}`,
      "",
      publicReady
        ? "Kain sudah muncul di katalog web pembeli."
        : "Kain belum terverifikasi tampil di web (cek penyimpanan).",
      `Halaman pembeli (3D + Try-On): ${rekaUrl}`,
    ].join("\n");

    const inlineButtons: TelegramInlineButton[][] = [];
    if (isHttps) {
      inlineButtons.push([{ text: "🌐 Lihat Baju 3D di Browser", url: rekaUrl }]);
    } else {
      inlineButtons.push([{ text: "📋 Salin Link 3D", callback_data: `kit_3d:${saved.id}` }]);
    }
    inlineButtons.push([{ text: "🎨 Buat Kit Jualan (5 gambar)", callback_data: `kit:${saved.id}` }]);
    inlineButtons.push([{ text: "🏠 Menu Utama", callback_data: "menu:home" }]);

    const tex = await resolveFabricTextureBase64(saved.id);
    if (tex) {
      await tgSendPhotoBuffer(
        chatId,
        Buffer.from(tex.base64, "base64"),
        `${saved.code}.jpg`,
        caption,
        inlineButtons
      );
    } else {
      await tgSendMessage(chatId, caption, inlineButtons);
    }
    return;
  }
}

/**
 * Single shared Telegram update processor used identically by:
 * - POST /api/telegram/webhook (Vercel/HTTPS production)
 * - scripts/telegram-bot-polling.ts (`pnpm bot:telegram` zero-ngrok local demo)
 */
export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  // Telegram redelivers updates when our webhook answered non-2xx; dedup prevents
  // duplicate replica replies and duplicate paid Gemini/fal calls.
  if (update.update_id != null && !claimUpdate(update.update_id)) return;

  return runInTrace("telegram", () => handleTelegramUpdateInner(update), {
    update_id: update.update_id,
  });
}

async function handleTelegramUpdateInner(update: TelegramUpdate): Promise<void> {
  if (update.callback_query) {
    await handleCallback(update);
    return;
  }

  const msg = update.message;
  if (!msg || msg.from?.is_bot) return;
  const chatId = msg.chat.id;

  // 1. Photo upload -> Admin Gallery Flow A
  if (msg.photo && msg.photo.length > 0) {
    const largest = msg.photo[msg.photo.length - 1];
    await traceSpan("bot.photo_upload", () =>
      handlePhotoUpload(chatId, largest.file_id, msg.caption)
    );
    return;
  }

  const text = (msg.text ?? "").trim();
  if (!text) return;

  // 2. Commands
  if (/^\/start(@\w+)?\b/i.test(text)) {
    await sendMainMenu(chatId);
    return;
  }
  if (/^\/(help|bantuan)(@\w+)?\b/i.test(text)) {
    await handleHelpCommand(chatId);
    return;
  }
  if (/^\/katalog(@\w+)?\b/i.test(text)) {
    await handleKatalogCommand(chatId);
    return;
  }
  if (/^\/cek(@\w+)?\b/i.test(text)) {
    await handleCekCommand(chatId, text);
    return;
  }
  if (/^\/(stat|status)(@\w+)?\b/i.test(text)) {
    await handleStatCommand(chatId);
    return;
  }
  if (/^\/kit(@\w+)?\b/i.test(text)) {
    await handleKitCommand(chatId, text);
    return;
  }

  // 3. Pending edit reply for an active draft
  const editingDraft = getEditingDraftForChat(chatId);
  if (editingDraft) {
    const parsedEdit = parseEditReply(text);
    const updated = updateDraft(editingDraft.draft_id, {
      awaiting_edit: false,
      motif_name: parsedEdit.motif_name ?? editingDraft.motif_name,
      motif_status: parsedEdit.motif_name ? "confirmed" : editingDraft.motif_status,
      price_idr: parsedEdit.price_idr ?? editingDraft.price_idr,
      length_cm: parsedEdit.length_cm ?? editingDraft.length_cm,
      width_cm: parsedEdit.width_cm ?? editingDraft.width_cm,
      dye_type: parsedEdit.dye_type ?? editingDraft.dye_type,
    });
    if (updated) {
      const { text: summary, keyboard } = buildReviewSummary(updated);
      await tgSendMessage(chatId, summary, keyboard);
    }
    return;
  }

  // 4. Free-text → LLM marketing agent (only when OpenRouter is configured)
  if (isLlmConfigured() && isAllowedAdminChat(chatId)) {
    const agentRes = await runMarketingAgent({
      chatId,
      isAdmin: true,
      userText: text,
    });
    if (agentRes.ok) {
      if (agentRes.reply) await tgSendMessage(chatId, agentRes.reply.slice(0, 3800));
      for (const pending of agentRes.pendingPosters) {
        const fabric = await getFabricById(pending.fabric_id);
        if (fabric) await createAndSendFullKit(chatId, fabric, pending.kind);
      }
      return;
    }
    // Agent failed (quota/network/timeout): guide back to deterministic shortcuts.
    await tgSendMessage(
      chatId,
      "Asisten AI sedang tidak tersedia. Gunakan tombol untuk memilih kain atau cek jahit.", mainMenuKeyboard()
    );
    return;
  }

  // Default polite guidance
  await sendMainMenu(chatId);
}
