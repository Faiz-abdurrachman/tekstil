import fs from "fs";
import os from "os";
import path from "path";
import { NextResponse } from "next/server";
import { getVisionModel, hasGeminiApiKey } from "@/ai/gemini-client";
import { isVercelBlobEnabled } from "@/lib/storage";
import { getTelegramTailorChatId, isTelegramConfigured } from "@/telegram/telegram-api";

export const dynamic = "force-dynamic";

/**
 * Real-time System Diagnostics Endpoint (Rule 04: ZERO secret values exposed!).
 * Used by frontend <SystemAlertCard /> to immediately pinpoint whether backend,
 * Gemini API key, Neural VTON token, storage, or Telegram Bot needs attention.
 */
export async function GET() {
  const dataDir = process.env.VERCEL
    ? path.join(os.tmpdir(), "sanggit-data")
    : path.join(process.cwd(), "data");
  let storageWritable = false;
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.accessSync(dataDir, fs.constants.W_OK);
    storageWritable = true;
  } catch {
    storageWritable = false;
  }
  const blobReady = isVercelBlobEnabled();

  const geminiConfigured = hasGeminiApiKey();
  const falKeySet = Boolean(process.env.FAL_KEY && process.env.FAL_KEY.trim().length > 12);
  const hfTokenSet = Boolean(process.env.HF_TOKEN && process.env.HF_TOKEN.trim().length > 8);
  const telegramConfigured = isTelegramConfigured();
  const telegramTailorChat = Boolean(getTelegramTailorChatId());
  const webhookSecretSet = Boolean(process.env.TELEGRAM_WEBHOOK_SECRET?.trim());

  const issues: Array<{ code: string; component: string; message_id: string; fix_hint: string }> = [];

  if (!geminiConfigured) {
    issues.push({
      code: "API_KEY_MISSING",
      component: "Gemini AI Vision",
      message_id: "GEMINI_API_KEY belum terisi di .env.local.",
      fix_hint: 'Ambil key gratis di aistudio.google.com/apikey lalu isi GEMINI_API_KEY="AIzaSy..." dan restart pnpm dev.',
    });
  }
  if (!falKeySet && !hfTokenSet) {
    issues.push({
      code: "VTON_TOKEN_OPTIONAL",
      component: "Neural Try-On",
      message_id:
        "FAL_KEY belum diisi — Try-On berjalan memakai server publik gratis (bisa kena antrean jika dipakai berulang).",
      fix_hint:
        'Disarankan untuk demo juri: isi FAL_KEY="..." dari fal.ai/dashboard/keys (FASHN v1.6, 5–12 dtk, 0 antrean) atau HF_TOKEN gratis di .env.local.',
    });
  }
  if (!telegramConfigured || !telegramTailorChat) {
    issues.push({
      code: "TELEGRAM_UNAVAILABLE",
      component: "Telegram Bot Galeri",
      message_id: "Bot Telegram atau chat ID penjahit belum lengkap (fallback Share Link tetap aktif).",
      fix_hint: "Isi TELEGRAM_BOT_TOKEN & TELEGRAM_TAILOR_CHAT_ID di .env.local untuk pengiriman foto 3D otomatis.",
    });
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    backend_ok: true,
    storage_writable: storageWritable || blobReady,
    blob_storage_ready: blobReady,
    services: {
      gemini_vision: {
        ready: geminiConfigured,
        primary_model: getVisionModel(),
      },
      neural_vton: {
        ready: true,
        fal_key_set: falKeySet,
        hf_token_set: hfTokenSet,
        engines: [
          ...(falKeySet ? ["FASHN Try-On v1.6 (fal.ai)", "Kling Kolors VTON (fal.ai)"] : []),
          "yisol/IDM-VTON",
          "franciszzj/Leffa",
          "levihsu/OOTDiffusion",
          "Gemini Image (billed)",
        ],
      },
      telegram_bot: {
        ready: telegramConfigured && telegramTailorChat,
        bot_token_set: telegramConfigured,
        tailor_chat_set: telegramTailorChat,
        webhook_secret_set: webhookSecretSet,
      },
      cutting_engine_3d: {
        ready: true,
        offline_capable: true,
      },
    },
    issues,
  });
}
