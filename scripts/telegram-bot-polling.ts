import fs from "fs";
import path from "path";
import { handleTelegramUpdate } from "../src/telegram/bot-handler";
import { getPublicLinkReadiness } from "../src/lib/app-url";
import {
  configureTelegramNetwork,
  isTelegramConfigured,
  tgGetMe,
  tgGetUpdates,
  tgDeleteWebhook,
  tgGetWebhookInfo,
} from "../src/telegram/telegram-api";

// Fix flaky IPv6 (Happy Eyeballs) before any network call — see RCA in
// docs/TELEGRAM-MARKETING-TEST.md. Must run before the first fetch.
configureTelegramNetwork();

// Auto-load .env.local so local dev/demo works with 1 command: `pnpm bot:telegram`
const envLocalPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  const lines = fs.readFileSync(envLocalPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2];
    }
  }
}

async function main() {
  if (!isTelegramConfigured()) {
    console.error("[ERROR] TELEGRAM_BOT_TOKEN belum diisi di .env.local!");
    console.error("Cara cepat (30 detik):");
    console.error("  1. Buka @BotFather di Telegram -> ketik /newbot");
    console.error("  2. Salin token ke .env.local -> TELEGRAM_BOT_TOKEN=\"...\"");
    console.error("  3. Jalankan ulang: pnpm bot:telegram");
    process.exit(1);
  }

  const me = await tgGetMe();
  if (!me.ok) {
    console.error("[ERROR] Token TELEGRAM_BOT_TOKEN tidak valid atau koneksi gagal.");
    process.exit(1);
  }

  if (process.env.TELEGRAM_POLLING_OWNS_BOT === "1") {
    if (!await tgDeleteWebhook()) throw new Error("Webhook gagal dinonaktifkan; polling tidak boleh berjalan bersamaan.");
  } else {
    const webhook = await tgGetWebhookInfo();
    if (!webhook.ok || webhook.active) {
      throw new Error("Webhook Telegram masih aktif atau statusnya tidak terbaca. Jalankan bot lokal dengan TELEGRAM_POLLING_OWNS_BOT=1 agar tombol bisa diterima lewat polling.");
    }
  }

  console.log("===============================================================");
  console.log(`  SANGGIT Telegram Bot AKTIF (@${me.username})`);
  console.log("  Mode: Local Long-Polling (tanpa ngrok)");
  console.log(`  Web App URL: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}`);
  console.log("  Kirim foto kain atau /start ke bot di HP Anda sekarang!");

  const readiness = getPublicLinkReadiness();
  if (!readiness.ready) {
    console.warn("---------------------------------------------------------------");
    console.warn("  [PERINGATAN] Tautan baju 3D untuk pembeli BELUM SIAP dibagikan:");
    if (!readiness.isHttps) {
      console.warn(`  - NEXT_PUBLIC_APP_URL = "${readiness.baseUrl}" (bukan https).`);
      console.warn("    Isi dengan domain web produksi, mis. https://sanggit-wukirsari.vercel.app");
    }
    if (!readiness.sharedStorage) {
      console.warn("  - BLOB_READ_WRITE_TOKEN kosong; kain bot tidak terbaca di web Vercel.");
      console.warn("    Isi dengan token Blob yang SAMA seperti web produksi.");
    }
    console.warn("  Kit gambar & caption tetap jalan; hanya tombol tautan 3D yang tertahan.");
    console.warn("---------------------------------------------------------------");
  }
  console.log("===============================================================\n");

  let offset = 0;
  while (true) {
    try {
      const updates = await tgGetUpdates(offset, 25);
      for (const upd of updates) {
        offset = Math.max(offset, upd.update_id + 1);
        console.log(`[TG] Update #${upd.update_id} diterima`);
        try {
          await handleTelegramUpdate(upd);
        } catch (updErr) {
          console.error(`[TG] Update #${upd.update_id} gagal:`, updErr);
        }
      }
    } catch (err) {
      console.error("[TG Polling Error]", err);
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
}

main();
