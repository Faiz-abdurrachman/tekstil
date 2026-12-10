# Technical Design Specification: Integrasi Telegram Bot — `SANGGIT`

> ⚠️ **Dokumen rancangan awal (8 Des 2026).** Alur yang berjalan sekarang ada di [`APP-FLOWS.md`](./APP-FLOWS.md) (Flow B & E). Beda yang diketahui: bot tidak melakukan dewarp, tombol kit muncul setelah terbit, dan `/kit`/`/stat` belum di-gate admin — lihat [`../status.md`](../status.md).
>
> **Versi**: `v1.0` (Design Review — 8 Desember 2026)
> **Status**: **MENUNGGU PERSETUJUAN SEBELUM CODING (*Rembug Dulu*)**
> **Prinsip Arsitektur**: *Zero Feature Bloat* — Telegram menjadi **kanal chat tambahan** yang memanggil mesin AI (`analyzeFabricWithGemini`), *guardrails* (`applyFabricGuardrails`), kalkulator deterministik (`calculateFabricCutting`), dan storage (`saveFabric`) yang **sudah ada**.
> **Dokumen Terkait**: [`BRD.md`](../BRD.md) · [`SPEK.md`](../SPEK.md) · [`ARCHITECTURE-AND-ERD.md`](./ARCHITECTURE-AND-ERD.md) · [`API-AND-AI-SPEC.md`](./API-AND-AI-SPEC.md)

---

## 1. Alasan Strategis & Posisi Kanal (Kenapa Telegram, Bukan Menggantikan WhatsApp?)

1. **Bukti Nyata Lapangan**: Audit langsung situs eksisting Kampung Batik Giriloyo (`batiktulisgiriloyo.com`, 8 Des 2026) menunjukkan galeri setempat **memang sudah mencantumkan kontak Telegram resmi** di samping WhatsApp.
2. **Realitas Teknis Bot Resmi vs WhatsApp**:
   - **WhatsApp Business API** berbayar per sesi percakapan, memerlukan verifikasi legalitas PT/NPWP di Meta, dan akun bot tidak resmi rawan diblokir.
   - **Telegram Bot API** **100% gratis, resmi, stabil**, mendukung **Inline Buttons** (krusial untuk *Step 04 Pemeriksaan Warga* Thomas Tatag!), kirim gambar HD, dan kirim berkas PNG QR/*Tech Pack*.
3. **Pembagian Peran Kanal yang Jelas & Realistis**:
   - **Pembeli / Turis (40.512+/th)** → Tetap mengakses `/reka/[id]` & `/jahit/[id]` di browser HP **tanpa login** (via scan QR / link WA), lalu bebas memilih mengirim *Tech Pack* lewat **WhatsApp** *atau* **Telegram**.
   - **Admin Galeri PBTG (12–14 Kelompok)** → Punya 2 opsi setara: lewat web `/unggah` **ATAU cukup kirim 1 foto kain di chat Telegram Bot** saat galeri ramai pengunjung.
   - **25 Penjahit Lokal Wukirsari** → Bisa menerima **notifikasi order lengkap (Foto 3D + spesifikasi *sanggit*)** langsung di grup/chat Telegram mitra **PLUS** memakai perintah cepat `/cek` saat sedang memegang gunting!

---

## 2. Rincian Lengkap 3 Alur Percakapan Bot (*State Machine*)

### Alur A — Admin Galeri Unggah Kain dari Chat Telegram (`Photo → AI → Pemeriksaan → QR + Link 3D`)

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> ANALYZING : Admin kirim 1 foto kain (+ caption opsional)
    ANALYZING --> IDLE : Foto ditolak AI (BLURRY / TOO_DARK / NOT_A_FABRIC)\nBot kirim panduan foto ulang ramah
    ANALYZING --> AWAITING_APPROVAL : Lolos AI Vision + Guardrails v2\nBot kirim preview & 4 Inline Buttons
    AWAITING_APPROVAL --> AWAITING_EDIT : Admin klik [Edit Nama Motif / Harga]
    AWAITING_EDIT --> AWAITING_APPROVAL : Admin balas teks koreksi\nBot tampilkan ringkasan terbarukan
    AWAITING_APPROVAL --> AWAITING_APPROVAL : Admin klik [Ganti Ukuran 250x115]
    AWAITING_APPROVAL --> IDLE : Admin klik [Batal] (draft dihapus)
    AWAITING_APPROVAL --> PUBLISHED : Admin klik [Setujui & Terbitkan] (Step 04)
    PUBLISHED --> IDLE : Bot kirim PNG QR Tag + Link /reka/[id] + teks forward WA
```

#### Detail Tiap Langkah Alur A:
1. **Input Foto & Parser Caption Fleksibel (`src/telegram/caption-parser.ts` — 100% Deterministik)**:
   - Admin cukup mengirim 1 foto kain:
     - **Tanpa caption**: Otomatis memakai preset standar Wukirsari (`225 × 115 cm`, harga `Rp 750.000`, pewarna `alam`).
     - **Dengan caption santai (urutan bebas!)**: contoh `"250x115 1100000 alam Sido Mukti"` atau `"225x115 850rb sintetis"` → regex deterministik mengekstrak `length_cm`, `width_cm`, `price_idr` (mendukung format `850rb`, `1.2jt`, `850000`), `dye_type` (`alam`/`sintetis`), dan sisa teks sebagai `user_motif_hint`.
2. **Pemrosesan AI Vision + Guardrails v2 (Sama Persis dengan `/unggah`)**:
   - Bot membalas segera: `"Sedang memeriksa ketajaman foto dan bidang kain..."`
   - Server mengambil foto resolusi terbaik (`photo[photo.length - 1]`, batas aman `< 5 MB`) melalui Telegram `getFile`, mengonversinya ke base64 di memori, dan memanggil **`analyzeFabricWithGemini({ ..., prompt_version: "v2" })`**.
   - **Jika Ditolak (`!result.ok`)**: Bot langsung mengirim `result.message_id` + daftar `tips_id` ramah, tanpa menyimpan sampah apa pun.
3. **Layar Pemeriksaan Warga di Telegram (`AWAITING_APPROVAL` — Wajib Step 04 Thomas Tatag)**:
   - Server menyimpan draft sementara (`draftId`, masa aktif/TTL 30 menit).
   - Bot mengirim **Kartu Pemeriksaan** berisi:
     - Ukuran: `225 × 115 cm` | Harga: `Rp 750.000` | Pewarna: `Alam`
     - Status Motif:
       - Jika `needs_artisan_confirmation`: `⚠️ Nama pakem belum dipastikan AI (dilarang mengarang). Klik "Ubah Nama Motif" untuk menuliskan nama asli dari pembatik.`
       - Jika terkonfirmasi dari caption: `✅ Nama Motif: Sido Mukti`
     - Pratinjau singkat Kartu Cerita `ID` & `EN`.
   - **4 Inline Keyboard Buttons**:
     - `✅ Setujui & Terbitkan QR + 3D` → `callback_data: "approve:<draftId>"`
     - `✏️ Ubah Nama / Harga` → `callback_data: "edit:<draftId>"`
     - `📏 Ubah ke 250×115 cm` → `callback_data: "dim250:<draftId>"`
     - `❌ Batal` → `callback_data: "cancel:<draftId>"`
4. **Penerbitan (`PUBLISHED`)**:
   - Saat admin menekan **`Setujui & Terbitkan`**:
     - Server menyimpan foto ke `public/uploads/tg_<id>.jpg` (atau data URL aman), membuat `FabricItem` via **`saveFabric()`**, sehingga kain **otomatis muncul di halaman web `/` dan `/reka/<id>`!**
     - Server membuat gambar **QR Code PNG** lewat `qrcode.toBuffer()` dan mengirimkannya lewat `sendPhoto` ke chat Telegram admin dengan caption:
       - Kode Kain (`WKR-2026-XXX`) & Nama Motif
       - Tautan langsung Pratinjau 3D: `<APP_URL>/reka/<id>`
       - Tautan Kalkulator Jahit: `<APP_URL>/jahit/<id>`
       - Contoh pesan siap *forward* ke WhatsApp pembeli!

---

### Alur B — Kirim *Tech Pack* + Foto 3D dari Web `/jahit/[id]` ke Telegram Penjahit

1. **Pemicu di UI `/jahit/[id]`**:
   - Di sebelah tombol hijau **Kirim via WhatsApp**, ditambahkan tombol **`Kirim Tech Pack ke Telegram`** (menampilkan indikator status `Bot Live` atau `Share Link`).
2. **Endpoint `POST /api/telegram/send-tech-pack`**:
   - Menerima `fabric_id`, `tailor_id`, konfigurasi `reka`, ukuran, `wa_language` (`id` | `jv_krama`), dan **`garment_front_snapshot_base64`** (tangkapan 3D langsung dari `<GarmentCanvas />`!).
   - Menghitung ulang secara **100% deterministik** di server menggunakan `calculateFabricCutting()` + menyusun pesan santun via `formatTailorWaMessage()` (**0% Ngoko kasar!**).
   - **Mode 1 — Bot Live (`TELEGRAM_BOT_TOKEN` & `TELEGRAM_TAILOR_CHAT_ID` terisi di `.env.local`)**:
     - Server mengirim **`sendPhoto`** berisi **Gambar 3D Baju Pilihan Pembeli** + caption lengkap (Kode Pesanan, Motif, Ukuran, Posisi Geser Motif, Status 🟢/🟡/🔴, Kebutuhan `cm`, Catatan *Sanggit*) ke chat/grup penjahit mitra!
     - Dilengkapi 2 tombol inline untuk penjahit:
       - `✅ Sanggup Jahit (Konfirmasi)` → `callback_data: "order_ok:<orderCode>"`
       - `📏 Perlu Cek Kain Fisik Dulu` → `callback_data: "order_check:<orderCode>"`
     - Mengembalikan `{ ok: true, mode: "bot_sent", telegram_message_id }` ke browser sehingga pembeli langsung melihat konfirmasi terkirim!
   - **Mode 2 — Zero-Token Fallback (jika token belum dipasang)**:
     - Endpoint mengembalikan `{ ok: true, mode: "share_link", telegram_share_url: "https://t.me/share/url?..." }` → browser langsung membuka Telegram Share dengan teks *Tech Pack* yang sama sehingga tombol **tidak pernah gagal**.

---

### Alur C — Perintah Cepat Penjahit & Admin Galeri di Bot Telegram

| Perintah Bot | Fungsi & Mesin | Contoh Output Bot |
| :--- | :--- | :--- |
| `/start` & `/bantuan` | Panduan singkat 3 baris cara unggah kain & cek meteran | Menu singkat + contoh caption |
| `/katalog` | Membaca 5 kain terbaru dari `listAllFabrics()` | Daftar kode kain, ukuran, harga, jumlah scan, & link `/reka/[id]` |
| `/cek <model> <ukuran> <panjang> [sanggit] [polos]` | **100% Deterministik `calculateFabricCutting()` (0% AI!)** — alat cek cepat penjahit langsung dari chat! | Input: `/cek panjang XL 225 sanggit`<br>Balas: `🔴 TIDAK CUKUP 1 LEMBAR — Butuh 255 cm / Kain 225 cm (kurang 30 cm). Solusi cepat: Aktifkan Kombinasi Polos (-45 cm) → jadi 🟢 CUKUP (+15 cm)!` |

---

## 3. Arsitektur Teknis & Dual-Mode Running (Lokal Tanpa Ngrok + Siap Vercel!)

Menggunakan **native `fetch()`** langsung ke `https://api.telegram.org/bot<TOKEN>/...` (**0 dependensi npm tambahan yang berat**!).

```text
src/telegram/
├── telegram-api.ts          # Wrapper fetch() resmi: sendMessage, sendPhoto (multipart FormData), answerCallbackQuery, getFile
├── caption-parser.ts        # Parser deterministik caption foto ("250x115 850rb alam ...") & parser perintah `/cek`
├── caption-parser.test.ts   # Unit test Vitest untuk parser caption & perintah `/cek`
├── draft-store.ts           # Store draft sementara (TTL 30 menit) di data/runtime-tg-drafts.json + fallback memory
└── bot-handler.ts           # Handler update tunggal (handleTelegramUpdate) — dipakai Webhook DAN Polling!

src/app/api/telegram/
├── webhook/route.ts         # POST /api/telegram/webhook (validasi header X-Telegram-Bot-Api-Secret-Token!)
├── send-tech-pack/route.ts  # POST /api/telegram/send-tech-pack (kirim foto 3D + spesifikasi ke penjahit / fallback share link)
└── status/route.ts          # GET /api/telegram/status (cek { configured: boolean, has_tailor_chat: boolean } — ZERO leak token!)

scripts/
└── telegram-bot-polling.ts  # Runner lokal `pnpm bot:telegram` via getUpdates long-polling (jalan di localhost tanpa ngrok!)
```

### Cara Kerja 2 Mode Jalankan Bot
1. **Mode Demo Lokal (`pnpm bot:telegram`)**:
   - Cocok saat di venue hackathon (`localhost:3000`): tidak butuh domain HTTPS atau ngrok!
   - Cukup isi `TELEGRAM_BOT_TOKEN` di `.env.local` → jalankan `pnpm dev` + `pnpm bot:telegram` → kirim foto dari HP bro ke Bot → kain langsung tersimpan di `data/runtime-fabrics.json` dan **detik itu juga muncul di `http://localhost:3000`!**
2. **Mode Produksi / Deploy Vercel (`POST /api/telegram/webhook`)**:
   - Setelah deploy ke HTTPS, daftarkan webhook 1× dengan secret header `X-Telegram-Bot-Api-Secret-Token`:
     ```bash
     curl -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
       -d "url=https://<domain-anda>/api/telegram/webhook" \
       -d "secret_token=$TELEGRAM_WEBHOOK_SECRET"
     ```

---

## 4. Kontrak Environment & Keamanan (Rule 04 Compliance)

Tambahan pada `.env.example` (seluruhnya **SERVER-SIDE ONLY**, ter-gitignore di `.env.local`):

```env
# Telegram Bot Integration (Server-side ONLY — dapatkan gratis di @BotFather)
TELEGRAM_BOT_TOKEN=""
TELEGRAM_WEBHOOK_SECRET="ganti_dengan_acak_32_karakter"
TELEGRAM_TAILOR_CHAT_ID=""
# Opsional: pisahkan dengan koma (cth: "12345678,87654321"). Kosong = izinkan semua saat demo.
TELEGRAM_ALLOWED_ADMIN_IDS=""
```

### Daftar Guardrail Keamanan & Privasi Wajib
1. **Zero Secret Exposure**: Endpoint `GET /api/telegram/status` hanya mengembalikan boolean (`configured`, `has_tailor_chat`), tidak pernah menyentuh atau mengembalikan token/chat ID.
2. **Webhook Spoofing Protection**: `POST /api/telegram/webhook` **wajib menolak (`401 Unauthorized`)** jika `TELEGRAM_WEBHOOK_SECRET` diset namun header `X-Telegram-Bot-Api-Secret-Token` tidak cocok.
3. **Admin Whitelist Opsional**: Jika `TELEGRAM_ALLOWED_ADMIN_IDS` diisi, hanya `chat_id` pengurus galeri terdaftar yang boleh menerbitkan kain; pengguna lain tetap boleh memakai `/katalog` dan `/cek`.
4. **Zero PII Warga**: Data `from.username` / `from.first_name` pengirim Telegram **tidak pernah disimpan ke `FABRIC_ITEM` publik** — seluruh kain publik tetap terikat ke kode kelompok teranonimkan (`Kelompok Batik Sampel A`).
5. **Batas Ukuran File & Sanitasi**: Tolak unduhan foto Telegram `> 5 MB` agar server tetap aman dan ringan.
6. **Konsistensi Bahasa**: Seluruh balasan Bot melewati pengecekan **0% Bahasa Jawa Ngoko kasar** dan menggunakan bahasa santun.

---

## 5. Penyesuaian UI Minimal di Web (Tanpa Menambah Menu Ribet!)

1. **Di `/unggah`**: Tambahkan 1 banner informatif ringkas di bagian atas/bawah: *"Atau unggah langsung dari HP lewat Bot Telegram Galeri (kirim 1 foto kain → setujui → terima QR & link 3D)"* dengan indikator status Bot (`Aktif` / `Siap Dihubungkan`).
2. **Di `/jahit/[id]`**: Tambahkan 1 tombol **`Kirim Tech Pack ke Telegram`** di sebelah tombol WhatsApp, yang mengirim **Foto 3D tampak depan + rincian meteran + catatan *sanggit*** (dan otomatis *fallback* ke Telegram Share Link jika `TELEGRAM_BOT_TOKEN` belum diset).

---

## 6. Kriteria Selesai & Rencana Pengujian (*Definition of Done*)

- [ ] **Unit Tests (`src/telegram/caption-parser.test.ts`)**: Menguji parser caption (`"250x115 850rb alam Sido Mukti"`, `"1.2jt sintetis"`, caption kosong) & parser perintah `/cek panjang XL 225 sanggit` + `polos`.
- [ ] **Webhook Security Test**: Memastikan request webhook tanpa header secret valid ditolak (`401`).
- [ ] **End-to-End Dry Run / Live Bot Test**:
  - Kirim `/cek panjang XL 225 sanggit` → keluar 🔴 + solusi kombinasi polos.
  - Kirim foto kain → muncul pesan Pemeriksaan (Step 04) + 4 tombol inline → klik `Setujui` → Bot kirim PNG QR + Link `/reka/[id]` → buka web langsung tampil baju 3D!
  - Di `/jahit/[id]`, klik `Kirim Tech Pack ke Telegram` → terkirim foto 3D + spesifikasi ke Telegram (atau fallback share link jika token kosong).
- [ ] **Zero Console Error & Clean `pnpm build`**.
