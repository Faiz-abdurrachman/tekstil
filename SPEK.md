# SPEK.md — `REKA KAIN` (Pratinjau Baju 3D & Hitung Potong Batik Tulis Desa Wukirsari)

> **Status Dokumen**: **CHECKPOINT #0 — IDE TERKUNCI (8 Desember 2026)**
> **Ajang**: Free Workshop & Mini Hackathon *Gotong Royong Desa Berdaya 2026* (DF Labs × GSDI × Garuda Spark Yogyakarta × BPD HIPMI DIY)
> **Format**: Mengikuti disiplin 3 tingkat *Rembug Dulu* (Kenapa → Konsep & Yang Sengaja Tidak Dibuat → Alur Operasional Manusia & Kontrak Teknis) sebelum masuk sesi *Build*.
> **Desa Studi Kasus Resmi**: **Kalurahan Wukirsari, Kapanewon Imogiri, Kabupaten Bantul, DIY** — Sentra **Kampung Batik Tulis Giriloyo** (Dusun Giriloyo, Karang Kulon, Cengkehan) — resmi masuk 20 Desa Dampingan GSDI (`https://solidaritasdigital.id/#desa=3402090008`, kunjungan terakhir Tim GSDI: **6 November 2026**).

---

## TINGKAT 1 — KENAPA (Masalah Nyata, Data Keras, & Penerima Manfaat)

### Satu Kalimat Tujuan
Membantu **pengurus galeri pembatik (315 usaha tekstil)** dan **penjahit lokal (25 usaha pakaian jadi)** di **Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo)** mengubah **1 foto HP kain batik tulis lembaran** menjadi **pratinjau baju 3D 360° akurat motif + kartu cerita bilingual + kalkulator kecukupan kain/*sanggit*** — agar wisatawan dan pembeli WA berani membeli batik tulis asli (bukan batik *printing* pabrik) sekaligus memesan jahit di penjahit desa tanpa risiko salah potong.

### Bukti Data Terverifikasi (Zero Karangan)
1. **Ketimpangan Struktural `12,6 : 1` (Dashboard GSDI Survey 2026 — `solidaritasdigital.id/#desa=3402090008`)**:
   - Dari **`838 usaha kecil`** di Wukirsari (`18.563 jiwa`, `16 padukuhan`, ±13 km selatan Kota Yogyakarta), **`315 usaha` (`38%`) adalah usaha tekstil (kain batik lembaran)**, sedangkan **`usaha pakaian jadi` (penjahit) hanya `25 usaha` (`3%`)**.
   - Ekspor masih **`3/5` ("sebagian kecil")** dan layanan keuangan formal minim (`Bank & Jasa 20/55`: `0 Bank`, `1 ATM`).
2. **Skala Sentra & Arus Wisatawan (Pemkab Bantul, UN Tourism 2024, Kemenpar)**:
   - Wukirsari menyandang gelar **UN Tourism *Best Tourism Village 2024*** & **Juara 1 ADWI 2023**, dengan kunjungan menembus **`40.512 wisatawan/tahun`** (termasuk turis Eropa: Belanda, Belgia, Inggris, Prancis) serta **`50 penginapan`** dan **BUMDes Wukir Raya Wukirsari** (`3 unit usaha`) + **`6 koperasi`**.
   - **Paguyuban Batik Tulis Giriloyo (PBTG)** di Dusun Karang Kulon menaungi **12–14 kelompok** dengan **±600–700 perajin aktif** (hingga 1.000+ total pembatik di 3 dusun).
3. **Realitas Ekonomi Kain Lembaran vs Batik *Printing* (`batikgiriloyo.com`, Kemenperin BBSPJIKB)**:
   - Ukuran standar kain tulis Giriloyo: **`110–115 cm × 225–250 cm`**, proses manual **`1–3 bulan/lembar`**, 1 lembar = 1 motif unik, harga **`Rp 350.000 – Rp 1.500.000+`** (hingga `Rp 3.000.000+` tulis halus/pewarna alam).
   - Mustahil menjahit tiap lembar unik terlebih dulu untuk katalog (risiko stok mati salah ukuran). Sebaliknya, **batik *printing* pabrik (`Rp 20rb–50rb/m`, `Rp 60rb–100rb` jadi kemeja)** langsung kelihatan bentuk bajunya — menggerus penjualan batik tulis (penyusutan tenaga perajin batik nasional ~20%).
4. **Audit Situs Eksisting (Live 8 Des 2026 — `batiktulisgiriloyo.com` & `batikgiriloyo.com`)**:
   - 100% hanya katalog foto kain datar + tombol *Pre Order* WA manual. **Belum ada** pratinjau baju 3D, **belum ada** kontrol letak motif/*sanggit*, **belum ada** kalkulator kecukupan kain, dan **belum terhubung** ke 25 penjahit lokal.
5. **Kesiapan Kondisi Nyata Lapangan (`Perangkat · Koneksi · Keterampilan · Bahasa`)**:
   - **Koneksi (GSDI Digital `95/100`)**: `3 menara HP`, sinyal kuat **`4G/5G`**, **`5 operator`**, warga mayoritas memakai HP (`5/5`), jasa ekspedisi tersedia (`Internet & Kiriman 3/5`).
   - **Perangkat**: Web App ringan (mobile-first, buka langsung via scan QR / link WA tanpa instal APK).
   - **Keterampilan**: Ibu pembatik senior (40–60+ th) tidak boleh dibebani urusan teknis 3D — upload dilakukan admin galeri kelompok PBTG cukup **1 foto HP + 3 isian singkat**.
   - **Bahasa**: Input ramah Indonesia/Jawa; output **Kartu Cerita Bilingual (Indonesia + Inggris)** untuk turis lokal & Eropa, serta pesan WA santun (**0% Bahasa Jawa Ngoko kasar**).

---

## TINGKAT 2 — KONSEP, BATAS AI, & YANG SENGAJA TIDAK DIBUAT

### Bentuk Produk: 3 Layar Inti (Mobile-First Web App)
1. **Layar 1 — `/unggah` (Studio 10 Detik Admin Galeri PBTG)**:
   - Upload 1 foto kain HP (boleh miring/cahaya ruangan biasa) + 3 input ringkas: *Dimensi Kain* (preset `225×115 cm` / `250×115 cm` / `200×110 cm`), *Harga*, *Pewarna* (Alam / Sintetis), + opsional *Nama Motif*.
   - **AI Vision** mendeteksi kualitas foto (menolak foto blur/terlalu gelap dengan saran ramah), meluruskan perspektif kain (*perspective dewarp* + normalisasi cahaya), mengekstrak tekstur kain bersih + palet warna dominan.
   - **AI Language** menyusun **Kartu Cerita & Keaslian Batik Tulis (ID & EN)** + rekomendasi 2 model potongan. **Aturan Anti-Halusinasi**: dilarang mengarang nama pakem keraton — jika tidak yakin, wajib menandai `"Menunggu konfirmasi nama motif oleh pembatik"`.
   - **Layar Pemeriksaan Warga (Wajib — Step 04 Thomas Tatag)**: Admin membandingkan *Foto Asli vs Potongan Tekstur* & teks cerita, mengoreksi jika perlu, lalu klik **`[Setujui & Terbitkan QR + Link WA]`**.
2. **Layar 2 — `/reka/:id` (Ruang Coba 3D 360° & AI Try-On Pembeli — Tanpa Login!)**:
   - **Tab 1 — Pratinjau 3D 360° Akurat Motif (Utama — `Three.js` / `React Three Fiber`)**:
     - Memasang tekstur kain asli hasil *dewarp* ke **4 model 3D UV-clean**: (1) *Kemeja Lengan Panjang*, (2) *Kemeja Lengan Pendek*, (3) *Outer Modern / Kimono*, (4) *Tunik / Dress*.
     - Kontrol interaktif: putar 360°, zoom detail, **geser posisi pola motif (X/Y & skala)**, **toggle Mode *Sanggit* (simetri kancing depan)**, dan **toggle Kombinasi Polos** (lengan/kerah polos hitam/sogan!).
   - **Tab 2 — AI Virtual Try-On Foto Badan (Opsional 1 Klik)**:
     - Pembeli mengunggah 1 foto setengah/seluruh badan (diproses sementara, tidak disimpan permanen) → AI menghasilkan simulasi kecocokan gaya & warna di tubuh pembeli, **wajib membawa lencana transparan**: *"Simulasi AI untuk kecocokan gaya & warna kulit; akurasi detail motif mengacu pada Pratinjau 3D."*
   - **Tab 3 — Kartu Cerita & Pembeda Batik Tulis (ID / EN)**:
     - Dimensi kain riil, jenis pewarna, proses tulis tangan, pembeda batik tulis vs *printing*, dan profil kelompok sampel teranonimkan.
3. **Layar 3 — `/jahit/:id` (Kalkulator Kecukupan Kain & Lembar Kerja 25 Penjahit Lokal)**:
   - Pembeli memilih **Model Baju**, **Ukuran (`S / M / L / XL / XXL` atau 3 angka meteran: LD, Panjang Baju, Panjang Lengan)**, **Opsi *Sanggit*** (`Ya/Tidak`), dan **Kombinasi Polos** (`Ya/Tidak`).
   - **Mesin Rumus Konveksi 100% Deterministik (0% AI!)** menghitung kebutuhan panjang kain (`cm`) vs dimensi riil kain:
     - 🟢 **CUKUP AMAN** (tampilkan estimasi sisa kain ±X cm untuk saku/pouch).
     - 🟡 **PAS / MEPEK** (sarankan non-*sanggit* atau aksen kerah/manset polos).
     - 🔴 **TIDAK CUKUP 1 LEMBAR!** (cegah salah potong! Tampilkan 3 opsi solusi langsung: ubah ke Lengan Pendek, aktifkan Kombinasi Lengan Polos di 3D, atau tambah 1 lembar kain).
   - **Output 1-Klik**: Unduh/kirim **Lembar Kerja Jahit (*Tech Pack Mini*)** (snapshot 3D depan-belakang, posisi offset motif pilihan pembeli, ukuran, status kecukupan kain, catatan *sanggit*) + link pesan **WhatsApp** santun langsung ke admin galeri / penjahit mitra Wukirsari!

### Pembagian Peran Tegas (Anti-Slop & Anti-Halusinasi!)

| Fungsi | Mesin Pelaksana | Batasan / Guardrail Wajib |
| :--- | :--- | :--- |
| Deteksi bidang kain, validasi foto blur/gelap, ekstrak palet & rekomendasi gaya | **AI Vision** | Harus bisa menolak foto rusak dengan pesan ramah; hasil crop wajib disetujui manusia. |
| Narasi budaya bilingual (ID/EN) & draf pesan WA santun | **AI Language** | **0% mengarang nama pakem keraton** (wajib flag konfirmasi); **0% Bahasa Jawa Ngoko kasar**. |
| Simulasi kecocokan gaya/warna di foto badan pembeli | **AI Image (Opsional)** | Wajib berlabel simulasi gaya; foto pengguna tidak disimpan permanen. |
| Render baju 3D 360°, geser pola motif, kombinasi polos | **3D Graphics Engine (`Three.js` — BUKAN AI)** | 100% setia pada tekstur kain asli hasil *dewarp* (0% distorsi/halusinasi motif). |
| Kalkulator kecukupan kain (`cm`), aturan *sanggit*, QR Code, & *Tech Pack* | **100% Kode Deterministik (0% AI)** | Rumus konveksi pasti, teruji otomatis lewat unit test & eval suite. |

### Yang SENGAJA TIDAK Dibuat (*Explicit Non-Goals*)
- ❌ **BUKAN** marketplace multi-toko / keranjang belanja / *payment gateway* *(transaksi tetap langsung ke paguyuban via WA/QRIS yang sudah ada, nol potongan platform)*.
- ❌ **BUKAN** AI pembuat/generator motif batik baru *(kita melindungi karya canting asli pembatik Giriloyo, bukan menggantikannya!)*.
- ❌ **BUKAN** pemindai tubuh 3D LiDAR/AR berat *(ukuran cukup S–XXL atau 3 angka meteran sederhana)*.
- ❌ **BUKAN** aplikasi login berlapis 15 menu atau APK Android berat *(pembeli buka 0-login via QR/link WA)*.

---

## TINGKAT 3 — ALUR OPERASIONAL MANUSIA & KONTRAK TEKNIS

### Siapa Melakukan Apa di Desa (Sesuai 4 Langkah Slide 13 Thomas Tatag)
1. **Aktivitas Asli Warga**: Ibu pembatik menyelesaikan 1 lembar batik tulis → disetor ke galeri kelompok PBTG (misal Dusun Karang Kulon).
2. **Rekam / Tangkap (Dengan Izin)**: Admin muda / pengurus galeri memotret kain di meja galeri (10 detik) via `/unggah` dan memilih dimensi standar (`225×115 cm`) serta harga.
3. **Bantuan AI & 3D**: AI Vision merapikan bidang foto kain & menyusun kartu cerita bilingual; mesin 3D langsung menempelkannya ke 4 model baju; sistem mencetak **QR Tag Galeri** + **Link WA**.
4. **Pemeriksaan & Kesepakatan Warga**: Admin galeri memeriksa potongan kain & teks (mengoreksi nama motif bila perlu), lalu menyetujui. Di sisi pembeli, pembeli mencoba 3D → memilih ukuran & cek kecukupan kain → mengirim *Tech Pack* WA ke galeri/penjahit mitra → penjahit menyepakati sebelum kain dipotong!

### Aturan Privasi, Keamanan, & Kejujuran (Wajib Rule 04)
- **Zero PII Nyata**: Semua nama kelompok/pembatik/penjahit pada data demo menggunakan kode/nama sintetis teranonimkan (contoh: `Kelompok Batik Sampel A — Karang Kulon`, `Penjahit Mitra Wukirsari #01`). Foto pengguna pada fitur Try-On hanya diproses di memori/sementara dan tidak disimpan ke database.
- **Zero API Key Bocor**: Semua kunci API wajib berada di `.env` (server-side proxy / API route, `.env` masuk `.gitignore`, sediakan `.env.example`).
- **Kejujuran Terbuka**: Pisahkan jelas di UI/deck mana yang **berjalan & teruji end-to-end** (upload → AI Vision → 3D 360° → kalkulator deterministik → QR/*Tech Pack* → 20 kasus eval) dan mana yang **simulasi/keterbatasan** (data kelompok sampel sintetis, AI Try-On bersifat simulasi gaya, belum diuji produksi jangka panjang pada 12–14 kelompok).
- **Backup Demo Offline Wajib**: Siapkan rekaman video demo utuh + mode data sampel lokal (*pre-processed fallback*) jika Wi-Fi venue bermasalah saat Demo Day.

### Kriteria Selesai (*Definition of Done* — Menuju Checkpoint #1 & #2)
- [ ] **Konfirmasi Lapangan Wukirsari** (Rabu 9 Des): dokumentasi wawancara/konfirmasi singkat dengan pengurus PBTG/BUMDes/penjahit Wukirsari + izin 2–3 foto sampel kain nyata (tanpa PII).
- [ ] **3 Layar Berjalan End-to-End**: `/unggah` (AI Vision + Layar Pemeriksaan) → `/reka/:id` (4 model 3D UV-clean + geser pola + kombinasi polos + tab Try-On + kartu bilingual) → `/jahit/:id` (kalkulator deterministik 🟢/🟡/🔴 + ekspor QR & *Tech Pack* + link WA).
- [ ] **Bukti Eval AI (`evals/golden_dataset.json` — 20 Kasus Uji `v1 → v2`)**:
  - 6 kasus foto kain lapangan sulit (miring, cahaya kuning, latar ramai, blur).
  - 5 kasus anti-halusinasi nama pakem batik (`0%` mengarang nama pakem).
  - 5 kasus batas kritis kalkulator kecukupan kain & *sanggit* (`100%` akurat).
  - 4 kasus bahasa bilingual & tata krama WA (`0%` Ngoko kasar).
- [ ] **Deck Maksimal 5 Slide** + Video Backup Demo Offline siap sebelum Checkpoint #2 (Sabtu 12 Des, 10:30 WIB).
