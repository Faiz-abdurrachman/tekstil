# `SANGGIT` — Gotong Royong Desa Berdaya 2026

> **Status**: **MVP v1 BERJALAN END-TO-END (8 Desember 2026)**
> **Konsep Terpilih**: **`SANGGIT`** — *Pratinjau Baju 3D 360° Akurat Motif, Kartu Cerita Bilingual, & Kalkulator Kecukupan Kain/Sanggit untuk Pembatik & Penjahit Desa*
> **Desa Studi Kasus Resmi**: **Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo), Kapanewon Imogiri, Kabupaten Bantul, DIY** (`https://solidaritasdigital.id/#desa=3402090008` — Desa Dampingan Resmi GSDI, kunjungan terakhir 6 November 2026)

---

## Cara Menjalankan (Quick Start)

```bash
# 1. Instal dependensi
pnpm install --ignore-workspace

# 2. (Opsional untuk Live Gemini Vision & Try-On) Salin template env
cp .env.example .env.local
# Lalu isi GEMINI_API_KEY di .env.local (ter-gitignore, aman!)

# 3. Jalankan aplikasi (http://localhost:3000)
pnpm dev

# 4. Jalankan unit test deterministik & 20-kasus eval AI (v1 vs v2)
pnpm test
pnpm eval

# 5. (Opsional) Jalankan Bot Telegram lokal (isi TELEGRAM_BOT_TOKEN di .env.local dulu)
pnpm bot:telegram

# 6. (Opsional) Bangun ulang 4 model baju 3D .glb di Blender 5.2+
pnpm build:models
```

---

## Ringkasan 10 Detik
Di **Kalurahan Wukirsari** (*UN Tourism Best Tourism Village 2024*, 40.512+ wisatawan/tahun, Skor Digital GSDI `95/100`), terdapat **`315 usaha tekstil` (kain batik tulis lembaran)** berbanding hanya **`25 usaha pakaian jadi` (penjahit lokal)** — ketimpangan **`12,6 : 1`**. Pembeli sering ragu membeli kain tulis asli Rp 350rb–Rp 1,5jt+ karena gagal membayangkan hasil jadinya baju (dan kalah dari batik *printing* pabrik Rp 85rb), sementara pembeli yang jadi membeli sering menjahit ke luar desa karena takut salah potong kain mahal (*sanggit* / panjang kurang).

**`SANGGIT`** mengubah **1 foto HP kain datar** di galeri kelompok batik menjadi **Pratinjau Baju 3D 360° akurat motif asli (`Three.js`)**, **Kartu Cerita Bilingual ID/EN (AI dengan guardrail anti-halusinasi)**, **Simulasi Try-On opsional**, dan **Kalkulator Kecukupan Kain/*Sanggit* deterministik + *Tech Pack* WA** yang langsung terhubung ke 25 penjahit lokal Wukirsari.

---

## Peta Dokumen Checkpoint di Repo Ini

### Dokumen Inti Eksekusi (Start Here!)
1. **[`BRD.md`](./BRD.md)** — *Business Requirements Document* lengkap: konteks bisnis & data keras Wukirsari, analisis akar masalah (*As-Is*), persona, kebutuhan fungsional (`FR-01`–`FR-16`) & non-fungsional (`NFR-01`–`NFR-07`), alur target (*To-Be*), ekonomi unit, & register risiko.
2. **[`SPEK.md`](./SPEK.md)** — Spesifikasi produk 3-tingkat (*Rembug Dulu* Noel Cahyanto: *Kenapa · Konsep & Yang Sengaja Tidak Dibuat · Alur Operasional Manusia & Kontrak Teknis*). **Gunakan file ini langsung untuk sesi Build!**
3. **[`04b-wukirsari-batik-3d-deep-breakdown.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/04b-wukirsari-batik-3d-deep-breakdown.md)** — Bedah mendalam data primer Wukirsari (GSDI Survey 2026, UN Tourism, Kemenperin, audit prior art `batiktulisgiriloyo.com` & `batikgiriloyo.com`), audit kritis dampak, & 5 pertanyaan lapangan.
4. **[`05-pitch-blueprint.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/05-pitch-blueprint.md)** — Cetak biru Deck maksimal 5 slide, skrip Demo 5 menit, Kartu Pertahanan Q&A per juri, & roadmap Checkpoint #1 (10 Des) dan #2 (12 Des).

### Dokumen Teknis & Handoff Tim (`AGENTS.md`, `status.md`, `docs/`)
1. **[`AGENTS.md`](./AGENTS.md)** — **Panduan tim & handoff log (Faiz ↔ Mas Faris)**: daftar perubahan terbaru, data primer wawancara lapangan Giriloyo (10 Des 2026), kondisi API key, & aturan PR untuk kedua AI coding agent. **Mulai dari sini sebelum mulai sesi baru.**
2. **[`docs/APP-FLOWS.md`](./docs/APP-FLOWS.md)** — **Peta implementasi nyata**: topologi runtime, peta modul, daftar entry point, orkestrasi fungsi per proses, 8 diagram alur (unggah web, bot Telegram, 3D↔jahit, Try-On, Asisten Jualan, tech pack, storage, observability), matriks fallback.
3. **[`status.md`](./status.md)** — **Status quo**: apa yang berjalan, bukti uji, ketergantungan konfigurasi, dan gap/risiko terverifikasi.
4. **[`CHECKPOINT.md`](./CHECKPOINT.md)** & **[`docs/RINGKASAN-LENGKAP-SANGGIT-V3.md`](./docs/RINGKASAN-LENGKAP-SANGGIT-V3.md)** — Data primer wawancara Mbak Hiptiyah & Mas Bachtiar (Giriloyo, 10 Des 2026), perumusan masalah → ide, & rangkuman V3.
5. **[`docs/ARCHITECTURE-AND-ERD.md`](./docs/ARCHITECTURE-AND-ERD.md)** — *(rancangan awal/historis)* Arsitektur Next.js + R3F + Gemini API, struktur folder modular, ERD & kamus data, rumus deterministik kalkulator kain/*sanggit*, kontrak 4 model 3D `.glb` UV-clean, & pembagian tugas 2 developer.
6. **[`docs/API-AND-AI-SPEC.md`](./docs/API-AND-AI-SPEC.md)** — Kontrak REST API (`/api/fabrics/analyze`, `/api/fabrics`, `/api/try-on`, `/api/orders/tech-pack`), `.env.example`, desain prompt Gemini terversi `v1 → v2` + guardrails, & spesifikasi **20 kasus uji otomatis (`evals/golden_dataset.json`)**.
7. **[`docs/WIREFRAMES-AND-UX.md`](./docs/WIREFRAMES-AND-UX.md)** — Sistem desain *Warm Craft Editorial* (anti-AI-slop), wireframe mobile-first untuk 4 halaman (`/`, `/unggah`, `/reka/[id]`, `/jahit/[id]`), alur pemeriksaan warga, & penanganan error/offline.
8. **[`docs/TELEGRAM-INTEGRATION-SPEC.md`](./docs/TELEGRAM-INTEGRATION-SPEC.md)** — Rancangan detail integrasi Bot Telegram (3 alur percakapan & *state machine*, unggah foto → konfirmasi inline button → QR + 3D, kirim *Tech Pack* 3D ke penjahit, perintah `/cek`, & keamanan Rule 04).
9. **[`docs/SETUP-AND-DEPLOY-GUIDE.md`](./docs/SETUP-AND-DEPLOY-GUIDE.md)** — Tutorial langkah demi langkah ambil `GEMINI_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_TAILOR_CHAT_ID`, isi `.env.local`, uji 6 skenario live, deploy Vercel + Webhook, & *next steps* menuju Demo Day.
10. **[`docs/EXECUTION-PLAN.md`](./docs/EXECUTION-PLAN.md)** — Rencana eksekusi v1.1 (Asisten Jualan + hardening F1–F13 + observability) & roadmap.

### Arsip Riset Pendukung & Cadangan
- **[`01-recon-rules.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/01-recon-rules.md)** — Aturan resmi slide-by-slide, bobot 2 kategori penjurian, & larangan DQ.
- **[`02a-stakeholders-partners.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/02a-stakeholders-partners.md)** — Peta 11 organisasi penyelenggara & mitra (DF Labs, GSDI, Garuda Spark, BPD HIPMI DIY, dll.).
- **[`02b-judges-personas.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/02b-judges-personas.md)** — Profil 10 pembicara/juri/pemimpin kunci.
- **[`02c-critical-problems.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/02c-critical-problems.md)** & **[`02d-landscape-cliches.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/02d-landscape-cliches.md)** — Data lapangan DIY–Magelang–Klaten & daftar klise yang dihindari.
- **[`03b-membaca-desa-deep-brainstorm.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/03b-membaca-desa-deep-brainstorm.md)** — Bedah 24 slide keynote Thomas Tatag (`Membaca Desa`).
- **[`04-hargowilis-gula-semut-deep-breakdown.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/04-hargowilis-gula-semut-deep-breakdown.md)** — *Arsip Opsi Cadangan (`JEJAK NIRA` — Desa Hargowilis, Kokap, Kulon Progo)*.

---

## Jadwal Checkpoint Resmi
- **Selasa, 8 Des 2026** — Kunci `SPEK.md` (Checkpoint #0) + Sesi *AI Coding Agent & Vibe Coding* (13:00–15:30).
- **Rabu, 9 Des 2026** — Konfirmasi lapangan langsung ke Dusun Karang Kulon, Wukirsari (±30 menit dari Jogja) + Core Build 3 layar.
- **Kamis, 10 Des 2026 (09:00 WIB)** — **Checkpoint #1** + Sesi SDLC & Eval `v1`.
- **Jumat, 11 Des 2026** — Perbaikan Eval `v1 → v2`, tes HP Android 4G, Deck 5 Slide, & Video Backup Offline.
- **Sabtu, 12 Des 2026 (10:30 & 15:00 WIB)** — **Checkpoint #2** & **Panggung Karya (Pitch 5 Menit + Q&A 5 Menit)**.
