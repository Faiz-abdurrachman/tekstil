import { NextResponse } from "next/server";
import { handleTelegramUpdate } from "@/telegram/bot-handler";
import { isTelegramConfigured, type TelegramUpdate } from "@/telegram/telegram-api";

export async function POST(req: Request) {
  if (!isTelegramConfigured()) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_BOT_TOKEN belum dikonfigurasi." },
      { status: 503 }
    );
  }

  // Strict webhook spoofing protection (Rule 04)
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (expectedSecret) {
    const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
    if (headerSecret !== expectedSecret) {
      return NextResponse.json({ ok: false, error: "Unauthorized webhook." }, { status: 401 });
    }
  }

  try {
    const update = (await req.json()) as TelegramUpdate;
    await handleTelegramUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Telegram Webhook Error]", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
