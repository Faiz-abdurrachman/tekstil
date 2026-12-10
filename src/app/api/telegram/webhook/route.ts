import { NextResponse } from "next/server";
import { timingSafeSecretMatch } from "@/lib/security";
import { handleTelegramUpdate } from "@/telegram/bot-handler";
import { isTelegramConfigured, type TelegramUpdate } from "@/telegram/telegram-api";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!isTelegramConfigured()) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_BOT_TOKEN belum dikonfigurasi." },
      { status: 503 }
    );
  }

  // Strict webhook spoofing protection (Rule 04): timing-safe + fail-closed in production
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!expectedSecret && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_WEBHOOK_SECRET wajib diatur di lingkungan produksi." },
      { status: 503 }
    );
  }
  if (expectedSecret) {
    const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
    if (!timingSafeSecretMatch(headerSecret, expectedSecret)) {
      return NextResponse.json({ ok: false, error: "Unauthorized webhook." }, { status: 401 });
    }
  }

  try {
    const update = (await req.json()) as TelegramUpdate;
    await handleTelegramUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (err) {
    // Always ACK accepted updates: a 5xx makes Telegram redeliver the same
    // update and re-trigger paid AI calls. Errors are logged, dedup already
    // guarantees an update is processed at most once.
    console.error("[Telegram Webhook Error]", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ ok: true });
  }
}
