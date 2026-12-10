# Checkpoint #1: Dari Membaca Data Desa & Wawancara Menuju Satu Keputusan Ide

> **Konteks Dokumen (Pra-Build / Checkpoint #1):** Dokumen ini ditulis dari titik nol — sebelum membangun kode aplikasi apa pun — untuk merangkum temuan data **GSDI**, hasil turun lapangan **10 Desember 2026** di **Kampung Batik Tulis Giriloyo (Wukirsari, Bantul)**, perumusan akar masalah, penyaringan alternatif ide, hingga **keputusan satu konsep solusi** yang akan dikerjakan menuju Demo Day.
> *(Identitas dua narasumber disamarkan menjadi **W1** — Pengelola Muda/Sekretaris Paguyuban, `27` thn — dan **W2** — Pengurus Senior/Pendiri Paguyuban sejak `2008`, sesuai aturan privasi peserta.)*

---

## 1. Kenapa Kami Membidik Desa Wukirsari (`Kode GSDI: 3402090008`)?

Saat membaca **Dashboard GSDI Survey 2026** (`solidaritasdigital.id/#desa=3402090008`, kunjungan `6 Nov 2026`), muncul satu **paradoks ekonomi** yang menarik perhatian:

- **Potensi & Sinyal Sangat Siap:** Penduduk `18.563 jiwa` (`16` padukuhan), skor **Digital `95/100`** (`3` menara, `4G/5G` kuat, `5` operator), skor **Produk & Usaha `23/25`**, punya `BUMDes Wukir Raya` (`3` unit usaha), **Juara 1 ADWI 2023**, **UN Tourism Best Tourism Village 2024**, dan **`40.512` wisatawan/tahun** (`Pemkab Bantul`).
- **Tetapi Nilai Hilir Belum Tertahan Penuh di Desa:**
  - Dari `838` UMKM kecil, **usaha tekstil mencapai `315` usaha (`38%`)**, sedangkan **usaha pakaian jadi / penjahit hanya `25` usaha (`3%`)** -> **Rasio `12,6 : 1`**.
  - Indikator **Ekspor baru `3/5`**, **Kopinkra `0`**, akses penukaran valuta asing `13,1 km`, dan masih ada **`115` SKTM (`2023`)** serta **`55` keluarga penerima BLT**.
- **Audit Web Publik Awal (`batiktulisgiriloyo.com` & `batikgiriloyo.com`):** Katalog online sudah ada, tetapi 100% hanya memajang **foto kain lembaran datar** dengan tombol pesan WhatsApp manual.

**Asumsi Awal yang Kami Bawa Sebelum Turun ke Lapangan:**
*Kami menduga perajin belum melek online dan belum punya penjahit yang bagus, sehingga butuh platform promosi baru agar kainnya laku.* -> **Kami belum membuat aplikasi apa pun karena asumsi ini harus diuji langsung ke warga.**

---

## 2. Fakta Lapangan Setelah Turun ke Giriloyo (`10 Des 2026`)

Dari wawancara tatap muka bersama **W1** dan **W2** langsung di area Galeri Paguyuban Giriloyo, asumsi awal kami **terkoreksi**, dan terbuka **masalah nyata yang jauh lebih spesifik**:

### A. Asumsi Awal vs Kenyataan Lapangan
1. **Ternyata Website Mereka Sudah Peringkat #1:** Baik `W1` maupun `W2` mengonfirmasi website mereka ranking atas di pencarian Google maupun mode pencarian AI saat orang mencari batik atau belajar membatik di Jogja. **Namun**, website itu hampir semuanya baru menghasilkan *survei & tamu yang datang langsung*; **orang yang melihat katalog web lalu berani *checkout* jarak jauh sangat jarang**.
2. **Ternyata Penjahit Lokal Berkualitas Premium Sudah Ada:** Bukan desanya yang tidak punya penjahit — penjahit *mid-up* di sana **sudah tersedia**, bahkan ongkos jahit lokalnya cuma **`Rp 250.000 / baju`**, separuh lebih murah dibanding tarif setara di luar kota **`Rp 500.000 – Rp 700.000`** (`W2`). Meski demikian, mayoritas pengunjung tetap pulang hanya membeli bahan kain.
3. **Pergeseran Tekanan Omzet Saat Ini:** Menurut `W2`, secara historis sejak `2008` pendapatan tertinggi berasal dari layanan wisata belajar membatik (`~4.000 kunjungan/bln`, ramai hari aktif sekolah *study tour*). **Tetapi tahun ini kunjungan wisata sedang menurun**, sementara penjualan kain justru naik hingga berimbang — di area galeri jual `W1`, **penjualan kain (`~100–125 potong/bln`, Nov `~120`) menjadi penopang utama (`~70%` vs wisata `~30%`)**.

### B. 4 Bukti Masalah yang Diucapkan Sendiri oleh Warga
1. **Pembeli Harus Melihat "Jadinya Seperti Apa":** `W2` menjelaskan karakteristik kain tulis (`2,5 m × 1,05–1,10 m`, kerja manual `2–3 bulan`, harga **`Rp 800 rb – 2,5 jt+`**): *"Pembeli harus tahu bahannya seperti apa dan kalau dipakai nanti bentuknya seperti apa, itu benar-benar ditakar."*
2. **Inisiatif "Kerangka Pola Kaca" Terbatas di Toko Fisik:** Pengurus muda (`W1`) sampai membeli alat fisik berupa **kerangka pola baju dari kaca/mika (contoh motif *Semen Gurda*)** di dalam toko agar tamu fisik & penjahit melihat depan, belakang, serta lengan (`W2`). Sayangnya pengalaman visual itu **tidak tersedia di website, IG, maupun chat calon pembeli jarak jauh**.
3. **Kesenjangan Alat AI: Butik Kota Pakai AI, Desa Belum Punya:** `W2` mengungkap bahwa mitra butik di Jakarta memesan kain Giriloyo lalu memajangnya di web/IG/TikTok **menggunakan AI sehingga seolah sudah dipakai baju orang meski kainnya belum dipotong**. Sebaliknya di desa, dari **`35` pengurus Paguyuban baru `1` anak muda (`W1`) yang menguasai digital**, sementara mayoritas ibu pengrajin senior & **jaringan reseller lepas** *(siapa saja boleh membantu jualan dapat komisi fee)* belum punya alat visual seperti butik kota.
4. **Hambatan Teknis Kain Utuh (`0% Dead Stock`):** Karena butuh `2–3 bulan` dan tiap lembar bermotif eksklusif pakem Keraton Mataram, pengrajin mustahil memotong & menjahit semua kain lebih dulu menjadi ukuran `S–XXL` sebelum ada pembeli pasti.

---

## 3. Rumusan Masalah Inti (*Problem Statement*)

> **Bagaimana menjembatani keterbatasan SDM digital (`1 vs 34` pengurus senior & reseller lepas), calon pembeli online/wisatawan, dan `25` penjahit desa agar kain batik tulis datar `2,5 m` (`Rp 800 rb – 2,5 jt+`) bisa langsung divisualisasikan wujud jadinya tanpa memotong stok dan tanpa mengubah pakem motif, sekaligus mengalirkan kembali order jahit `Rp 250 rb` ke penjahit desa?**

---

## 4. Penyaringan Ide: Mengapa Ide Lain Kami Coret?

| Opsi Solusi yang Dipertimbangkan | Keputusan | Alasan Kritis Berdasar Data GSDI & Wawancara |
| :--- | :---: | :--- |
| **Chatbot Informasi Wisata Desa** | **Ditolak** | Wisata belajar justru sedang turun tahun ini; sumber penopang pendapatan mendesak adalah menaikkan konversi penjualan produk kain, plus info lokasi sudah muncul nomor 1 di pencarian web mereka. |
| **Marketplace / E-Commerce Baru** | **Ditolak** | Paguyuban & pengurus sudah punya website, IG aktif, serta mekanisme reseller lepas lintas WA/TikTok (`W2`). Bikin toko baru malah memecah fokus dan tidak menyelesaikan masalah *"kain datar ini kalau jadi baju kayak apa?"*. |
| **AI Pembuat Motif Batik Baru** | **Ditolak** | Keaslian motif pakem tulis tangan Keraton Mataram (`2–3 bulan` celup malam) adalah nyawa harga produk mereka. AI yang mengarang corak baru justru merusak nilai budaya dan ditolak pengrajin. |
| **Alat Visual Pra-Potong 3D + Simulasi Try-On + QR + Hitung Potong Penjahit** | **DIPILIH** | Mengangkat ide kerangka kaca fisik milik `W1` menjadi pengalaman web digital ringan untuk jalur online & galeri, memberi pengrajin kemampuan AI setara butik Jakarta, tanpa stok mati, dan menyambungkan ukuran pasti ke penjahit `Rp 250rb`. |

---

## 5. Rancangan Satu Konsep Ide yang Diputuskan untuk Dibangun

Untuk dieksekusi menuju Demo Day (dengan **persetujuan langsung dari `W2` pada 10 Des 2026 untuk uji pajang `1–2` kain di galeri**), kami merancang **alur sederhana pra-potong tanpa instal aplikasi (`0-login`)**:

```mermaid
flowchart LR
    A["1. Pengurus / Reseller\n(Foto 1 kain datar 10 detik via Web/Telegram)"] --> B["2. Lapis AI Pembantu\n(Rapikan foto miring, tolak buram, buat cerita ID/EN)\nWajib ACC Nama Pakem oleh Pengrajin"]
    B --> C["3. Terbit QR & Tautan Web Ringan\n(Tempel di rak galeri atau share link ke WA/IG)"]
    C --> D["4. Calon Pembeli / Turis\n(Putar baju 3D 0% AI + coba Try-On gaya di foto badan)"]
    D --> E["5. Kalkulator Pasti 0% AI -> Penjahit Desa\n(Cek muat 250 cm S-XXL & sanggit -> WA Jawa Krama Rp 250rb)"]
```

### 4 Rancangan Batasan Desain (*Design Guardrails* Sebelum Mulai Coding):
1. **Ramah SDM Senior:** Input tidak boleh memakai form rumit maupun memaksa ibu pembatik memakai software 3D. Cukup `1` foto dari HP biasa atau chat Telegram, lalu pengrajin cukup menekan **Setujui Nama Motif** (mencegah AI mengarang pakem Keraton).
2. **Pemisahan Tegas AI vs `0% AI`:**
   - **AI hanya di input & simulasi:** Merapikan foto miring di meja, menyaring foto buram, menyusun kartu cerita bahasa Indonesia/Inggris, serta fitur AI Try-On pada foto tubuh (diberi label terbuka bahwa simulasi gaya mengacu ke model 3D untuk ketelitian canting).
   - **Tekstur 3D & Hitungan Meteran = `0% AI`:** Penampil 3D memetakan piksel asli kain tanpa diubah AI; penghitung panjang `250 cm` dan posisi potong *sanggit* memakai rumus pasti agar penjahit lokal aman dari salah gunting.
3. **Nol Hambatan untuk Wisatawan & Reseller:** Memanfaatkan skor Digital Wukirsari **`95/100` (`4G/5G`)** — cukup scan QR atau klik link langsung jalan di browser HP tanpa pasang APK dan tanpa login, serta mendukung reseller lepas membagikan link produk untuk promosi WA/IG/TikTok.
4. **Ekonomi Ringan & Bisa Direplikasi:** Panggilan AI hanya `1×` di awal saat foto kain didaftarkan (sedangkan wisatawan putar 3D/cek ukuran `Rp 0` biaya server), sehingga ringan dikelola Paguyuban/`BUMDes Wukir Raya` dan mudah direplikasi ke desa wastra lain (misal Lurik Klaten atau Batik Kulon Progo).
