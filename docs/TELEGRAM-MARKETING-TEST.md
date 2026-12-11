# Panduan Uji Bot Telegram SANGGIT (Kit Jualan 5 Kartu)

Panduan singkat menguji bot `@jualan_batik_bot`: alur penjual (foto → terbit → kit) dan integrasi katalog web pembeli.

## 1. Jalankan Bot

```bash
pnpm bot:telegram
```

Bot memakai long-polling lokal (tanpa ngrok) dan membaca `.env.local`. Kirim `/start` ke bot sekali; setelah itu semua bisa lewat tombol.

## 2. Alur Penjual (UX utama)

```text
/start
[🧵 Pilih Kain] [📸 Tambah Kain] [📏 Cek Kain untuk Jahit] [ℹ️ Bantuan]
```

### A. Kirim kain baru → terbit ke katalog web
1. Kirim 1 foto kain (caption opsional: `250x110 850rb alam Sido Mukti`).
2. Bot memeriksa foto dan menampilkan ringkasan. Periksa data; koreksi harga (±Rp 50.000 / ±Rp 100.000), panjang (225/250), lebar (105/110/115), atau pewarna lewat tombol. Untuk nama motif atau ukuran khusus gunakan **✏️ Nama / Ukuran Khusus**.
3. Ketuk **✅ Sudah Benar, Terbitkan**. Bot menyimpan kain ke penyimpanan bersama (Vercel Blob di produksi) lalu mengirim:
   - **🌐 Lihat Baju 3D di Browser** (tombol URL HTTPS → membuka `/reka/<id>` di HP pembeli),
   - **🎨 Buat Kit Jualan**,
   - **🏠 Menu Utama**.
4. Kain otomatis muncul di katalog web. Pembeli tidak perlu mengunggah apa pun; di halaman `/reka/<id>` mereka bisa memutar 3D, memilih model baju, dan Try-On dengan foto diri.

> Jika tombol URL tidak muncul, `NEXT_PUBLIC_APP_URL` belum HTTPS. Bot menampilkan **📋 Salin Link 3D** sebagai gantinya.

### B. Buat Kit Jualan (5 kartu + caption + promo)
1. Ketuk **🎨 Buat Kit Jualan (5 gambar)** (dari hasil terbit atau tombol Pilih Kain).
2. Pilih harga promo: **Tanpa diskon**, **Diskon 5%**, **10%**, atau **15%**. Bot menampilkan harga awal dan harga promo; ketuk **✅ Pakai Harga Ini & Buat Kit** jika benar. Harga promo hanya untuk kartu & caption Telegram, harga web tetap harga awal.
3. Bot mengirim **album 5 kartu**:
   - Slide 1 = foto kain asli.
   - Slide 2–5 = kemeja panjang, kemeja pendek, outer pendek, tunik (simulasi gaya AI, belum dijahit).
   - Tidak ada badge besar di atas foto; catatan kecil "Simulasi gaya" tetap ada di bagian bawah.
4. Bot mengirim **caption** Instagram, TikTok, WhatsApp, dan Shopee sebagai pesan terpisah; tekan lama untuk menyalin.
5. Tombol lanjutan: **📥 Unduh 5 PNG kualitas penuh**, **📱 Story / TikTok**, **🛒 Marketplace**, **🌐 Link Baju 3D**, **🏠 Menu Utama**.

## 3. Konfigurasi

```env
TELEGRAM_BOT_TOKEN="..."
TELEGRAM_ALLOWED_ADMIN_IDS="1730654138"   # kosong = terbuka saat demo
NEXT_PUBLIC_APP_URL="https://sanggit-wukirsari.vercel.app"  # wajib https untuk tombol URL
BLOB_READ_WRITE_TOKEN="..."               # agar kain tersimpan lintas Telegram ↔ web

OPENROUTER_API_KEY="sk-or-..."            # ilustrasi AI (opsional)
OPENROUTER_IMAGE_MODEL="google/gemini-2.5-flash-image"
IMAGE_DAILY_BUDGET_IDR="10000"            # batas estimasi/chat/hari (0 = tanpa batas)
```

Tanpa `OPENROUTER_API_KEY`, tombol AI dinonaktifkan; Kain Asli + caption tetap jalan.

## 4. Uji Cepat

1. Kirim foto kain → **✅ Sudah Benar, Terbitkan** → cek tombol **Lihat Baju 3D** membuka `/reka/<id>`.
2. Buka `/` di browser → kain baru muncul di katalog.
3. **Buat Kit Jualan → Tanpa diskon → Pakai Harga Ini**: 5 kartu + caption, gambar kain asli + 4 simulasi baju.
4. **Buat Kit Jualan → Diskon 10%**: cek harga promo Rp 675.000 (dari awal Rp 750.000) konsisten di kartu, caption, unduhan, Story, dan Marketplace.
5. **📥 Unduh 5 PNG kualitas penuh**: 5 berkas PNG asli dikirim.
6. **Cek Kain untuk Jahit**: pilih kain → model → ukuran, lalu baca hasil hitung.

## 5. CLI (tanpa Telegram)

```bash
pnpm tools:marketing list
pnpm tools:marketing fabric WKR-2026-001
pnpm tools:marketing captions WKR-2026-001
pnpm tools:marketing kit WKR-2026-001 instagram   # slide PNG di data/test-output/
pnpm tools:marketing kit WKR-2026-001 tiktok
pnpm tools:marketing cutting WKR-2026-001 kemeja_panjang XL
pnpm tools:marketing agent "buat kit shopee untuk WKR-2026-001"
```

Uji berbayar + pengiriman (wajib satu ID admin):

```bash
pnpm exec tsx scripts/measure-paid-kit.ts --paid WKR-2026-005 --promo=10 --export
pnpm exec tsx scripts/measure-paid-kit.ts --paid WKR-2026-005 --promo=10 --send-live-flow
```

## 6. Catatan

- Simulasi baju AI **tidak** menjamin motif pixel-identik; selalu bandingkan dengan foto asli dan tolak bila berubah.
- Harga promo adalah keputusan penjual lewat tombol; harga web katalog tetap harga awal. Harga kartu = harga **kain per lembar**, bukan harga baju jadi.
- Satu gambar baju dipakai ulang untuk semua kartu/ukuran (cache per kain+foto+model+versi prompt); mengganti diskon atau ukuran kartu tidak menagih gambar baru.
- Cache lokal di `data/catalog-cache/` (gitignored). Produksi serverless memakai tmp; reuse lintas instance perlu Blob (tahap lanjut).
- Kartu dikirim sebagai album (`sendMediaGroup`); Telegram mengompres foto. Untuk cetak resolusi penuh, gunakan **Unduh 5 PNG**.
