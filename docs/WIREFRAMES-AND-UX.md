# Design System, Wireframes & UX State Specification — `REKA KAIN`

> **Versi**: `v1.0` (Pre-Build Technical Freeze — 8 Desember 2026)
> **Prinsip Estetika (Anti-AI-Slop!)**: **Warm Craft Editorial ("Kain Sogan & Kertas Kapas")** — TERANG, hangat, berkelas, mudah dibaca di bawah cahaya terang galeri desa & layar proyektor panggung. **DILARANG keras memakai tema dark-mode neon ungu ala AI generik!**
> **Target Layar**: **Mobile-First (`390×844 px`)** yang rapi naik ke Desktop (`1280px+`) untuk demo proyektor Day 3.

---

## 1. Sistem Desain (*Design Tokens*)

### Palet Warna (Terinspirasi Batik Sogan & Indigo Giriloyo)
| Token | Hex | Penggunaan |
| :--- | :---: | :--- |
| `--bg-canvas` | `#FAF7F2` | Latar utama (putih kapas/kain mori hangat — nol silau!) |
| `--bg-surface` | `#FFFFFF` | Kartu kontrol, lembar *Tech Pack*, dan modal |
| `--bg-subtle` | `#F1EAE0` | Area tahap 3D lembut & latar sekunder |
| `--ink-primary` | `#241912` | Teks utama (cokelat sogan tua — kontras tinggi AAA) |
| `--ink-muted` | `#635449` | Label pembantu & metadata |
| `--brand-indigo` | `#1E3A5F` | Tombol aksi utama (*Primary CTA* — Indigo Nitik) |
| `--brand-sogan` | `#9C5525` | Aksen budaya, badge aktif, highlight *sanggit* |
| `--status-ok` | `#1F7A4C` | 🟢 **CUKUP AMAN** (kain cukup untuk dipotong) |
| `--status-warn` | `#B4690E` | 🟡 **PAS / MEPEK** (butuh perhatian penjahit) |
| `--status-danger` | `#B42318` | 🔴 **TIDAK CUKUP 1 LEMBAR** (cegah salah potong!) |
| `--border-hair` | `#E3D8CA` | Garis pemisah tipis yang rapi |

### Tipografi & Ergonomi Mobile
- **Display / Judul Budaya**: `Newsreader` atau `Instrument Serif` (memberi kesan galeri kriya adiluhung, bukan template SaaS kaku).
- **UI / Kontrol / Angka Meteran**: `Plus Jakarta Sans` + `tabular-nums` pada seluruh angka harga (`Rp 750.000`) & ukuran (`225 × 115 cm`).
- **Tap Target Minimum**: **`48 × 48 px`** untuk seluruh tombol dan slider (nyaman dipakai ibu/admin galeri di HP Android tanpa salah pencet).

---

## 2. Wireframe 4 Halaman Inti (`Mobile 390px` & `Desktop`)

### Halaman 0 — `/` (*Beranda Ringkas & Galeri Sampel Wukirsari*)
*Tujuan: 0 marketing bloat — begitu dibuka saat demo atau oleh juri, dalam 1 klik langsung bisa masuk ke kain sampel 3D atau Studio Upload!*

```text
+--------------------------------------------------+
| [REKA KAIN]  Wukirsari · Giriloyo   [+ Unggah]   |
+--------------------------------------------------+
| Coba Kain Batik Tulis Jadi Baju 3D               |
| Sebelum Dipotong & Dibeli.                       |
|                                                  |
| [ 📷 Unggah Foto Kain (Mode Galeri) ]            |
|                                                  |
| --- Galeri Sampel Wukirsari (3 Kain Siap Coba) - |
| +----------------------+ +---------------------+ |
| | [Foto Tekstur #1]    | | [Foto Tekstur #2]   | |
| | Wahyu Tumurun Sogan  | | Sido Mukti Indigo   | |
| | 225×115cm · Rp 850rb | | 250×115cm · Rp 1,1jt| |
| | [ Putar 3D → ]       | | [ Putar 3D → ]      | |
| +----------------------+ +---------------------+ |
|                                                  |
| ℹ Data sampel teranonimkan · 315 Tekstil × 25    |
|   Penjahit Lokal Kalurahan Wukirsari             |
+--------------------------------------------------+
```

---

### Halaman 1 — `/unggah` (*Studio 10 Detik Admin Galeri PBTG*)

#### State 1A — Input Cepat (1 Foto + 3 Isian)
```text
+--------------------------------------------------+
| ← Kembali         Unggah Kain Baru (1/2)         |
+--------------------------------------------------+
| +----------------------------------------------+ |
| |              📷 Ketuk Ambil / Pilih          | |
| |                 Foto Kain Batik              | |
| |   (Boleh agak miring — AI bantu luruskan!)   | |
| +----------------------------------------------+ |
|                                                  |
| Ukuran Kain (Preset Cepat):                      |
| [● 225×115 cm] [ 250×115 cm ] [ 200×110 cm ]     |
|                                                  |
| Perkiraan Harga (Rp):      Jenis Pewarna:        |
| [ 750.000            ]     [● Alam] [ Sintetis ] |
|                                                  |
| Nama Motif (Opsional — isi jika tahu pakemnya):  |
| [ cth: Sido Mukti / kosongkan saja             ] |
|                                                  |
| [ ✨ Proses Foto & Buat Pratinjau 3D →         ] |
+--------------------------------------------------+
```

#### State 1B — Penolakan Ramah Foto Rusak (Guardrail AI Vision!)
```text
+--------------------------------------------------+
| ⚠ Fotonya Agak Buram / Gelap                     |
| Detail motif belum terbaca jelas untuk baju 3D.  |
| • Bentangkan kain rata di meja / lantai          |
| • Pastikan 4 sudut kain terlihat                 |
| • Foto di tempat terang tanpa bayangan badan     |
| [ 📷 Foto Ulang Sekarang ]                       |
+--------------------------------------------------+
```

#### State 1C — Layar Pemeriksaan Warga (*Wajib — Step 04 Thomas Tatag!*)
```text
+--------------------------------------------------+
| ← Ulangi      Periksa & Setujui Kain (2/2)       |
+--------------------------------------------------+
| Foto Asli HP            Hasil Luruskan AI        |
| +------------------+    +------------------+     |
| | [Foto Miring +   | -> | [Tekstur Persegi |     |
| |  Garis 4 Sudut]  |    |  1024x1024 Rapi] |     |
| +------------------+    +------------------+     |
|                                                  |
| ⚠ KONFIRMASI NAMA MOTIF (Anti-Halusinasi AI):    |
| AI tidak menebak nama pakem keraton secara asal. |
| Nama Motif: [ Batik Tulis Sogan (Mohon isi) ✎ ]  |
|                                                  |
| Draf Kartu Cerita (Bisa Diedit):                 |
| [ID] Kain batik tulis tangan warna sogan...      |
| [EN] Hand-drawn batik tulis featuring warm...    |
|                                                  |
| [ ✏️ Edit Detail ]  [ ✅ Setujui & Buat QR + WA ] |
+--------------------------------------------------+
| --> Setelah Klik Setujui: Modal QR Code Cetak    |
|     + [Salin Link WA] + [Buka Pratinjau 3D →]    |
+--------------------------------------------------+
```

---

### Halaman 2 — `/reka/[id]` (*Ruang Coba 3D 360° & AI Try-On Pembeli — 0 Login*)

```text
+--------------------------------------------------+
| ← Galeri   Wahyu Tumurun Sogan    [ID | EN] [QR] |
+--------------------------------------------------+
| [ 🧥 3D 360° (Akurat) ] [ 🧍 Try-On ] [ 📖 Cerita]|
+--------------------------------------------------+
|                                                  |
|            +------------------------+            |
|            |                        |            |
|            |    [ MODEL BAJU 3D ]   |  ↺ Putar   |
|            |    (Kain Asli 100%)    |  🔍 Zoom   |
|            |                        |            |
|            +------------------------+            |
|  Badge: "Tekstur Asli Kain 225×115cm · 0% AI"    |
+--------------------------------------------------+
| Pilih Model Baju (4 Model):                      |
| [● Kemeja Pjg] [Kemeja Pdk] [Outer] [Tunik/Dress]|
|                                                  |
| Atur Letak Motif Sebelum Dipotong:               |
| Geser Kiri/Kanan  [-------|-----]                |
| Geser Atas/Bawah  [----|--------]                |
| Skala Motif       [------|------]                |
|                                                  |
| [✓] Mode Sanggit (Simetri Kancing)               |
| [ ] Kombinasi Lengan/Kerah Polos  [●][●][●][●]   |
+--------------------------------------------------+
| Rp 750.000 · 225×115cm                           |
| [ ✂️ Cek Kecukupan Kain & Pesan Jahit →        ] |
+--------------------------------------------------+
```

*Tab **AI Try-On** (Opsional)*:
- Kotak unggah 1 foto setengah/seluruh badan pembeli + catatan privasi jelas: *"🔒 Foto Anda diproses sementara di memori dan langsung dihapus saat keluar."*
- Hasil simulasi wajib menampilkan pita transparan di bawah gambar: *"ℹ Simulasi AI untuk kecocokan gaya & warna kulit; akurasi detail motif mengacu pada Pratinjau 3D."*

---

### Halaman 3 — `/jahit/[id]` (*Kalkulator Kecukupan Kain & Tech Pack 25 Penjahit Lokal*)

```text
+--------------------------------------------------+
| ← Kembali ke 3D    Cek Kain & Order Penjahit     |
+--------------------------------------------------+
| Model Terpilih: Kemeja Lengan Panjang (225×115cm)|
|                                                  |
| Ukuran:  [ S ] [ M ] [ L ] [● XL] [ XXL ] [Meter]|
| Opsi:    [✓] Pola Sanggit (+25 cm)               |
|          [ ] Kombinasi Lengan/Kerah Polos (-45cm)|
+--------------------------------------------------+
| +----------------------------------------------+ |
| | 🔴 TIDAK CUKUP 1 LEMBAR! (Kurang 30 cm)      | |
| | Butuh: 255 cm · Kain Anda: 225 cm            | |
| | Risiko salah potong jika dipaksakan 1 lembar!| |
| |                                              | |
| | Solusi Instan (1 Klik — Langsung Update 3D): | |
| | [ ✨ Aktifkan Kombinasi Polos (Jadi 🟢 Cukup)]| |
| | [ 👕 Ubah ke Lengan Pendek (Jadi 🟢 Cukup)  ]| |
| | [ ➕ Pesan 2 Lembar Kain                    ]| |
| +----------------------------------------------+ |
|                                                  |
| --- Preview Lembar Kerja Penjahit (Tech Pack) -- |
| +--------------+ +--------------+                |
| | [3D Depan]   | | [3D Belakang]|  • XL Sanggit  |
| +--------------+ +--------------+  • Offset +5%  |
| Penjahit Mitra: [ Penjahit Mitra Wukirsari #01 ▾]|
| Bahasa WA:      [● Indonesia] [ Jawa Krama ]     |
|                                                  |
| [ ⬇ Unduh Tech Pack PNG ] [ 💬 Kirim ke WA →  ]  |
+--------------------------------------------------+
```

---

## 3. Matriks Kondisi Error, Edge Case & Pengalaman Lapangan

| Skenario Lapangan | Respons UX yang Wajib Ditangani |
| :--- | :--- |
| **Admin upload foto miring 30° / ada lantai keramik** | AI deteksi 4 sudut kain → tampil garis bingkai hijau di layar pemeriksaan + hasil *dewarp* bersih. Admin tetap bisa menggeser manual 4 sudut jika kurang pas! |
| **Admin upload foto terlalu buram / bukan kain** | Tidak boleh crash atau meneruskan ke 3D dengan tekstur rusak → tampil kartu peringatan ramah State 1B dengan tombol `Foto Ulang`. |
| **Internet melambat saat pembeli membuka `/reka/[id]`** | Tampilkan skeleton halus + *progressive loader* `.glb` (`<1.5 MB`), tekstur kain tampil dulu dalam kartu datar sambil model 3D selesai diunduh. |
| **HP Android lama tidak mendukung WebGL** | Error boundary menangkap kegagalan WebGL → otomatis beralih ke **Pratinjau Mockup 2D Interaktif** sehingga pembeli tetap bisa melihat motif, baca cerita, dan memakai kalkulator kain! |
| **Kuota API Gemini habis / offline saat Demo Day** | Flag `NEXT_PUBLIC_DEMO_FALLBACK=true` otomatis menyediakan 3 kain sampel pre-analyzed + simulasi alur utuh dengan lencana transparan `"Mode Sampel Lokal"`. |
