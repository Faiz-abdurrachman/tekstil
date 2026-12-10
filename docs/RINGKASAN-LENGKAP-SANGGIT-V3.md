# Dokumen Lengkap Proyek `SANGGIT` (V3 Terverifikasi Lapangan)

> **Status Dokumen:** Versi `V3` (Tersinkron penuh dengan data resmi GSDI 2026, riset e-commerce visual, audit sistem kode aktual, dan **2 wawancara tatap muka langsung di Kampung Batik Tulis Giriloyo pada 10 Desember 2026**).
>
> **Link Pitch Deck Live:** `https://sanggit-wukirsari.vercel.app/presentasi`
> **Repo GitHub:** `https://github.com/Faiz-abdurrachman/tekstil.git` (commit terbaru `2255be0`)
> **Prinsip Privasi (Rule 04):** Identitas pengelola & pengrajin Giriloyo disamarkan menjadi **Narasumber W1** (Pengelola Muda / Sekretaris Paguyuban, 27 thn) dan **Narasumber W2** (Pengurus Senior / Pendiri Paguyuban).

---

## 1. Catatan Jujur: Apa Saja yang Berubah & Apakah Sistem Utama Perlu Diubah?

### A. Daftar File yang Diubah Sejauh Ini (Hanya Lapisan Presentasi `/presentasi`)
Seluruh aplikasi utama (`/`, `/unggah`, `/reka/[id]`, `/jahit/[id]`, API AI, dan bot Telegram) **tidak disentuh sama sekali** selama sesi pembuatan dek `V1 -> V3` (`e003b7d` dan `2255be0`), sehingga seluruh alur inti yang sudah stabil tetap utuh. Perubahan yang masuk ke repo hanya 10 file berikut:

| File | Peran Perubahan |
| :--- | :--- |
| `src/app/presentasi/page.tsx` | Rute khusus deck pitch 5 slide `/presentasi` + metadata judul |
| `src/features/presentasi/PresentasiClient.tsx` | Stage `100dvh`, hotkey `1-5`, `N` panduan, `G` peta slide, `F` fullscreen, gesture swipe HP |
| `src/features/presentasi/glacial-deck.css` | CSS Glassmorphism Glacial terisolasi (`.glacial-deck-root`) agar tidak bentrok dengan tema hangat `globals.css` |
| `src/features/presentasi/motion.ts` | Animasi transisi slide & pegas interaktif Framer Motion |
| `src/features/presentasi/components/GlacialFluidBackdrop.tsx` | Latar belakang gradien biru es ramah proyektor ruang terang |
| `src/features/presentasi/components/GlassPrimitives.tsx` | Komponen header slide, dock navigasi, overview grid, dan laci `Panduan (N)` lengkap dengan alur cerita 3 ketukan + Q&A juri |
| `src/features/presentasi/components/DeckDiagrams.tsx` | Grafik proporsi GSDI (`315 vs 25`), grafik arbitrase ongkos jahit (`Rp 250rb vs Rp 500-700rb`), vektor stiker QR galeri, pola potong jahit `250 x 115 cm`, dan peta replikasi DIY-Klaten |
| `src/features/presentasi/components/SlideViews.tsx` | Implementasi 5 slide `V3`: Slide 1 Live 3D baju batik, Slide 2 Try-On Slider interaktif, Slide 3 Moat AI vs 0% AI, Slide 4 Mesin Nilai Bisnis, Slide 5 Ekonomi & Strip Kejujuran |
| `src/data/presentation-slides.ts` | Pusat data terverifikasi (`FIELD_EVIDENCE`, `GSDI_VERIFIED_DATA`, `EXTERNAL_BENCHMARKS`, naskah panggung, & Q&A juri) |
| `public/samples/tryon-pria-wahyu.jpg` | Aset statis hasil asli Try-On `SANGGIT` (dari `/reka/kain_wkr_001`) agar Slider Sebelum/Sesudah di Slide 2 jalan `0 ms` termasuk saat offline |

### B. Audit Sistem Utama: Perlu Ubah Sesuatu di Aplikasi Inti atau Tidak?
Setelah mengaudit file aplikasi utama (`src/app/page.tsx`, `src/app/unggah/page.tsx`, `src/app/studi-kasus/page.tsx`, `src/core/cutting-engine.ts`, `src/data/sample-partners.ts`, `src/features/reka/RekaClient.tsx`, dan `src/telegram/bot-handler.ts`) terhadap hasil wawancara `W1` & `W2`:

1. **Yang SUDAH Cocok & Jangan Dirombak (Stabilitas Demo H-2 Lebih Penting):**
   - Pipeline **1 foto miring -> 4 titik dewarp -> kartu cerita ID/EN anti-halusinasi -> QR & link WA** (`/unggah`).
   - **Three.js 3D 360°** pada 4 siluet baju dengan fitur **geser pola, Sanggit, dan Kombinasi Polos** (`/reka/[id]`).
   - **AI Virtual Try-On 3 lapis** + `BeforeAfterSlider` + fallback aman.
   - **Kalkulator potong deterministik `0% AI`** + Tech Pack bergambar & pesan **WhatsApp Jawa Krama** (`/jahit/[id]`).
   - Reseller lepas (`W2`) langsung terbantu tanpa perlu fitur login rumit: cukup pakai **link `/reka/[id]` atau gambar QR** yang sudah tersedia hari ini untuk dibagikan lewat WA/IG/TikTok.

2. **3 Penyesuaian Kecil yang Ditemukan (Opsional jika ingin dipoles sebelum Sabtu):**
   - **`src/app/unggah/page.tsx` baris 47:** Default panjang kain masih `225 cm`, padahal dari wawancara `W2` panjang standar kain Giriloyo mayoritas **`250 × 105-110 cm`** (`2,5 meter`, cukup sampai ukuran `XXL`). Preset `250 × 115 cm` sebenarnya sudah ada sebagai pilihan tombol kedua, namun menjadikannya default utama (dan menyelaraskan label lebar `105-115 cm`) akan lebih sesuai kondisi lapangan.
   - **`src/data/sample-partners.ts` & `src/app/studi-kasus/page.tsx`:** Tarif estimasi penjahit masih memakai angka pra-survei (`Rp 150rb-300rb`) dan halaman `/studi-kasus` masih bertuliskan rencana sebelum wawancara — bisa diperbarui memakai angka real `Rp 250.000/baju` (`W2`) dan rangkuman temuan 10 Desember 2026.
   - **Operasional Non-Kode (Wajib Sebelum Demo Day):**
     1. Pastikan webhook bot Telegram aktif menuju `https://sanggit-wukirsari.vercel.app/api/telegram/webhook` dan uji langsung sekali lewat chat HP *(secara endpoint `/api/telegram/status` di Vercel konfigurasi `bot_token`, `tailor_chat`, dan `webhook_secret` sudah berstatus `true`)*.
     2. Jika jadi melakukan uji pajang `1-2` kain yang sudah disetujui `W2`, unggah kain nyata Giriloyo ke sistem agar QR & foto uji coba nyata bisa ditunjukkan langsung saat Demo Day Sabtu.

---

## 2. Mengapa Membangun Ini di Desa yang "Sudah Kuat Digital & Juara Dunia"?

Pertanyaan juri yang paling tajam hampir pasti berbunyi:
> *"Desa Wukirsari skor Digitalnya sudah `95/100` di GSDI, Produk & Usaha `23/25`, juara 1 ADWI 2023, Juara Desa Wisata Dunia UN Tourism 2024, dan website mereka ranking 1 di Google. Buat apa bikin aplikasi lagi untuk desa yang sudah maju?"*

Jawabannya bukan "karena mereka tertinggal", melainkan **4 celah nyata yang ditemukan langsung di data GSDI dan lapangan**:

1. **Peringkat 1 Pencarian Web != Konversi Beli Jarak Jauh & Skala SDM:**
   - **Data GSDI (`95/100` Digital)** dan kesaksian `W1 & W2` membuktikan infrastruktur dasar (4G/5G, HP, website) memang **sudah siap** — inilah alasan sistem berbasis browser tanpa APK **memang layak dipakai** (selaras bobot 20% kesesuaian perangkat, koneksi, keterampilan, bahasa).
   - Namun **dari `35` pengurus Paguyuban, baru `1` orang muda (`27` tahun, bergabung `2021`) yang aktif mengoperasikan digital penuh**, sementara mayoritas pembatik dan pengurus adalah ibu-ibu senior (`W2`).
   - Akibatnya, menurut `W1 & W2`, website mereka **sangat kuat mendatangkan survei tamu fisik**, tetapi **transaksi *checkout* jarak jauh (online murni) masih jarang** kecuali lewat pelanggan butik lama atau pengikut aktif IG milik `W1`.

2. **Inisiatif "Kerangka Pola Kaca" Warga Membuktikan Masalahnya Nyata:**
   - `W1` sendiri sampai mengeluarkan modal membeli alat bantu fisik **kerangka pola baju dari kaca/mika (contoh motif *Semen Gurda*)** di galeri supaya tamu fisik dan penjahit terbayang tampak depan, belakang, dan lengannya sebelum kain `Rp 800 rb - 2,5 jt+` itu dipotong (`W2`).
   - Artinya kebutuhan *"melihat kain datar jadi baju"* **bukan asumsi teknologi dari luar**, melainkan masalah harian yang sudah berusaha diselesaikan warga sendiri secara fisik di dalam toko. **`SANGGIT` membawa inisiatif fisik warga itu ke ranah online 3D & Try-On tanpa bertabrakan (`W2`: saling berkolaborasi).**

3. **Butik Kota Memakai AI untuk Kain Giriloyo, Sementara Pengrajin Desa Belum Punya Alatnya:**
   - Pengurus senior (`W2`) mengungkap fakta kunci: salah satu butik mitra di Jakarta memesan kain dari Giriloyo lalu memajangnya di web/IG/TikTok **menggunakan AI sehingga seolah sudah dikenakan orang walau kain aslinya belum dipotong**. Sementara pengrajin dan pengurus di desa mengakui **belum memiliki alat promosi sekelas itu saat merilis motif baru**.

4. **Pergeseran Tekanan Ekonomi (Wisata Menurun -> Jual Kain Jadi Penopang) & Nilai Jasa Jahit:**
   - Dari catatan `W2`, secara historis sejak `2008` pendapatan terbesar Paguyuban berasal dari jasa wisata belajar batik. Namun **tahun ini kunjungan wisata sedang menurun karena faktor ekonomi dan politik, sementara penjualan kain justru naik hingga menyamai (bahkan di area galeri `W1` menyumbang `~70%` omzet dibanding jasa wisata `~30%`)**. Menjaga dan menaikkan konversi penjualan kain adalah bantalan ekonomi paling mendesak saat ini.
   - Di saat yang sama, rasio UMKM GSDI menunjukkan **`315` usaha tekstil vs `25` penjahit (`12,6 : 1`)**, Ekspor masih **`3/5`**, Kopinkra **`0`**, serta masih tercatat **`115` SKTM** dan **`55` keluarga penerima BLT**. Pengrajin di desa sudah punya penjahit lokal kualitas premium dengan ongkos cuma **`Rp 250.000`** dibanding **`Rp 500.000 - Rp 700.000`** di luar kota (`W2`) — namun pembeli mayoritas pulang hanya membawa kain karena belum terhubung alur ukuran dan pola pasti sebelum keluar desa.

---

## 3. Bank Data Lengkap Terverifikasi & Sumber Resminya

### A. Data Sekunder Resmi (Ekosistem Desa & Statistik Industri)

| Kategori | Angka / Fakta Terverifikasi | Sumber Resmi |
| :--- | :--- | :--- |
| **Profil Desa Wukirsari** | Kode desa `3402090008`, penduduk **`18.563 jiwa`**, `16` padukuhan (`3` dusun pelestari batik Giriloyo, `3` dusun wayang, & wisata alam) | **Dashboard GSDI Survey 2026** (`solidaritasdigital.id/#desa=3402090008`, kunjungan `6 Nov 2026`) & **Wawancara W2** |
| **Ketimpangan Tekstil vs Jahit** | Total **`838` UMKM kecil**: **`315` usaha tekstil (`38%`)** berbanding **`25` pakaian jadi / penjahit (`3%`)** -> rasio **`12,6 : 1`** | **Dashboard GSDI Survey 2026** |
| **Skor & Celah GSDI** | Digital **`95/100`** (`3` menara, 4G/5G kuat), Produk **`23/25`**, Ekonomi **`72/100`**, Bank & Jasa **`20/55`**, Ekspor **`3/5`** (sebagian kecil), Kopinkra **`0`** koperasi, Penukaran Valas `±13,1 km`, **`115` SKTM (`2023`)**, **`55` keluarga BLT** | **Dashboard GSDI Survey 2026** |
| **Kelembagaan Desa** | **BUMDes Wukir Raya Wukirsari (`3` unit usaha)**, `6` koperasi (`5` simpan pinjam, `1` KUD), `50` penginapan, `128` warung makan | **Dashboard GSDI Survey 2026** |
| **Wisata & Penghargaan** | **`40.512` wisatawan/tahun** (`Pemkab Bantul 2023`) / **`45.000`/tahun** (`klaim W2`), **Juara 1 ADWI 2023** & **UN Tourism Best Tourism Village 2024** | **Pemkab Bantul** (`bantulkab.go.id`), **Kemenpar RI**, **UN Tourism** |
| **Audit Situs Lama** | `batiktulisgiriloyo.com` & `batikgiriloyo.com`: baru menyajikan foto kain lembaran datar dan tombol kontak manual | **Audit Langsung `8 Des 2026`** |
| **Riset Perilaku Visual Ritel** *(Acuan Luar)* | **`59%`** pembeli kecewa hasil baju di badan beda dari foto datar (**Google Official Blog**); aset 3D naikkan interaksi **`+50%`** (**Google Retail Insights**); tambah ke keranjang naik **`+44%`** & pemesanan **`+27%`** (**Shopify / Rebecca Minkoff**); **`70%`** retur fesyen daring dipicu keraguan ukuran (**McKinsey & Company**) | **Google, Shopify, & McKinsey** *(diberi label terbuka sebagai acuan e-commerce luar, bukan angka klaim desa)* |

### B. Data Primer Lapangan — Kampung Batik Tulis Giriloyo (`10 Desember 2026`)
Diperoleh dari wawancara tatap muka bersama **Narasumber W1** (Pengelola Muda / Sekretaris Paguyuban) dan **Narasumber W2** (Pengurus Senior / Pendiri Paguyuban):

1. **Volume Kunjungan & Penjualan:**
   - Sekitar **`~4.000` kunjungan/bulan** (`45.000/tahun`), padat di hari aktif sekolah Senin–Jumat saat *study tour* akhir semester (`Jabar, Jakarta, Surabaya/Jatim`), meski tahun ini mengalami penurunan akibat kondisi ekonomi & politik (`W2`).
   - Penjualan rata-rata di galeri induk Paguyuban: **`100 – 125 potong/bulan`** (November tercatat `~120` potong; pada musim ramai bisa mencapai hampir `~200` potong; belum termasuk stok masing-masing kelompok anggota yang berisi `20–30` perajin) (`W1 & W2`).
2. **Spesifikasi Teknis & Harga Kain Asli:**
   - Satu lembar batik tulis standar berukuran **`2,5 meter × 1,05–1,10 meter`** (cukup dibuat baju hingga ukuran **`XXL`**, atau lengan pendek jika lebih besar) (`W2`).
   - Waktu pengerjaan manual (`2×` pembatikan, `2×` pewarnaan) memakan **`2–3 bulan per lembar`**, kisaran harga galeri **`Rp 800.000 – Rp 2.500.000`** (`1,3 jt`, `1,7 jt`) (`W2`).
   - Sebagian tamu datang karena kaget melihat harga di atas `Rp 100–200 rb` dan memilih "lihat-lihat dulu" karena terbiasa mengira harga batik murah (`W1`).
3. **Arbitrase Ongkos Penjahit Lokal (`25` Usaha):**
   - Penjahit mitra kualitas *mid-up* / premium memang sudah tersedia di desa (`W1 & W2`), ongkos jahit lokal cuma **`Rp 250.000 / baju`**, jauh lebih hemat dibanding **`Rp 500.000 – Rp 700.000`** di luar kota (`W2`). Namun mayoritas pengunjung tetap hanya membeli bahan kain lembaran saja karena sudah punya penjahit langganan atau belum tahu kebutuhan ukurannya saat berdiri di galeri.
4. **Sistem Penjual Terbuka (*Reseller Fee*) & Izin Uji Nyata:**
   - Paguyuban memakai model *community-based tourism* sejak `2008` dengan **sistem penjual terbuka**: baik pengurus (`35` orang) maupun pihak luar/reseller non-pengurus boleh memfoto dan ikut menjualkan kain untuk memperoleh *fee* komisi transaksi (`W1 & W2`).
   - Pada akhir wawancara kedua, **Narasumber W2 langsung menyetujui uji coba pemajangan `1–2` kain ber-QR (`SANGGIT`) di rak Galeri Paguyuban Giriloyo**.

---

## 4. Rumusan Masalah & Akar Penyebab (*Problem Statement*)

1. **Tembok Imajinasi Online & Ketergantungan Cek Fisik:** Di website/IG yang mendatangkan ribuan pencari wisata batik Jogja, stok baru berupa foto kain datar `2,5m`. Calon pembeli jarak jauh maupun wisatawan yang butuh melihat *"bahannya jatuh seperti apa kalau dipakai"* ragu memutuskan *checkout* (`W1 & W2`; sejalan riset `59%` Google & `70%` McKinsey). Di galeri fisik sendiri persoalan ini sudah terbukti memaksa pengurus membeli kerangka pola kaca `Semen Gurda` agar tamu terbayang wujud bajunya (`W2`).
2. **Kesenjangan Alat Promosi AI vs Butik Kota (`1` vs `34` Pengurus):** Butik mitra di Jakarta sudah memanfaatkan AI memvisualkan kain Giriloyo terpakai di tubuh sebelum kain dipotong, sedangkan dari `35` pengurus Paguyuban mayoritas adalah ibu pengrajin senior yang baru bergantung pada `1` anak muda (`W1`) untuk pemasaran digital (`W2`).
3. **Perangkap Stok Mati Kain Eksklusif:** Karena satu kain bernilai `Rp 800 rb – 2,5 jt+` membutuhkan `2–3 bulan`, pengrajin mustahil menjahit ratusan kain lebih dulu menjadi stok jadi `S–XXL` (risiko modal mati besar).
4. **Nilai Tambah Jahit Mengalir Keluar Desa:** Meski ongkos penjahit premium desa hanya `Rp 250.000` (separuh tarif luar `Rp 500–700 rb`), pembeli tetap ragu menjahitkan kain di tempat karena takut pola motif keraton (*sanggit*) tidak cocok atau ukuran `250 cm` meleset.

---

## 5. Solusi `SANGGIT` & Alasan Desain Aplikasi

**Filosofi Solusi:** *Kain tetap dijual utuh (`0%` stok mati), pengrajin sepuh tidak disuruh memakai software rumit, butik kota tak lagi memonopoli visual Try-On AI, dan penjahit lokal langsung mendapat kepastian ukuran.*

### Mengapa Bentuk Aplikasinya Hibrida Web + QR + Telegram (Bukan Chatbot/Marketplace/AI Generator)?
- **Bukan Chatbot Wisata Generik:** Saat wisata melandai, penopang pendapatan mendesak ada pada penjualan produk kain (`W1 & W2`).
- **Bukan Marketplace Baru:** Galeri sudah punya kanal web (`batikgiriloyo.com`/`batiktulisgiriloyo.com`), IG, dan jaringan WA/reseller; membuat toko baru memecah fokus, sehingga `SANGGIT` cukup mengeluarkan **QR & Tautan Reka 3D** untuk ditempel ke kanal mereka yang sudah jalan.
- **Bukan AI Generator Motif Batik Baru:** Kain Giriloyo membawa pakem Keraton Mataram yang bernilai budaya khusus acara (`W2`); membiarkan AI mengubah corak canting merusak keaslian dan menyinggung pembatik.

### Pemisahan Tegas Arsitektur 3 Lapis (*Right Role for AI*)

| Lapisan | Teknologi | Peran Tepat Guna | Bukti Kualitas & Batas |
| :--- | :--- | :--- | :--- |
| **Lapis 1: Pintu Masuk & Simulasi Gaya (`AI`)** | Gemini `3.5 Flash-Lite` (+ 5 model fallback, total `1.060 req/hr`) & Neural VTON (`FASHN/Leffa/IDM-VTON/Gemini Image`) | Meluruskan foto kain miring (*perspective dewarp*), menolak foto buram, menyusun cerita filosofi ID/EN, dan Try-On gaya pada foto badan (plus **slider statis offline di deck**) | Eval `20` kasus nyata: naik **`14/20 (70%) -> 20/20 (100%)`** dengan `0%` mengarang pakem (wajib ACC pengrajin) |
| **Lapis 2: Pratinjau Produk Utama (`0% AI`)** | `Three.js` / React Three Fiber WebGL | Memetakan **100% piksel kain asli** ke **4 model 3D** (*Kemeja Panjang, Pendek, Outer, Tunik*), atur *Fit*, geser posisi corak, *Sanggit*, dan Kombinasi Polos di browser HP | Nol halusinasi detail malam canting, biaya server `Rp 0` per scan turis |
| **Lapis 3: Kepastian Potong & Bahasa (`0% AI`)** | Kode TypeScript Deterministik (`/jahit/[id]`) + Formatter WA & Bot Telegram | Menghitung pasti kecukupan kain `S–XXL` atau meteran kustom + ekstra *sanggit*, menerbitkan *Tech Pack PNG*, serta draf pesan **WA Jawa Krama** & Telegram penjahit | Lulus **`16/16` unit & security tests** (`vitest run`), aman walau AI down |

---

## 6. User Flow End-to-End Lengkap

```mermaid
flowchart LR
    A["Admin / Reseller Galeri\n(10 Detik Foto via Web /unggah atau Chat Telegram)"] --> B["Lapis AI Vision\n(Tolak Buram + Dewarp Lurus + Cerita ID/EN)"]
    B --> C["ACC Pengurus / Pembatik\n(Cek Nama Pakem + Setujui)"]
    C --> D["Terbit Stiker QR Galeri & Link 3D\n(Tempel di Kain Fisik / Share ke Web, IG, WA)"]
    D --> E["Pembeli / Wisatawan\n(Scan QR di HP 4G, 0-Login, Tanpa APK)"]
    E --> F["Ruang Reka /reka/[id]\n(Putar 4 Baju 3D Akurat + Try-On Badan + Cerita Motif)"]
    F --> G["Kalkulator Penjahit /jahit/[id]\n(Rumus 0% AI: Cek 250 cm Cukup/Pas/Kurang + Opsi Polos)"]
    G --> H["25 Penjahit Lokal Desa\n(Terima Tech Pack Gambar + Pesan WA Jawa Krama)"]
```

### Rincian Alur 4 Rute Web & Jalur Bot Telegram:
1. **Rute `/` (Galeri Sampel Wukirsari):** Pengunjung bisa langsung mencoba katalog kain sampel teranonimkan (`Wahyu Tumurun`, `Sido Mukti Indigo`, `Sekar Jagad`) atau berpindah ke halaman unggah & studi kasus.
2. **Rute `/unggah` & Bot Telegram (`/api/telegram/webhook`):**
   - Admin galeri atau reseller memilih/memotret kain (preset `225 cm` / `250 cm`, harga, pewarna alam/sintetis), atau mengirim foto langsung lewat Telegram (`/help`, `/katalog`, `/cek panjang XL 225 sanggit`).
   - AI memvalidasi kualitas foto dan 4 sudut kain; layar pemeriksaan mewajibkan pengrajin/admin menekan tombol setuju sebelum QR & tautan `/reka/[id]` diterbitkan (disimpan via Vercel Blob bila aktif).
3. **Rute `/reka/[id]` (Pengalaman Pembeli 0-Login):**
   - **Tab 3D 360°:** Putar model baju pilihan, coba variasi *Slim / Regular / Relaxed*, aktifkan garis *Sanggit* kancing depan atau aksen lengan polos, serta baca kartu edukasi batik tulis Indonesia & Inggris.
   - **Tab AI Try-On:** Unggah foto badan (diproses sementara di memori server tanpa disimpan permanen) dengan tampilan slider Sebelum/Sesudah dan pengaman fallback.
4. **Rute `/jahit/[id]` (Eksekusi Penjahit Desa `0% AI`):**
   - Pilih `S–XXL` atau isi 3 angka ukuran sendiri -> status 3 warna (`Cukup / Pas / Kurang`) + solusi instan -> unduh gambar *Tech Pack* depan-belakang & kirim 1-klik ke penjahit lewat **WhatsApp (Bahasa Indonesia / Jawa Krama Halus)** atau Telegram.
5. **Rute `/presentasi` (Deck Pitch V3 Keynote):** 5 slide bersih ber-sumber lengkap untuk panggung Demo Day 5 menit + laci naskah & Q&A (`N`).

---

## 7. Ringkasan Ekonomi & Keterbukaan Wajib Lomba

- **Struktur Biaya Ringan:** Biaya scan QR, putar 3D, dan hitung meteran di browser pembeli = **`Rp 0`**. AI Vision hanya dipanggil **1 kali saat pendaftaran kain** (`kuota gratis 500 req/hari` atau biaya sangat terjangkau untuk kas Paguyuban & `BUMDes Wukir Raya 3 unit usaha`).
- **Arus Nilai Tambah:** Menjaga harga jual kain tulis **`Rp 800 rb – 2,5 jt+`** tanpa *dead stock* dan menarik kembali peluang jasa jahit **`Rp 250.000/baju`** ke `25` penjahit desa (`>50%` lebih hemat bagi pembeli dibanding tarif luar `Rp 500–700 rb`).
- **Kejujuran Status Sistem (Aturan Resmi Lomba):**
  - *Sudah Teruji Live:* Alur `/unggah` -> QR cloud (Vercel Blob) -> 4 baju 3D -> Try-On 3-lapis + fallback -> kalkulator & WhatsApp Krama -> bot Telegram (`/api/telegram/status` `configured: true`) -> `/api/health`, lolos `16/16` vitest, `20/20` eval `v2`, serta telah mendapat **izin uji pajang 1–2 kain ber-QR di Galeri Paguyuban (`W2`, 10 Des 2026)**.
  - *Simulasi & Keterbatasan Terbuka:* Try-On AI adalah simulasi kecocokan gaya pada tubuh (akurasi motif tetap mengacu ke penampil `3D 360°`); profil kelompok/penjahit di sistem memakai kode sampel anonim (Rule 04); efektivitas konversi masih masuk tahap **pilot galeri 14 hari** sebelum mengklaim adopsi permanen skala besar.
