import fs from "fs";
import path from "path";
import QRCode from "qrcode";
import { analyzeFabricWithGemini } from "@/ai/analyze-fabric";
import { runInTrace, summarizeSpans, traceSpan } from "@/ai/observability";
import { calculateFabricCutting, MODEL_LABELS } from "@/core/cutting-engine";
import { buildMarketingKit } from "@/core/marketing-templates";
import type { FabricItem } from "@/core/types";
import { SAMPLE_ARTISAN_GROUPS } from "@/data/sample-partners";
import { getAppBaseUrl } from "@/lib/app-url";
import { FABRIC_ID_REGEX, generateSafeId } from "@/lib/security";
import { listAllFabrics, getFabricById, saveFabric } from "@/lib/storage";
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
  tgSendMessage,
  tgSendPhotoBuffer,
  type TelegramInlineButton,
  type TelegramUpdate,
} from "./telegram-api";

function formatRp(n: number): string {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

function persistUploadedImage(id: string, dataUrl: string): string {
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
      : `Nama Motif: ${d.motif_name}\nPerhatian: AI tidak mengarang nama pakem keraton. Ketuk "Ubah Nama / Harga" bila ingin mengisi nama asli dari pembatik.`;

  const text = [
    `PEMERIKSAAN KAIN GALERI (Langkah 2/2)`,
    `--------------------------------`,
    motifLine,
    `Ukuran: ${d.length_cm} x ${d.width_cm} cm`,
    `Harga: ${formatRp(d.price_idr)}`,
    `Pewarna: ${d.dye_type === "alam" ? "Pewarna Alam" : "Pewarna Sintetis"}`,
    d.used_fallback ? `Info: Mode Sampel Lokal (GEMINI_API_KEY belum diisi)` : ``,
    ``,
    `Cerita (ID): ${d.story_id}`,
    ``,
    `Story (EN): ${d.story_en}`,
    ``,
    `Mohon periksa kembali sebelum QR & tautan 3D diterbitkan.`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const altLength = d.length_cm === 250 ? 225 : 250;
  const keyboard: TelegramInlineButton[][] = [
    [{ text: "Setujui & Terbitkan QR + 3D", callback_data: `approve:${d.draft_id}` }],
    [
      { text: "Ubah Nama / Harga", callback_data: `edit:${d.draft_id}` },
      { text: `Ubah ke ${altLength}x115 cm`, callback_data: `dim:${altLength}:${d.draft_id}` },
    ],
    [{ text: "Batal / Foto Ulang", callback_data: `cancel:${d.draft_id}` }],
  ];

  return { text, keyboard };
}

async function handleHelpCommand(chatId: number): Promise<void> {
  const msg = [
    `Sugeng rawuh di Bot SANGGIT (Wukirsari · Giriloyo).`,
    ``,
    `Cara pakai untuk Admin Galeri & Penjahit Desa:`,
    `1) Unggah Kain Baru: Kirim langsung 1 foto kain batik di chat ini.`,
    `   Caption opsional: 250x115 850rb alam Sido Mukti`,
    `   (Jika tanpa caption, otomatis 225x115 cm · Rp 750.000 · alam)`,
    ``,
    `2) Cek Cepat Meteran Penjahit (0% AI):`,
    `   /cek panjang XL 225 sanggit`,
    `   /cek panjang XL 225 sanggit polos`,
    ``,
    `3) Lihat Galeri Terbaru:`,
    `   /katalog`,
    ``,
    `4) Kit Jualan (caption IG/Shopee + kartu siap-post):`,
    `   /kit WKR-2026-001`,
    ``,
    `5) Statistik AI & Estimasi Biaya:`,
    `   /stat`,
    ``,
    `ID Chat ini: ${chatId} (dapat dimasukkan ke TELEGRAM_TAILOR_CHAT_ID untuk uji terima Tech Pack 3D).`,
  ].join("\n");

  await tgSendMessage(chatId, msg);
}

async function handleKatalogCommand(chatId: number): Promise<void> {
  const baseUrl = getAppBaseUrl();
  const list = (await listAllFabrics()).slice(0, 5);
  const lines = [
    `GALERI KAIN SANGGIT (${list.length} terbaru):`,
    ``,
    ...list.map(
      (f, idx) =>
        `${idx + 1}. ${f.motif_name} (${f.code})\n   ${f.length_cm}x${f.width_cm} cm · ${formatRp(f.price_idr)} · ${f.scan_count} scan\n   3D: ${baseUrl}/reka/${f.id}`
    ),
  ];
  await tgSendMessage(chatId, lines.join("\n"));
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

function kitKeyboard(fabricId: string): TelegramInlineButton[][] {
  return [
    [{ text: "🎨 Caption Instagram", callback_data: `kit_ig:${fabricId}` }],
    [{ text: "📱 Story & WA Status", callback_data: `kit_story:${fabricId}` }],
    [{ text: "🛒 Kit Shopee", callback_data: `kit_shopee:${fabricId}` }],
    [{ text: "📋 Semua Caption", callback_data: `kit_all:${fabricId}` }],
    [{ text: "🧵 Lihat Baju 3D", callback_data: `kit_3d:${fabricId}` }],
    [{ text: "🌐 Halaman Kit (kartu & Foto Clean AI)", callback_data: `kit_page:${fabricId}` }],
  ];
}

async function resolveFabricForKit(ref: string): Promise<FabricItem | null> {
  const direct = await getFabricById(ref);
  if (direct) return direct;
  const all = await listAllFabrics();
  const needle = ref.trim().toLowerCase();
  return all.find((f) => f.code.toLowerCase() === needle || f.id.toLowerCase() === needle) ?? null;
}

async function sendKitMenu(chatId: number, fabric: FabricItem): Promise<void> {
  await tgSendMessage(
    chatId,
    `Kit Jualan untuk ${fabric.code} — ${fabric.motif_name}\nHarga ${formatRp(fabric.price_idr)} · ${fabric.length_cm}x${fabric.width_cm} cm\n\nPilih konten yang ingin dibuat:`,
    kitKeyboard(fabric.id)
  );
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
    const list = (await listAllFabrics()).slice(0, 5);
    const examples = list.map((f) => `/kit ${f.code}`).join("\n");
    await tgSendMessage(
      chatId,
      `Format: /kit KODE-KAIN\nContoh:\n${examples || "/kit WKR-2026-001"}`
    );
    return;
  }
  const fabric = await resolveFabricForKit(arg);
  if (!fabric) {
    await tgSendMessage(chatId, `Kain "${arg}" tidak ditemukan. Ketik /katalog untuk melihat kode terbaru.`);
    return;
  }
  await sendKitMenu(chatId, fabric);
}

async function sendKitSections(
  chatId: number,
  fabric: FabricItem,
  section: "ig" | "story" | "shopee" | "all"
): Promise<void> {
  const baseUrl = getAppBaseUrl();
  const kit = buildMarketingKit(fabric, baseUrl);

  if (section === "ig" || section === "all") {
    await tgSendMessage(chatId, `CAPTION INSTAGRAM — gaya cerita:\n\n${kit.ig_feed_story}`);
    await tgSendMessage(chatId, `CAPTION INSTAGRAM — gaya jual singkat:\n\n${kit.ig_feed_direct}`);
  }
  if (section === "story" || section === "all") {
    await tgSendMessage(chatId, `CAPTION STORY IG:\n\n${kit.ig_story}`);
    await tgSendMessage(chatId, `STATUS WHATSAPP:\n\n${kit.wa_status}`);
  }
  if (section === "shopee" || section === "all") {
    await tgSendMessage(
      chatId,
      `JUDUL SHOPEE:\n${kit.shopee_title}\n\nDESKRIPSI SHOPEE:\n${kit.shopee_description}`
    );
  }

  const pageUrl = `${baseUrl}/pasar/${fabric.id}`;
  const buttons: TelegramInlineButton[][] | undefined = baseUrl.startsWith("https://")
    ? [[{ text: "🌐 Buka Halaman Kit (unduh kartu)", url: pageUrl }]]
    : undefined;
  await tgSendMessage(
    chatId,
    `Unduh kartu gambar siap-post & coba Foto Clean AI di:\n${pageUrl}`,
    buttons
  );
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

  // All draft-mutation callbacks require admin authorization AND ownership of the target draft
  if (!isAllowedAdminChat(chatId)) {
    await tgAnswerCallbackQuery(cq.id, "Aksi ini dibatasi untuk admin galeri terdaftar.");
    return;
  }

  if (action.startsWith("kit")) {
    const fabricId = parts[1];
    const fabric = fabricId ? await getFabricById(fabricId) : null;
    if (!fabric) {
      await tgAnswerCallbackQuery(cq.id, "Kain tidak ditemukan.");
      return;
    }
    const baseUrl = getAppBaseUrl();

    if (action === "kit") {
      await tgAnswerCallbackQuery(cq.id, "Membuka kit jualan...");
      await sendKitMenu(chatId, fabric);
      return;
    }
    if (action === "kit_3d") {
      await tgAnswerCallbackQuery(cq.id, "Membuka pratinjau 3D...");
      await tgSendMessage(chatId, `Pratinjau baju 3D:\n${baseUrl}/reka/${fabric.id}`);
      return;
    }
    if (action === "kit_page") {
      await tgAnswerCallbackQuery(cq.id, "Membuka halaman kit...");
      await tgSendMessage(
        chatId,
        `Halaman kit (kartu gambar, caption siap-copy, Foto Clean AI):\n${baseUrl}/pasar/${fabric.id}`
      );
      return;
    }

    await tgAnswerCallbackQuery(cq.id, "Menyiapkan caption...");
    const section =
      action === "kit_ig"
        ? "ig"
        : action === "kit_story"
          ? "story"
          : action === "kit_shopee"
            ? "shopee"
            : "all";
    await sendKitSections(chatId, fabric, section);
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
      `Silakan balas pesan ini untuk mengubah Nama Motif dan/atau Harga.\nContoh: Wahyu Tumurun Sogan, 850rb`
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
    await tgAnswerCallbackQuery(cq.id, `Ukuran diubah ke ${newLen}x115 cm`);
    const { text, keyboard } = buildReviewSummary(draft);
    await tgSendMessage(chatId, text, keyboard);
    return;
  }

  if (action === "approve") {
    const draftId = parts[1];
    const draft = getDraftById(draftId);
    if (!draft || draft.chat_id !== chatId) {
      await tgAnswerCallbackQuery(cq.id, "Draft sudah diterbitkan atau kadaluarsa.");
      return;
    }

    await tgAnswerCallbackQuery(cq.id, "Menerbitkan kain & membuat QR 3D...");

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

    await saveFabric(item);
    deleteDraft(draftId);

    const baseUrl = getAppBaseUrl();
    const rekaUrl = `${baseUrl}/reka/${item.id}`;
    const jahitUrl = `${baseUrl}/jahit/${item.id}`;
    const qrBuffer = await QRCode.toBuffer(`${rekaUrl}?src=qr_gallery`, {
      type: "png",
      width: 420,
      margin: 2,
      color: { dark: "#241912", light: "#FFFFFF" },
    });

    const caption = [
      `KAIN TERBIT DI SANGGIT!`,
      `${item.motif_name} (${item.code})`,
      `Ukuran: ${item.length_cm}x${item.width_cm} cm · ${formatRp(item.price_idr)}`,
      ``,
      `Link Baju 3D (kirim ke pembeli):`,
      rekaUrl,
      ``,
      `Kalkulator Penjahit:`,
      jahitUrl,
      ``,
      `Cetak gambar QR di atas untuk ditempel di gantungan kain galeri.`,
    ].join("\n");

    // Telegram rejects non-HTTPS URLs inside inline_keyboard.url buttons
    const inlineButtons: TelegramInlineButton[][] = [];
    if (baseUrl.startsWith("https://")) {
      inlineButtons.push([{ text: "Buka Pratinjau Baju 3D", url: rekaUrl }]);
    }
    inlineButtons.push([{ text: "🎨 Buat Kit Jualan", callback_data: `kit:${item.id}` }]);

    await tgSendPhotoBuffer(
      chatId,
      qrBuffer,
      `QR-${item.code}.png`,
      caption,
      inlineButtons
    );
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
  if (/^\/(start|help|bantuan)(@\w+)?\b/i.test(text)) {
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
    });
    if (updated) {
      const { text: summary, keyboard } = buildReviewSummary(updated);
      await tgSendMessage(chatId, summary, keyboard);
    }
    return;
  }

  // Default polite guidance
  await tgSendMessage(
    chatId,
    "Kirim 1 foto kain batik untuk membuat pratinjau baju 3D & QR galeri, atau ketik /cek panjang XL 225 sanggit untuk mengecek kecukupan kain. Ketik /bantuan untuk panduan."
  );
}
