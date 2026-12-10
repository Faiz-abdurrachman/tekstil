import fs from "fs";
import path from "path";
import { handleTelegramUpdate } from "../src/telegram/bot-handler";
import { isTelegramConfigured, tgGetMe, tgGetUpdates } from "../src/telegram/telegram-api";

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

  console.log("===============================================================");
  console.log(`  SANGGIT Telegram Bot AKTIF (@${me.username})`);
  console.log("  Mode: Local Long-Polling (tanpa ngrok)");
  console.log(`  Web App URL: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}`);
  console.log("  Kirim foto kain atau /start ke bot di HP Anda sekarang!");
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
