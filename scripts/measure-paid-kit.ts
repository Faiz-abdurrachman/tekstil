/** Controlled paid smoke test: pnpm exec tsx scripts/measure-paid-kit.ts --paid [fabric-code]. */
import fs from "fs";
import path from "path";
import { buildFullKit } from "../src/telegram/kit-service";
import { listAllFabrics } from "../src/lib/storage";
import { isVercelBlobEnabled } from "../src/lib/storage";
import { getAppBaseUrl } from "../src/lib/app-url";
import { configureTelegramNetwork, isTelegramConfigured, tgGetWebhookInfo } from "../src/telegram/telegram-api";
import { tgSendMediaGroupBuffers, tgSendMessage } from "../src/telegram/telegram-api";
import { handleTelegramUpdate } from "../src/telegram/bot-handler";

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
}

async function main(): Promise<void> {
  if (process.argv[2] !== "--paid") throw new Error("Panggilan berbayar memerlukan --paid dan kode kain opsional.");
  const promoRaw = process.argv.find((arg) => arg.startsWith("--promo="))?.split("=")[1] ?? "0";
  const promo = Number(promoRaw);
  if (promo !== 0 && promo !== 5 && promo !== 10 && promo !== 15) throw new Error("Promo harus 0, 5, 10, atau 15 persen.");
  const promoPercent: 0 | 5 | 10 | 15 = promo;
  const fabrics = await listAllFabrics();
  const ref = process.argv[3]?.startsWith("--") ? undefined : process.argv[3];
  const fabric = ref
    ? fabrics.find((item) => item.code === ref || item.id === ref)
    : fabrics.find((item) => !item.is_sample) ?? fabrics[0];
  if (!fabric) throw new Error("Kain tidak ditemukan.");
  const result = await buildFullKit(fabric, "instagram", 0, async (message) => {
    console.log(message);
  }, promoPercent);
  console.log(JSON.stringify({
    fabric: fabric.code,
    promoPercent,
    sample: Boolean(fabric.is_sample),
    sharedStorage: isVercelBlobEnabled(),
    publicAppUrl: getAppBaseUrl().startsWith("https://"),
    telegramConfigured: isTelegramConfigured(),
    singleAdminDestination: Boolean(process.env.TELEGRAM_ALLOWED_ADMIN_IDS?.trim() && !process.env.TELEGRAM_ALLOWED_ADMIN_IDS.includes(",")),
    ok: result.ok,
    slides: result.ok ? result.kit.slides.length : 0,
    error: result.ok ? undefined : result.error,
    ...result.metrics,
  }, null, 2));
  if (process.argv.includes("--check-webhook")) {
    configureTelegramNetwork();
    console.log("Telegram webhook status:", await tgGetWebhookInfo());
  }
  if (result.ok && process.argv.includes("--send-preview")) {
    const rawId = process.env.TELEGRAM_ALLOWED_ADMIN_IDS?.trim() || "";
    const chatId = Number(rawId);
    if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(chatId) || !isTelegramConfigured()) {
      throw new Error("Pengiriman preview memerlukan satu TELEGRAM_ALLOWED_ADMIN_IDS dan TELEGRAM_BOT_TOKEN yang valid.");
    }
    const sent = await tgSendMediaGroupBuffers(chatId, result.kit.slides.map((slide, index) => ({
      buffer: slide.buffer,
      filename: slide.filename,
      caption: index === 0 ? `Pratinjau 5 kartu ${fabric.code} · kain asli + 4 ilustrasi AI` : undefined,
    })));
    if (!sent.ok) throw new Error(`Telegram menolak album: ${sent.description || "tidak diketahui"}`);
    await tgSendMessage(chatId, "Pratinjau kit berhasil dikirim. Link web 3D belum terverifikasi di lingkungan lokal ini; periksa harga kain dan tunggu penyimpanan bersama aktif sebelum mengunggah caption ke pelanggan.");
    console.log("Telegram preview: 5-slide album delivered to configured admin.");
  }
  if (result.ok && process.argv.includes("--send-live-flow")) {
    configureTelegramNetwork();
    const rawId = process.env.TELEGRAM_ALLOWED_ADMIN_IDS?.trim() || "";
    const chatId = Number(rawId);
    if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(chatId) || !isTelegramConfigured()) {
      throw new Error("Uji alur bot memerlukan satu TELEGRAM_ALLOWED_ADMIN_IDS dan TELEGRAM_BOT_TOKEN yang valid.");
    }
    const started = Date.now();
    await handleTelegramUpdate({
      update_id: -Date.now(),
      callback_query: {
        id: "local-smoke-test",
        from: { id: chatId },
        message: { message_id: 0, chat: { id: chatId, type: "private" } },
        data: `kapply:${promoPercent}:${fabric.id}`,
      },
    });
    console.log(`Bot flow completed in ${((Date.now() - started) / 1000).toFixed(1)} seconds; inspect the configured Telegram admin chat for album, captions, and download controls.`);
  }
  if (result.ok && process.argv.includes("--export")) {
    const output = path.join(process.cwd(), "data", `kit-preview-${Date.now()}`);
    fs.mkdirSync(output, { recursive: true });
    for (const slide of result.kit.slides) fs.writeFileSync(path.join(output, slide.filename), slide.buffer);
    console.log(`Five PNG files saved to ${output}`);
  }
  if (!result.ok) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : "Kit gagal dijalankan.");
  process.exitCode = 1;
});
