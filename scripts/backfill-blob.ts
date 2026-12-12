/**
 * One-time backfill: push locally-created fabrics (public/uploads or data URLs)
 * to Vercel Blob so the deployed SANGGIT catalog can serve them to buyers.
 *
 * Usage:
 *   BLOB_READ_WRITE_TOKEN="vercel_blob_..." pnpm kit:backfill
 *   # or set the token in .env.local (same token as the Vercel web app)
 *
 * Safe to re-run: items already pointing at public Blob URLs are skipped.
 */
import fs from "fs";
import path from "path";
import { isVercelBlobEnabled, migrateLocalFabricsToBlob } from "../src/lib/storage";

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
}

async function main(): Promise<void> {
  if (!isVercelBlobEnabled()) {
    console.error("[ERROR] BLOB_READ_WRITE_TOKEN belum diisi.");
    console.error('Isi token Blob yang SAMA dengan web Vercel di .env.local lalu jalankan ulang.');
    process.exitCode = 1;
    return;
  }

  const results = await migrateLocalFabricsToBlob();
  if (results.length === 0) {
    console.log("Tidak ada kain lokal untuk dimigrasikan.");
    return;
  }

  for (const r of results) {
    if (r.status === "migrated") {
      console.log(`[OK] ${r.code} (${r.id}) -> ${r.original_image_url}`);
    } else if (r.status === "skipped") {
      console.log(`[SKIP] ${r.code} (${r.id}): ${r.reason}`);
    } else {
      console.error(`[FAIL] ${r.code} (${r.id}): ${r.reason}`);
    }
  }

  const migrated = results.filter((r) => r.status === "migrated").length;
  const failed = results.filter((r) => r.status === "failed").length;
  console.log(`Selesai: ${migrated} dimigrasikan, ${failed} gagal, ${results.length - migrated - failed} dilewati.`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : "Backfill gagal.");
  process.exitCode = 1;
});
