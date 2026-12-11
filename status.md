# STATUS.md — Status Quo SANGGIT

> **Diperbarui**: 11 Desember 2026 (21:50 WIB)
> **Ringkasan cepat lintas-tim (auto-read AI)**: lihat tabel TL;DR di bagian paling atas [`AGENTS.md`](./AGENTS.md)
> **Proposal lengkap 7 bab**: [`docs/PROPOSAL-SANGGIT-HACKATHON.md`](./docs/PROPOSAL-SANGGIT-HACKATHON.md) · **Alur Bot Penjual**: [`docs/TELEGRAM-SELLER-FLOW.md`](./docs/TELEGRAM-SELLER-FLOW.md) · **Dokumentasi alur**: [`docs/APP-FLOWS.md`](./docs/APP-FLOWS.md)

Dokumen ini menjawab satu pertanyaan: **apa yang benar-benar berjalan sekarang, apa yang bergantung konfigurasi, dan apa yang belum ada.** Setiap klaim “jalan” diberi titik rujukan kode. “Teruji” hanya dipakai bila ada bukti eksekusi.

---

## 1. Snapshot Singkat

| Aspek | Keadaan |
|---|---|
| Produk | Web app mobile-first bergaya **Modern Keraton Atelier**: pratinjau baju 3D & Try-On → Kit Jualan `/pasar` (caption + 4 poster PNG) → kalkulator kain/*sanggit* → tech pack WA; plus **Bot Telegram penjual berbasis tombol (5 kartu + promo 0/5/10/15% + IG/TikTok/WA/Shopee)** & deck presentasi `/presentasi` (9 slide) |
| Stack | Next.js 15 (App Router) · React 19 · Three.js/R3F · Gemini (`@google/genai`) · OpenRouter / LLM Agent · HuggingFace / fal.ai · Vercel Blob · Vitest + GitHub Actions CI |
| Status PR | **PR #1** (Mas Faris, *merged*) · **PR #2** (Audit keamanan/tarif/CI, *merged*) · **PR #3** (Fix Hydration `#418`, focus trap slider, trace Vercel Blob, *merged & live*) · **PR #4** (Deck `/presentasi` V4 9 Slide Keynote, *merged & live*) · **PR #5** (UI Modern Keraton Atelier + Batik Kawung/Tumpal + fix TopNav bleed + kalibrasi Try-On Neural & fallback, *merged & live*) · **PR #7** (Mas Faris: Bot Telegram penjual 5 kartu + promo + OpenRouter cache + `Dockerfile.bot`, *merged*) · **PR #6** (Proposal 7 bab `docs/PROPOSAL-SANGGIT-HACKATHON.md` + sinkronisasi PPT `/presentasi`, *merged & live*) |
| Deploy & QA Live | Live di **`https://sanggit-wukirsari.vercel.app`** — **7/7 Live E2E lulus** (0 console/HTTP error) · **`pnpm test` 85/85 lulus (17 file)** · `pnpm build` hijau |

---

## 2. Status per Kapabilitas

Legenda: ✅ berjalan di kode · 🟡 berjalan bila dikonfigurasi · 🧪 ada bukti uji · ⛔ belum ada

### Inti produk

| Kapabilitas | Status | Bukti / Lokasi |
|---|---|---|
| Galeri & landing | ✅ | `src/app/page.tsx` → `listAllFabrics` |
| Unggah web: kompresi → analisis → review → terbit | ✅ | `src/app/unggah/page.tsx` (`runAnalysis`, `handleApproveAndPublish`) |
| Fallback “Tanpa AI Vision” | ✅ | `unggah/page.tsx:185–226` |
| Dewarp perspektif di browser | ✅ | `src/core/perspective-dewarp.ts` |
| Guardrail anti-halusinasi pakem & kualitas foto | ✅🧪 | `src/ai/guardrails.ts`; eval 20 kasus |
| Pratinjau 3D 4 model, geser motif, sanggit, kombinasi polos | ✅ | `src/three/GarmentCanvas.tsx`, `GarmentMesh.tsx` |
| Kartu cerita bilingual ID/EN | ✅ | hasil `story_id`/`story_en` |
| Kalkulator kecukupan kain deterministik (0% AI) | ✅🧪 | `src/core/cutting-engine.ts`; 8 unit test |
| Tech pack PNG + pesan WA santun | ✅ | `src/features/jahit/JahitClient.tsx:177–285`, `src/core/wa-formatter.ts` |
| Kirim tech pack ke Telegram penjahit | 🟡 | `/api/telegram/send-tech-pack`; fallback share link bila belum dikonfigurasi |

### Bot Telegram

| Kapabilitas | Status | Bukti / Lokasi |
|---|---|---|
| Foto kain → analisis → review → terbit + QR | 🟡 | `src/telegram/bot-handler.ts` |
| Menu tombol: Tambah Kain, Pilih Kain, Cek Jahit, Bantuan | ✅ | `bot-handler.ts` (`mainMenuKeyboard`) |
| Alur penjual sepenuhnya berbasis tombol (tanpa mengetik kode kain) | ✅🧪 | `bot-handler.ts`; PR #7 |
| Perintah `/start`, `/help`, `/katalog`, `/kit`, `/cek`, `/stat` | ✅ | `bot-handler.ts` |
| Kit Jualan **5 kartu** (kain asli + 4 simulasi baju) | ✅🧪 | `src/telegram/kit-render.ts`, `kit-service.ts` |
| Harga promo 0/5/10/15% via tombol; harga web tetap awal | ✅🧪 | `bot-handler.ts`, `kit-render.ts` |
| Unduh 5 PNG, format Story/Marketplace, link 3D | ✅ | `bot-handler.ts` (`fullKitKeyboard`) |
| `/stat` ringkasan biaya & latency | ✅ | `bot-handler.ts` |
| Dedup `update_id` | ✅🧪 | `src/telegram/update-dedup.ts` |
| Webhook selalu ACK 200 + auth timing-safe | ✅ | `src/app/api/telegram/webhook/route.ts` |
| Mode polling lokal + worker 24 jam (webhook dilepas) | ✅ | `scripts/telegram-bot-polling.ts`, `Dockerfile.bot` |

### Asisten Jualan

| Kapabilitas | Status | Bukti / Lokasi |
|---|---|---|
| Caption IG (2 gaya), Story, WA Status, Shopee, hashtag | ✅🧪 | `src/core/marketing-templates.ts`; 4 unit test |
| Kartu canvas Feed/Story/Shopee/Pricetag + QR | ✅ | `src/features/pasar/PasarClient.tsx` |
| Halaman kit `/pasar/[id]` | ✅ | `src/app/pasar/[id]/page.tsx` |
| Foto Clean AI (Gemini image-gen + prompt motif) | 🟡 | `src/app/api/marketing/clean/route.ts` |
| Gerbang konfirmasi Asli-vs-Hasil | ✅ (manual) | `PasarClient.tsx:411–449` |

### Observability

| Kapabilitas | Status | Bukti / Lokasi |
|---|---|---|
| Trace per update bot / request web | ✅🧪 | `src/ai/observability.ts`; 4 unit test |
| Span latency + tokens + estimasi biaya | ✅ | `gemini.*`, `vton.*` via `recordSpan` |
| Lihat trace: `/api/traces`, `/stat` | ✅ | `src/app/api/traces/route.ts`, `bot-handler.ts:251` |
| Anvia/Lens | ⛔ | Tidak dipakai; keputusan: tracer ringan sendiri |

---

## 3. Bukti Verifikasi (terakhir dijalankan 11 Des 2026)

| Perintah | Hasil | Cakupan |
|---|---|---|
| `pnpm test` | ✅ **85/85 lulus (17 file)** | cutting engine, security, caption parser, marketing templates, rate limit, tracer, pricing, prompt fallback, dedup, llm-client, openrouter-image, kit-render, catalog-cache, telegram-network, agent |
| `pnpm build` | ✅ hijau | Semua route termasuk `/pasar/[id]`, `/api/marketing/clean`, `/api/traces` |
| `pnpm eval` | ✅ v2 **20/20** (v1 13/20) | **Mode offline** (guardrail simulation, tanpa `GEMINI_API_KEY`) |
| Smoke lokal (prod server) | ✅ | `/api/traces` 200, `/pasar/kain_wkr_001` 200, `/api/marketing/clean` gagal anggun tanpa key |
| Vercel Preview (PR #1) | ✅ (dilaporkan GitHub) | Tidak diperiksa manual di dokumen ini |

> **Yang belum diuji dalam snapshot ini:** eval mode **live Gemini**, alur bot end-to-end dengan token asli, QR dari perangkat berbeda, Try-On dengan `FAL_KEY`, Foto Clean AI dengan kuota image, dan perilaku di HP Android 4G. Jangan mengklaim ini “teruji” sampai dijalankan.

---

## 4. Konfigurasi yang Mempengaruhi Status

| Variabel | Tanpa nilainya | Dengan nilainya |
|---|---|---|
| `GEMINI_API_KEY` | Analyzer pakai fallback lokal; Foto Clean 503 | Analisis vision + image-gen aktif |
| `TELEGRAM_BOT_TOKEN` | Bot tidak berjalan; webhook 503 | Bot polling/webhook aktif |
| `TELEGRAM_WEBHOOK_SECRET` | Webhook terbuka di dev; **503 di production** (fail-closed) | Verifikasi header timing-safe |
| `TELEGRAM_ALLOWED_ADMIN_IDS` | **Semua chat boleh unggah/kit** | Hanya ID terdaftar |
| `TELEGRAM_TAILOR_CHAT_ID` | Tech pack fallback ke share link | Kirim foto tech pack ke penjahit |
| `FAL_KEY` | Try-On lewat HF Gradio (rawan antrean) | FASHN/Kolors cepat |
| `HF_TOKEN` | Space publik tanpa token (limit ketat) | Kuota lebih lega |
| `BLOB_READ_WRITE_TOKEN` | Data kustom lokal + localStorage saja | Persistensi lintas perangkat/lambda |
| `NEXT_PUBLIC_APP_URL` | URL ditebak dari request | Link QR/WA stabil |

---

## 5. Gap & Risiko Terverifikasi

Diurutkan berdasarkan dampak. **Belum diperbaiki** — dicatat agar tidak tersembunyi.

| # | Temuan | Dampak | Lokasi |
|---|---|---|---|
| G1 | **Scan QR tidak tercatat saat orang membuka `/reka`.** Counter hanya naik di `GET /api/fabrics/[id]` dengan `?src=qr_gallery\|wa_link`, yang tidak dipanggil halaman 3D. | KPI pilot “≥50 scan” belum terukur | `src/app/api/fabrics/[id]/route.ts:24–28` vs `src/app/reka/[id]/page.tsx` |
| G2 | **Jalur Telegram tidak dewarp.** `texture_image_url` = foto mentah. | Tekstur 3D dari bot tidak selurus jalur web | `src/telegram/bot-handler.ts:492–515` |
| ~~G3~~ | **✅ Diperbaiki (PR #2):** `approve` bot kini mempertahankan `needs_artisan_confirmation` bila nama motif masih `Belum Dinamai` / belum dikonfirmasi. | Risiko salah klaim pakem tertutup | `src/telegram/bot-handler.ts` |
| ~~G4~~ | **✅ Diperbaiki (PR #2):** `/kit` dan `/stat` kini melewati `isAllowedAdminChat(chatId)`. | Akses admin bot konsisten saat `TELEGRAM_ALLOWED_ADMIN_IDS` diisi | `src/telegram/bot-handler.ts` |
| G5 | **`/api/traces` publik secara default bila `TRACES_ADMIN_TOKEN` kosong** *(diperkeras di PR #2: error span otomatis menyensor API key/Bearer token + dukungan token admin timing-safe opsional)* | Aman untuk demo; kunci dengan `TRACES_ADMIN_TOKEN` saat produksi | `src/app/api/traces/route.ts`, `src/ai/observability.ts` |
| G6 | **Foto Clean AI tanpa auth, rate limit per-instance** *(UI PR #2 kini memberi label jelas: opsional & butuh Gemini Billing aktif; Free Tier = kuota 0)* | Penyalahgunaan kuota image bila billing aktif & URL diketahui | `src/app/api/marketing/clean/route.ts:51–53`, `PasarClient.tsx` |
| G7 | **Klaim “motif 100% asli” tidak universal.** Kartu memotong/menskalakan gambar (`drawCover`); Foto Clean menghasilkan ulang gambar dan verifikasi bergantung manusia | Risiko klaim berlebihan di materi promosi | `PasarClient.tsx:52–67`, `clean/route.ts:111–145` |
| ~~G8~~ | **✅ Diperbaiki (PR #2):** Template Shopee kini membedakan catatan pewarna alam vs sintetis + regression test diperketat. | Tidak lagi salah menyebut sintetis sebagai pewarna alami | `src/core/marketing-templates.ts` |
| G9 | **Rate limit & dedup & trace bersifat per-instance** | Tidak konsisten di multi-lambda Vercel | `src/lib/rate-limit.ts`, `update-dedup.ts`, `observability.ts` |
| ~~G10~~ | **✅ Diperbarui (PR #2):** `pricing.ts` kini memakai tarif resmi Des 2026 (`3.5 Flash-Lite`, Gemini Image `$30/$60/1M`, FASHN `$0.075`, Kolors `$0.070`) dengan keterangan jelas: **simulasi Paid Tier (Free Tier/HF publik = Rp 0 aktual)**. | Angka `/api/traces` & `/stat` akurat untuk Q&A unit economics | `src/ai/pricing.ts` |
| G11 | **`SAMPLE_FABRICS` dimutasi** saat increment scan | Kontrak konstanta dilanggar; count tidak persisten | `src/lib/storage.ts:205–210` |
| G12 | **Dokumen ERD/diagram lama = rancangan, bukan model data aktual** | Membaca dokumen lama bisa menyesatkan | `docs/ARCHITECTURE-AND-ERD.md:129–207` |
| G13 | **`/api/orders/tech-pack` tidak dipakai UI** | Kode mati/duplikasi logika | `src/app/api/orders/tech-pack/route.ts` |
| G14 | **F12 (klasifikasi retry JSON parse) & verifikasi palet di guardrails** belum dikerjakan | Kualitas retry/verifikasi lebih rendah dari rencana | `analyze-fabric.ts:216,228`; tidak ada helper palet |
| G15 | **Belum ada posting otomatis** ke Instagram/Shopee, pencatatan transaksi/omzet persisten | Asisten Jualan = bantu konten, bukan kanal transaksi | by design (lihat EXECUTION-PLAN §3) |

---

## 6. Batas Kejujuran (Tested vs Simulated vs Planned)

- **Berjalan & teruji otomatis**: kalkulator deterministik, guardrail offline, generator caption, rate limit, tracer + redaksi secret error, pricing simulator, dedup, fallback prompt.
- **Tersinkronisasi data primer lapangan (10 Des 2026)**: wawancara langsung Mbak Hiptiyah & Mas Bachtiar (Giriloyo) — harga Rp 800rb–2,5jt, ukuran 2,5m, jahit lokal Rp 250rb, 100–125 potong/bln, pola kaca fisik.
- **Berjalan tapi belum teruji E2E di snapshot ini**: bot Telegram live, Try-On dengan `FAL_KEY`, Foto Clean AI dengan Gemini Billing aktif (akun Free Tier kuota image = 0), persistensi Blob lintas perangkat.
- **Simulasi/teranonimkan**: data kelompok & penjahit (`src/data/sample-partners.ts`), nomor WA demo, dampak omzet warga (baru bisa diukur lewat pilot).
- **Direncanakan, belum ada**: voice-to-caption, Tier B scene-gen, posting otomatis, Anvia/Lens, rate limit persisten, jadwal konten.

---

## 7. Langkah Berikutnya (prioritas, belum dikerjakan)

1. **Ukur KPI QR dengan benar** (G1): tambah pencatatan scan di `/reka` atau pindahkan increment ke halaman.
2. **Aktifkan proteksi env produksi**: isi `TELEGRAM_ALLOWED_ADMIN_IDS` dan opsional `TRACES_ADMIN_TOKEN` di Vercel sebelum panggung.
3. **Dewarp jalur Telegram** (G2) atau beri label jelas bahwa tekstur bot = foto mentah.
4. **Verifikasi live**: jalankan eval mode `GEMINI_API_KEY`, uji bot + QR dari HP lain, rekam video backup demo 60–90 dtk.
5. **Perluas trace persisten** bila butuh lintas-lambda (G9).

---

## 8. Indeks Dokumen

| Dokumen | Isi |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | **Panduan tim, handoff log Faiz ↔ Mas Faris, & data primer Giriloyo (mulai dari sini untuk AI agent)** |
| [`README.md`](./README.md) | Ringkasan & quick start |
| [`docs/APP-FLOWS.md`](./docs/APP-FLOWS.md) | Struktur, orkestrasi fungsi, 8 diagram alur |
| [`docs/EXECUTION-PLAN.md`](./docs/EXECUTION-PLAN.md) | Konteks strategi, Aturan Emas, F1–F13, observability, checklist demo, roadmap |
| [`CHECKPOINT.md`](./CHECKPOINT.md) · [`docs/CHECKPOINT-01-PROBLEM-TO-IDEA.md`](./docs/CHECKPOINT-01-PROBLEM-TO-IDEA.md) | Perumusan masalah dari data primer wawancara Giriloyo → keputusan ide |
| [`docs/RINGKASAN-LENGKAP-SANGGIT-V3.md`](./docs/RINGKASAN-LENGKAP-SANGGIT-V3.md) | Ringkasan menyeluruh SANGGIT V3, data wawancara, dan posisi desa kuat digital |
| [`docs/ARCHITECTURE-AND-ERD.md`](./docs/ARCHITECTURE-AND-ERD.md) | **Rancangan awal** (ERD & arsitektur historis) |
| [`docs/API-AND-AI-SPEC.md`](./docs/API-AND-AI-SPEC.md) | Rancangan kontrak API & prompt |
| [`docs/TELEGRAM-INTEGRATION-SPEC.md`](./docs/TELEGRAM-INTEGRATION-SPEC.md) | Rancangan alur bot |
| [`docs/WIREFRAMES-AND-UX.md`](./docs/WIREFRAMES-AND-UX.md) | Sistem desain & wireframe |
| [`docs/SETUP-AND-DEPLOY-GUIDE.md`](./docs/SETUP-AND-DEPLOY-GUIDE.md) | Setup key & deploy |
| [`BRD.md`](./BRD.md) · [`SPEK.md`](./SPEK.md) | Bisnis & spesifikasi produk |
