/**
 * Zero-dependency official Telegram Bot API wrapper using native fetch() + FormData.
 * All tokens stay strictly server-side (Rule 04).
 */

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

  const res = await fetch(apiUrl("sendMessage"), {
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

  const res = await fetch(apiUrl("sendPhoto"), {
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

export async function tgAnswerCallbackQuery(
  callbackQueryId: string,
  text?: string
): Promise<void> {
  await fetch(apiUrl("answerCallbackQuery"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text: text?.slice(0, 180),
    }),
  });
}

export async function tgDownloadPhotoAsDataUrl(
  fileId: string
): Promise<{ ok: boolean; dataUrl?: string; buffer?: Buffer; error?: string }> {
  const token = getTelegramBotToken();
  if (!token) return { ok: false, error: "Token bot belum diatur." };

  const metaRes = await fetch(apiUrl(`getFile?file_id=${encodeURIComponent(fileId)}`));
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
  const dlRes = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`);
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
  const res = await fetch(
    apiUrl(`getUpdates?offset=${offset}&timeout=${timeoutSec}&allowed_updates=["message","callback_query"]`)
  );
  const json = await res.json();
  if (!json.ok || !Array.isArray(json.result)) return [];
  return json.result as TelegramUpdate[];
}

export async function tgGetMe(): Promise<{ ok: boolean; username?: string; first_name?: string }> {
  const res = await fetch(apiUrl("getMe"));
  const json = await res.json();
  return {
    ok: Boolean(json.ok),
    username: json.result?.username,
    first_name: json.result?.first_name,
  };
}
