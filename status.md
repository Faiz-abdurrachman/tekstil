# STATUS.md — Status Quo SANGGIT

> **Diperbarui**: 10 Desember 2026
> **Commit acuan**: `main` @ `88b4217` (merge PR #1)
> **Dokumentasi alur**: [`docs/APP-FLOWS.md`](./docs/APP-FLOWS.md) · **Rencana kerja**: [`docs/EXECUTION-PLAN.md`](./docs/EXECUTION-PLAN.md)

Dokumen ini menjawab satu pertanyaan: **apa yang benar-benar berjalan sekarang, apa yang bergantung konfigurasi, dan apa yang belum ada.** Setiap klaim “jalan” diberi titik rujukan kode. “Teruji” hanya dipakai bila ada bukti eksekusi.

---

## 1. Snapshot Singkat

| Aspek | Keadaan |
|---|---|
| Produk | Web app mobile-first: foto kain → AI analisis → pratinjau baju 3D → kalkulator kain/*sanggit* → tech pack WA; plus bot Telegram admin dan Asisten Jualan (caption + kartu + Foto Clean AI) |
| Stack | Next.js 15 (App Router) · React 19 · Three.js/R3F · Gemini (`@google/genai`) · fal.ai / HuggingFace · Vercel Blob (opsional) · Vitest |
| Branch kerja | `main` (PR #1 sudah merged) |
| Deploy | Vercel Preview tercatat sukses pada PR #1 — **belum diverifikasi ulang** untuk alur end-to-end dengan semua key |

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
| Foto kain → analisis → review → terbit + QR | 🟡 | `src/telegram/bot-handler.ts:268–353`, `:478–567` |
| Perintah `/katalog`, `/cek`, `/start` | ✅ | `bot-handler.ts:94–169` |
| Asisten Jualan `/kit` + tombol pasca-terbit | 🟡 | `bot-handler.ts:171–250`, `:389–428` |
| `/stat` ringkasan biaya & latency | ✅ | `bot-handler.ts:251–266` |
| Dedup `update_id` | ✅🧪 | `src/telegram/update-dedup.ts` |
| Webhook selalu ACK 200 + auth timing-safe | ✅ | `src/app/api/telegram/webhook/route.ts` |
| Mode polling lokal | ✅ | `scripts/telegram-bot-polling.ts` |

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

## 3. Bukti Verifikasi (terakhir dijalankan 10 Des 2026)

| Perintah | Hasil | Cakupan |
|---|---|---|
| `pnpm test` | ✅ 37/37 lulus (9 file) | cutting engine, security, caption parser, marketing templates, rate limit, tracer, pricing, prompt fallback, dedup |
| `pnpm eval` | ✅ v2 **20/20** (v1 13/20) | **Mode offline** (guardrail simulation, tanpa `GEMINI_API_KEY`) |
| `pnpm build` | ✅ hijau | Semua route termasuk `/pasar/[id]`, `/api/marketing/clean`, `/api/traces` |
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
| G3 | **Approve selalu `motif_status: "confirmed"`** | Nama motif yang belum dikonfirmasi pembatik bisa terbit sebagai “confirmed” | `bot-handler.ts:502–504` |
| G4 | **`/kit` dan `/stat` tidak melewati gate admin** (hanya callback yang di-gate) | Pengguna bot mana pun (saat `ALLOWED_ADMIN_IDS` kosong) bisa membaca caption/statistik | `bot-handler.ts:620–626` vs `:383–387` |
| G5 | **`/api/traces` publik tanpa auth** | Siapa pun bisa melihat span & estimasi biaya | `src/app/api/traces/route.ts` |
| G6 | **Foto Clean AI tanpa auth, rate limit per-instance** | Penyalahgunaan kuota image bila URL diketahui | `src/app/api/marketing/clean/route.ts:51–53` |
| G7 | **Klaim “motif 100% asli” tidak universal.** Kartu memotong/menskalakan gambar (`drawCover`); Foto Clean menghasilkan ulang gambar dan verifikasi bergantung manusia | Risiko klaim berlebihan di materi promosi | `PasarClient.tsx:52–67`, `clean/route.ts:111–145` |
| G8 | **Template Shopee selalu menyebut “proses pewarnaan alami”** | Tidak akurat untuk kain sintetis | `src/core/marketing-templates.ts:115` |
| G9 | **Rate limit & dedup & trace bersifat per-instance** | Tidak konsisten di multi-lambda Vercel | `src/lib/rate-limit.ts`, `update-dedup.ts`, `observability.ts` |
| G10 | **Estimasi biaya bukan harga resmi** | Angka `/stat` tidak boleh dikutip sebagai tagihan | `src/ai/pricing.ts` |
| G11 | **`SAMPLE_FABRICS` dimutasi** saat increment scan | Kontrak konstanta dilanggar; count tidak persisten | `src/lib/storage.ts:205–210` |
| G12 | **Dokumen ERD/diagram lama = rancangan, bukan model data aktual** | Membaca dokumen lama bisa menyesatkan | `docs/ARCHITECTURE-AND-ERD.md:129–207` |
| G13 | **`/api/orders/tech-pack` tidak dipakai UI** | Kode mati/duplikasi logika | `src/app/api/orders/tech-pack/route.ts` |
| G14 | **F12 (klasifikasi retry JSON parse) & verifikasi palet di guardrails** belum dikerjakan | Kualitas retry/verifikasi lebih rendah dari rencana | `analyze-fabric.ts:216,228`; tidak ada helper palet |
| G15 | **Belum ada posting otomatis** ke Instagram/Shopee, pencatatan transaksi/omzet persisten | Asisten Jualan = bantu konten, bukan kanal transaksi | by design (lihat EXECUTION-PLAN §3) |

---

## 6. Batas Kejujuran (Tested vs Simulated vs Planned)

- **Berjalan & teruji otomatis**: kalkulator deterministik, guardrail offline, generator caption, rate limit, tracer, dedup, fallback prompt.
- **Berjalan tapi belum teruji E2E di snapshot ini**: bot Telegram live, Try-On dengan provider berbayar, Foto Clean AI dengan kuota, persistensi Blob lintas perangkat.
- **Simulasi/teranonimkan**: data kelompok & penjahit (`src/data/sample-partners.ts`), nomor WA demo, dampak omzet warga (baru bisa diukur lewat pilot).
- **Direncanakan, belum ada**: voice-to-caption, Tier B scene-gen, posting otomatis, Anvia/Lens, rate limit persisten, jadwal konten.

---

## 7. Langkah Berikutnya (prioritas, belum dikerjakan)

1. **Ukur KPI QR dengan benar** (G1): tambah pencatatan scan di `/reka` atau pindahkan increment ke halaman.
2. **Tutup celah akses**: gate admin untuk `/kit` & `/stat` (G4), lindungi `/api/traces` (G5), pertimbangkan auth Foto Clean (G6).
3. **Perbaiki akurasi materi jualan** (G7, G8): hentikan klaim universal “pewarna alami”; selaraskan bahasa “motif dari foto asli” dengan komposisi kartu.
4. **Sinkronkan motif_status dengan keputusan admin** (G3).
5. **Dewarp jalur Telegram** (G2) atau beri label jelas bahwa tekstur bot = foto mentah.
6. **Verifikasi live**: jalankan eval mode `GEMINI_API_KEY`, uji bot + QR dari HP lain, ukur Try-On dengan `FAL_KEY`.
7. **Perluas trace persisten** bila butuh lintas-lambda (G9).

---

## 8. Indeks Dokumen

| Dokumen | Isi |
|---|---|
| [`README.md`](./README.md) | Ringkasan & quick start |
| [`docs/APP-FLOWS.md`](./docs/APP-FLOWS.md) | Struktur, orkestrasi fungsi, 8 diagram alur |
| [`docs/EXECUTION-PLAN.md`](./docs/EXECUTION-PLAN.md) | Konteks strategi, Aturan Emas, F1–F13, observability, checklist demo, roadmap |
| [`docs/ARCHITECTURE-AND-ERD.md`](./docs/ARCHITECTURE-AND-ERD.md) | **Rancangan awal** (ERD & arsitektur historis) |
| [`docs/API-AND-AI-SPEC.md`](./docs/API-AND-AI-SPEC.md) | Rancangan kontrak API & prompt |
| [`docs/TELEGRAM-INTEGRATION-SPEC.md`](./docs/TELEGRAM-INTEGRATION-SPEC.md) | Rancangan alur bot |
| [`docs/WIREFRAMES-AND-UX.md`](./docs/WIREFRAMES-AND-UX.md) | Sistem desain & wireframe |
| [`docs/SETUP-AND-DEPLOY-GUIDE.md`](./docs/SETUP-AND-DEPLOY-GUIDE.md) | Setup key & deploy |
| [`BRD.md`](./BRD.md) · [`SPEK.md`](./SPEK.md) | Bisnis & spesifikasi produk |
