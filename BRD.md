# Business Requirements Document (BRD) — `REKA KAIN`

> **Versi Dokumen**: `v1.0` (Checkpoint #0 — Ide Terkunci)
> **Tanggal**: 8 Desember 2026
> **Ajang**: Free Workshop & Mini Hackathon *Gotong Royong Desa Berdaya 2026* (DF Labs × GSDI × Garuda Spark Yogyakarta × BPD HIPMI DIY)
> **Desa Studi Kasus**: **Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo), Kapanewon Imogiri, Kabupaten Bantul, DIY** (`https://solidaritasdigital.id/#desa=3402090008`)
> **Dokumen Pendamping**: [`SPEK.md`](./SPEK.md) · [`04b-wukirsari-batik-3d-deep-breakdown.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/04b-wukirsari-batik-3d-deep-breakdown.md) · [`05-pitch-blueprint.md`](./hackathon-research/gotong-royong-desa-berdaya-2026/05-pitch-blueprint.md)

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

**`REKA KAIN`** adalah aplikasi web ringan (*mobile-first*, tanpa instalasi APK, tanpa login bagi pembeli) yang dirancang untuk memecahkan kebuntuan komersial di sentra batik tulis tradisional **Kalurahan Wukirsari, Bantul** (*Kampung Batik Tulis Giriloyo*).

Berdasarkan data resmi **Survey GSDI 2026**, Wukirsari memiliki **`315 usaha tekstil` (kain batik tulis lembaran)** tetapi hanya **`25 usaha pakaian jadi` (penjahit lokal)** — ketimpangan **`12,6 : 1`**. Karena setiap lembar batik tulis dikerjakan manual selama 1–3 bulan dan bersifat unik (1 lembar = 1 motif), pembatik tidak mungkin menjahit seluruh kain terlebih dahulu menjadi stok baju jadi. Di sisi lain, calon pembeli (wisatawan maupun pembeli WhatsApp luar kota) sering ragu membayar Rp 350.000 – Rp 1.500.000+ untuk selembar kain datar karena tidak mampu membayangkan bentuk jadinya baju — sehingga berpaling ke **batik *printing* pabrik murah** atau membawa kain untuk dijahit di kota.

**`REKA KAIN`** menjembatani rantai nilai tersebut melalui **3 layar inti** dengan arsitektur hibrida yang jujur secara teknis:
1. **Admin Galeri (`/unggah`)**: Cukup mengunggah **1 foto HP kain datar** → **AI Vision** meluruskan bidang kain (*dewarp*) & memvalidasi kualitas foto, sementara **AI Language** menyusun kartu cerita bilingual (ID/EN) anti-halusinasi → admin memverifikasi & menerbitkan **QR Tag Galeri + Link WA**.
2. **Pembeli (`/reka/:id`)**: Scan QR atau buka link WA → memutar **Pratinjau Baju 3D 360° (`Three.js`)** dengan motif **100% akurat dari kain asli**, menggeser letak motif/*sanggit* & kombinasi polos, plus tab **AI Virtual Try-On opsional** (berlabel simulasi gaya).
3. **Penjahit Lokal (`/jahit/:id`)**: **Kalkulator Kecukupan Kain & *Sanggit* 100% deterministik (0% AI)** mencegah salah potong kain mahal dan menghasilkan **Lembar Kerja Jahit (*Tech Pack Mini*)** siap kirim via WhatsApp ke **25 penjahit lokal Wukirsari**.

---

## 2. Konteks Bisnis & Data Dasar Terverifikasi (*Verified Baseline*)

Seluruh angka di bawah bersumber dari data primer resmi (bukan asumsi atau desa karangan):

| Dimensi | Data Terverifikasi | Sumber Resmi |
| :--- | :--- | :--- |
| **Lokasi & Skala Desa** | **Kalurahan Wukirsari**, Imogiri, Bantul (`18.563 jiwa`, `1.756 ha`, `16 padukuhan`, `±13 km` selatan Yogyakarta). **Desa Dampingan Resmi GSDI** (kunjungan terakhir: **6 November 2026**). | `solidaritasdigital.id/#desa=3402090008` |
| **Struktur Ekonomi & UMKM** | Skor Ekonomi **`72/100`** (`Diekspor = 3/5` "sebagian kecil"; `Bank & Jasa = 20/55`, `0 Bank`, `1 ATM`). Total **`838 usaha kecil`**: **`315 usaha tekstil (38%)`** vs **`25 usaha pakaian jadi (3%)`** → rasio **`12,6 : 1`**. Didukung **BUMDes Wukir Raya Wukirsari** (`3 unit usaha`), **`6 Koperasi`**, **`3 Sentra Industri (BATIK)`**, **`50 penginapan`**, **`128 warung makan`**. | `solidaritasdigital.id/#desa=3402090008` |
| **Kesiapan Infrastruktur Digital** | Skor Digital **`95/100` (Sangat Baik)**: **`3 menara HP`**, sinyal kuat **`4G/5G`**, **`5 operator`**, warga mayoritas memakai HP (`5/5`), jasa ekspedisi tersedia (`Internet & Kiriman 3/5`). | `solidaritasdigital.id/#desa=3402090008` |
| **Sentra Batik Tulis Giriloyo** | **±600–700 perajin aktif** (hingga **1.000–1.500 total perajin**, mayoritas perempuan) di Dusun **Giriloyo, Karang Kulon, Cengkehan**, dinaungi **Paguyuban Batik Tulis Giriloyo (PBTG)** di Karang Kulon (**12–14 kelompok**). | Kemenpar RI (`kemenpar.go.id`), Antara (`antaranews.com`), `batiktulisgiriloyo.com` |
| **Daya Tarik Wisata Global** | **UN Tourism *Best Tourism Village 2024*** (14 Nov 2024 — 1 dari 55 desa terbaik dunia) & **Juara 1 ADWI 2023**. Kunjungan tercatat menembus **`40.512 wisatawan/tahun`** (data 2023; puncak `>1.000/hari`; melonjak pasca-2024 termasuk turis Eropa: Belanda, Belgia, Inggris, Prancis). | Pemkab Bantul (`bantulkab.go.id`), UN Tourism (`unwto.org`), Pemda (`purworejokab.go.id`) |
| **Karakteristik Produk & Persaingan** | Kain standar **`110–115 cm × 225–250 cm`**, proses manual **`1–3 bulan`**, unik (1 lembar = 1 motif), harga **`Rp 350.000 – Rp 1.500.000+`** (hingga `Rp 3.000.000+` tulis halus/warna alam). **Batik *printing* pabrik**: `Rp 20rb–50rb/m` (`Rp 60rb–100rb` jadi kemeja!). Penyusutan tenaga perajin batik nasional tercatat **~20%**. | `batikgiriloyo.com`, Kemenperin BBSPJIKB Yogyakarta (`kemenperin.go.id`), UNY |
| **Kondisi Digital Eksisting (*Prior Art*)** | Audit langsung 8 Des 2026 pada `batiktulisgiriloyo.com` & `batikgiriloyo.com`: **100% hanya katalog foto kain datar** + artikel (blog utama `batikgiriloyo.com` terakhir ramai 2015–2016) + tombol *Pre Order* WA manual. **Belum ada** pratinjau baju 3D, simulasi *sanggit*, kalkulator kecukupan kain, maupun integrasi penjahit desa. | Audit langsung 8 Des 2026 |

---

## 3. Pernyataan Masalah & Alur Saat Ini (*As-Is*)

### 4 Akar Masalah Bisnis
1. **Tembok Imajinasi Pembeli (*Conversion Bottleneck*)**: Pembeli modern kesulitan membayangkan kain lembaran datar `225×115 cm` saat menjadi kemeja/outer/dress modern → ragu keluar Rp 500rb–Rp 1,5jt → berpindah ke batik *printing* pabrik Rp 85rb yang sudah berwujud baju jadi.
2. **Risiko Stok Mati (*Inventory Trap*)**: Karena setiap lembar batik tulis eksklusif dan mahal, menjahit kain terlebih dahulu menjadi stok S/M/L/XL berisiko tinggi menahan modal jika ukuran tidak laku.
3. **Kebocoran Nilai Tambah Jahit & Risiko Salah Potong (*Value Leakage*)**: Pembeli yang membeli kain umumnya menjahit di kota karena tidak ada jaminan visual posisi motif (*sanggit*) dan kepastian apakah kain `225 cm` cukup untuk badan `XL/XXL` lengan panjang. Akibatnya, **25 penjahit lokal Wukirsari** kehilangan potensi omzet jasa jahit **Rp 150.000 – Rp 350.000/potong**.
4. **Kesenjangan Bahasa & Keterampilan Digital (*Capacity Gap*)**: Pembatik senior (40–60+ th) tidak memiliki waktu/keahlian untuk membuat visualisasi 3D maupun deskripsi *storytelling* bahasa Inggris bagi ribuan wisatawan mancanegara.

### Alur Saat Ini (*As-Is Process*)
```mermaid
flowchart LR
    A["Pembatik Selesai 1 Kain Unik (1-3 bln)"] --> B["Foto Datar di Lantai / Gantung di Galeri"]
    B --> C{"Pembeli / Turis Melihat Kain Datar"}
    C -->|"Bingung jadinya baju & mahal"| D["Batal Beli / Beli Batik Printing Rp 85rb"]
    C -->|"Jadi Beli Kain Lembaran"| E["Bawa Pulang ke Penjahit Kota"]
    E --> F["Risiko Kain Kurang / Salah Potong Sanggit"]
    E -.-> G["25 Penjahit Lokal Wukirsari Tidak Kebagian Order"]
```

---

## 4. Tujuan Bisnis & Metrik Keberhasilan (*Business Objectives & KPIs*)

### Tujuan Bisnis
1. **Meningkatkan Kepercayaan & Konversi Penjualan Batik Tulis Asli** tanpa memaksa perajin memotong/menjahit kain secara spekulatif.
2. **Menahan Nilai Tambah Jasa Jahit di Dalam Desa** dengan menghubungkan galeri pembatik langsung ke 25 penjahit lokal Wukirsari melalui spesifikasi potong yang akurat.
3. **Menjaga Keterpakaian Nyata di Desa** dengan beban input seminimal mungkin (1 foto HP, <15 detik) dan biaya operasional sangat rendah.

### Metrik Keberhasilan (*KPI Target*)

| Tahap | Indikator (KPI) | Target Terukur | Cara Mengukur |
| :--- | :--- | :--- | :--- |
| **MVP & Penjurian (8–12 Des 2026)** | Kecepatan upload → QR aktif | **≤ 30 detik** per kain | Uji stopwatch langsung saat demo |
| **MVP & Penjurian (Eval AI)** | Akurasi Anti-Halusinasi Pakem Batik | **`100%` (0% mengarang nama pakem)** | `npm run eval` (20 kasus uji `v1 → v2`) |
| **MVP & Penjurian (Deterministik)** | Akurasi Kalkulator Kecukupan Kain & *Sanggit* | **`100%`** pada seluruh kasus batas | Automated unit test & eval suite |
| **MVP & Penjurian (Bahasa)** | Kesopanan WA & Faktualitas Bilingual | **`0%` Bahasa Jawa Ngoko kasar** | Evaluasi 4 kasus bahasa di eval suite |
| **Pilot Lapangan 2 Minggu (1 Kelompok PBTG Karang Kulon + 2–3 Penjahit)** | Interaksi QR Galeri / Link WA | **≥ 50 scan/klik** dalam 14 hari | Counter klik per kain di web |
| **Pilot Lapangan 2 Minggu** | Minat / Order Jahit Masuk ke Penjahit Desa | **≥ 5 permintaan *Tech Pack* WA** | Log klik tombol kirim *Tech Pack* WA |
| **Keberlanjutan Operasional** | Biaya API per 100 Kain Diunggah | **≤ Rp 20.000 / 100 kain** | Perhitungan token API riil |

---

## 5. Pemangku Kepentingan & Persona Pengguna (*Stakeholders & Personas*)

| Persona | Peran di Wukirsari | Kebutuhan Utama | Batasan Nyata |
| :--- | :--- | :--- | :--- |
| **P1 — Ibu Pembatik Senior** (40–60+ th) | Memproduksi kain batik tulis & menjaga keaslian pakem motif | Kain cepat terjual dengan harga pantas; nama motif tidak salah sebut | Tidak boleh dipaksa mengoperasikan aplikasi/3D rumit |
| **P2 — Admin Muda / Pengurus Galeri PBTG** (20–40 th) | Memotret kain di galeri, melayani WA & wisatawan di 12–14 kelompok | Input super cepat via HP Android; QR tag & link WA instan; ada cerita Inggris siap pakai | Waktu terbatas saat galeri ramai pengunjung |
| **P3 — Penjahit Lokal Wukirsari** (`25 usaha`) | Menerima jasa jahit kemeja/outer/tunik dari kain batik tulis | Kepastian panjang kain cukup, posisi motif yang dimau pembeli, & catatan *sanggit* | Komunikasi via WhatsApp & gambar sederhana (bukan software CAD rumit) |
| **P4 — Pembeli (Wisatawan & Pembeli WA)** | Turis lokal/Eropa (40.512+/th) & pembeli luar kota/Gen Z | Melihat wujud baju jadi sebelum beli Rp 500rb–1,5jt+, paham nilai tulis asli, yakin ukuran cukup | Tidak mau instal aplikasi / bikin akun; akses lewat HP |
| **P5 — Pengurus Paguyuban (PBTG) & BUMDes Wukir Raya** | Pengelola ekosistem galeri, promosi, & keberlanjutan ekonomi desa | Solusi murah, mandiri tanpa hibah permanen, menaikkan omzet kolektif desa | Anggaran IT kecil; anti-aplikasi yang memotong komisi transaksi |

---

## 6. Batasan Ruang Lingkup (*Scope Definition*)

### ✅ Masuk Ruang Lingkup MVP (*In-Scope*)
1. **Layar 1 (`/unggah`)**: Upload 1 foto kain HP, 3 input cepat (*dimensi preset, harga, jenis pewarna* + opsional *nama motif*), AI Vision *dewarp* & validasi blur, AI Language kartu cerita bilingual ID/EN + flag anti-halusinasi, **Layar Pemeriksaan Admin (Human-in-the-Loop)**, dan generator **QR Tag Galeri + Link WA**.
2. **Layar 2 (`/reka/:id`)**: **Pratinjau 3D 360° (`Three.js`)** dengan 4 model baju UV-clean (*Kemeja Lengan Panjang, Kemeja Lengan Pendek, Outer Modern, Tunik/Dress*), kontrol geser posisi motif (X/Y & skala), toggle *Sanggit*, toggle Kombinasi Polos, tab **AI Virtual Try-On opsional** (berlabel transparan), dan **Kartu Cerita Bilingual (ID/EN)**.
3. **Layar 3 (`/jahit/:id`)**: **Kalkulator Kecukupan Kain & *Sanggit* deterministik** (🟢 Cukup / 🟡 Pas / 🔴 Tidak Cukup + 3 opsi solusi otomatis), generator **Lembar Kerja Jahit (*Tech Pack Mini*)**, dan tombol 1-klik kirim pesanan ke **WhatsApp** admin galeri / penjahit mitra.
4. **Suite Evaluasi Kualitas AI**: `evals/golden_dataset.json` (20 kasus uji otomatis `v1 → v2`).

### ❌ Sengaja Di Luar Ruang Lingkup (*Explicit Out-of-Scope / Non-Goals*)
1. **Marketplace Multi-Toko, Keranjang Belanja, & *Payment Gateway*** — pembayaran tetap langsung ke paguyuban/galeri via WA/QRIS tanpa potongan platform.
2. **AI Generator Motif Batik Baru** — bertentangan dengan misi melestarikan karya tulis tangan pembatik Giriloyo.
3. **3D Body Scanner LiDAR / AR Berat** — cukup ukuran standar `S–XXL` atau 3 angka meteran sederhana.
4. **Aplikasi Android Native (APK) & Sistem Login Pembeli** — seluruh alur pembeli wajib berjalan di browser HP tanpa login.

---

## 7. Kebutuhan Fungsional (*Functional Requirements*)

### Modul A — Studio Upload Galeri (`/unggah`)
- **FR-01 (Upload Cepat)**: Admin dapat mengambil/mengunggah 1 foto kain dari kamera/galeri HP dengan preset dimensi (`225×115 cm`, `250×115 cm`, `200×110 cm`, atau kustom), harga, dan jenis pewarna (*Alam / Sintetis*).
- **FR-02 (Validasi Kualitas Foto — AI Vision)**: Sistem otomatis mendeteksi foto yang terlalu buram, terlalu gelap, atau tidak menampilkan kain, lalu menolak dengan panduan perbaikan bahasa santun (*"Fotonya agak buram/gelap, mohon difoto ulang di tempat terang"*).
- **FR-03 (Ekstraksi & Normalisasi Tekstur — AI Vision)**: Sistem mendeteksi batas bidang kain pada foto miring/berlatar meja, meluruskan perspektif (*dewarp*), meratakan pencahayaan ringan, dan menghasilkan tekstur kain siap pasang ke 3D + palet warna dominan.
- **FR-04 (Kurasi Cerita Bilingual & Guardrail Pakem — AI Language)**: Sistem menyusun deskripsi singkat pembeda batik tulis vs *printing* dalam **Bahasa Indonesia & Bahasa Inggris** + saran 2 potongan baju. Jika sistem tidak 100% yakin atas nama pakem tradisional, sistem **wajib** memasang status `"Perlu konfirmasi nama motif oleh pembatik"` (dilarang mengarang pakem).
- **FR-05 (Pemeriksaan & Publikasi — Step 04 Thomas Tatag)**: Sebelum terbit, sistem menampilkan perbandingan *Foto Asli vs Hasil Potongan Kain* dan draf teks agar admin dapat menyunting/menyetujui, lalu otomatis menerbitkan **QR Code siap cetak** & **Link Bagikan WA**.

### Modul B — Ruang Coba 3D & Try-On Pembeli (`/reka/:id`)
- **FR-06 (Akses Tanpa Login)**: Pembeli langsung membuka halaman kain lewat scan QR di galeri atau klik link WA tanpa registrasi/login.
- **FR-07 (Pratinjau 3D 360° Akurat Motif — `Three.js`)**: Sistem menempelkan tekstur kain asli hasil *dewarp* ke 4 model baju 3D UV-clean (*Kemeja Panjang, Kemeja Pendek, Outer Modern, Tunik/Dress*) yang dapat diputar 360° dan di-zoom.
- **FR-08 (Kontrol Letak Motif & *Sanggit*)**: Pembeli dapat menggeser posisi motif (`Offset X/Y`), menyesuaikan skala motif sesuai dimensi riil, serta mengaktifkan **Toggle Mode *Sanggit*** (simetri kiri-kanan kancing depan).
- **FR-09 (Toggle Kombinasi Kain Polos)**: Pembeli dapat mengaktifkan kombinasi kain polos (hitam/sogan/netral) pada bagian lengan, kerah, atau manset baik untuk preferensi gaya maupun solusi saat kain mepet.
- **FR-10 (AI Virtual Try-On Opsional & Jujur)**: Pembeli dapat mengunggah 1 foto badan (diproses sementara, tidak disimpan permanen) untuk melihat simulasi gaya & kecocokan warna, dengan lencana wajib: *"Simulasi AI untuk kecocokan gaya & warna kulit; akurasi motif mengacu pada Pratinjau 3D."*
- **FR-11 (Kartu Cerita & Edukasi Bilingual)**: Pembeli dapat berpindah bahasa **ID / EN** untuk membaca dimensi riil, jenis pewarna, estimasi proses tulis tangan, dan edukasi pembeda batik tulis asli vs *printing*.

### Modul C — Kalkulator Kecukupan Kain & Order Penjahit (`/jahit/:id`)
- **FR-12 (Input Ukuran Fleksibel)**: Pembeli memilih model baju, ukuran standar (`S / M / L / XL / XXL`) atau 3 angka meteran (*Lingkar Dada, Panjang Baju, Panjang Lengan*), opsi *Sanggit*, dan opsi Kombinasi Polos.
- **FR-13 (Kalkulasi Kecukupan Kain Deterministik — 0% AI)**: Mesin rumus pasti menghitung kebutuhan panjang kain (`cm`) termasuk tambahan ±20–30 cm untuk pola *sanggit* dan membandingkannya dengan panjang riil kain.
- **FR-14 (Peringatan Cegah Salah Potong 3-Status)**:
  - 🟢 **CUKUP AMAN**: menampilkan estimasi sisa kain (±X cm) yang bisa dimanfaatkan untuk saku/pouch.
  - 🟡 **PAS / MEPEK**: menyarankan non-*sanggit* atau aksen kerah/manset polos.
  - 🔴 **TIDAK CUKUP 1 LEMBAR**: memblokir rekomendasi potong standar dan menampilkan 3 tombol solusi instan *(Ubah Lengan Pendek / Aktifkan Kombinasi Polos di 3D / Pesan 2 Lembar Kain)*.
- **FR-15 (Generator Lembar Kerja Jahit / *Tech Pack Mini*)**: Sistem menghasilkan ringkasan visual siap simpan/kirim (snapshot 3D depan-belakang, posisi offset motif pilihan pembeli, tabel ukuran, status kecukupan kain, catatan *sanggit*).
- **FR-16 (Handoff 1-Klik WhatsApp)**: Tombol kirim langsung membuka WhatsApp dengan pesan terstruktur dan santun (Bahasa Indonesia / Jawa Krama halus) menuju admin galeri / penjahit mitra Wukirsari.

---

## 8. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

| Kode | Kategori | Spesifikasi Wajib |
| :--- | :--- | :--- |
| **NFR-01** | **Perangkat & Kinerja** | Berjalan mulus di HP Android kelas menengah (RAM 4GB, Chrome mobile); total aset 3D terkompresi ringan (`< 2 MB` per model) dengan waktu muat awal **< 4 detik** pada jaringan 4G Wukirsari (`Skor Digital 95/100`). |
| **NFR-02** | **Ketersediaan & Demo Fallback** | Tersedia data sampel lokal (*pre-processed fallback*) agar pratinjau 3D & kalkulator tetap berjalan saat koneksi internet terputus sementara. |
| **NFR-03** | **Privasi Data (Rule 04)** | **Nol data pribadi (PII) warga nyata** pada demo/repo (menggunakan kode kelompok & penjahit sampel teranonimkan). Foto tubuh pengguna pada fitur Try-On hanya diproses sementara (*ephemeral*) dan tidak disimpan ke penyimpanan permanen. |
| **NFR-04** | **Keamanan & Rahasia (Rule 04)** | Seluruh *API key* wajib disimpan di `.env` sisi server (`.env` masuk `.gitignore`, tersedia `.env.example`), **nol kunci rahasia di kode frontend, repo, maupun slide**. |
| **NFR-05** | **Kejelasan Bahasa & *Unggah-Ungguh*** | Antarmuka mudah dipahami pengguna awam (ikon besar, teks singkat); draf pesan WA santun (**0% Bahasa Jawa Ngoko kasar**); teks Inggris natural & faktual. |
| **NFR-06** | **Tata Kelola AI & Keterulangan** | Seluruh prompt AI tersimpan terversi (`prompts/`), teruji otomatis melalui `evals/golden_dataset.json` (20 kasus uji `v1 → v2`), dan dapat dijalankan ulang dengan 1 perintah (`npm run eval`). |
| **NFR-07** | **Kejujuran Teknis** | Pemisahan eksplisit antara peran AI, mesin grafik 3D (`Three.js`), dan kalkulator deterministik; setiap fitur simulasi wajib diberi label transparan. |

---

## 9. Alur Bisnis Target (*To-Be Process*)

```mermaid
flowchart TD
    S1["1. Ibu Pembatik setor 1 kain unik (225x115 cm) ke Galeri PBTG"] --> S2["2. Admin Galeri foto kain 1x di /unggah (10 detik)"]
    S2 --> S3["3. AI Vision: Cek blur + Dewarp bidang kain & AI Language: Kartu ID/EN (anti-karang pakem)"]
    S3 --> S4["4. Pemeriksaan Admin/Pembatik: Cek potongan & konfirmasi nama motif"]
    S4 --> S5["5. Terbit QR Tag Cetak (tempel di kain galeri) + Link WA"]
    S5 --> S6["6. Pembeli / Turis scan QR di /reka: Putar Baju 3D 360° (100% motif asli), geser pola, opsional Try-On"]
    S6 --> S7["7. Pembeli pilih ukuran di /jahit → Rumus Deterministik cek kecukupan kain & sanggit"]
    S7 -->|"🔴 Tidak Cukup"| S8["Tawarkan Kombinasi Polos di 3D / Lengan Pendek / 2 Lembar"]
    S8 --> S7
    S7 -->|"🟢 Cukup / 🟡 Pas"| S9["8. 1-Klik Kirim Tech Pack + Pesan WA ke Admin Galeri & 25 Penjahit Lokal Wukirsari"]
```

---

## 10. Ekonomi Unit & Keberlanjutan Pasca-Hackathon (*Business Model & Sustainability*)

1. **Struktur Biaya Sangat Ringan**:
   - Proses AI Vision + AI Language hanya dipanggil **1 kali per lembar kain unik saat diunggah** (sedangkan pratinjau 3D 360° & kalkulator berjalan 100% di browser pembeli dengan **biaya API Rp 0!**).
   - Estimasi biaya API (*Gemini Flash* / sekelasnya): **±Rp 10.000 – Rp 20.000 per 100 kain diunggah** (setara ±Rp 100–200 per lembar kain!).
   - Hosting web static/serverless (Vercel/Cloudflare free/starter tier): Rp 0 – minimal untuk skala 1 desa.
2. **Sumber Pendanaan Mandiri di Desa (Tanpa Bergantung Hibah)**:
   - Dengan harga 1 lembar batik tulis **Rp 350.000 – Rp 1.500.000+** dan jasa jahit **Rp 150.000 – Rp 350.000/potong**, tambahan 1 penjualan atau 1 pesanan jahit saja sudah menutup biaya operasional API untuk **lebih dari 1 tahun penuh**!
   - Biaya operasional mudah ditanggung dari kas bersama **Paguyuban Batik Tulis Giriloyo (PBTG)** atau unit usaha **BUMDes Wukir Raya Wukirsari**, tanpa memotong komisi per transaksi.
3. **Skalabilitas Replikasi (*Hub-and-Spoke*)**:
   - Arsitektur bersifat agnostik terhadap jenis kain lembaran — cukup menyesuaikan preset dimensi kain, sistem langsung dapat direplikasi ke **Sentra Tenun Lurik ATBM Cawas/Pedan Klaten**, **Batik Gulurejo Kulon Progo**, hingga sentra tenun ikat/songket di luar DIY.

---

## 11. Register Risiko & Mitigasi (*Risk Register*)

| # | Risiko | Dampak | Mitigasi Spesifik |
| :-: | :--- | :---: | :--- |
| **R1** | AI Virtual Try-On mengubah/merusak detail motif batik tulis | **Tinggi** | Pratinjau utama menggunakan **3D UV Mapping (`Three.js`)** yang 100% setia motif asli; Try-On dijadikan tab opsional berlabel simulasi gaya. |
| **R2** | AI mengarang nama pakem keraton yang salah (menyinggung budaya) | **Tinggi** | Guardrail prompt ketat + *confidence gate* → wajib flag konfirmasi pembatik; diuji pada 5 kasus anti-halusinasi di eval suite (`0%` karang pakem). |
| **R3** | Ibu pembatik senior enggan mengoperasikan aplikasi | **Tinggi** | Operator unggah adalah **admin muda/pengurus galeri** pada 12–14 kelompok PBTG (cukup 1 foto + 3 isian); ibu pembatik hanya memverifikasi nama motif. |
| **R4** | Model 3D `.glb` mengalami UV melar/pecah di bahu/kerah | **Sedang** | Menyiapkan 4 model `.glb` dengan UV map rata & teruji langsung menggunakan tekstur batik kotak/parang sebelum Checkpoint #1. |
| **R5** | Sinyal internet venue Demo Day macet | **Sedang** | Siapkan video backup demo HD (`demo-backup.mp4`) + 3 sampel kain pre-loaded lokal. |
| **R6** | Kebocoran API key atau data pribadi warga di repo/slide | **Fatal (DQ)** | API key wajib server-side `.env` (gitignored); seluruh profil perajin/penjahit menggunakan data sampel teranonimkan. |

---

## 12. Asumsi, Batasan Terbuka & Jadwal Eksekusi (8–12 Desember 2026)

### Batas Kejujuran (*Tested vs. Simulated*)
- **Akan Diuji End-to-End**: Upload foto kain nyata → AI Vision *dewarp* & validasi blur → kartu cerita ID/EN → pratinjau 3D 360° (4 model + geser pola + kombinasi polos) → kalkulator deterministik kecukupan kain/*sanggit* → ekspor QR & *Tech Pack* WA → 20 kasus uji otomatis (`v1 → v2`).
- **Tetap Bersifat Simulasi pada MVP**: Nama/kode kelompok perajin & penjahit mitra di aplikasi (teranonimkan demi privasi Rule 04), simulasi kecocokan gaya Try-On badan, serta dampak omzet jangka panjang (baru diuji melalui pilot 2 minggu pasca-hackathon).

### Jadwal Milestone
- **Selasa, 8 Des (Hari Ini)**: Finalisasi Checkpoint #0 (`BRD.md`, `SPEK.md`, `05-pitch-blueprint.md`) + mulai prototyping awal pada sesi *Vibe Coding* (13:00–15:30) + tanya kontak Wukirsari ke Mas Thomas Tatag (GSDI).
- **Rabu, 9 Des**: **Konfirmasi lapangan langsung ke Dusun Karang Kulon, Wukirsari** (±30 menit dari Jogja) + Core Build 3 layar & 4 model 3D.
- **Kamis, 10 Des (`09:00` Checkpoint #1)**: Review prototipe + bukti validasi Wukirsari; jalankan SDLC hardening & Eval `v1` (20 kasus).
- **Jumat, 11 Des**: Perbaikan prompt/guardrail **`v1 → v2`**, uji perangkat HP Android 4G, penyusunan Deck **maksimal 5 slide**, & perekaman video backup demo offline.
- **Sabtu, 12 Des (`10:30` Checkpoint #2 & `15:00` Panggung Karya)**: Freeze kode, audit keamanan/privasi final, & Showcase **5 Menit Pitch/Demo + 5 Menit Q&A**.
