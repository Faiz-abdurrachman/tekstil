/**
 * Zero-dependency official Telegram Bot API wrapper using native fetch() + FormData.
 * All tokens stay strictly server-side (Rule 04).
 */

import net from "node:net";

export interface TelegramInlineButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface TelegramPhotoSize {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  file_size?: number;
}

export interface TelegramMessage {
  message_id: number;
  chat: { id: number; type: string };
  from?: { id: number; is_bot?: boolean };
  text?: string;
  caption?: string;
  photo?: TelegramPhotoSize[];
}

export interface TelegramCallbackQuery {
  id: string;
  from: { id: number };
  message?: TelegramMessage;
  data?: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB safety limit

export function getTelegramBotToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  return token && token.length > 15 ? token : null;
}

export function getTelegramTailorChatId(): string | null {
  const id = process.env.TELEGRAM_TAILOR_CHAT_ID?.trim();
  return id && id.length > 0 ? id : null;
}

export function isTelegramConfigured(): boolean {
  return Boolean(getTelegramBotToken());
}

export function isAllowedAdminChat(chatId: number): boolean {
  const raw = process.env.TELEGRAM_ALLOWED_ADMIN_IDS?.trim();
  if (!raw) return true; // Open during demo unless explicitly restricted
  const allowed = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return allowed.includes(String(chatId));
}

function apiUrl(method: string): string {
  const token = getTelegramBotToken();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set.");
  return `https://api.telegram.org/bot${token}/${method}`;
}

/**
 * Network hardening for local long-polling.
 *
 * Node 22 enables `autoSelectFamily` (Happy Eyeballs) by default, racing IPv6
 * and IPv4. On networks where IPv6 is blackholed, that race intermittently
 * fails with `AggregateError [ETIMEDOUT]` even though IPv4 works. Disabling it
 * makes Node use the resolver's order deterministically.
 *
 * Intentional scope: only applied for the local bot process, never on Vercel
 * (whose network handles IPv6 correctly). Opt out with TELEGRAM_FORCE_IPV4=0.
 */
export function configureTelegramNetwork(): void {
  if (process.env.VERCEL) return;
  if (process.env.TELEGRAM_FORCE_IPV4 === "0") return;
  try {
    net.setDefaultAutoSelectFamily(false);
  } catch {
    // Older Node without the API — harmless.
  }
}

const TRANSIENT_RE = /fetch failed|ETIMEDOUT|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ENETUNREACH/i;

function isTransient(err: unknown): boolean {
  const e = err as { message?: string; cause?: { code?: string; errors?: Array<{ code?: string }> } };
  const codes = [e?.cause?.code, ...(e?.cause?.errors?.map((x) => x.code) ?? [])]
    .filter(Boolean)
    .join(",");
  return TRANSIENT_RE.test(`${e?.message ?? ""} ${codes}`);
}

/**
 * fetch() wrapper with a short retry for transient network failures. Keeps
 * Telegram calls resilient to flaky connections without hiding real API errors.
 */
async function telegramFetch(url: string, init?: RequestInit, attempts = 3): Promise<Response> {
  let lastErr: unknown;
  for (let i = 1; i <= attempts; i += 1) {
    try {
      return await fetch(url, init);
    } catch (err) {
      lastErr = err;
      if (!isTransient(err) || i === attempts) break;
      await new Promise((r) => setTimeout(r, 400 * i));
    }
  }
  throw lastErr;
}

export async function tgSendMessage(
  chatId: number | string,
  text: string,
  inlineKeyboard?: TelegramInlineButton[][]
): Promise<{ ok: boolean; message_id?: number; description?: string }> {
  const body: Record<string, unknown> = {
    chat_id: chatId,
    text,
    disable_web_page_preview: false,
  };
  if (inlineKeyboard && inlineKeyboard.length > 0) {
    body.reply_markup = { inline_keyboard: inlineKeyboard };
  }

  const res = await telegramFetch(apiUrl("sendMessage"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  return {
    ok: Boolean(json.ok),
    message_id: json.result?.message_id,
    description: json.description,
  };
}

export async function tgSendPhotoBuffer(
  chatId: number | string,
  buffer: Buffer,
  filename: string,
  caption: string,
  inlineKeyboard?: TelegramInlineButton[][]
): Promise<{ ok: boolean; message_id?: number; description?: string }> {
  const form = new FormData();
  form.append("chat_id", String(chatId));
  form.append("caption", caption.slice(0, 1020)); // Telegram photo caption limit 1024 chars
  if (inlineKeyboard && inlineKeyboard.length > 0) {
    form.append("reply_markup", JSON.stringify({ inline_keyboard: inlineKeyboard }));
  }

  const mime = filename.endsWith(".png") ? "image/png" : "image/jpeg";
  const blob = new Blob([new Uint8Array(buffer)], { type: mime });
  form.append("photo", blob, filename);

  const res = await telegramFetch(apiUrl("sendPhoto"), {
    method: "POST",
    body: form,
  });
  const json = await res.json();
  return {
    ok: Boolean(json.ok),
    message_id: json.result?.message_id,
    description: json.description,
  };
}

export interface TelegramMediaPhoto {
  buffer: Buffer;
  filename: string;
  caption?: string;
}

/**
 * Sends 2–10 photos as one album (media group) using attach:// multipart
 * references. Used for the five-slide Kit Jualan album.
 */
export async function tgSendMediaGroupBuffers(
  chatId: number | string,
  photos: TelegramMediaPhoto[]
): Promise<{ ok: boolean; description?: string }> {
  if (photos.length === 0) return { ok: false, description: "NO_PHOTOS" };

  const form = new FormData();
  form.append("chat_id", String(chatId));

  const media: Array<Record<string, unknown>> = [];
  photos.slice(0, 10).forEach((photo, index) => {
    const key = `photo${index}`;
    const mime = photo.filename.endsWith(".png") ? "image/png" : "image/jpeg";
    form.append(key, new Blob([new Uint8Array(photo.buffer)], { type: mime }), photo.filename);
    const item: Record<string, unknown> = { type: "photo", media: `attach://${key}` };
    if (photo.caption) item.caption = photo.caption.slice(0, 1020);
    media.push(item);
  });
  form.append("media", JSON.stringify(media));

  const res = await telegramFetch(apiUrl("sendMediaGroup"), {
    method: "POST",
    body: form,
  });
  const json = await res.json();
  return { ok: Boolean(json.ok), description: json.description };
}

export async function tgAnswerCallbackQuery(
  callbackQueryId: string,
  text?: string
): Promise<void> {
  await telegramFetch(apiUrl("answerCallbackQuery"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text: text?.slice(0, 180),
    }),
  });
}

export async function tgSendDocumentBuffer(
  chatId: number | string,
  buffer: Buffer,
  filename: string,
  caption: string,
  inlineKeyboard?: TelegramInlineButton[][]
): Promise<{ ok: boolean; message_id?: number; description?: string }> {
  const form = new FormData();
  form.append("chat_id", String(chatId));
  // Document caption limit is 1024 chars.
  form.append("caption", caption.slice(0, 1020));
  if (inlineKeyboard && inlineKeyboard.length > 0) {
    form.append("reply_markup", JSON.stringify({ inline_keyboard: inlineKeyboard }));
  }
  const mime = filename.endsWith(".png") ? "image/png" : "application/octet-stream";
  const blob = new Blob([new Uint8Array(buffer)], { type: mime });
  form.append("document", blob, filename);

  const res = await telegramFetch(apiUrl("sendDocument"), {
    method: "POST",
    body: form,
  });
  const json = await res.json();
  return {
    ok: Boolean(json.ok),
    message_id: json.result?.message_id,
    description: json.description,
  };
}

export async function tgDownloadPhotoAsDataUrl(
  fileId: string
): Promise<{ ok: boolean; dataUrl?: string; buffer?: Buffer; error?: string }> {
  const token = getTelegramBotToken();
  if (!token) return { ok: false, error: "Token bot belum diatur." };

  const metaRes = await telegramFetch(apiUrl(`getFile?file_id=${encodeURIComponent(fileId)}`));
  const metaJson = await metaRes.json();
  if (!metaJson.ok || !metaJson.result?.file_path) {
    return { ok: false, error: "Gagal mengambil berkas foto dari Telegram." };
  }
  if (metaJson.result.file_size && metaJson.result.file_size > MAX_PHOTO_BYTES) {
    return {
      ok: false,
      error: "Ukuran foto melebihi batas aman 5 MB. Mohon kirim foto standar (kompresi Telegram).",
    };
  }

  const filePath = metaJson.result.file_path as string;
  const dlRes = await telegramFetch(`https://api.telegram.org/file/bot${token}/${filePath}`);
  if (!dlRes.ok) {
    return { ok: false, error: "Gagal mengunduh gambar dari server Telegram." };
  }
  const arrBuf = await dlRes.arrayBuffer();
  if (arrBuf.byteLength > MAX_PHOTO_BYTES) {
    return { ok: false, error: "Ukuran foto melebihi 5 MB." };
  }

  const buffer = Buffer.from(arrBuf);
  const mime = filePath.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
  const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
  return { ok: true, dataUrl, buffer };
}

export async function tgGetUpdates(offset: number, timeoutSec = 25): Promise<TelegramUpdate[]> {
  const res = await telegramFetch(
    apiUrl(`getUpdates?offset=${offset}&timeout=${timeoutSec}&allowed_updates=["message","callback_query"]`)
  );
  const json = await res.json();
  if (!json.ok || !Array.isArray(json.result)) return [];
  return json.result as TelegramUpdate[];
}

/** Switch one bot token from webhook delivery to the always-on polling worker. */
export async function tgDeleteWebhook(): Promise<boolean> {
  const res = await telegramFetch(apiUrl("deleteWebhook"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ drop_pending_updates: false }),
  });
  const json = await res.json();
  return Boolean(json.ok);
}

export async function tgGetWebhookInfo(): Promise<{ ok: boolean; active: boolean }> {
  const res = await telegramFetch(apiUrl("getWebhookInfo"));
  const json = await res.json();
  return { ok: Boolean(json.ok), active: Boolean(json.result?.url) };
}

export async function tgGetMe(): Promise<{ ok: boolean; username?: string; first_name?: string }> {
  const res = await telegramFetch(apiUrl("getMe"));
  const json = await res.json();
  return {
    ok: Boolean(json.ok),
    username: json.result?.username,
    first_name: json.result?.first_name,
  };
}
