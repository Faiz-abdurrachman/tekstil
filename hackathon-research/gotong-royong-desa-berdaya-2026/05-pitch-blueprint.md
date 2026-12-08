# Stage 5 Master Blueprint: Pitch 5 Slide, Demo 5 Menit, Q&A Juri & Roadmap Checkpoint (`REKA KAIN`)

> **Checkpoint Proyek**: **LOCKED — `REKA KAIN`**
> **Desa Studi Kasus**: **Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo), Imogiri, Bantul, DIY** (`solidaritasdigital.id/#desa=3402090008`, kunjungan GSDI 6 Nov 2026)
> **Dokumen Terkait**: [`SPEK.md`](../../SPEK.md) · [`04b-wukirsari-batik-3d-deep-breakdown.md`](./04b-wukirsari-batik-3d-deep-breakdown.md) · [`01-recon-rules.md`](./01-recon-rules.md) · [`02b-judges-personas.md`](./02b-judges-personas.md)

---

## 1. Pemetaan Strategis ke 2 Kategori Penjurian Resmi

### Kategori 1 — Solusi Paling Relevan untuk Desa
| Kriteria & Bobot | Cara `REKA KAIN` Memenangkannya | Bukti Wajib Ditampilkan |
| :--- | :--- | :--- |
| **Pemahaman & Konfirmasi Masalah (`35%`)** | Data keras GSDI 2026 Wukirsari (**315 usaha tekstil vs 25 pakaian jadi = `12,6 : 1`**) + audit situs eksisting (`batiktulisgiriloyo.com` hanya foto datar) + **konfirmasi lapangan langsung ke Wukirsari (±13 km / 30 menit!) pada Rabu 9 Des**. | Kutipan temuan wawancara pengurus/penjahit Wukirsari (teranonimkan) + foto kondisi galeri/kain (dengan izin). |
| **Kesesuaian Solusi dengan Kebutuhan (`30%`)** | Tidak memaksa pembatik bikin stok baju jadi (0 risiko stok mati), menghubungkan 315 pembatik × 25 penjahit lokal lewat *Tech Pack* & kalkulator *sanggit*. | Alur utuh 1 foto kain → 3D 360° → hitung cukup kain → order WA penjahit desa. |
| **Kondisi Nyata: Perangkat · Koneksi · Keterampilan · Bahasa (`20%`)** | Wukirsari punya **Skor Digital `95/100`** (`4G/5G`, `5 operator`, `ekspedisi ✓`); web ringan buka lewat QR/WA (tanpa APK/login); input cuma 1 foto oleh admin galeri; output **bilingual ID/EN** buat 40.512+ wisatawan + WA santun (**0% Ngoko kasar**). | Tabel kesesuaian 4 aspek + demo langsung di layar HP Android biasa. |
| **Kelayakan Uji Coba Pertama (`15%`)** | Pilot super kecil & realistis: **1 kelompok batik di Dusun Karang Kulon + 2–3 penjahit mitra Wukirsari** selama 2 minggu pakai QR tag cetak di 15–20 lembar kain galeri, biaya operasional API ±Rp 10rb–20rb/bulan. | Rencana pilot 2 minggu + estimasi biaya API per 100 kain. |

### Kategori 2 — Pemanfaatan AI Paling Tepat Guna
| Kriteria & Bobot | Cara `REKA KAIN` Memenangkannya | Bukti Wajib Ditampilkan |
| :--- | :--- | :--- |
| **Ketepatan Peran AI (`30%`)** | **Jujur secara teknis!** AI dipakai HANYA di domain tidak terstruktur (normalisasi foto kain HP miring/cahaya rumah, validasi blur, kurasi cerita bilingual ID/EN, & Try-On gaya opsional). **3D (`Three.js`) menjaga 100% motif asli**; **kalkulator kain/*sanggit* = 100% kode deterministik (0% LLM math!)**. | Diagram 3-lapis (AI Vision/Lang → 3D Engine → Kode Deterministik). |
| **Bukti Penggunaan AI (`30%`)** | Demo live upload foto kain nyata yang miring/ada latar meja → AI Vision membersihkan bidang kain + menyusun kartu cerita bilingual secara real-time. | Live demo + tangkapan layar JSON ekstraksi & perbandingan sebelum/sesudah normalisasi. |
| **Pengecekan Kualitas & Perbaikan (`25%`)** | **20 Kasus Uji Otomatis (`evals/golden_dataset.json`)** yang membuktikan perbaikan terukur dari **`v1 → v2`** (misal: di `v1` AI mengarang nama pakem keraton & meloloskan foto buram → di `v2` ditambah *confidence gate* + guardrail anti-halusinasi hingga `0%` karang pakem!). | Grafik/tabel jujur hasil eval `v1` vs `v2` langsung dari output `npm run eval`. |
| **Kejelasan & Keterulangan (`15%`)** | Repo rapi dengan [`SPEK.md`](../../SPEK.md), prompt terversi (`prompts/`), skrip eval 1 perintah (`npm run eval`), `.env.example`, dan `README.md` siap direplikasi ke desa batik/tenun lain (Bayat, Cawas/Pedan Klaten, Gulurejo). | Tautan repo bersih + struktur folder modular. |

---

## 2. Cetak Biru Deck Resmi — **MAKSIMAL 5 SLIDE** (Patuh Slide 02 Rules!)

> **Aturan Gaya Penulisan (Anti-AI-Slop — Mauluna & Risang)**:
> - DILARANG pakai kalimat klise *"Di era transformasi digital yang pesat..."*.
> - Tokoh utama di setiap slide adalah **Pembatik & Penjahit Desa Wukirsari**, bukan teknologinya.
> - Teks padat maksimal 35–50 kata per slide; visual & angka keras yang berbicara.

### Slide 1 — **Masalah Nyata di Wukirsari (`315` vs `25`)**
- **Judul Tajam**: *315 Pembatik Menjual Kain Datar. Pembeli Kabur ke Batik Printing.*
- **Isi**:
  - **Kalurahan Wukirsari (Kampung Batik Giriloyo, Bantul)** — *Best Tourism Village 2024* (40.512+ wisatawan/tahun, Digital `95/100`).
  - **Fakta GSDI 2026**: `315 usaha tekstil` vs hanya `25 usaha pakaian jadi` (**rasio `12,6 : 1`**).
  - Tiap lembar batik tulis (`225×115 cm`, 1–3 bulan, Rp 350rb–1,5jt+) unik — mustahil dijahit dulu buat katalog. Pembeli gagal membayangkan jadinya baju → batal beli atau bawa kain ke penjahit kota.
  - **Konfirmasi Lapangan (9 Des 2026)**: 1 kutipan singkat temuan langsung dari Wukirsari *(diisi setelah kunjungan Rabu!)*.

### Slide 2 — **Solusi: `REKA KAIN` — Dari 1 Foto HP ke Baju 3D & Penjahit Desa**
- **Judul Tajam**: *10 Detik di Galeri. Coba Pakai 3D Sebelum Kain Dipotong.*
- **Visual 3-Langkah Sederhana (Sesuai 4 Step Thomas Tatag)**:
  1. **`/unggah` (Admin Galeri PBTG)**: Foto kain HP → AI Vision rapikan bidang kain + buat kartu cerita ID/EN → **Admin cek & setujui** → terbit **QR Tag Galeri & Link WA**.
  2. **`/reka` (Pembeli — 0 Login)**: Scan QR → putar **baju 3D 360° (100% motif asli)**, geser pola/*sanggit*, kombinasi polos, + opsional simulasi Try-On badan.
  3. **`/jahit` (25 Penjahit Lokal)**: Cek **kecukupan kain (🟢/🟡/🔴)** otomatis → kirim *Tech Pack* + WA ke penjahit Wukirsari.
- **Catatan Kaki (*Rembug Dulu*)**: *Sengaja TIDAK dibuat: marketplace/payment gateway, AI pembuat motif palsu, & aplikasi APK berat.*

### Slide 3 — **Arsitektur Jujur: Batas AI, 3D Engine, & Kode Pasti**
- **Judul Tajam**: *AI Hanya di Tempat yang Tepat. Motif & Hitungan Kain Tetap Pasti.*
- **Visual 3 Kolom**:
  - **AI Vision & Language** *(Unstructured)*: Validasi blur/gelap, normalisasi bidang foto kain lapangan, kartu cerita bilingual (guardrail: 0% karang nama pakem), simulasi Try-On gaya opsional.
  - **3D Engine (`Three.js` — BUKAN AI)**: UV texture mapping dari foto asli → **0% halusinasi motif batik tulis**.
  - **Kode Deterministik (`0% AI`)**: Rumus kecukupan kain (`cm`) + ekstra *sanggit* (±25 cm) + cegah salah potong + QR/*Tech Pack*.
- **Kondisi Lapangan**: Web mobile-first ringan (sinyal 4G/5G Wukirsari `15/15`), buka langsung dari QR/WA, 0 pelatihan 3D bagi pembatik.

### Slide 4 — **Bukti Kualitas AI (`v1 → v2`) & Kejujuran Terbuka**
- **Judul Tajam**: *Diukur di 20 Kasus Uji Lapangan — Jujur Mana Teruji, Mana Simulasi.*
- **Kiri — Hasil Eval Otomatis (`npm run eval`, 20 kasus)**:
  - Tabel ringkas **`v1` → `v2`**: (1) Ekstraksi & tolak foto buram, (2) Anti-halusinasi nama pakem batik (`X% → 100%` tidak mengarang), (3) Akurasi kalkulator kain/*sanggit* (`100%`), (4) Tata krama bahasa ID/EN/WA (`0%` Ngoko kasar).
- **Kanan — Transparansi Wajib (Rule 04)**:
  - ✅ **Teruji End-to-End**: Upload foto kain nyata → normalisasi AI → 3D 360° → kalkulator *sanggit* → QR/*Tech Pack* → 20 kasus eval.
  - 🧪 **Simulasi / Batas Terbuka**: Profil kelompok/penjahit teranonimkan (sampel); Try-On badan bersifat simulasi gaya (akurasi motif mengacu 3D); belum uji jangka panjang lintas 12–14 kelompok.

### Slide 5 — **Rencana Pilot Pertama & Keberlanjutan di Desa**
- **Judul Tajam**: *Mulai dari 1 Kelompok di Karang Kulon, Biaya Lebih Murah dari Secangkir Kopi.*
- **Isi**:
  - **Pilot 2 Minggu (Wukirsari)**: 1 kelompok PBTG (15–20 kain di galeri dipasang QR cetak) + 2–3 penjahit mitra Wukirsari; ukur 2 metrik sederhana: jumlah scan QR turis & jumlah order jahit masuk ke penjahit desa.
  - **Keberlanjutan Ekonomi**: Biaya API ~Rp 10rb–20rb per 100 kain (jauh lebih kecil dari margin 1 transaksi batik tulis Rp 500rb+ / jasa jahit Rp 150rb–350rb → mudah ditanggung kas paguyuban / BUMDes Wukir Raya).
  - **Replikasi Hub-and-Spoke**: Siap direplikasi tanpa ubah arsitektur ke sentra **Tenun Lurik Cawas/Pedan Klaten** & **Batik Gulurejo Kulon Progo**.

---

## 3. Koreografi Showcase **5 Menit** (`Pitch + Live Demo`)

| Waktu | Durasi | Bagian | Aksi Panggung |
| :---: | :---: | :--- | :--- |
| `0:00–1:00` | 60 dtk | **Slide 1: Masalah Wukirsari** | Buka dengan angka GSDI `315 vs 25` & 1 temuan lapangan nyata dari Karang Kulon — langsung tunjukkan kenapa kain lembaran kalah dari *printing*. |
| `1:00–1:40` | 40 dtk | **Slide 2 & 3: Konsep & Batas AI** | Jelaskan 3 layar, sebutkan tegas *apa yang sengaja TIDAK dibuat*, dan garis bawahi **Three.js jaga motif asli, AI urus foto/bahasa, kode pasti urus meteran kain**. |
| `1:40–3:50` | **130 dtk** | **LIVE DEMO END-TO-END** | 1. Upload foto kain batik nyata yang miring di `/unggah` → tunjukkan AI rapikan + flag konfirmasi motif → klik **Setujui**.<br>2. Scan/buka `/reka` → **putar kemeja/outer 3D 360° live**, geser motif, nyalakan kombinasi polos.<br>3. Buka `/jahit` → pilih `XXL Lengan Panjang + Sanggit` → keluar peringatan **🔴 TIDAK CUKUP 1 LEMBAR!** → ubah ke kombinasi polos → jadi **🟢 CUKUP** → klik ekspor *Tech Pack* WA! |
| `3:50–4:35` | 45 dtk | **Slide 4: Bukti Eval `v1 → v2` & Kejujuran** | Tunjukkan angka perbaikan nyata dari `evals/` + sebut lugas mana yang teruji vs masih simulasi. |
| `4:35–5:00` | 25 dtk | **Slide 5: Pilot Karang Kulon & Tutup** | Pilot 1 kelompok + 2–3 penjahit, biaya API murah, replikasi ke Lurik Klaten. Tutup bersih tepat di `5:00`! |

> **Backup Offline Wajib**: Rekam layar HD 2 menit dari alur Live Demo yang sama persis (`demo-backup.mp4`) + simpan 3 kain pre-loaded lokal di browser jika internet venue macet!

---

## 4. Kartu Pertahanan Q&A Khusus Per Juri (5 Menit Tanya Jawab)

| Juri / Persona | Pertanyaan Paling Mungkin Muncul | Jawaban Tajam & Jujur Kita |
| :--- | :--- | :--- |
| **Thomas Tatag (GSDI)** | *"Ibu pembatik usia 55 tahun kan nggak bisa main 3D, siapa yang bakal malas pakai atau malah tersingkir?"* | *"Betul Mas — ibu pembatik **sama sekali tidak menyentuh 3D**. Yang mengunggah 1 foto kain cukup pengurus/admin muda di galeri kelompok PBTG (10 detik, 3 isian singkat), lalu pembatik memverifikasi nama motifnya. Justru 25 penjahit lokal yang selama ini kehilangan order ke kota sekarang kebagian order lewat Tech Pack WA."* |
| **Noel Cahyanto (DF Labs)** | *"Apa fitur yang sengaja kalian coret, dan di mana AI sempat gagal saat kalian uji?"* | *"Kami coret marketplace, payment gateway, dan AI pembuat motif batik supaya tidak merusak ekosistem lokal. Di `v1`, AI sempat mengarang nama pakem keraton pada motif kontemporer dan meloloskan foto buram; di `v2` kami pasang confidence gate & prompt anti-halusinasi yang terbukti 0% mengarang di 20 kasus uji kami."* |
| **Shean Michael (DF Labs)** | *"Mana yang jalan beneran end-to-end vs simulasi, dan aman nggak soal privasi & API key?"* | *"Upload foto kain nyata → ekstraksi AI → 3D 360° → kalkulator deterministik → QR & Tech Pack berjalan penuh end-to-end. Yang masih simulasi adalah kode/nama kelompok sampel (100% teranonimkan tanpa PII warga) dan Try-On badan yang kami beri label simulasi gaya. Semua API key lewat server route `.env` dan foto Try-On tidak disimpan."* |
| **Risang Panggalih (DF Labs)** | *"Kalau dipakai tiap hari di galeri desa, biaya API-nya berapa? Dan Three.js kan bukan AI!"* | *"Kami jujur memisahkan: Three.js adalah grafik 3D agar motif batik tulis 100% tidak berubah/halusinasi. AI hanya dipakai saat upload foto kain (1× per kain unik!) & kartu cerita bilingual — biayanya ~Rp 10rb–20rb per 100 kain pakai Gemini Flash, sangat ringan dibanding harga 1 lembar kain Rp 500rb–1,5jt."* |
| **BPD HIPMI DIY (Echa / Roviandi)** | *"Setelah hackathon selesai, gimana ini bikin UMKM desa beneran naik kelas & berkelanjutan?"* | *"Dua dampak omzet langsung: (1) menaikkan konversi pembeli kain tulis asli Rp 500rb–1,5jt dibanding batik printing, dan (2) menahan nilai tambah jasa jahit Rp 150rb–350rb/potong di 25 penjahit lokal Wukirsari. Biaya API sangat kecil sehingga bisa langsung ditanggung kas PBTG atau unit usaha BUMDes Wukir Raya tanpa bergantung hibah."* |
| **STMM / Garuda Spark (Komdigi)** | *"Bisa direplikasi ke luar Wukirsari nggak?"* | *"Sangat bisa! Arsitektur ini agnostik terhadap motif kain lembaran — tinggal ganti preset dimensi kain, langsung bisa dipakai di sentra **Tenun Lurik ATBM Cawas/Pedan Klaten**, **Batik Gulurejo Kulon Progo**, sampai sentra tenun ikat/songket luar Jawa."* |

---

## 5. Roadmap Eksekusi & Checklist Checkpoint (8–12 Desember 2026)

- **Selasa, 8 Des (Hari Ini — Discover Day)**:
  - [x] Kunci ide **`REKA KAIN`** @ **Desa Wukirsari (Giriloyo)** + simpan `SPEK.md`, `04b`, `05-pitch-blueprint.md`, & `README.md`.
  - [ ] **Sesi Noel (13:00–15:30)**: Gunakan `SPEK.md` untuk sesi *AI Coding Agent & Vibe Coding* → bangun fondasi awal repo + halaman `/reka` 3D prototype pertama!
  - [ ] **Tanya Mas Thomas Tatag (sore ini)**: Minta rekomendasi kontak pengurus BUMDes Wukir Raya / PBTG Wukirsari dari kunjungan GSDI 6 November 2026.
- **Rabu, 9 Des (Gap Day #1 — Field Validation & Core Build)**:
  - [ ] **Pagi (08:30–11:00)**: Turun langsung 30 menit ke **Dusun Karang Kulon, Wukirsari** — wawancara singkat konfirmasi masalah (5 pertanyaan di `04b`), minta izin foto 3 kain batik tulis asli (tanpa PII), catat ukuran riil & standar jahit penjahit lokal!
  - [ ] **Siang–Malam**: Selesaikan core 3 layar (`/unggah`, `/reka/:id`, `/jahit/:id`) dengan 4 model baju 3D UV-clean + integrasi AI Vision/Language + kalkulator deterministik.
- **Kamis, 10 Des (Build Day — CHECKPOINT #1 pukul 09:00 WIB!)**:
  - [ ] **09:00 Checkpoint #1**: Tunjukkan `SPEK.md` + bukti konfirmasi lapangan Wukirsari + demo prototipe 3D + normalisasi kain berjalan!
  - [ ] **10:30 Sesi Shean Michael (SDLC Best Practice)**: Rapikan struktur repo, `.env.example`, error handling offline/foto rusak, & tulis **`evals/golden_dataset.json` (20 kasus uji `v1`)** → catat bug nyata `v1`!
- **Jumat, 11 Des (Gap Day #2 — Evals `v2`, Hardening & Deck)**:
  - [ ] Perbaiki prompt/guardrail ke **`v2`**, jalankan ulang `npm run eval`, rekam tabel perbaikan `v1 → v2` yang 100% jujur.
  - [ ] Uji coba di HP Android standar pakai 4G (bukan cuma laptop dev!).
  - [ ] Buat **Deck Final (MAKSIMAL 5 SLIDE)** + rekam video **Backup Demo Offline (`demo-backup.mp4`)**.
- **Sabtu, 12 Des (Demo Day — CHECKPOINT #2 pukul 10:30 WIB & PANGGUNG KARYA 15:00 WIB!)**:
  - [ ] **09:00 Sesi Risang (Pitch Your MVP)**: Latihan stopwatch tepat `4:50` + cek kerapian visual slide.
  - [ ] **10:30 Checkpoint #2**: Final freeze kode, cek zero API key leak, cek zero PII, tes QR live di panggung.
  - [ ] **15:00 Panggung Karya**: Eksekusi Pitch 5 menit + Q&A 5 menit dengan percaya diri & kejujuran penuh!
