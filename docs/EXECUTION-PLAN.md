# EXECUTION PLAN — SANGGIT v1.1 (Asisten Jualan + Hardening + Observability)

> **Status**: Dieksekusi 10 Des 2026 (Checkpoint #1 → Demo Day 12 Des 2026).
> **Baseline terverifikasi**: `pnpm test` lulus penuh · `pnpm eval` v2 20/20 (mode offline) · `pnpm build` hijau · smoke `/api/traces` + `/pasar/[id]` OK.
> **Prinsip**: AI di tempat yang tepat · motif batik tidak pernah digambar ulang AI · semua capability bisa diukur.
> **Panduan tim & handoff**: [`../AGENTS.md`](../AGENTS.md) · **Status terkini & gap terbuka**: [`../status.md`](../status.md) · **Alur implementasi**: [`APP-FLOWS.md`](./APP-FLOWS.md).

---

## 1. Konteks & Temuan Lapangan (Tersinkronisasi Wawancara 10 Des 2026)

- **Wawancara primer di Kampung Batik Giriloyo** (Mbak Hiptiyah — Pengurus Senior Paguyuban & Mas Bachtiar — Sekretaris Paguyuban): website/IG menjadi pintu survei awal, namun transaksi dominan **offline**; hambatan promosi online = **keterbatasan SDM** (35 pengurus, mayoritas pembatik ibu-ibu; baru segelintir pengurus muda seperti Mas Bachtiar yang aktif konten harian).
- Harga kain batik tulis manual (2,5 m × 1,05–1,10 m, proses 2–3 bulan) adalah **Rp 800rb–2,5jt** dengan penjualan galeri paguyuban ~**100–125 potong/bulan**. Di galeri bahkan sudah ada **pola kaca kerangka baju** inisiatif Mas Bachtiar untuk membantu pembeli offline membayangkan bentuk baju — SANGGIT melengkapinya secara digital (3D 360° + Try-On) untuk pembeli online.
- Jasa jahit mitra lokal Giriloyo jauh lebih terjangkau (**~Rp 250rb/baju** vs Rp 500rb–700rb di luar desa), tetapi mayoritas pembeli masih pulang membawa kain lembaran saja.
- Rantai nilai bocor di 3 titik: **(0) trafik/distribusi & beban konten promosi**, **(1) konversi imajinasi pembeli online**, **(2) nilai jahit keluar desa**.
  SANGGIT v1 menyentuh (1) dan (2); **Asisten Jualan menambahkan layer (0)**.

## 2. Aturan Emas (dipakai di pitch & produk)

> **"AI tidak pernah menggambar ulang motif batik."**

| Tier | Cara | Garansi motif | Status |
|---|---|---|---|
| A — Kartu komposit | Canvas deterministik: foto kain asli + harga + brand + QR | Pergantian motif 0% (foto asli dipakai apa adanya), **namun kartu memotong/menskalakan gambar agar mengisi frame** | ✅ Dibangun (`/pasar/[id]`) |
| B — AI scene + tempel kode | AI membuat latar bersih, kode menempel tekstur asli | 100% (motif dari kode, bukan AI) | Roadmap |
| C — AI image-gen langsung | Gemini edit dengan foto asli sebagai input + aturan keras motif | Tidak absolut → **wajib gerbang konfirmasi manusia** | ✅ Dibangun (Foto Clean AI) |

## 3. Flow Asisten Jualan

```
Admin foto kain → Bot Telegram (+caption harga/dimensi)
  ├─ AI Vision: validasi blur/gelap, kartu cerita ID/EN (existing)
  ├─ Review admin → [✅ Terbitkan] [✏️ Edit] [📐 Ganti Panjang]
  └─ Setelah terbit → QR + tombol [🎨 Buat Kit Jualan]
        ├─ 🎨 Caption IG (gaya cerita & jual singkat)
        ├─ 📱 Story & WA Status
        ├─ 🛒 Judul + Deskripsi Shopee
        ├─ 🧵 Link Baju 3D  (/reka/:id)
        └─ 🌐 Halaman Kit     (/pasar/:id) → unduh kartu + Foto Clean AI
Pembeli: scan QR/link → /reka (3D 360°) → /jahit (kalkulator sanggit) → Tech Pack WA penjahit desa
```

> Catatan implementasi: jalur bot saat ini **tidak melakukan dewarp** (tekstur = foto mentah) dan tombol kit muncul **setelah terbit**, bukan di layar review draf. Detail & gap: [`../status.md`](../status.md).

Perintah bot: `/start` `/bantuan` · `/katalog` · `/cek panjang XL 225 sanggit` · `/kit WKR-2026-001` · `/stat`.

## 4. Arsitektur Teknis yang Dibangun

| Area | File |
|---|---|
| Caption deterministik (0% AI) | `src/core/marketing-templates.ts` |
| Asisten jualan bot (`/kit`, callback kit, tombol pasca-terbit) | `src/telegram/bot-handler.ts` |
| Halaman kit + kartu canvas 4 ukuran + Foto Clean AI UI | `src/app/pasar/[id]/page.tsx`, `src/features/pasar/PasarClient.tsx` |
| Foto Clean AI (Gemini image-gen + guardrail prompt) | `src/app/api/marketing/clean/route.ts`, `prompts/v1/clean-scene.txt` |
| Micro-tracer GenAI/fal | `src/ai/observability.ts`, `src/ai/pricing.ts`, `src/app/api/traces/route.ts` |
| Rate limit per-IP | `src/lib/rate-limit.ts` |
| Prompt fallback anti-ENOENT | `src/ai/prompt-fallbacks.ts` |
| Dedup update Telegram | `src/telegram/update-dedup.ts` |

### Kartu yang diunduh di `/pasar/[id]`
Feed IG 1080×1080 · Story IG 1080×1920 · Foto Shopee 1000×1000 · Pricetag cetak ≈8,5×5,4 cm (QR).
Semua memakai tekstur kain asli; QR mengarah ke `/reka/:id`.

## 5. Fix Codebase (F1–F11, F13) — Selesai; F12 tertunda

| Kode | Perbaikan | File |
|---|---|---|
| F1 | Rate limit 10 req/mnt per-IP (create kain 20) | `lib/rate-limit.ts` + 4 route |
| F2 | Try/catch Gemini di bot → balasan ramah, tidak 500 | `bot-handler.ts` |
| F3 | Retry fetch 1× di route loader (baca `data.fabric`, tanpa scan ganda) | `FabricRouteLoader.tsx` |
| F4 | Saran 2-lembar pakai simulasi `computeRaw` (status jujur) | `cutting-engine.ts` |
| F5 | Kode ORD 4-digit konsisten (9.900 kombinasi) | `send-tech-pack/route.ts` |
| F6 | dpr canvas try-on 6 → 2 | `GarmentCanvas.tsx` |
| F7 | Error server → `BACKEND_UNREACHABLE` (escape hatch "Tanpa AI" muncul) | `analyze/route.ts` |
| F8 | Prompt fallback tertanam + unit test sinkronisasi | `prompt-fallbacks.ts` |
| F9 | Budget Tier-1B→Tier-2 (ceiling `started+53s`) | `try-on.ts` |
| F10 | fal timeout deadline-aware | `vton-neural.ts` |
| F11 | Dedup `update_id` + webhook selalu 200 + retry fal hanya pre-accept | `update-dedup.ts`, `webhook/route.ts`, `vton-neural.ts` |
| F13 | Token `usageMetadata` tercatat (dasar biaya) | `analyze-fabric.ts`, `try-on.ts`, `clean/route.ts` |

> **F12 tidak dikerjakan** (klasifikasi retry JSON-parse & verifikasi kemiripan palet) — dicatat sebagai gap terbuka di [`../status.md`](../status.md) (G14).

## 6. Observability (tanpa Anvia/Lens)

- 1 trace per update Telegram (id `telegram_*`) dan per request web (`web_*`), via `AsyncLocalStorage`.
- Span: `gemini.analyze_fabric` (per attempt: model, tokens in/out, est. Rp), `gemini.pose_fit`, `gemini.image_gen`, `gemini.clean_image`, `vton.<engine>` (+retry), `tg.download_photo`, `bot.photo_upload`.
- Lihat: `GET /api/traces?limit=100` · perintah bot `/stat` (24 jam: jumlah, error, avg ms, est. Rp).
- Penyimpanan: ring buffer 400 span (memori) + `data/runtime-traces.jsonl` (gitignored; efemeral di Vercel).
- **Limitasi jujur**: per-instance lambda, JSONL efemeral, harga = estimasi (`src/ai/pricing.ts`).

## 7. Foto Clean AI (Tier C) — Rules

1. Input: foto kain asli. Output: 1 foto marketing.
2. Prompt `prompts/v1/clean-scene.txt` + fallback tertanam; aturan keras: motif/warna/proporsi **tidak boleh berubah**, hanya latar/cahaya.
3. Tiga latar: flat-lay bersih, meja kayu hangat, model baju polos.
4. **Gerbang manusia wajib**: UI menampilkan Asli vs Hasil berdampingan; pengguna menyetujui sebelum unduh.
5. Route di-rate-limit (6/mnt) dan tercatat span (`gemini.clean_image`).

## 8. Gerbang Verifikasi (jalankan sebelum Demo Day)

```bash
pnpm test    # 37/37
pnpm eval    # v2 20/20 (live: isi GEMINI_API_KEY)
pnpm build   # hijau
```

Smoke manual: `/api/health` · `/api/traces` · `/pasar/kain_wkr_001` · kirim foto ke bot `pnpm bot:telegram` → `/kit WKR-...`.

## 9. Checklist Demo Day

- [ ] Env: `GEMINI_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_ALLOWED_ADMIN_IDS` (kunci ke chat admin), `BLOB_READ_WRITE_TOKEN`, `FAL_KEY` (opsional, stabilitas try-on).
- [ ] QR diuji dari **HP lain / incognito** (ketergantungan Blob + localStorage).
- [ ] Video backup demo offline + 3 sampel kain.
- [ ] Telegram bot: `/stat` memperlihatkan span & estimasi biaya (bukti observability).
- [ ] Batasi akses bot ke admin (jangan biarkan terbuka saat panggung).

## 10. Roadmap Pasca-Hackathon

1. **Voice-to-caption**: voice note Jawa/Indonesia → transkripsi → draf caption (nol mengetik untuk ibu-ibu).
2. **Tier B scene-gen**: AI membuat latar, kode menempel tekstur → foto "clean" dengan garansi motif.
3. **Anvia Agent + Lens**: bungkus analyze/clean sebagai Anvia `Agent` tool, trace native Lens (self-hosted, OTel). Spike dulu di `/tmp/opencode/anvia-spike`.
4. **Rate limit persisten** (Upstash/Redis) + dedup lintas-instance.
5. **Post scheduler & bukti sosial**: pengingat posting, loop foto hasil jahit → testimoni.
6. **Pilot 2 minggu**: ≥50 scan/klik, ≥5 tech pack WA, ukur omzet jahit desa.

## 11. Definition of Done (v1.1)

- [x] 3 layar inti tetap berjalan (tidak diubah perilakunya)
- [x] Asisten Jualan: caption IG/Shopee/Story + 4 kartu unduhan + Foto Clean AI ber-gerbang
- [x] Bot `/kit` + tombol pasca-terbit + `/stat`
- [x] Observability GenAI/fal terukur per agent/call
- [x] Semua fix demo-day F1–F13
- [x] Test/eval/build hijau
