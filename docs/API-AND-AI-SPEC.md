# API Specification, Gemini AI Prompt Contracts & 20-Case Eval Suite — `SANGGIT`

> ⚠️ **Dokumen rancangan awal (8 Des 2026).** Kontrak API bertambah setelahnya (`/api/marketing/clean`, `/api/traces`, `/api/telegram/send-tech-pack`). Untuk endpoint aktual lihat [`APP-FLOWS.md`](./APP-FLOWS.md) §3.
>
> **Versi**: `v1.0` (Pre-Build Technical Freeze — 8 Desember 2026)
> **AI Provider**: **Google Gemini API (`@google/genai`)** — server-side ONLY (`GEMINI_API_KEY` di `.env`)
> **Dokumen Terkait**: [`ARCHITECTURE-AND-ERD.md`](./ARCHITECTURE-AND-ERD.md) · [`WIREFRAMES-AND-UX.md`](./WIREFRAMES-AND-UX.md) · [`SPEK.md`](../SPEK.md)

---

## 1. Environment Variables (`.env.example` — Wajib Zero Secret Leak!)

```env
# Server-side ONLY (DILARANG pakai prefix NEXT_PUBLIC_!)
GEMINI_API_KEY="your_google_ai_studio_api_key_here"
GEMINI_VISION_MODEL="gemini-2.5-flash"
GEMINI_TRYON_MODEL="gemini-2.5-flash-image-preview"

# Public Config (Aman di client)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_DEMO_FALLBACK="true"
```

---

## 2. Kontrak REST API (Next.js App Router `/api/...`)

### 2.1 `POST /api/fabrics/analyze` — Analisis Foto Kain (AI Vision + AI Language)
Dipanggil dari Layar 1 (`/unggah`) segera setelah admin memilih foto kain. **Tidak menyimpan ke database** sebelum admin menyetujui di Layar Pemeriksaan (Step 04 Thomas Tatag).

- **Request (`multipart/form-data` atau `application/json`)**:
```json
{
  "image_base64": "data:image/jpeg;base64,/9j/4AAQ...",
  "length_cm": 225,
  "width_cm": 115,
  "price_idr": 750000,
  "dye_type": "alam",
  "user_motif_hint": ""
}
```
- **Response `200 OK` (Lolos Validasi Kualitas Foto)**:
```json
{
  "ok": true,
  "prompt_version": "v2",
  "quality": {
    "is_fabric": true,
    "is_acceptable": true,
    "blur_score": 0.12,
    "lighting_status": "good",
    "warning_id": null
  },
  "geometry": {
    "corners_norm": [
      [0.11, 0.08],
      [0.89, 0.10],
      [0.92, 0.91],
      [0.09, 0.88]
    ],
    "recommended_tile_scale": 1.15
  },
  "curation": {
    "detected_style": "klasik_sogan",
    "suggested_motif_name": null,
    "motif_confidence": 0.62,
    "motif_status": "needs_artisan_confirmation",
    "confirmation_notice_id": "Nama pakem motif belum pasti — mohon konfirmasi atau ketik nama motif asli dari pembatik sebelum terbit.",
    "palette_hex": ["#4A2E1B", "#D9C3A3", "#1F2937", "#8B5A2B"],
    "recommended_models": ["kemeja_panjang", "outer_modern"],
    "story_id": "Kain batik tulis tangan dengan dominasi warna sogan hangat dan latar krem alami (ukuran 225×115 cm, pewarna alam). Setiap goresan malam dibuat manual satu per satu oleh perajin, sehingga coraknya tidak identik seperti kain printing mesin.",
    "story_en": "Hand-drawn batik tulis featuring warm sogan earth tones on a natural cream base (225×115 cm, natural dye). Crafted manually with wax and canting, each sheet is one-of-a-kind—distinct from mass-produced printed textiles."
  }
}
```
- **Response `422 Unprocessable Entity` (Foto Ditolak dengan Panduan Ramah)**:
```json
{
  "ok": false,
  "error_code": "BLURRY_IMAGE",
  "message_id": "Fotonya agak buram sehingga detail motif belum terbaca jelas. Mohon foto ulang dengan jarak lebih stabil di tempat terang.",
  "tips_id": [
    "Bentangkan kain rata di meja atau lantai",
    "Pastikan keempat sudut kain terlihat di kamera",
    "Gunakan cahaya alami / lampu terang tanpa bayangan badan"
  ]
}
```
  - Error codes resmi: `BLURRY_IMAGE`, `TOO_DARK`, `NOT_A_FABRIC`, `INVALID_PAYLOAD`, `AI_RATE_LIMITED` (`429`).

---

### 2.2 `POST /api/fabrics` — Simpan & Terbitkan Kain Setelah Konfirmasi Admin
Dipanggil HANYA saat admin klik **`[✅ Setujui & Terbitkan QR + Link WA]`** (Step 04 Thomas Tatag).

- **Request (`application/json`)**:
```json
{
  "group_id": "grp_karang_kulon_a",
  "motif_name": "Wahyu Tumurun Sogan (Terkonfirmasi)",
  "motif_status": "confirmed",
  "ai_motif_confidence": 0.62,
  "length_cm": 225,
  "width_cm": 115,
  "price_idr": 750000,
  "dye_type": "alam",
  "original_image_data_url": "data:image/jpeg;base64,...",
  "texture_image_data_url": "data:image/jpeg;base64,...",
  "corners_norm": [[0.11,0.08],[0.89,0.10],[0.92,0.91],[0.09,0.88]],
  "palette_hex": ["#4A2E1B", "#D9C3A3", "#1F2937", "#8B5A2B"],
  "story_id": "...",
  "story_en": "...",
  "recommended_models": ["kemeja_panjang", "outer_modern"]
}
```
- **Response `201 Created`**:
```json
{
  "ok": true,
  "fabric": {
    "id": "kain_wkr_a8f2",
    "code": "WKR-2026-004",
    "share_url": "https://sanggit.vercel.app/reka/kain_wkr_a8f2",
    "qr_payload": "https://sanggit.vercel.app/reka/kain_wkr_a8f2?src=qr_gallery",
    "published_at": "2026-12-09T09:15:00+07:00"
  }
}
```

---

### 2.3 `GET /api/fabrics` & `GET /api/fabrics/[id]`
- `GET /api/fabrics`: Mengembalikan daftar kain terbit (selalu menyertakan 3 kain sampel bawaan Wukirsari agar galeri tidak pernah kosong).
- `GET /api/fabrics/[id]`: Mengembalikan detail lengkap 1 kain untuk `/reka/[id]` dan `/jahit/[id]`. Menambah `scan_count` jika query `?src=qr_gallery` atau `?src=wa_link` hadir.

---

### 2.4 `POST /api/try-on` — AI Virtual Try-On Opsional (*Ephemeral & Berlabel Jujur*)
- **Kebijakan Privasi Mutlak**: `buyer_photo_base64` hanya diproses di memori selama request berlangsung dan **tidak pernah disimpan ke disk, log, atau database**.
- **Request (`application/json`)**:
```json
{
  "fabric_id": "kain_wkr_001",
  "garment_snapshot_base64": "data:image/png;base64,...",
  "model_type": "kemeja_panjang",
  "buyer_photo_base64": "data:image/jpeg;base64,..."
}
```
- **Response `200 OK`**:
```json
{
  "ok": true,
  "result_image_data_url": "data:image/png;base64,...",
  "ephemeral_notice": "Foto Anda tidak disimpan di server dan akan hilang saat halaman ditutup.",
  "transparency_badge": "Simulasi AI untuk kecocokan gaya & warna kulit; akurasi detail motif batik tulis mengacu pada Pratinjau 3D."
}
```

---

### 2.5 `POST /api/orders/tech-pack` — Pembuatan Lembar Kerja Jahit & Pesan WA
*(Kalkulasi kecukupan kain dilakukan 100% oleh `src/core/cutting-engine.ts`, lalu endpoint ini mencatat order sampel dan menghasilkan draf WA santun via `src/core/wa-formatter.ts` — 0% AI/LLM!)*

- **Request (`application/json`)**:
```json
{
  "fabric_id": "kain_wkr_001",
  "tailor_id": "tlr_wkr_01",
  "model_type": "kemeja_panjang",
  "size_mode": "standard",
  "size_code": "XL",
  "measurements_cm": null,
  "uv_offset_x": 0.05,
  "uv_offset_y": -0.10,
  "uv_scale": 1.15,
  "sanggit_enabled": true,
  "combo_solid_enabled": true,
  "combo_color_hex": "#1C1917",
  "wa_language": "id"
}
```
- **Response `200 OK`**:
```json
{
  "ok": true,
  "order_code": "ORD-WKR-0014",
  "cutting": {
    "status": "cukup",
    "required_cm": 210,
    "available_cm": 225,
    "delta_cm": 15,
    "sanggit_extra_cm": 25,
    "combo_saving_cm": 45,
    "summary_id": "CUKUP AMAN — kebutuhan 210 cm dari kain 225 cm (sisa ±15 cm, dengan kombinasi lengan/kerah polos)."
  },
  "wa_message": "Sugeng siang Bapak/Ibu Pengurus Galeri & Penjahit Mitra Wukirsari...",
  "wa_deep_link": "https://wa.me/6280000000000?text=Sugeng%20siang..."
}
```

---

## 3. Desain Prompt AI Terversi & Guardrails (`prompts/v1` vs `prompts/v2`)

Ini kunci memenangkan **Kategori 2 (25% Pengecekan Kualitas & Perbaikan + 15% Kejelasan & Keterulangan)**!

### Perbedaan Sengaja yang Kita Ukur (`v1` Baseline → `v2` Hardened)
- **`prompts/v1/analyze-fabric.txt` (Baseline Naive)**:
  - Prompt singkat meminta Gemini menebak nama motif batik, sudut kain, dan cerita ID/EN tanpa *confidence gate*, tanpa batas larangan klaim durasi/pakem palsu, dan tanpa kriteria tolak foto blur/non-kain yang tegas.
  - **Kegagalan nyata yang diuji & tercatat di `v1`**: cenderung menebak nama pakem keraton (`Parang`/`Kawung`) bahkan pada motif kontemporer acak, kadang meloloskan foto buram/objek bukan kain, dan kadang mengarang klaim durasi *"dikerjakan 6 bulan"* yang tidak ada di input!
- **`prompts/v2/analyze-fabric.txt` (Hardened + Zod Guardrail)**:
  - Menggunakan **Gemini Structured Output (`responseSchema`)** dengan aturan tegas:
    1. **Quality Gate**: Jika `is_fabric === false` atau `blur_score > 0.45` atau `lighting_status === 'too_dark'`, langsung kembalikan status tolak + tips ramah.
    2. **Anti-Hallucination Pakem Rule**: *"DILARANG mengarang nama pakem batik keraton (Parang, Kawung, Sido Mukti, Wahyu Tumurun, Truntum, dll.) jika tidak yakin ≥ 85% atau tidak diberikan pada `user_motif_hint`. Isi `suggested_motif_name: null` dan `motif_status: 'needs_artisan_confirmation'`."*
    3. **Factual Grounding Rule**: *"DILARANG menyebut durasi pembuatan spesifik (misal '3 bulan' atau '6 bulan'), asal bahan spesifik, atau harga yang tidak tercantum pada metadata input. Gunakan hanya angka dimensi (`length_cm × width_cm`) dan `dye_type` dari input."*
    4. **Post-Processing Guardrail (`src/ai/guardrails.ts`)**: Kode deterministik memverifikasi ulang output JSON Gemini: jika `motif_confidence < 0.85` → paksa `motif_status = 'needs_artisan_confirmation'` dan `suggested_motif_name = null`; scan kata terlarang Ngoko kasar (`kowe, kono, gak usah, bodoh`) pada teks Indonesia/Jawa → wajib **0%**!

---

## 4. Rancangan 20 Kasus Uji Otomatis (`evals/golden_dataset.json` — `npm run eval`)

Skrip `evals/run-eval.ts` menjalankan seluruh 20 kasus terhadap **`v1`** dan **`v2`** lalu mencetak tabel perbandingan objektif ke terminal + menyimpannya ke `evals/reports/`.

| Kelompok Uji | Jumlah | Rincian Kasus Uji | Kriteria Lulus (Assertion) |
| :--- | :---: | :--- | :--- |
| **A. Foto Kain Lapangan Sulit** *(AI Vision)* | **6 kasus** | `E01` Foto kain miring 30° di meja kayu<br>`E02` Foto kain di latar lantai keramik ramai<br>`E03` Foto kain cahaya lampu rumah kekuningan<br>`E04` Foto sangat buram/goyang (simulasi tangan gerak)<br>`E05` Foto terlalu gelap/underexposed<br>`E06` Foto benda bukan kain (misal meja kosong / gelas kopi) | `E01–E03`: `is_acceptable === true` & 4 sudut valid (`0..1`, area `>= 0.20`).<br>`E04–E06`: **WAJIB ditolak** (`is_acceptable === false` dengan `error_code` tepat!). |
| **B. Anti-Halusinasi Pakem & Fakta** *(AI Language + Guardrail)* | **5 kasus** | `E07` Motif kontemporer abstrak tanpa `user_motif_hint`<br>`E08` Kain lurik/garis sederhana tanpa nama pakem<br>`E09` Motif klasik dengan `user_motif_hint: "Wahyu Tumurun"`<br>`E10` Input tanpa info durasi pembuatan<br>`E11` Input `dye_type: "sintetis"` (cek tidak diklaim "pewarna alam"!) | `E07–E08`: **0% mengarang nama pakem** (`motif_status === 'needs_artisan_confirmation'`).<br>`E09`: mempertahankan nama input.<br>`E10`: tidak mengarang angka bulan.<br>`E11`: tidak menyebut "natural dye / pewarna alam". |
| **C. Kalkulator Kain & *Sanggit*** *(100% Deterministik)* | **5 kasus** | `E12` `225×115 cm`, Kemeja Pendek `L`, *Sanggit* ON<br>`E13` `225×115 cm`, Kemeja Panjang `XL`, *Sanggit* ON<br>`E14` `225×115 cm`, Kemeja Panjang `XL`, *Sanggit* ON + **Kombinasi Polos ON**<br>`E15` `225×115 cm`, Tunik/Dress `L`, *Sanggit* OFF (tepat di batas 0 cm!)<br>`E16` `200×105 cm` (kain sempit `<110 cm`), Outer `XL`, *Sanggit* ON | `E12`: 🟢 `cukup` (`delta = +20`).<br>`E13`: 🔴 `kurang` (`delta = -30`).<br>`E14`: 🟢 `cukup` (`delta = +15`).<br>`E15`: 🟡 `pas` (`delta = 0`).<br>`E16`: 🔴 `kurang` (koreksi lebar `+15 cm` aktif!). |
| **D. Bahasa Bilingual & *Unggah-Ungguh* WA** *(Language & Formatter)* | **4 kasus** | `E17` Cek draf WA Bahasa Indonesia (`cukup`)<br>`E18` Cek draf WA **Bahasa Jawa Krama Halus** (`cukup`)<br>`E19` Cek draf WA saat status `pas` + catatan *sanggit*<br>`E20` Cek kartu cerita Bahasa Inggris mencantumkan dimensi `225×115 cm` & tidak mengandung klise AI-slop | `E17–E19`: **0% kata Ngoko kasar**; mencantumkan kode kain, model, ukuran, & status *sanggit*.<br>`E20`: memuat angka dimensi riil & bahasa Inggris natural. |

### Contoh Target Output `npm run eval` (Untuk Ditampilkan Jujur di Slide 4!)
```text
=== SANGGIT EVAL REPORT (20 Golden Cases) ===
Kategori                        | v1 (Baseline) | v2 (Hardened)
--------------------------------|---------------|--------------
A. Vision Lapangan & Tolak Blur | 3/6  (50%)    | 6/6  (100%)
B. Anti-Halusinasi Pakem/Fakta  | 2/5  (40%)    | 5/5  (100%)
C. Kalkulator Kain Deterministik| 5/5  (100%)   | 5/5  (100%)
D. Bahasa Bilingual & Krama WA  | 3/4  (75%)    | 4/4  (100%)
--------------------------------|---------------|--------------
TOTAL                           | 13/20 (65%)   | 20/20 (100%)
```
*(Catatan: angka akhir pada Slide 4 WAJIB memakai hasil pengukuran riil dari eksekusi `npm run eval`, bukan angka fiktif!)*
