import { NextResponse } from "next/server";
import { getTelegramTailorChatId, isTelegramConfigured } from "@/telegram/telegram-api";

export async function GET() {
  // Strictly returns safe booleans ONLY — ZERO secret exposure (Rule 04)
  return NextResponse.json({
    ok: true,
    configured: isTelegramConfigured(),
    has_tailor_chat: Boolean(getTelegramTailorChatId()),
    webhook_secret_set: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET?.trim()),
  });
}
