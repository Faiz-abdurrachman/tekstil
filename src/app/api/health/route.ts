import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getVisionModel, hasGeminiApiKey } from "@/ai/gemini-client";
import { getTelegramTailorChatId, isTelegramConfigured } from "@/telegram/telegram-api";

export const dynamic = "force-dynamic";

/**
 * Real-time System Diagnostics Endpoint (Rule 04: ZERO secret values exposed!).
 * Used by frontend <SystemAlertCard /> to immediately pinpoint whether backend,
 * Gemini API key, Neural VTON token, storage, or Telegram Bot needs attention.
 */
export async function GET() {
  const dataDir = path.join(process.cwd(), "data");
  let storageWritable = false;
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.accessSync(dataDir, fs.constants.W_OK);
    storageWritable = true;
  } catch {
    storageWritable = false;
  }

  const geminiConfigured = hasGeminiApiKey();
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
  if (!hfTokenSet) {
    issues.push({
      code: "VTON_TOKEN_OPTIONAL",
      component: "Neural Try-On (ZeroGPU)",
      message_id: "HF_TOKEN belum diisi — Try-On fotorealistik tetap jalan memakai kuota anonim ZeroGPU (batas harian lebih ketat).",
      fix_hint: 'Opsional (disarankan untuk demo): isi HF_TOKEN="hf_..." gratis dari huggingface.co/settings/tokens di .env.local.',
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
    storage_writable: storageWritable,
    services: {
      gemini_vision: {
        ready: geminiConfigured,
        primary_model: getVisionModel(),
      },
      neural_vton: {
        ready: true,
        hf_token_set: hfTokenSet,
        engines: [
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
