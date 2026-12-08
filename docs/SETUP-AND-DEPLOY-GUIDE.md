# Panduan Lengkap Setup API Key, Uji Coba Live, & Deploy — `REKA KAIN`

> **Target**: Menuntun tim (2 orang) dari **nol API key** sampai **Web 3D + Gemini Vision Live + Bot Telegram HP + Eval Live `v1 → v2` + Deploy Vercel** secara aman sesuai **Rule 04 (Zero Secret Leak)**.

---

## Ringkasan 5 Variabel yang Perlu Diisi di `.env.local`

| Variabel di `.env.local` | Wajib? | Ambil dari Mana? | Dipakai Untuk |
| :--- | :---: | :--- | :--- |
| `GEMINI_API_KEY` | **Wajib** *(untuk AI Live)* | Google AI Studio (`aistudio.google.com`) atau akses API panitia | Analisis foto kain Vision, kartu cerita ID/EN, Try-On opsional, & `pnpm eval` live |
| `TELEGRAM_BOT_TOKEN` | **Wajib** *(untuk Bot TG)* | `@BotFather` di aplikasi Telegram | Menjalankan Bot unggah kain & kirim *Tech Pack* 3D |
| `TELEGRAM_TAILOR_CHAT_ID` | **Wajib** *(untuk terima *Tech Pack*)* | Ketik `/start` ke Bot buatanmu (Bot langsung menampilkan angka ID-nya!) | Tujuan pengiriman otomatis foto 3D + spesifikasi jahit dari `/jahit/[id]` |
| `TELEGRAM_WEBHOOK_SECRET` | **Wajib saat Deploy Vercel** | Generate acak di terminal (`openssl rand -hex 16`) | Mencegah orang luar memalsukan webhook Telegram |
| `TELEGRAM_ALLOWED_ADMIN_IDS` | *Opsional* | Sama dengan Chat ID admin galeri (pisahkan koma jika >1) | Membatasi siapa saja yang boleh unggah kain via Bot (kosong = semua boleh saat demo) |

> **PERINGATAN RULE 04 (ANTI-DQ)**:
> - Semua kunci di atas **HANYA** ditaruh di file **`.env.local`** (file ini sudah masuk `.gitignore` sehingga tidak akan pernah ter-upload ke GitHub).
> - **JANGAN PERNAH** menempelkan kunci asli ke `.env.example`, slide PPT, tangkapan layar presentasi, atau chat publik!

---

## LANGKAH 1 — Membuat File `.env.local` dari Template

Buka terminal di folder repo `/home/faiz/hackaton/dflabs`, lalu jalankan:

```bash
cp .env.example .env.local
```

Pastikan `.env.local` **tidak** terbaca oleh Git (wajib kosong / tidak muncul di `git status`):

```bash
git status --short
```

---

## LANGKAH 2 — Cara Ambil `GEMINI_API_KEY` (Google AI Studio — Gratis!)

*(Catatan: Jika panitia Gotong Royong Desa Berdaya memberikan API key khusus Gemini, kamu bisa langsung pakai key dari panitia. Jika belum / ingin cadangan sendiri yang 100% gratis, ikuti 5 langkah ini:)*

1. Buka browser ke **`https://aistudio.google.com/apikey`** dan login dengan akun Google (Gmail).
2. Jika baru pertama kali, centang persetujuan layanan (*Terms of Service*) lalu klik **Continue**.
3. Klik tombol biru **`Create API key`** (di kanan atas atau tengah halaman).
4. Pilih proyek (*Create API key in new project* atau proyek yang sudah ada) → tunggu 2 detik → kunci akan muncul (formatnya diawali **`AIzaSy...`**).
5. Klik **Copy**, lalu tempel ke file `.env.local` pada baris `GEMINI_API_KEY`:
   ```env
   GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
   GEMINI_VISION_MODEL="gemini-2.5-flash"
   GEMINI_TRYON_MODEL="gemini-2.5-flash-image-preview"
   ```

> **Tips Model**: Jika kuota `gemini-2.5-flash` sedang penuh atau panitia memberi model lain, kamu tinggal ubah nilai `GEMINI_VISION_MODEL` di `.env.local` tanpa perlu mengubah kode TypeScript!

---

## LANGKAH 3 — Cara Ambil `TELEGRAM_BOT_TOKEN` (30 Detik di `@BotFather`)

1. Buka aplikasi **Telegram** di HP atau Desktop.
2. Di kolom pencarian atas, ketik **`@BotFather`** *(pastikan yang ada **centang biru resmi** Telegram!)*.
3. Klik **Start** (atau ketik `/start`), lalu kirim perintah:
   ```text
   /newbot
   ```
4. `@BotFather` akan menanyakan **Nama Tampilan Bot** (bebas pakai spasi), contoh:
   ```text
   REKA KAIN Wukirsari
   ```
5. Selanjutnya `@BotFather` menanyakan **Username Bot** (wajib unik, tanpa spasi, dan **wajib berakhiran `bot`**), contoh:
   ```text
   rekakain_wukirsari_bot
   ```
   *(Kalau sudah dipakai orang lain, tambahkan angka misalnya `rekakain_wukirsari26_bot`.)*
6. `@BotFather` langsung membalas pesan **`Done! Congratulations on your new bot...`** beserta token yang formatnya seperti ini:
   ```text
   7912345678:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
7. **Salin token tersebut**, lalu tempel ke `.env.local`:
   ```env
   TELEGRAM_BOT_TOKEN="7912345678:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   ```

---

## LANGKAH 4 — Membuat `TELEGRAM_WEBHOOK_SECRET` (1 Perintah Terminal)

Jalankan perintah ini di terminal untuk menghasilkan string acak 32 karakter:

```bash
openssl rand -hex 16
```

Salin hasilnya (contoh: `a8f3d91c7b204e6f1234567890abcdef`) lalu tempel ke `.env.local`:

```env
TELEGRAM_WEBHOOK_SECRET="a8f3d91c7b204e6f1234567890abcdef"
```

---

## LANGKAH 5 — Cara Ambil `TELEGRAM_TAILOR_CHAT_ID` (Otomatis dari Bot Kita Sendiri!)

Kamu **tidak perlu** pakai bot pihak ketiga (`userinfobot`, dll.) karena Bot **`REKA KAIN`** sudah kita program untuk otomatis mencetak ID Chat-mu!

### Opsi A — Kirim *Tech Pack* ke Chat Pribadi HP-mu (Paling Cepat untuk Demo!)
1. Pastikan `TELEGRAM_BOT_TOKEN` sudah tersimpan di `.env.local` (Langkah 3).
2. Di terminal `/home/faiz/hackaton/dflabs`, nyalakan bot lokal:
   ```bash
   pnpm bot:telegram
   ```
   Jika token benar, terminal akan menampilkan:
   `REKA KAIN Telegram Bot AKTIF (@rekakain_wukirsari_bot)`
3. Buka bot barumu di HP Telegram (klik link `t.me/rekakain_wukirsari_bot` dari pesan `@BotFather`), lalu klik **Start** (`/start`).
4. Lihat baris paling bawah balasan bot:
   ```text
   ID Chat ini: 512345678
   ```
5. Salin angka tersebut (misal `512345678`) ke `.env.local`:
   ```env
   TELEGRAM_TAILOR_CHAT_ID="512345678"
   ```
   *(Opsional: jika ingin hanya HP-mu yang boleh unggah kain lewat bot, isi juga `TELEGRAM_ALLOWED_ADMIN_IDS="512345678"`.)*

### Opsi B — Kirim *Tech Pack* ke **Grup Telegram Penjahit & Galeri**
1. Buat grup Telegram baru (misal **"Grup Galeri & Penjahit Wukirsari"**).
2. Tambahkan bot-mu (`@rekakain_wukirsari_bot`) ke dalam grup tersebut.
3. Di dalam grup, ketik `/start@rekakain_wukirsari_bot`.
4. Bot akan membalas dengan ID grup (berawalan tanda minus, contoh **`-1002345678901`** atau **`-4512345678`**).
5. Tempel angka beserta tanda minusnya ke `TELEGRAM_TAILOR_CHAT_ID="-4512345678"`.

### Contoh Lengkap File `.env.local` yang Sudah Benar
```env
GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
GEMINI_VISION_MODEL="gemini-2.5-flash"
GEMINI_TRYON_MODEL="gemini-2.5-flash-image-preview"

TELEGRAM_BOT_TOKEN="7912345678:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
TELEGRAM_WEBHOOK_SECRET="a8f3d91c7b204e6f1234567890abcdef"
TELEGRAM_TAILOR_CHAT_ID="512345678"
TELEGRAM_ALLOWED_ADMIN_IDS=""

NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_DEMO_FALLBACK="true"
```

---

## LANGKAH 6 — Menjalankan & Menguji 6 Skenario Live (End-to-End!)

Setiap kali selesai mengubah `.env.local`, **restart** terminal yang sedang jalan agar env baru terbaca.

### Buka 2 Terminal di `/home/faiz/hackaton/dflabs`:
- **Terminal 1 (Web App Next.js + 3D + API)**:
  ```bash
  pnpm dev
  ```
- **Terminal 2 (Bot Telegram Lokal Real-Time — Tanpa Ngrok)**:
  ```bash
  pnpm bot:telegram
  ```

### Checklist 6 Uji Coba Live (Wajib Cek Semua!)
1. **Tes Status Bot & Kunci Aman**:
   - Buka `http://localhost:3000/api/telegram/status` → pastikan tampil:
     `{"ok":true,"configured":true,"has_tailor_chat":true,"webhook_secret_set":true}`
2. **Tes Shortcut Penjahit di Telegram HP**:
   - Kirim di chat bot: `/cek panjang XL 225 sanggit` → harus langsung dijawab **`[TIDAK CUKUP 1 LEMBAR]` (-30 cm)** + saran kombinasi polos.
   - Kirim lagi: `/cek panjang XL 225 sanggit polos` → langsung dijawab **`[CUKUP AMAN]` (+15 cm)**.
3. **Tes Unggah Kain Lewat Bot Telegram (Foto → Gemini Vision Live → Pemeriksaan → QR + 3D)**:
   - Kirim **1 foto kain batik** (atau foto kain/baju bermotif apa saja dulu buat tes!) dari HP ke bot dengan caption:
     `225x115 850rb alam`
   - Bot mengirim **Kartu Pemeriksaan (Step 04)** + 4 tombol inline.
   - Coba klik **`Ubah Nama / Harga`**, balas: `Wahyu Tumurun Uji, 900rb`.
   - Klik **`Setujui & Terbitkan QR + 3D`** → Bot langsung mengirim **Gambar QR Tag PNG + Link `/reka/kain_wkr_...`**!
   - Refresh `http://localhost:3000` di laptop → kain barumu **langsung muncul di Galeri & siap diputar 3D 360°!**
4. **Tes Guardrail Foto Rusak (Anti-Slop Live Gemini Vision!)**:
   - Kirim foto **gelas kopi / meja kosong** atau foto super goyang ke bot (atau di `/unggah`) → pastikan Gemini Vision **menolak ramah** (`NOT_A_FABRIC` / `BLURRY_IMAGE`)!
5. **Tes Kirim *Tech Pack* + Foto 3D dari Web ke Telegram HP**:
   - Buka `http://localhost:3000/jahit/kain_wkr_001` → pilih ukuran `XL`, klik solusi **`Aktifkan Kombinasi Lengan & Kerah Polos`**, pilih **`Jawa Krama Halus`**, lalu klik **`Kirim Tech Pack ke Telegram`**.
   - **Cek HP-mu**: Bot langsung mengirim **foto baju 3D lengan polos + rincian meteran Bahasa Jawa Krama Halus + tombol `[Sanggup Jahit]`!**
6. **Tes 20-Kasus Eval LIVE ke Gemini (`v1 → v2` buat Bukti Slide 4!)**:
   - Di terminal baru, jalankan:
     ```bash
     pnpm eval
     ```
   - Karena `GEMINI_API_KEY` sudah diisi di `.env.local`, skrip otomatis berjalan dalam mode **`LIVE GEMINI API (prompts/v1 vs prompts/v2)`** dan menyimpan laporan riil di `evals/reports/latest-eval-report.json`! Catat angka riilnya untuk Slide 4 Deck Presentasi!

---

## LANGKAH 7 — Deploy ke Vercel & Pasang Webhook Telegram (Buat Demo Day!)

Saat siap di-online-kan agar juri & turis bisa scan QR langsung dari HP mana saja (tidak terbatas 1 Wi-Fi lokal):

1. Push repo ke GitHub *(verifikasi dulu `git status` memastikan `.env.local` **TIDAK** ikut!)*.
2. Buka **`https://vercel.com/new`** → Import repo GitHub-mu.
3. Di menu **Environment Variables** Vercel, masukkan variabel yang sama seperti `.env.local`, **KECUALI** ubah `NEXT_PUBLIC_APP_URL` menjadi domain Vercel-mu:
   - `GEMINI_API_KEY`
   - `GEMINI_VISION_MODEL` = `gemini-2.5-flash`
   - `GEMINI_TRYON_MODEL` = `gemini-2.5-flash-image-preview`
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_WEBHOOK_SECRET`
   - `TELEGRAM_TAILOR_CHAT_ID`
   - `NEXT_PUBLIC_APP_URL` = `https://reka-kain-kamu.vercel.app`
   - `NEXT_PUBLIC_DEMO_FALLBACK` = `true`
4. Klik **Deploy** → tunggu ~1 menit sampai URL `https://...vercel.app` aktif.
5. **Matikan `pnpm bot:telegram` lokal**, lalu daftarkan Webhook resmi Telegram **1 kali saja** lewat terminal (ganti `<TOKEN>`, `<DOMAIN>`, dan `<SECRET>`):
   ```bash
   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
     -d "url=https://<DOMAIN>/api/telegram/webhook" \
     -d "secret_token=<SECRET>"
   ```
   Jika berhasil, Telegram menjawab: `{"ok":true,"result":true,"description":"Webhook was set"}`.
   *(Jika nanti ingin kembali ke mode polling lokal `pnpm bot:telegram`, cukup hapus webhook dulu: `curl -X POST "https://api.telegram.org/bot<TOKEN>/deleteWebhook"`.)*

---

## LANGKAH 8 — Next Steps Taktis Menuju Juara (8–12 Desember 2026)

1. **Sore Ini (Selasa 8 Des, di Venue)**:
   - Tanyakan ke **Mas Thomas Tatag (GSDI)** apakah ada kontak pengurus **BUMDes Wukir Raya** atau **Paguyuban Batik Tulis Giriloyo (Karang Kulon)** dari kunjungan GSDI 6 November kemarin.
   - Selesaikan **Langkah 1–6** di atas (isi API key + uji live 6 skenario + jalankan `pnpm eval` live ke Gemini!).
2. **Besok Pagi (Rabu 9 Des — 30 Menit ke Dusun Karang Kulon, Wukirsari!)**:
   - Bawa HP berisi `REKA KAIN` live → wawancarai singkat pengurus galeri PBTG & 1 penjahit lokal memakai **5 pertanyaan di `04b-wukirsari-batik-3d-deep-breakdown.md`**.
   - Minta izin foto **2–3 lembar kain batik tulis asli Giriloyo** (langsung coba unggah lewat Bot Telegram di tempat!). Catat temuan nyata (tanpa PII pribadi) untuk **Slide 1 (Bobot 35% Konfirmasi Masalah!)**.
3. **Kamis, 10 Des (`09:00` Checkpoint #1)**:
   - Tunjukkan `SPEK.md`, `BRD.md`, foto validasi Wukirsari, demo live 4 model 3D + Bot Telegram + hasil `pnpm eval` live!
   - Ikuti sesi **Shean Michael (SDLC)** jam 10:30 untuk memoles *error handling* & tes HP Android 4G.
4. **Jumat, 11 Des (Hardening & Deck 5 Slide)**:
   - Deploy ke Vercel + aktifkan Webhook Telegram HTTPS.
   - Buat **Deck Final Maksimal 5 Slide** persis mengikuti cetak biru di [`05-pitch-blueprint.md`](../hackathon-research/gotong-royong-desa-berdaya-2026/05-pitch-blueprint.md).
   - Rekam video **Backup Demo Offline HD (2 menit)** berjaga-jaga jika Wi-Fi venue padat.
5. **Sabtu, 12 Des (`10:30` Checkpoint #2 & `15:00` Panggung Karya)**:
   - Audit akhir Rule 04 (0 API key bocor, 0 PII warga), latihan stopwatch pas `4:50`, dan tampil percaya diri!
