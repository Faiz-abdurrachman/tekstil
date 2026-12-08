# Stage 4 Deep Breakdown & Red-Team Audit: `JEJAK NIRA` — Desa Hargowilis, Kokap, Kulon Progo

> **Target Desa Resmi GSDI (`solidaritasdigital.id/#desa=3401080003`)**: **Kalurahan Hargowilis, Kapanewon Kokap, Kabupaten Kulon Progo, DIY**
> **Kunjungan Lapangan Terakhir Tim GSDI**: **5 November 2026**
> **Unit Ekonomi Lokal Nyata**: **997 usaha makanan/gula kelapa (99% dari 1.008 UMKM desa)** · **BUMDes Binangun Lestari Hargowilis** (4 unit usaha) · **1 Koperasi Simpan Pinjam** · **KUB Tiwi Manunggal** (Tegiri II, Hargowilis) · Jaringan koperasi nira Kokap (KSU Jatirogo / Nira Lestari).

---

## 1. Data Keras Resmi Desa Hargowilis (Langsung dari Dashboard GSDI Survey 2026!)

| Indikator Resmi (`solidaritasdigital.id` — Survey 2026) | Angka Nyata Hargowilis | Makna Strategis |
| :--- | :--- | :--- |
| **Penduduk / Luas / Jarak** | `6.525 jiwa` · `1.548 ha` · `±27 km barat Yogyakarta` | Desa perbukitan Menoreh, basis industri rumah tangga desa. |
| **Struktur Usaha Desa** | **`1.008 usaha kecil`** (`439,6 per 1.000 keluarga`) — **`997 usaha (99%)` adalah usaha makanan / Gula Kelapa!** | Bukan sektor sampingan — **gula kelapa/semut adalah urat nadi hampir 1 dari 2 keluarga di Hargowilis!** |
| **Skor Digital vs Skor Ekonomi** | **Digital `93` (Sangat Baik)** vs **Ekonomi `57` (Cukup)** *(gap `-36` poin!)* | Masalahnya BUKAN sinyal/HP — masalahnya **konversi ekonomi & tata kelola mutu/keuangan!** |
| **Status Ekspor (`Produk & Usaha 21/25`)** | **`Diekspor = 3/5` ("sebagian kecil diekspor")** | Potensi ekspor nyata (Jerman, Kanada, Malaysia — 2025/2026), tapi mayoritas perajin belum lolos masuk rantai ekspor mandiri! |
| **Titik Terlemah #1 (`Bank & Jasa 14/55`)** | **`0 Bank` (±9,1 km) · `0 ATM` (±9,2 km) · `0 BMT` (±10,6 km) · `1 Agen Bank`** | Seluruh transaksi setor-bayar di gudang bersifat tunai/catatan tangan tanpa infrastruktur perbankan formal. |
| **Titik Terlemah #2 (`Milik Desa 10/20`)** | **`Kerja sama pihak luar = 0/5`** · **`Pasar milik desa = 0/5`** | Belum punya dokumen/jembatan tata kelola rapi untuk ekspor/mitra luar mandiri. |
| **Konektivitas Logistik** | **`Internet & Kiriman = 2 dari 5`** | Aplikasi wajib **offline-first** (simpan lokal dulu, sinkron saat sinyal bagus). |

---

## 2. Rantai Pasok Asli Gula Semut Hargowilis (Dari Pohon Kelapa sampai Kontainer Ekspor)

1. **Tahap 1 — Pohon Kelapa (Penderes Nira)**: Subuh & sore penderes memanjat 15–30 pohon kelapa (risiko jatuh tinggi — dipantau Pemkab Kulon Progo untuk JKK/JKM!), menampung nira tanpa pengawet kimia berbahaya (**dilarang pakai natrium metabisulfit/pemutih** agar lolos organik!).
2. **Tahap 2 — Dapur Rumah Penderes**: Nira dimasak 3–4 jam pakai kayu bakar → diaduk hingga mengkristal jadi **gula semut mentah** (kadar air masih ~4–6%).
3. **Tahap 3 — Gudang KUB / Koperasi Desa (*TITIK BOTTLENECK UTAMA!*)**:
   - Penderes datang menyetor **10–25 kg** gula semut ke gudang (misal KUB Tiwi Manunggal / kelompok koperasi).
   - Di gudang wajib terjadi **4 hal**: (a) ukur kadar air dengan *moisture meter* (sebelum/sesudah pengeringan oven), (b) cek bebas bahan kimia sulfit & kebersihan/gumpalan, (c) catat asal penderes & blok pohon untuk **ICS (*Internal Control System*) Organik**, dan (d) hitung & bayar upah/harga setor penderes.
4. **Tahap 4 — Eksportir / Buyer Internasional (Eropa, Kanada, Malaysia)**:
   - Menuntut 2 syarat mati: **(1) COA Mutu**: kadar air **`≤ 2,5%`** (maks ~3%), bebas sulfit/jamur; **(2) *Traceability* ICS Organik (*Control Union* EU/USDA)**: 1 batch ekspor wajib terlacak balik ke daftar penderes terdaftar, tanggal setor, & kepatuhan organik.

---

## 3. Bedah 4 Masalah Kritis di Gudang (Kenapa Baru `3/5` yang Diekspor!)

1. **Bahaya "1 Karung Basah Merusak 1 Ton Ekspor"**: Gula semut bersifat higroskopis (menyerap lembab). Jika 1 setoran berkadar air `3,2%` kelolosan dicampur ke batch `2,1%`, seluruh karung berisiko menggumpal/jamur → **reject ekspor puluhan juta atau harga dibanting ke grade lokal!**
2. **Neraka Buku Tulis Audit ICS Organik**: Biaya perpanjangan sertifikasi organik internasional (*Control Union*) mencapai **ratusan juta rupiah/tahun**. Auditnya mewajibkan log setor & inspeksi dari ratusan penderes individu — selama masih di buku tulis kertas, pengurus kewalahan merekap sehingga banyak kelompok gagal ekspor mandiri dan terpaksa jual lebih murah lewat pengepul luar daerah (Magelang).
3. **Salah Hitung & Kurang Transparannya Harga Grade ke Penderes**: Karena `0 Bank / 0 ATM` (±9 km), transaksi dilakukan tunai & catatan tulis tangan — rawan selisih berat × harga grade, dan penderes sering merasa cuma jadi *price taker* tanpa tahu cara menaikkan gulanya ke Grade A Ekspor.
4. **Hambatan Pengalaman Lapangan (Perangkat · Koneksi · Keterampilan · Bahasa)**: Petugas gudang tangannya lengket kena gula, penderes berbicara **Bahasa Jawa**, sinyal perbukitan Menoreh fluktuatif (`Internet & Kiriman 2/5`), dan perangkat adalah HP Android standar.

---

## 4. Red-Team Roast (8-Point Brutal Self-Audit — Menutup Semua Celah Sebelum Juri Bertanya!)

| # | Pertanyaan Brutal Juri | Jawaban Jujur & Pertahanan Arsitektur Kita |
| :-: | :--- | :--- |
| **1** | **"Kenapa harus AI? Kenapa nggak Google Form / Excel biasa?"** | Di gudang gula semut, tangan petugas lengket, penderes antre ngobrol **Bahasa Jawa** (*"wolulas kilo, blok lor, telu koma siji, tanpa sulfit"*), dan catatan lama di buku kertas. Form/Excel 12 kolom gagal dipakai di gudang — AI hanya memproses **suara Jawa + foto sampel/buku setor** jadi JSON terstruktur dalam 2 detik! |
| **2** | **"Kamera HP kan nggak bisa mengukur kadar air 2,4% atau tes kimia sulfit!"** | **100% BENAR & KITA JUJUR!** Kami **TIDAK** mengklaim kamera HP mengukur kadar air/sulfit. Kadar air **tetap diukur pakai alat *moisture meter* fisik** yang sudah ada di gudang lalu diucapkan/difoto angkanya; kepatuhan bebas sulfit mengikuti deklarasi/daftar penderes terdaftar ICS. AI hanya melakukan *pre-screening* visual gumpalan/benda asing + transkripsi Jawa + drafting struk/dokumen. |
| **3** | **"Bagaimana kalau AI salah dengar angka 2,1% jadi 3,1%, atau 18 kg jadi 80 kg?"** | **3 Lapis Pengaman**: (a) **Layar Konfirmasi Besar (Human-in-the-Loop, Slide 13 Thomas)** wajib disetujui petugas sebelum simpan; (b) **Guardrail Anomali Deterministik** (berat >60 kg per penderes atau kadar air >10% seperti salah koma `24%` otomatis menyala MERAH); (c) Semua perhitungan grade, harga, dan kelayakan batch dikerjakan **kode biasa (0% LLM math)**. |
| **4** | **"Gimana kalau sinyal di perbukitan Hargowilis putus?"** | Web PWA ringan (<500KB, tanpa instal APK) dengan **antrean offline (`IndexedDB`)**: suara/foto & pencatatan grade standar tetap tersimpan lokal di HP, otomatis sinkron saat sinyal kembali. |
| **5** | **"Setelah hackathon & akses API gratis habis, siapa yang bayar?"** | 1.000 setoran/bulan pakai Gemini Flash ≈ **Rp 5.000 – Rp 15.000/bulan per KUB/koperasi** — setara harga kurang dari 1 kg gula semut! Sangat mudah ditanggung dari kas operasional KUB / BUMDes Binangun Lestari Hargowilis dibanding mencegah 1× reject kiriman senilai puluhan juta. |
| **6** | **"Siapa aktor desa yang mungkin menolak atau malas pakai?"** | Petugas gudang/pengepul lama yang sudah nyaman buku tulis & penderes sepuh yang takut "dinilai buruk". Mitigasi: (a) **input suara 10 detik** lebih cepat dari menulis tangan, (b) **penderes tidak perlu pakai aplikasi sama sekali** — mereka cukup menerima struk WA Bahasa Jawa Krama yang santun & tips halus agar gulanya tembus Grade A (harga lebih tinggi!). |
| **7** | **"Bagian mana yang sudah diuji vs masih simulasi?"** | *(Wajib jujur di deck!)*: **Sudah diuji**: pipeline suara Jawa → JSON → guardrail deterministik COA/ICS (diuji pada 20 kasus Golden Eval Set + skenario offline) & ekspor CSV/QR Batch. **Masih simulasi**: data setoran penderes (100% nama/ID sintetis teranonimkan per Rule 04) & uji lapangan jangka panjang 1 siklus audit *Control Union* penuh. |
| **8** | **"Apa yang SENGAJA TIDAK DIBUAT (Noel's `rembug-dulu`)?"** | ❌ Bukan marketplace/toko online gula semut. ❌ Bukan alat ukur kadar air berbasis kamera. ❌ Bukan sistem ERP/login berlapis 15 menu. Fokus 100% ke **1 alur inti di gudang**: *Setor (Suara/Foto) → Cek Mutu Deterministik & Konfirmasi → Struk WA Krama + QR Batch Audit ICS*. |

---

## 5. Gambaran Konkret 3 Layar Aplikasi (`JEJAK NIRA`)

1. **Layar 1 — `/setor` (Layar Gudang 15 Detik — Offline-Ready)**:
   - Tombol gede **🎙️ Rekam Suara Jawa/Indo** + opsional **📷 Foto Sampel Gula / Buku Setor** (+ mode isi cepat manual saat offline total).
   - Contoh input suara: *"Pak Wagimin blok lor setor gula semut wolulas kilo, kadar air telu koma siji persen, murni organik tanpa sulfit."*
2. **Layar 2 — `/cek` (Layar Pemeriksaan Petugas — Step 04 Slide 13 Thomas)**:
   - Tampil **Kartu Lampu Lalu Lintas (100% Rumus Pasti — BUKAN AI!)**:
     - 🟢 **GRADE A — LOLOS EKSPOR** (`kadar air ≤ 2,5%` & bebas bahan kimia) → Masuk otomatis ke Batch Lot (`HRG-202612-A01`), hitung bayaran `18 kg × Rp 24.000 = Rp 432.000`.
     - 🟡 **TAHAN — PERLU OVEN ULANG ±15 MENIT** (`2,51% – 3,5%`) → Peringatan tegas **JANGAN CAMPUR KE KARUNG EKSPOR**, hitung potensi selisih untung kalau dioven ulang ke Grade A!
     - 🔴 **PISAHKAN KE GRADE LOKAL / CEK ANOMALI** (`> 3,5%`, terindikasi bahan kimia sulfit, atau angka di luar kewajaran seperti `24%` / `500 kg`).
   - 2 tombol besar: **`[Ubah Angka]`** & **`[Benar, Simpan & Buat Struk]`**.
3. **Layar 3 — `/batch` (Kartu Traceability ICS Organik & Struk WA Penderes)**:
   - **Struk WA Bahasa Jawa Krama Halus** (1 klik kirim ke penderes — anti Ngoko kasar!).
   - **Halaman QR Batch Lot**: scan QR di karung ekspor → tampil seluruh daftar penderes teranonimkan/terkode, blok pohon, rentang kadar air terukur, status 100% bebas sulfit, & **1-klik Unduh CSV/PDF Laporan Audit ICS**!

---

## 6. Rencana Uji Kualitas (`evals/golden_dataset.json` — Bobot 25% + 15% Kategori 2!)

Kita siapkan **20 kasus uji otomatis** (`npm run eval`) untuk membuktikan angka akurasi `v1 → v2` secara jujur di depan juri:
- **6 kasus** suara Bahasa Jawa Ngoko/Krama campur Indonesia (*wolulas, selawe, seket, rong koma telu, telu koma siji*).
- **4 kasus** batas ketat kadar air (`2,5%` batas lulus vs `2,6%` oven ulang vs `3,6%` grade lokal).
- **4 kasus** kontaminasi/larangan organik (petani menyebut pakai *sulfit / belerang / obat pemutih* → wajib **100% ditolak dari Batch Organik!**).
- **3 kasus** jebakan anomali angka (`24%` typo koma, `500 kg` berat mustahil 1 penderes, nota salah jumlah).
- **3 kasus** cek tata krama output WA (**0% Ngoko kasar**, wajib Bahasa Jawa Krama Madya/Alus atau Bahasa Indonesia santun).

---

## 7. Checklist 5 Pertanyaan Konfirmasi Lapangan (Hari Ini ke Thomas Tatag & Besok Rabu ke Hargowilis!)

1. *(Tanya ke Thomas Tatag hari ini — Tim GSDI baru ke Hargowilis 5 Nov 2026!)*: *"Mas Thomas, kami lihat di `solidaritasdigital.id` Hargowilis punya 997 usaha gula kelapa tapi ekspor baru 3/5 dan Bank/Jasa 14/55 — dari kunjungan GSDI 5 Nov kemarin, apakah ada kontak pengurus BUMDes Binangun Lestari atau KUB gula semut di Hargowilis yang bisa kami hubungi besok?"*
2. *(Ke pengurus KUB / Koperasi Kokap–Hargowilis)*: *"Saat penderes setor gula semut di gudang, batas kadar air yang dipakai di sini berapa persen, dan seberapa sering ada setoran yang harus dioven ulang?"*
3. *"Bagaimana cara pencatatan nama penderes & berat setor sekarang — masih buku tulis atau sudah ada aplikasi?"*
4. *"Saat ada pemeriksaan/audit sertifikasi organik (ICS), bagian pencatatan mana yang paling menyita waktu pengurus?"*
5. *"Kalau pencatatan di gudang cukup pakai rekam suara Bahasa Jawa 10 detik + cek 1 tombol di HP, bagian mana yang menurut Bapak/Ibu paling membantu atau justru masih bikin ribet?"*
