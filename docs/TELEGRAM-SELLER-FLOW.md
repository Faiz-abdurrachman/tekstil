# Panduan Bot Telegram SANGGIT untuk Penjual

**Untuk mulai:** buka chat bot, ketuk **Start** atau kirim `/start`. Selanjutnya cukup ketuk tombol. Tidak perlu mengingat atau mengetik kode kain. Siapkan satu foto kain yang terang; periksa harga dan ukuran fisik kain sebelum menjualnya.

## Daftar perintah Telegram

Semua alur utama tersedia lewat tombol (lihat alur di bawah). Perintah berikut tetap berfungsi untuk pengguna yang terbiasa mengetik:

| Perintah | Fungsi |
|---|---|
| `/start` | Menampilkan Menu Utama (Tambah Kain, Pilih Kain, Cek Jahit, Bantuan). |
| `/help` (atau `/bantuan`) | Menampilkan Menu Utama + ID chat admin. |
| `/katalog` | Membuka galeri kain terbaru sebagai kartu; tombol panah untuk berpindah kain. |
| `/kit` (tanpa kode) | Membuka galeri agar bisa memilih kain lewat tombol. `/kit KODE` untuk kain tertentu (opsional, tidak wajib). |
| `/cek` | Menampilkan cara hitung kebutuhan kain; bisa `cek panjang XL 225 sanggit`. Untuk penggunaan mudah, gunakan **📏 Cek Kain untuk Jahit** di menu. |
| `/stat` (atau `/status`) | Ringkasan biaya & latency panggilan AI 24 jam (khusus admin). |

## Alur sehari-hari (dari foto hingga materi jualan)

1. Ketuk **📸 Tambah Kain**, lalu kirim **satu foto kain** di chat. Caption foto boleh dikosongkan. Tunggu bot memeriksa foto dan menampilkan ringkasan.
2. **Periksa ringkasan sebelum terbit:** nama motif, ukuran, harga kain lembaran, dan jenis pewarna. Bila harga keliru, ketuk **Harga ±Rp 50.000** atau **±Rp 100.000** beberapa kali sampai sesuai. Panjang kain bisa diganti ke 225/250 cm, lebar ke 105/110/115 cm, dan pewarna ke alam/sintetis lewat tombol. Untuk nama motif atau ukuran di luar pilihan tombol, gunakan **✏️ Nama / Ukuran Khusus** lalu balas teks; ini pilihan tambahan, bukan syarat untuk membuat kit. Nama motif yang belum pasti jangan diklaim sebagai nama pakem terkonfirmasi.
3. Ketuk **✅ Sudah Benar, Terbitkan**. Bot mengirim foto kain dan tombol lanjutan. Bila harga kain yang **sudah terbit** ternyata keliru, buka **🧵 Pilih Kain Saya** → pilih kain lewat tombol panah → **✏️ Koreksi Harga Awal**, lalu koreksi dengan tombol. Periksa angka sebelum lanjut.
4. Ketuk **🎨 Buat Kit Jualan (5 gambar)**. Pilih **Tanpa diskon**, **Diskon 5%**, **10%**, atau **15%**. Bot menampilkan harga awal dan harga promo; ketuk **✅ Pakai Harga Ini & Buat Kit** jika benar. Contoh: Rp 750.000 dengan diskon 10% menjadi **Rp 675.000**. Diskon adalah keputusan penjual, bukan harga hasil tebakan AI.
5. Tunggu bot mengirim **album lima gambar**: kain asli, kemeja panjang, kemeja pendek, outer pendek, tunik. Setelah itu bot mengirim caption Instagram, TikTok, WhatsApp, dan Shopee sebagai pesan terpisah. Tekan lama pesan caption untuk menyalinnya. Harga promo yang dipilih berlaku di kelima kartu, caption, pilihan Story/marketplace, dan lima berkas PNG unduhan. **Harga di web katalog tetap harga awal**; jika membagikan link web bersama promo, jelaskan harga promo lewat caption/chat.
6. Untuk menyimpan gambar asli, ketuk **📥 Unduh 5 PNG kualitas penuh**. Untuk ukuran berbeda, ketuk **📱 Story / TikTok** atau **🛒 Marketplace**. Untuk melihat tampilan baju 3D, ketuk **🌐 Link Baju 3D**. Link ke perangkat lain baru siap jika bot dan web berbagi penyimpanan serta URL web publik; bila bot memberi peringatan, uji tautan di HP lain dahulu.

**Mau menjual kain lain?** Ketuk **🏠 Menu Utama** → **🧵 Pilih Kain Saya**. Pakai tombol panah untuk berpindah foto kain; ketuk **Buat Kit Jualan** pada foto yang diinginkan. Perintah `/kit` tanpa kode juga membuka pilihan kain.

**Cek kebutuhan kain untuk jahit:** dari **Menu Utama**, ketuk **📏 Cek Kain untuk Jahit** → pilih foto kain dengan tombol panah → **✅ Cek Kain Ini** → pilih model → pilih ukuran. Bot menampilkan hasil hitung dan mengingatkan agar kain fisik diperiksa penjahit sebelum dipotong. Perintah lama `/cek` masih tersedia untuk pengguna mahir, tetapi tidak diperlukan dalam alur tombol.

**Apa arti foto baju?** Foto kain di slide pertama adalah foto asli; empat foto baju adalah **simulasi gaya AI, belum dijahit**. Kartu tidak lagi memuat badge besar di atas foto; catatan kecil “Simulasi gaya” tetap ada di bagian bawah. Harga kartu adalah harga **kain per lembar**, bukan harga baju jadi atau biaya jahit.

**Biaya dan waktu:** percobaan empat foto pertama untuk kain uji `WKR-2026-005` memerlukan **37,539 detik** untuk membuat foto/kartu dan **Rp 2.604,25** biaya gambar dari laporan penyedia. Pengulangan dengan keempat gambar tersimpan memerlukan **3,684 detik** tanpa biaya gambar baru; alur bot dari cache sampai semua pesan terkirim pernah terukur **24,7 detik**. Setelah perubahan prompt outer, satu foto outer lama tidak lagi digunakan: generasi berikutnya untuk kain lama memerlukan **satu panggilan berbayar baru** jika tiga foto lain tersimpan. Biaya dan waktunya akan dilaporkan bot setelah selesai, bukan dijamin sama dengan percobaan sebelumnya. Mengganti diskon atau ukuran kartu dengan foto tersimpan tidak membeli gambar AI lagi.

**Uji outer pendek setelah revisi (kain yang sama):** hanya outer yang dibuat ulang; tiga foto lain dari cache. Proses menghasilkan lima kartu dalam **13,149 detik**, foto outer **9,575 detik**, biaya baru **Rp 651,29** dari `usage.cost` penyedia. Hasil gambar harus tetap ditinjau penjual secara visual sebelum dibagikan.

**Uji pengiriman 10% promo:** album dan pesan caption dikirim ke chat admin Telegram dengan harga kain **Rp 675.000** (awal Rp 750.000). Proses bot dari cache sampai tombol terakhir dikirim **44,0 detik**; empat foto dari cache, **Rp 0** biaya gambar baru. PNG outer diekspor dan diperiksa: potongan berhenti sekitar pinggul, tidak sepanjang tunik. Angka 44 detik mencakup pengiriman Telegram pada pengujian ini dan dapat berubah sesuai jaringan.

## Demo saat laptop menyala

Jalankan `pnpm dev` untuk web dan `pnpm bot:telegram` di terminal terpisah. Bila webhook bot masih aktif, gunakan `TELEGRAM_POLLING_OWNS_BOT=1 pnpm bot:telegram` untuk memindahkan penerimaan pesan ke laptop (webhook otomatis dilepas; daftarkan kembali webhook jika kelak kembali ke mode tersebut). Buka bot di HP, kirim foto, lalu ketuk tombol. Jangan menjalankan dua proses bot dengan token yang sama. Selama `NEXT_PUBLIC_APP_URL` masih `http://localhost:3000`, pratinjau 3D hanya dapat dibuka dari laptop itu; caption Telegram menandai tautan pelanggan **belum publik**. Untuk tautan yang dapat dibuka pelanggan dari perangkat lain nanti, gunakan URL web publik dan `BLOB_READ_WRITE_TOKEN` yang sama pada web dan bot.

## Mengoperasikan bot 24 jam

Web pelanggan tetap di Vercel. Jalankan **satu** proses `pnpm bot:telegram` pada host Node.js yang selalu aktif (atau build `Dockerfile.bot`) dengan env `TELEGRAM_POLLING_OWNS_BOT=1`, `NEXT_PUBLIC_APP_URL=https://sanggit-wukirsari.vercel.app`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ALLOWED_ADMIN_IDS`, `OPENROUTER_API_KEY`, `OPENROUTER_IMAGE_MODEL`, `GEMINI_API_KEY`, dan `BLOB_READ_WRITE_TOKEN` yang sama dengan aplikasi web. Proses ini akan menonaktifkan webhook Telegram tanpa menghapus update tertunda; jangan jalankan dua replika polling sekaligus. Restart otomatis jika proses mati. Tanpa host 24 jam, bot tidak dapat menjamin penyelesaian kit ketika laptop mati. Unggah ulang kain lokal lewat bot produksi setelah Blob aktif; cache dan kain lokal tidak otomatis dipindahkan ke cloud.

Empat panggilan gambar terjadi satu per satu agar batas biaya per chat diperiksa sebelum setiap panggilan. Batas waktu tiap panggilan 55 detik. Foto hasil disimpan per kain, hash foto, model baju, model AI, dan versi cache di Vercel Blob. Jika gagal di tengah, menekan **Coba Lagi** memakai gambar yang sudah tersimpan. Telegram menyimpan update yang belum dikonfirmasi saat worker restart; cache mencegah pembelian ulang untuk gambar yang berhasil tersimpan. Durasi dan biaya yang dilaporkan penyedia (`usage.cost`, atau estimasi jika tidak tersedia) ditampilkan setelah kit dibuat.

**Sebelum host polling aktif:** webhook Vercel masih menerima pesan tetapi tidak mengerjakan pembuatan kit panjang (batas webhook 60 detik); bot mengirim petunjuk bahwa worker harus diaktifkan. Tautan 3D hanya disebut terverifikasi bila foto tersimpan di Blob dan API web publik mengembalikan kain yang sama. Jika belum terverifikasi, penjual diminta memeriksa tautan di perangkat lain.

## Mengukur panggilan berbayar tanpa mengirim Telegram

`pnpm exec tsx scripts/measure-paid-kit.ts --paid [KODE_KAIN] --promo=10` menghasilkan foto yang belum ada di cache dan menyusun kartu diskon 10%. Opsi `--promo` boleh 0/5/10/15; bila kode tidak diberikan, script memakai kain kustom terbaru, atau kain sampel bila tidak ada. Output mencatat durasi per model, biaya (Rupiah), sumber angka biaya, jumlah kartu, dan cache hit. Kode di sini hanya untuk script uji teknis, bukan untuk penjual di Telegram. Jangan jalankan berkali-kali dengan foto/kain berbeda kecuali memang ingin membeli generasi tambahan.

Tambahkan `--send-preview` untuk mengirim album saja atau `--send-live-flow` untuk menjalankan alur tombol kit lengkap (album, caption, tombol unduh) ke satu admin yang tercantum di `TELEGRAM_ALLOWED_ADMIN_IDS`. `--export` menyimpan lima PNG di `data/kit-preview-<timestamp>/` (lokal, di-ignore Git). Tidak boleh ada ID admin ganda untuk mode CLI. Untuk penggunaan harian cukup nyalakan `pnpm bot:telegram` di laptop dan gunakan tombol Telegram; tidak perlu script uji.

### Hasil uji berbayar (kain kustom WKR-2026-005, 11 Des 2026)

Model `google/gemini-2.5-flash-image`, 4 panggilan berbayar, 5 kartu berhasil dirender. Durasi foto: kemeja panjang **9,408 dtk**, pendek **8,077 dtk**, outer **8,631 dtk**, tunik **8,363 dtk**. Total proses pembuatan kartu **37,539 dtk**. Total biaya **Rp 2.604,25**, seluruhnya dari `usage.cost` yang dilaporkan penyedia (bukan estimasi). Ulang dengan kain yang sama: **3,684 dtk**, **4/4 gambar dari cache**, **Rp 0 biaya gambar baru**. Album 5 gambar diuji terpisah dan berhasil diterima oleh Telegram admin; uji ini tidak mengukur waktu unggah album secara tersendiri. Kain uji memiliki harga input lama Rp 750.000: pastikan penjual mengoreksi harga sebenarnya sebelum membagikan kit.

Lingkungan CLI pengukuran belum mempunyai `BLOB_READ_WRITE_TOKEN` maupun URL web publik. Karena itu hasil uji tersimpan hanya secara lokal dan **belum** dapat dibuka pembeli di web produksi; tautan lokal tidak dimasukkan ke pratinjau Telegram. Untuk peluncuran, siapkan host worker 24 jam, konfigurasi Blob yang sama dengan web, URL publik, dan unggah ulang kain melalui bot tersebut.

Alur tombol kit lengkap pada kain yang sama diuji dengan cache pada bot lokal: **24,7 detik** sampai pesan terakhir dikirim (album + lima pesan caption + tombol unduh), **Rp 0** biaya generasi baru. Pengukuran pertama panggilan berbayar di atas tidak mencakup waktu pengiriman Telegram.

## Perintah untuk operator

Dijalankan di terminal, bukan di chat bot. Kecuali disebutkan, semuanya dibaca dari `.env.local`.

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Menjalankan web lokal (untuk pratinjau 3D dari laptop). |
| `pnpm bot:telegram` | Menjalankan bot polling lokal (tanpa ngrok) di terminal terpisah. |
| `TELEGRAM_POLLING_OWNS_BOT=1 pnpm bot:telegram` | Memindahkan penerimaan pesan dari webhook ke laptop (melepas webhook otomatis). |
| `pnpm tools:marketing list` | Daftar kain / perintah CLI asisten jualan tanpa Telegram. |
| `pnpm exec tsx scripts/measure-paid-kit.ts --paid [KODE] --promo=10 --export` | Uji berbayar: buat foto yang belum tersimpan, susun kartu diskon 10%, simpan PNG ke `data/kit-preview-*/`. |
| `pnpm exec tsx scripts/measure-paid-kit.ts --paid [KODE] --send-preview` | Kirim album pratinjau saja ke admin. |
| `pnpm exec tsx scripts/measure-paid-kit.ts --paid [KODE] --promo=10 --send-live-flow` | Jalankan alur tombol kit lengkap ke admin (album + caption + tombol unduh). |

Batas aman: jangan jalankan dua proses bot dengan token yang sama. Saat memakai `--send-preview` / `--send-live-flow`, `TELEGRAM_ALLOWED_ADMIN_IDS` harus berisi **satu** ID admin saja.
