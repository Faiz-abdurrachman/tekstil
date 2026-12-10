# Dokumen Checkpoint #1: Dari Membaca Data Desa hingga Keputusan Satu Ide Solusi

> **Posisi Narasi:** Dokumen perumusan awal (*Pre-Build Problem & Concept Discovery*) untuk Checkpoint Hackathon **Gotong Royong Desa Berdaya 2026**. Disusun murni mengikuti alur *Membaca Desa* — **seakan-akan belum ada satu baris kode pun yang dibangun**, hingga data keras dan wawancara langsung memandu kita menjatuhkan pilihan ke **satu konsep solusi tunggal**.
> **Konteks:** Desa Wisata Wukirsari / Kampung Batik Tulis Giriloyo, Bantul (`Kode GSDI: 3402090008`), riset lapangan tatap muka **10 Desember 2026** (identitas narasumber disamarkan sebagai `W1` & `W2` sesuai aturan privasi lomba).

---

## 1. Titik Start: Membaca Peta Data Sebelum Turun ke Lapangan

Saat memindai data **Dashboard GSDI Survey 2026** (`solidaritasdigital.id/#desa=3402090008`, kunjungan terakhir `6 Nov 2026`), perhatian kita berhenti pada satu **anomali besar di Kalurahan Wukirsari**:

- **Hulu produksi dan infrastruktur sangat kuat:**
  - Penduduk **`18.563 jiwa`**, `16` padukuhan (`3` dusun batik di kawasan Giriloyo, `3` dusun wayang, dan wisata alam).
  - Skor Digital **`95 / 100`** (`3` menara HP, `4G/5G`, `5` operator, kepemilikan HP `5/5`).
  - Skor Produk & Usaha **`23 / 25`**, ditopang `BUMDes Wukir Raya` (`3` unit usaha), pengakuan **Juara 1 ADWI 2023**, **UN Tourism Best Tourism Village 2024**, serta arus wisata **`40.512` kunjungan/tahun** (`Pemkab Bantul`).
- **Tetapi di lapisan struktur usaha & ekonomi hilir, muncul jurang mencolok:**
  - Dari total **`838` UMKM**, sektor terbesar #1 adalah **usaha tekstil (`315` usaha / `38%`)** yang mayoritas menjual batik tulis berupa lembaran kain.
  - Sebaliknya, **usaha pakaian jadi / penjahit hanya `25` usaha (`3%`)** -> **Rasio ketimpangan `12,6 : 1`**.
  - Indikator **Ekspor masih `3/5`** (sebagian kecil), **Kopinkra (koperasi kerajinan) `0`**, akses penukaran valuta asing terdekat **`13,1 km`**, serta masih tercatat **`115` SKTM (`2023`)** dan **`55` keluarga penerima BLT**.
- **Audit kondisi web publik awal (`batiktulisgiriloyo.com` & `batikgiriloyo.com`):**
  - Meski website sudah ada, seluruh tampilan produknya baru berisi **foto kain lembaran datar** disertai tombol pesan WhatsApp manual, tanpa alat pratinjau pakaian jadi atau penghubung ke `25` penjahit desa.

**Hipotesis Awal Sebelum Berangkat (Masih Asumsi — Wajib Diuji):**
> *Jangan-jangan pembatik kesulitan menembus pembeli modern karena hanya memajang kain datar, sehingga transaksi mentok di keraguan bayangan hasil baju dan ketidaktahuan ongkos/kecukupan jahit?*

Untuk menguji apakah hipotesis ini nyata atau cuma asumsi kampus, kita langsung turun melakukan wawancara ke lapangan sebelum membangun sistem apa pun.

---

## 2. Validasi Lapangan: Apa yang Kami Temukan Saat Mendengarkan Warga? (`10 Des 2026`)

Dari wawancara tatap muka dengan **Narasumber W1** (Sekretaris / pengelola digital muda Paguyuban, `27` tahun) dan **Narasumber W2** (Pengurus senior & salah satu pendiri Paguyuban sejak `2008`), tiga asumsi awal kita **terkoreksi tajam**, lalu memunculkan **4 fakta akar masalah yang jauh lebih konkret**:

### A. Fakta Bisnis & Ekonomi Aktual di Galeri Bersama
1. **Pergeseran Sumber Pendapatan Utama:** Secara historis sejak `2008`, omzet terbesar Paguyuban datang dari layanan belajar membatik (`W2`). Namun **tahun ini kunjungan wisata sedang menurun** (`~4.000 kunjungan/bulan`, ramai terutama saat *study tour* sekolah Senin–Jumat akhir semester), sementara **penjualan kain justru naik menopang** — kini berimbang hingga di area galeri penjualan (`W1`) penjualan produk kain mencapai **`~70%` omzet** dibanding layanan wisata **`~30%`**.
2. **Skala & Nilai Eksklusif Batik Tulis:** Galeri induk Paguyuban menjual rata-rata **`100 – 125 potong/bulan`** (`Nov: ~120 kain`, musim ramai bisa hampir `200` potong; di luar stok puluhan kelompok kecil lain beranggota `20–30` orang). Satu kain berukuran standar **`2,5 meter × 1,05–1,10 meter`** (`cukup hingga ukuran XXL`), dikerjakan tangan selama **`2–3 bulan`** (`2×` pembatikan, `2×` pewarnaan), dan dijual di rentang harga **`Rp 800.000 – Rp 2.500.000`** (`W2`).
3. **Harga Jahit Lokal yang Jauh Lebih Kompetitif:** Penjahit lokal berkualitas premium (`mid-up`) ternyata **sudah ada di desa** (`W1 & W2`), dengan ongkos jahit lokal cuma **`Rp 250.000 / baju`** — **lebih dari 50% lebih murah** dibanding ongkos kualitas setara di luar desa sebesar **`Rp 500.000 – Rp 700.000`** (`W2`). Namun mayoritas pengunjung tetap membeli kain saja karena sudah punya penjahit langganan atau belum tahu ukuran pastinya saat di lokasi.

### B. 4 Masalah Kunci dari Suara Warga Sendiri (*Evidence-Backed Problem*)

| No | Fakta Temuan Langsung di Lapangan | Akar Masalah yang Belum Terselesaikan |
| :-: | :--- | :--- |
| **1** | **Website peringkat #1, tapi *checkout* jauh jarang:** Baik `W1` maupun `W2` mengonfirmasi website mereka paling ampuh mendatangkan pencari batik di Google/AI, **tetapi orang yang langsung berani membeli jarak jauh sangat jarang**. Pembeli ingin memastikan jatuhnya kain saat dikenakan terlebih dulu sebelum membayar jutaan rupiah. | **Lubang Konversi Online:** Trafik web & media sosial tidak punya mekanisme memvisualisasikan kain datar `2,5m` menjadi bentuk pakaian di tubuh secara instan tanpa memotong kain. |
| **2** | **Pengurus muda sampai membeli "kerangka pola kaca" fisik (`Semen Gurda`):** Untuk tamu yang datang langsung, `W1` berinisiatif membuat alat bantu kaca bergambar pola baju agar kain dapat ditempelkan dan terlihat tampak depan, belakang, serta lengannya untuk difoto ke penjahit (`W2`). | **Solusi Fisik Tidak Ikut Naik ke Jalur Online:** Kerangka kaca hanya bekerja bagi pengunjung yang berdiri di depan rak toko fisik; ribuan calon pembeli online maupun tamu yang sekadar survei tidak bisa mengakses pengalaman itu. |
| **3** | **Butik Jakarta pakai AI, pengrajin desa belum punya:** `W2` bercerita mitra butik di Jakarta memesan kain Giriloyo lalu menampilkannya di web/IG/TikTok **menggunakan AI seolah sudah dipakai baju walau kainnya belum dipotong**. Di sisi desa sendiri, dari **`35` pengurus Paguyuban hanya `1` anak muda (`W1`) yang pegang digital**, sedangkan mayoritas ibu pengrajin senior belum tersentuh alat promosi seperti itu. | **Ketimpangan Akses Alat & SDM `1 vs 34`:** Pengrajin dan jaringan **reseller lepas** *(sistem komisi fee untuk siapa saja di luar pengurus yang bantu memasarkan)* masih bekerja manual memotret lembaran kain datar, kalah atraktif dari butik kota. |
| **4** | **Risiko "Salah Potong / Salah Makna Pakem" & Kepergian Jasa Jahit:** Motif Giriloyo bersumber dari pakem Keraton Mataram yang memiliki kesesuaian acara khusus (*nikahan, lamaran, 7 bulanan*) (`W2`), serta aturan potong simetris (*sanggit*). Pengunjung luar kota yang kurang paham tetap pergi pulang ke penjahit kota meski jasa lokal lebih murah separuh harga (`Rp 250rb`). | **Putusnya Alur Informasi ke `25` Penjahit Desa:** Tidak ada jembatan cepat antara pratinjau baju yang disukai pembeli, kepastian kecukupan `2,5 m` sampai `XXL`, dan panduan kerja ke penjahit lokal. |

---

## 3. Perumusan Masalah (*Synthesized Problem Statement*)

Dari seluruh data GSDI dan temuan wawancara `W1 & W2`, kita merumuskan **satu pernyataan masalah inti**:

> **Bagaimana cara menjembatani `35` pengurus Galeri Paguyuban (yang mayoritas pengrajin senior), jaringan reseller lepas, ribuan calon pembeli online, dan `25` penjahit desa agar kain batik tulis datar `2,5 meter` seharga `Rp 800 rb – 2,5 jt+` dapat langsung divisualisasikan menjadi pakaian nyata tanpa risiko stok mati atau merusak keaslian motif, sekaligus mengalirkan pesanan jahit `Rp 250 rb` ke dalam desa?**

### 3 Aktor Utama & Batasan Nyatanya (Syarat Desain Produk)
1. **Ibu Pengrajin Senior & Reseller Lepas (`35` pengurus, `1` admin digital):** Tidak mau dibebani formulir panjang atau belajar aplikasi desain 3D. Butuh alur foto instan lewat HP/chat, tetap mempertahankan kontrol **menyetujui kebenaran nama motif keraton** (*human-in-the-loop*), dan kain tidak boleh dipotong sebelum laku.
2. **Pembeli Online & Wisatawan (`~4.000/bln` + pencari web/IG):** Tidak mau mengunduh aplikasi (APK) atau login untuk sekadar melihat pratinjau; ingin memutar wujud baju, membayangkan terpakai di tubuh (sekelas butik kota), memahami filosofi pakem (Indonesia/Inggris), dan yakin kainnya cukup ukuran tubuhnya.
3. **Penjahit Lokal Wukirsari (`25` usaha, tarif `Rp 250rb`):** Tidak memakai perangkat lunak CAD pabrik; terbiasa berkomunikasi dengan gambar contoh + rincian ukuran praktis lewat WhatsApp atau Telegram.

---

## 4. Proses Penyaringan Alternatif Ide -> Keputusan Satu Konsep Tunggal

Sebelum memutuskan solusi yang akan dibangun, semua opsi yang mungkin dilakukan diuji dingin terhadap **realita lapangan Wukirsari**:

| Alternatif Ide | Alasan Awal Mengapa Terlihat Menarik | Keputusan & Alasan Kritis Berdasar Data Lapangan |
| :--- | :--- | :--- |
| **Opsi 1: Chatbot Informasi Wisata Desa (WA)** | Wukirsari punya `40.000+` wisatawan & status Desa Wisata Dunia | **DITOLAK.** Website dan IG mereka sudah peringkat #1 di pencarian tamu & wisata edukasi (`W1 & W2`). Saat wisata sedang turun tahun ini, masalah paling mendesak justru menaikkan konversi penjualan kain (`100–125 ptg/bln`), bukan menanyakan jam buka. |
| **Opsi 2: Marketplace / Toko Online Khusus Batik** | Memfasilitasi transaksi *checkout* dari jauh | **DITOLAK.** Mereka sudah punya banyak web & akun IG sendiri + mekanisme *reseller* lepas lintas kanal (`W2`). Membangun marketplace baru justru bersaing dengan saluran yang sudah ada dan tetap gagal menjawab *"kain datar ini kalau dipakai bentuknya kayak apa?"*. |
| **Opsi 3: AI Generator Motif Batik Baru** | Memanfaatkan AI generatif untuk memproduksi desain corak batik secara cepat | **DITOLAK KERAS.** Kekuatan utama batik Giriloyo adalah pakem tulis tangan Keraton Mataram dengan pengerjaan `2–3 bulan` dan makna acara spesifik (`W2`). Mengubah atau mengarang corak baru dengan AI justru merusak nilai jual keaslian dan menyinggung pengrajin. |
| **Opsi 4: Alat Visualisasi Pra-Potong + QR + Kalkulator Penjahit Desa** *(Konsep `SANGGIT`)* | Mengambil inspirasi langsung dari kerangka kaca warga & praktik AI butik Jakarta, lalu disederhanakan untuk HP warga & pembeli | **DIPILIH.** Menjawab langsung 4 simpul sekaligus tanpa mengganti cara jual asli galeri (kain utuh), menggunakan kekuatan sinyal **`95/100` GSDI**, mengangkat kemampuan reseller lepas, dan menambal jarak antara teknologi AI butik kota dengan pengrajin desa. |

---

## 5. Konsep Solusi yang Diputuskan untuk Dibangun (*Blueprint Pra-Build*)

Berangkat dari eliminasi di atas, konsep yang diputuskan untuk dirancang dalam fase pembangunan (*Build Sprint*) memiliki **5 prinsip arsitektur tetap**:

1. **Input 10 Detik untuk Galeri & Reseller (Tanpa Mengganggu Ibu Pembatik):**
   Cukup mengambil `1` foto kain datar (lewat halaman web sederhana atau kirim foto di chat Telegram) -> sistem AI otomatis meluruskan foto yang miring (*perspective dewarp*), menyaring foto buram agar katalog tidak jelek, dan menyiapkan deskripsi bilingual (ID/EN). Pengurus/pembatik cukup memeriksa dan menyetujui kebenaran nama motifnya (melarang AI mengarang nama pakem keraton).
2. **Stiker QR Galeri & Tautan Bebas-Login (`0-Install` di HP `4G`):**
   Begitu disetujui, terbit tautan web ringan + **QR Code** siap tempel di rak kain fisik (`W2` bahkan sudah menyetujui uji pajang `1–2` kain di galeri) maupun untuk disebarkan oleh reseller ke WA/IG/TikTok. Pembeli cukup scan di browser tanpa login akun.
3. **Pemisahan Peran AI vs `0% AI` demi Keamanan Batik Jutaan Rupiah:**
   - **Pratinjau Produk Utama (`0% AI`):** Memakai penampil **3D 360° (`Three.js`)** pada beberapa model baju populer (kemeja lengan panjang/pendek, outer modern, tunik) menggunakan **100% piksel kain asli pengrajin**, tidak boleh diubah AI supaya titik canting tetap otentik.
   - **Simulasi AI Try-On Gaya Pemakaian (Opsional + Transparan):** Memungkinkan calon pembeli online memvisualisasikan pakaian dipakai pada foto tubuhnya — menyetarakan kemampuan visual galeri desa dengan butik mitra Jakarta (`W2`), dengan penanda transparan bahwa detail tekstur tetap mengacu pada tampilan 3D.
4. **Penghitung Kecukupan Kain `0% AI` & Pengarah ke Penjahit Desa (`Rp 250rb`):**
   Sebelum kain dipotong, sistem menghitung secara matematis (bukan tebakan AI) apakah lembar `250 × 110 cm` atau `225 × 115 cm` cukup untuk ukuran tubuh pembeli (`S–XXL` atau meteran kustom) beserta kebutuhan pola *sanggit* atau opsi aksen kombinasi polos, lalu merangkum **Tech Pack gambar + draf pesan WA berbahasa Jawa Krama** yang tinggal diteruskan ke `25` penjahit desa.
5. **Validasi Kelayakan Bisnis Berkelanjutan:**
   - **Biaya pemindaian bagi pembeli = `Rp 0`** (penampil 3D & kalkulator berjalan di browser pengguna).
   - **Panggilan AI hanya terjadi 1 kali di awal saat kain didaftarkan**, sehingga biayanya ringan untuk ditopang kas kelompok Paguyuban atau `BUMDes Wukir Raya`, serta mudah diperluas ke sentra kain lembaran lain di cakupan GSDI (seperti Tenun Lurik Klaten dan Batik Kulon Progo).
