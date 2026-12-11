# AGENTS.md — Panduan Tim & Handoff Log SANGGIT (Faiz & Mas Faris)

> **Terakhir diperbarui:** 12 Desember 2026 (05:22 WIB) — **HARI H Demo Day 12 Desember 2026**
> **Auto-read AI:** File ini otomatis dibaca AI agent milik **Faiz** dan **Mas Faris**. Cukup baca **Tabel TL;DR** di bawah untuk sinkron dalam 10 detik tanpa baca panjang.

## 0. TL;DR Cepat untuk AI Baru (Baca Ini Saja Dulu!)

| Komponen | Kondisi Terkini |
|---|---|
| **Live Production** | `https://sanggit-wukirsari.vercel.app` (deploy via `npx vercel --prod --yes`; semua env key aktif; **7/7 Live E2E lulus**) |
| **Riwayat PR** | **PR #1** (Mas Faris: Kit Jualan `/pasar`, Bot `/kit`/`/stat`, Tracer, F1–F13 — *merged*) · **PR #2** (Faiz: Audit `G3/G4/G5/G8/G10`, redaksi secret, tarif Des 2026, CI — *merged*) · **PR #3** (Faiz: E2E QA, fix Hydration `#418`, fix focus trap slider, trace Blob lintas-Lambda — *merged & live*) · **PR #4** (Faiz: Deck `/presentasi` V4 **9 Slide Keynote** — *merged & live*) · **PR #5** (Faiz: UI **Modern Keraton Atelier** + wallpaper Kawung/trim Tumpal, fix TopNav bleed, fix Try-On per-engine timeout + `viton_hd` + kalibrasi fallback 2D — *merged & live*) · **PR #7** (Mas Faris: Bot Telegram penjual berbasis tombol **5 kartu** + promo 0/5/10/15% + LLM/OpenRouter cache + `Dockerfile.bot` + 46 tes baru — *merged*) · **PR #6** (Faiz: Proposal lengkap 7 bab `docs/PROPOSAL-SANGGIT-HACKATHON.md` + sinkronisasi PPT `/presentasi` [SDLC, 5 Kartu Telegram, 85/85 tes, Q&A] — *merged & live*) · **PR #8** (Faiz: Bersihkan `/studi-kasus` hapus template WA Kulonuwun pra-kunjungan & checklist internal, ganti dengan temuan lapangan terverifikasi 10 Des 2026 `W1 & W2` — *merged & live*) · **PR #9** (Faiz: Tambah Slide 10 Lampiran Sumber Data & Sitasi Q&A di `/presentasi` + pintasan tombol `0` + Hybrid Hook di Speaker Notes Slide 1 — *merged & live*) · **PR #10** (Faiz: Rombak total `/presentasi` ke **Apple Light + Batik Storytelling Keynote (7 Slide Utama + Slide 8 Q&A)** dengan 3-depth Batik Parallax + Magic Move + animasi cerita per slide, hapus total script/Panduan dari web publik, copy human bebas tanda hubung AI, dan 7 link sumber resmi aktif `HTTP 200` di Slide 8 — *merged & live*) · **PR #11** (Faiz: Pasang 5 foto dokumentasi asli kunjungan Giriloyo 10 Des 2026 bebas wajah/Rule 04 di Slide 2 [Pola Kaca & kain datar asli], Slide 7 [Plang Giriloyo & rak galeri pilot], dan galeri 4 foto di `/studi-kasus` + ignore `batik/` mentah — *merged & live*) · **PR #12** (Faiz: Tambah media mentah & `batik.zip` ke `.vercelignore` — *merged*) · **PR #13** (Faiz: Mobile-First Demo Stage + backup `backup/pre-mobile-demo-toggle` — *merged*) · **PR #14** (Faiz: Bersihkan seluruh bingkai HP, top bar, dan panel samping menjadi **Full-Height Portrait Mobile-First (`480px × 100dvh`) default di laptop** + 1 tombol tenang `Desktop UI` di luar layar — *merged & live*) |
| **Backup Rollback** | `backup/pre-faris-v3` (`2255be0`) · `backup/faris-v1-1` (`e7fb0dd`) · `backup/deck-5slide-v3` (deck 5-slide lama) · `backup/deck-10slide-v4` (deck 10-slide Glacial biru lama) · `backup/pre-mobile-demo-toggle` (`e680a8d`, sebelum Mode HP Demo Stage) |
| **Kualitas & CI** | `pnpm test`: **90/90** lulus (18 file) · `pnpm build`: hijau · Eval: **20/20** (`0%` halusinasi) · Live E2E: **7/7** lulus · CI aktif di `.github/workflows/ci.yml` |
| **Data Lapangan Wajib** | Giriloyo 10 Des 2026 (W1 & W2): Kain tulis **Rp 800 rb–2,5 jt** (`2,5m × 1,05–1,10m`, 2–3 bln), jual **100–125 ptg/bln**, tamu **45.000/th**, jahit desa **Rp 250 rb** *(vs Rp 500–700 rb kota)*, **1/35** pengurus digital, izin uji pajang 1–2 kain ber-QR |
| **Batasan Demo Day** | Akun Gemini masih **Free Tier** → **JANGAN klik Foto Clean AI** (kuota image-gen `0/0/0`). Bot Telegram 5 Kartu dijalankan via `TELEGRAM_POLLING_OWNS_BOT=1 pnpm bot:telegram` di 1 laptop/worker dengan `NEXT_PUBLIC_APP_URL=https://sanggit-wukirsari.vercel.app`, `BLOB_READ_WRITE_TOKEN` yang sama dengan Vercel, dan **tanpa baris `VERCEL="1"`** di `.env.local`. 3D Rp 0, Try-On HF Rp 0 (`Kemeja Pjg`/`Tunik`), Kit `/pasar`, Jahit WA, dan `/api/traces` **100% jalan**. |
| **Pembagian File** | **Faiz:** `/presentasi`, `/studi-kasus`, `CHECKPOINT*`, `PROPOSAL-*` · **Mas Faris:** `/pasar`, `/api/marketing`, `marketing-templates`, `telegram`, `observability`, `APP-FLOWS` · **Wajib:** Buat branch + PR, jangan push langsung ke `main`, dan tambah 1 baris di tabel TL;DR ini tiap selesai PR! |

---

## 1. Detail Handoff Log (Baca Hanya Jika Butuh Rincian)

### Yang Sudah Dikerjakan Mas Faris (`PR #1` @ `5265794` → `88b4217` + `e7fb0dd`)
- **Fitur Asisten Jualan:**
  - Caption deterministik **0% AI** (`src/core/marketing-templates.ts`) untuk IG (cerita & jual singkat), IG Story, WA Status, Shopee, & hashtag.
  - Halaman kit `/pasar/[id]` (`src/features/pasar/PasarClient.tsx`) dengan 4 kartu komposit PNG Canvas + QR (Feed 1080², Story 1080×1920, Shopee 1000², Pricetag ≈8,5×5,4 cm) serta tombol opsional **Foto Clean AI** (`/api/marketing/clean`) dengan gerbang konfirmasi Asli vs Hasil.
  - Bot Telegram: `/kit WKR-...`, tombol pasca-terbit *"🎨 Buat Kit Jualan"*, dan `/stat`.
- **Observability AI nol-dependency:** `src/ai/observability.ts` (`AsyncLocalStorage`), `src/ai/pricing.ts`, `GET /api/traces`.
- **Hardening Demo-Day (`F1–F11, F13`):** rate limit in-memory, prompt fallback anti-`ENOENT`, dedup `update_id`, webhook ACK 200, retry fal pre-accept, DPR canvas 6→2, saran 2-lembar jujur, plus 37 unit tests.
- **Dokumentasi peta kode:** `docs/APP-FLOWS.md`, `docs/EXECUTION-PLAN.md`, `status.md`.

### Yang Sudah Dikerjakan Faiz (10 Des 2026 — Riset Lapangan + V3 Deck + Audit PR #2)
- **Validasi Lapangan Langsung di Kampung Batik Giriloyo (10 Des 2026):**
  - Wawancara rekaman langsung bersama **Mbak Hiptiyah** (Pengurus Senior Paguyuban) & **Mas Bachtiar** (Sekretaris Paguyuban, 27 thn, penggerak digital & perwakilan Juara Desa Wisata Terbaik Dunia UN Tourism 2024 di Kolombia).
  - Rangkuman lengkap disimpan di [`CHECKPOINT.md`](./CHECKPOINT.md), [`docs/CHECKPOINT-01-PROBLEM-TO-IDEA.md`](./docs/CHECKPOINT-01-PROBLEM-TO-IDEA.md), dan [`docs/RINGKASAN-LENGKAP-SANGGIT-V3.md`](./docs/RINGKASAN-LENGKAP-SANGGIT-V3.md).
- **Pitch Deck V3 & Core Stabilizer (`2255be0`):**
  - Halaman `/presentasi` V3 (5 slide *Glacial Editorial Glass* berbasis data wawancara asli + slider interaktif before/after Try-On) dan `/studi-kasus`.
  - Upgrade rantai fallback Gemini Free Tier (`gemini-3.5-flash-lite` 500 RPD utama → `3.1-flash-lite` → `3.6/3.8-flash` → `4-hydrogen`) + toggle engine Try-On.
- **Backup Checkpoint di GitHub (Anti-Risiko Rollback):**
  - `backup/pre-faris-v3` (`2255be0`) — snapshot penuh versi Faiz sebelum PR #1.
  - `backup/faris-v1-1` (`e7fb0dd`) — snapshot penuh versi Mas Faris sebelum PR #2.
  - `backup/deck-5slide-v3` (post-PR #3) — snapshot penuh deck 5-slide V3 kalau sewaktu-waktu butuh rollback ke versi 5 slide.
- **Audit Keamanan & Sinkronisasi PR #2 (`sync/audit-demo-ready`, merged):**
  - **Fix `G8`** (`src/core/marketing-templates.ts` + test): deskripsi Shopee tidak lagi menyebut *"pewarnaan alami"* pada kain `dye_type: "sintetis"`.
  - **Fix `G10`** (`src/ai/pricing.ts`, `analyze-fabric.ts`, `try-on.ts`, `clean/route.ts`): update tarif simulasi ke tarif resmi Des 2026 (`gemini-3.5-flash-lite` `$0.30/$2.50` per 1M, `gemini-3.1-flash-lite-image` `$30/1M`, `gemini-3.1-flash-image` `$60/1M`, FASHN v1.6 `$0.075`, Kolors `$0.070`) + keterangan jelas Free Tier / HF publik = **Rp 0 aktual**.
  - **Fix `G4`** (`src/telegram/bot-handler.ts`): `/kit` dan `/stat` kini melewati gate `isAllowedAdminChat(chatId)`.
  - **Fix `G3`** (`src/telegram/bot-handler.ts`): tombol `approve` di bot tidak memaksa `motif_status: "confirmed"` bila nama motif masih `Belum Dinamai` / belum dikonfirmasi admin.
  - **Fix `G5`** (`src/app/api/traces/route.ts` & `src/ai/observability.ts`): tambah `sanitizeTraceError` (redaksi otomatis `AIza...` / `Bearer ...` / `?key=...` di error span) + dukungan env opsional `TRACES_ADMIN_TOKEN` (timing-safe) + `billing_note`.
  - **Label Jujur Foto Clean AI** (`src/features/pasar/PasarClient.tsx`): menandai Foto Clean AI sebagai *"Opsional · butuh Gemini Billing aktif"* agar tidak dikira bug di akun Free Tier (4 Kartu Komposit + Caption 0% AI tetap 100% gratis & aktif).
  - **Kebersihan Repo (`.gitignore`):** folder media mentah lokal (`rekaman suara/`, `foto batik/`) di-ignore.
- **Full E2E QA & Polish PR #3 (`fix/e2e-demo-polish`, merged & live di `sanggit-wukirsari.vercel.app`):**
  - **Fix React Hydration `#418`** di `src/features/pasar/PasarClient.tsx` (`baseUrl` via `useEffect` → 0 error console di seluruh 6 halaman).
  - **Fix Focus Trap Slider** di `src/features/presentasi/PresentasiClient.tsx` & `SlideViews.tsx` (tombol panah kanan/kiri tetap pindah slide mulus setelah menggeser slider Try-On).
  - **Persistensi Trace Lintas-Lambda** di `src/ai/observability.ts` & `/api/traces`: saat `BLOB_READ_WRITE_TOKEN` aktif di Vercel, tiap trace otomatis flush ke `traces/runs/` (bounded timeout 1,8 dtk, silent-fail) sehingga `GET /api/traces` menampilkan span live lintas-route (`storage_mode: "vercel_blob_and_memory"`).
  - **Default Form `/unggah`:** default ukuran/harga diselaraskan ke data Giriloyo (`250×110 cm`, `Rp 1.200.000`).
- **Investor Pitch Deck V4 — 9 Slide Keynote Minimalis (`PR #4` @ `feat/investor-deck-9-slides`):**
  - Upgrade `/presentasi` dari 5 slide padat menjadi **9 slide gaya Steve Jobs / Apple Keynote** (1 pernyataan tajam + 1 visual besar per slide, rotasi layout archetype di setiap slide, naskah bicara & Q&A juri lengkap di `SpeakerNotesDrawer` tombol `N`).
  - Seluruh data primer Giriloyo (10 Des 2026), bukti rekayasa AI (`20/20` eval, `39/39` tes + CI, `/api/traces`), dan integrasi fitur Mas Faris (Kit Jualan `/pasar`, Bot Telegram `/kit`, Tracer) terangkum rapi tanpa menyentuh file area Mas Faris.
- **Bot Telegram Alur Penjual 5 Kartu + Promo (`PR #7` @ `feat/telegram-agent-marketing`, merged):**
  - **Alur penuh berbasis tombol** (tanpa mengetik kode kain): Tambah Kain → kirim foto → koreksi harga/ukuran/pewarna via tombol → Terbitkan → Buat Kit Jualan → pilih diskon → konfirmasi harga → terima 5 kartu + caption → unduh PNG / Story / Marketplace / link 3D.
  - **Harga promo 0/5/10/15%** via tombol; harga web katalog tetap harga awal. Contoh: Rp 750.000 diskon 10% → **Rp 675.000**.
  - **5 kartu Canvas** (`src/telegram/kit-render.ts`): kain asli + kemeja panjang/pendek + outer pendek + tunik; badge besar "Ilustrasi AI · belum dijahit" dihapus, catatan kecil "Simulasi gaya" tetap.
  - **Outer dipendekkan** (hip/upper-thigh) dengan versi cache `v3-short-outer` agar foto lama otomatis tidak dipakai; cache lain tetap.
  - **Cek jahit lewat tombol** (pilih kain → model → ukuran) + `/cek` tetap tersedia.
  - LLM marketing agent + image-gen OpenRouter + cache Blob + worker 24 jam (`Dockerfile.bot`) + retry Telegram.
  - Panduan: [`docs/TELEGRAM-SELLER-FLOW.md`](./docs/TELEGRAM-SELLER-FLOW.md) & [`docs/TELEGRAM-MARKETING-TEST.md`](./docs/TELEGRAM-MARKETING-TEST.md).

---

## 2. Single Source of Truth — Data Primer Lapangan Giriloyo (10 Des 2026)

**WAJIB pakai angka terverifikasi ini di seluruh kode, dokumen, caption, dan slide (jangan pakai perkiraan lama `Rp 350rb–1,5jt`):**

| Fakta Lapangan | Angka / Temuan Terverifikasi | Sumber Primer |
|---|---|---|
| Harga kain batik tulis manual | **Rp 800.000 – Rp 2.500.000** / lembar | Mbak Hiptiyah (10 Des 2026) |
| Ukuran kain standar | **2,5 m × 1,05–1,10 m** (cukup hingga XXL) | Mbak Hiptiyah |
| Lama pembuatan | **2 – 3 bulan** (2× pembatikan, 2× pewarnaan) | Mbak Hiptiyah |
| Penjualan galeri Paguyuban | Rata-rata **~100 potong/bulan** (Nov: **120**, pernah **120–125** hingga ~**200**/bln) | Mas Bachtiar & Mbak Hiptiyah |
| Kunjungan wisatawan | **~45.000/tahun** (~4.000/bln; ramai Senin–Jumat study tour; tahun ini agak turun) | Mbak Hiptiyah |
| Jasa jahit mitra lokal desa | **~Rp 250.000 / baju** *(vs Rp 500.000–700.000 di luar desa)* | Mbak Hiptiyah |
| Pola pembelian & kendala online | Web (`batikgiriloyo.id`/`com`) & IG/TikTok jadi pintu survei utama, tetapi transaksi dominan offline; **promosi online terbatas SDM** (35 pengurus, mayoritas pembatik ibu-ibu; Mas Bachtiar 27 thn termuda & penggerak digital) | Mas Bachtiar & Mbak Hiptiyah |
| Validasi visualisasi baju | Di galeri sudah ada **pola kaca kerangka baju** inisiatif Mas Bachtiar (didemokan pakai motif *Semen Gurda*) + butik mitra Jakarta sudah pakai AI untuk memvisualisasikan kain jadi baju. Mbak Hiptiyah menilai SANGGIT **membantu promosi online & saling melengkapi** pola kaca offline | Mbak Hiptiyah (rekaman v1 & v2) |
| Wilayah Wukirsari | **16 dusun**: 3 dusun Batik (Kampung Batik Giriloyo), 3 dusun Wayang, wisata alam Watu Gagak (Singosaren) | Mbak Hiptiyah |

---

## 3. Kondisi Akun API & Batasan Demo Day (Kejujuran Teknis)

- **Gemini API saat ini (`Free Tier` Google AI Studio):**
  - `gemini-3.5-flash-lite` & `gemini-3.1-flash-lite`: **500 RPD / 15 RPM** gratis (aman untuk analisis kain & fallback pose).
  - Semua model image-gen Gemini (`gemini-3.1-flash-lite-image`, `gemini-3.1-flash-image`, Nano Banana): kuota Free Tier **`0 / 0 / 0` (`Not available`)** tanpa billing aktif.
  - **Implikasi Demo:** Jangan klik **Foto Clean AI** di panggung kecuali billing Gemini sudah aktif; fokus demo pada **Upload → 3D 360° (Three.js Rp 0) → Try-On → Kit Jualan (4 Kartu Canvas + Caption 0% AI) → Kalkulator Jahit & WA → `/api/traces`**.
- **Virtual Try-On:** Tanpa `FAL_KEY`, berjalan via HuggingFace public spaces (`IDM-VTON`, `Leffa`, `OOTDiffusion` = **Rp 0**, risiko antrean ~20–30 dtk) dengan fallback Tier 2 otomatis.
- **3D Baju (`Three.js`) & Kalkulator Jahit:** **0% AI = Rp 0 / scan** di browser pembeli.

---

## 4. Aturan Kerja Tim (Wajib Diikuti Kedua AI Agent)

1. **Jangan push langsung ke `main`!** `main` terhubung otomatis ke Vercel production. Selalu buat branch baru lalu buka **Pull Request** agar rekan bisa meninjau di **Vercel Preview URL** sebelum merge.
2. **Pembagian area utama (untuk mencegah konflik):**
   - **Area Faiz:** `src/app/presentasi/*`, `src/features/presentasi/*`, `src/data/presentation-slides.ts`, `src/app/studi-kasus/*`, `CHECKPOINT.md`, `docs/CHECKPOINT-*`, `docs/RINGKASAN-*`.
   - **Area Mas Faris:** `src/app/pasar/*`, `src/features/pasar/*`, `src/app/api/marketing/*`, `src/core/marketing-templates*`, `src/telegram/*`, `src/ai/observability*`, `docs/APP-FLOWS.md`, `docs/EXECUTION-PLAN.md`.
   - **Area bersama** (`src/ai/*`, `src/core/cutting-engine.ts`, `src/features/reka/*`, `src/lib/*`, `status.md`): wajib `git pull` sebelum mulai dan jelaskan perubahan di deskripsi PR.
3. **Gerbang verifikasi wajib sebelum PR:**
   - Jalankan `pnpm test` (harus lulus semua) dan `pnpm build` (harus hijau). GitHub Actions (`.github/workflows/ci.yml`) juga otomatis menjalankan kedua cek ini di setiap PR ke `main`.
   - Jika menjalankan `pnpm eval` tanpa `GEMINI_API_KEY` (mode offline), **jangan commit** perubahan `evals/reports/latest-eval-report.json` agar tidak menimpa baseline live.
4. **Aturan Keamanan & Anti-Halusinasi:**
   - Nol secret/API key di kode, log, atau `/api/traces`.
   - Jangan pernah mengarang nama pakem batik atau mengklaim pewarna sintetis sebagai pewarna alam.
   - Jangan commit media mentah berat (`rekaman suara/`, `foto batik/`).
5. **Next.js Notice:** Cek `node_modules/next/dist/docs/` jika menyentuh fitur/API Next.js terbaru sebelum berasumsi.
