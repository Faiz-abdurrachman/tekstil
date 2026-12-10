# System Architecture, ERD, 3D Asset Contract & Cutting Engine Spec — `SANGGIT`

> ⚠️ **Dokumen rancangan awal (historis, 8 Des 2026).** ERD & diagram di sini menggambarkan **rencana**, bukan model data final. Implementasi aktual berpusat pada `FabricItem` + `scan_count`/file/Blob. Untuk keadaan kode terkini lihat [`APP-FLOWS.md`](./APP-FLOWS.md) dan [`../status.md`](../status.md).
>
> **Versi**: `v1.0` (Pre-Build Technical Freeze — 8 Desember 2026)
> **Stack Terkunci**: **Next.js (App Router + TypeScript + Tailwind CSS)** + **React Three Fiber (`Three.js`)** + **Google Gemini API (`@google/genai`)**
> **Target 3D**: **4 Model Baju Sekaligus** (`Kemeja Panjang`, `Kemeja Pendek`, `Outer Modern`, `Tunik/Dress`)
> **Dokumen Terkait**: [`BRD.md`](../BRD.md) · [`SPEK.md`](../SPEK.md) · [`API-AND-AI-SPEC.md`](./API-AND-AI-SPEC.md) · [`WIREFRAMES-AND-UX.md`](./WIREFRAMES-AND-UX.md)

---

## 1. Arsitektur Sistem (*End-to-End System Architecture*)

Seluruh aplikasi berjalan sebagai **1 repositori fullstack Next.js** (siap deploy 1-klik ke Vercel) dengan pemisahan tegas antara **AI (server-side proxy)**, **3D Engine (client-side WebGL)**, dan **Kalkulator Deterministik (pure TypeScript shared module)**.

```mermaid
flowchart TB
    subgraph Client["Browser HP Android / Desktop (Next.js App Router + Tailwind)"]
        U["/unggah — Upload Foto + Client Perspective Dewarp (Canvas 2D)"]
        R["/reka/[id] — 3D Garment Viewer (React Three Fiber / Three.js)"]
        J["/jahit/[id] — Kalkulator Kain & Tech Pack Snapshot"]
        CORE["src/core/cutting-engine.ts (100% Deterministik, 0ms Offline)"]
        FALLBACK["3 Kain Sampel Lokal + IndexedDB/LocalStorage Fallback"]
    end

    subgraph Server["Next.js Route Handlers (Server-Side — .env Terlindungi!)"]
        API_A["POST /api/fabrics/analyze"]
        API_F["GET/POST /api/fabrics & /api/fabrics/[id]"]
        API_T["POST /api/try-on (Ephemeral — Foto Tidak Disimpan!)"]
        API_O["POST /api/orders/tech-pack"]
    end

    subgraph External["Layanan Eksternal & Penyimpanan"]
        GEMINI["Google Gemini API (@google/genai)<br/>• Vision + Language: gemini-2.5-flash<br/>• Try-On Image: Gemini Image Model"]
        STORE["MVP Storage Adapter<br/>• Local JSON + File/Base64 (Dev/Demo)<br/>• Opsional Vercel Blob / Supabase (Deploy)"]
        WA["WhatsApp Deep Link (wa.me)<br/>Ke Admin Galeri / 25 Penjahit Wukirsari"]
    end

    U -->|"1. Foto kain + dimensi"| API_A
    API_A -->|"2. Structured JSON (corners, blur, ID/EN story)"| GEMINI
    API_A -->|"3. Validasi & Guardrail Anti-Halusinasi"| U
    U -->|"4. Setelah Admin Setujui (Step 04)"| API_F
    API_F --> STORE

    R --> API_F
    R -.->|"Offline fallback"| FALLBACK
    R -->|"Opsional Tab Try-On"| API_T
    API_T --> GEMINI

    J --> CORE
    J --> API_O
    API_O --> WA
```

### Prinsip Arsitektur Kunci
1. **Perspective Dewarp Cepat Tanpa Server Python**: **Gemini Vision** mendeteksi 4 titik sudut bidang kain (`corners_norm: [[x,y]×4]`) dari foto miring + validasi blur/cahaya → lalu **HTML5 Canvas homography transform** di browser/server langsung meluruskan bidang kain menjadi tekstur persegi `1024×1024 px` bersih tanpa perlu server OpenCV/FastAPI terpisah!
2. **Zero Biaya API saat Pembeli Mencoba 3D & Kalkulator**: AI hanya dipanggil saat admin mengunggah kain (1× per kain) atau jika pembeli sengaja menekan tab opsional Try-On. Putar 3D 360°, geser pola, kombinasi polos, dan cek meteran kain **100% berjalan lokal di browser pembeli (Rp 0 biaya API, 0ms latency!)**.
3. **Rule 04 Security & Privacy by Design**: Kunci `GEMINI_API_KEY` hanya dibaca di Next.js Server Route Handlers. Foto tubuh pengguna pada `/api/try-on` diproses langsung di memori dan **tidak pernah ditulis ke disk/database**.

---

## 2. Struktur Repositori Modular (Sesuai SDLC Best Practice Shean Michael)

```text
/home/faiz/hackaton/dflabs/
├── README.md                         # Checkpoint Hub
├── BRD.md                            # Business Requirements Document
├── SPEK.md                           # 3-Tier Spec (Rembug Dulu)
├── .env.example                      # Template environment (ZERO real secrets!)
├── .gitignore                        # Wajib ignore .env, .env.local, node_modules
├── docs/
│   ├── ARCHITECTURE-AND-ERD.md       # Dokumen ini (Arsitektur, ERD, 3D Contract, Cutting Math)
│   ├── API-AND-AI-SPEC.md            # Kontrak API, Prompt v1/v2, & 20-Case Eval Spec
│   └── WIREFRAMES-AND-UX.md          # Sistem Desain & Wireframe 4 Halaman
├── public/
│   ├── models/                       # 4 Model 3D UV-Clean (<1.5 MB/file)
│   │   ├── kemeja-panjang.glb
│   │   ├── kemeja-pendek.glb
│   │   ├── outer-modern.glb
│   │   └── tunik-dress.glb
│   └── samples/                      # 3 Foto & tekstur kain sampel bawaan (offline fallback)
├── prompts/                          # Prompt AI terversi (keterulangan bobot 15%!)
│   ├── v1/analyze-fabric.txt
│   ├── v2/analyze-fabric.txt
│   └── v2/try-on-garment.txt
├── evals/                            # Suite Evaluasi Kualitas AI (bobot 25%!)
│   ├── golden_dataset.json           # 20 kasus uji otomatis
│   ├── fixtures/                     # Foto uji (miring, gelap, blur, motif modern, dll.)
│   ├── run-eval.ts                   # Runner `npm run eval` (output tabel v1 vs v2)
│   └── reports/                      # Hasil tersimpan `eval-v1.json` & `eval-v2.json`
└── src/
    ├── app/
    │   ├── page.tsx                  # Landing & Galeri Sampel Wukirsari
    │   ├── unggah/page.tsx           # Layar 1: Studio 10 Detik + Pemeriksaan Admin
    │   ├── reka/[id]/page.tsx        # Layar 2: Pratinjau 3D 360° + Try-On + Cerita ID/EN
    │   ├── jahit/[id]/page.tsx       # Layar 3: Kalkulator Kain + Tech Pack + WA
    │   └── api/
    │       ├── fabrics/route.ts
    │       ├── fabrics/[id]/route.ts
    │       ├── fabrics/analyze/route.ts
    │       ├── try-on/route.ts
    │       └── orders/tech-pack/route.ts
    ├── core/                         # 100% PURE DETERMINISTIC LOGIC (Zero AI, Unit-Tested!)
    │   ├── types.ts                  # Kontrak TypeScript lintas Frontend & Backend
    │   ├── cutting-engine.ts         # Rumus kecukupan kain (cm), sanggit, & 3 opsi solusi
    │   ├── cutting-engine.test.ts    # Unit tests Vitest
    │   ├── perspective-dewarp.ts     # Homography transform 4-titik → tekstur 1024x1024
    │   └── wa-formatter.ts           # Generator pesan WA santun (ID & Jawa Krama Halus)
    ├── ai/                           # Gemini Client + Guardrails + Schema Validator (Zod)
    │   ├── gemini-client.ts
    │   ├── analyze-fabric.ts
    │   ├── try-on.ts
    │   └── guardrails.ts             # Anti-halusinasi pakem, anti-Ngoko kasar, blur gate
    ├── three/                        # 3D Engine (React Three Fiber)
    │   ├── GarmentCanvas.tsx         # Stage 3D + pencahayaan + OrbitControls + snapshot API
    │   ├── GarmentMesh.tsx           # Loader 4 .glb + UV offset/scale/sanggit + combo polos
    │   └── model-registry.ts         # Metadata 4 model & slot material
    ├── features/                     # Komponen UI per layar (upload / reka / jahit)
    └── data/
        ├── sample-fabrics.ts         # 3 kain sampel anonim siap demo offline
        └── sample-partners.ts        # Kelompok PBTG & 3 penjahit mitra sampel (NO PII!)
```

---

## 3. Entity Relationship Diagram (ERD) & Kamus Data

> **Catatan Privasi (Rule 04)**: Seluruh entitas kelompok pembatik (`ARTISAN_GROUP`) dan penjahit mitra (`TAILOR_PARTNER`) pada MVP menggunakan **kode & nama sampel teranonimkan** (contoh: `PBTG-KK-01`, `PENJAHIT-WKR-01`), **tanpa NIK, alamat rumah pribadi, atau nomor HP pribadi warga nyata**.

```mermaid
erDiagram
    ARTISAN_GROUP ||--o{ FABRIC_ITEM : "menghasilkan"
    FABRIC_ITEM ||--o{ TAILOR_ORDER_SPEC : "dipesan_jahit"
    TAILOR_PARTNER ||--o{ TAILOR_ORDER_SPEC : "menerima_tech_pack"
    FABRIC_ITEM ||--o{ QR_SCAN_EVENT : "mencatat_minat"

    ARTISAN_GROUP {
        string id PK "cth: grp_karang_kulon_a"
        string code "cth: PBTG-KK-01"
        string display_name "cth: Kelompok Batik Sampel A"
        string dusun "Karang Kulon | Giriloyo | Cengkehan"
        string wa_demo_target "Nomor demo teranonimkan / placeholder"
    }

    FABRIC_ITEM {
        string id PK "cth: kain_wkr_001"
        string group_id FK
        string code "cth: WKR-2026-001"
        string motif_name "Nama motif yang disetujui pembatik"
        string motif_status "confirmed | needs_artisan_confirmation"
        float ai_motif_confidence "0.0 - 1.0 (gate >= 0.85)"
        int length_cm "Default: 225 (rentang 150-350)"
        int width_cm "Default: 115 (rentang 90-150)"
        int price_idr "cth: 750000"
        string dye_type "alam | sintetis"
        string process_duration_label "cth: ±4-6 minggu tulis tangan"
        string original_image_url "Foto mentah dari HP galeri"
        string texture_image_url "Hasil dewarp 1024x1024 bersih"
        json corners_norm "[[x1,y1],[x2,y2],[x3,y3],[x4,y4]]"
        json palette_hex "Array 4-5 kode hex warna dominan"
        text story_id "Kartu cerita Bahasa Indonesia"
        text story_en "Kartu cerita Bahasa Inggris"
        json recommended_models "cth: ['kemeja_panjang','outer_modern']"
        string publish_status "draft | published"
        int scan_count "Counter metrik pilot"
        datetime created_at
        datetime approved_at "Waktu admin klik Setujui (Step 04)"
    }

    TAILOR_PARTNER {
        string id PK "cth: tlr_wkr_01"
        string code "cth: PENJAHIT-WKR-01"
        string display_name "cth: Penjahit Mitra Wukirsari #01"
        string specialty "Kemeja Sanggit | Outer & Tunik | Kebaya"
        int est_days "cth: 5-7 hari kerja"
        int est_fee_min_idr "cth: 150000"
        int est_fee_max_idr "cth: 300000"
        boolean supports_sanggit "true | false"
    }

    TAILOR_ORDER_SPEC {
        string id PK "cth: ord_20261208_001"
        string fabric_id FK
        string tailor_id FK
        string model_type "kemeja_panjang | kemeja_pendek | outer_modern | tunik_dress"
        string size_mode "standard | custom"
        string size_code "S | M | L | XL | XXL | CUSTOM"
        json measurements_cm "{chest_cm, length_cm, sleeve_cm}"
        float uv_offset_x "-0.5 s/d 0.5"
        float uv_offset_y "-0.5 s/d 0.5"
        float uv_scale "0.5 s/d 2.0"
        boolean sanggit_enabled "true | false"
        boolean combo_solid_enabled "true | false"
        string combo_color_hex "cth: #1C1917"
        string cutting_status "cukup | pas | kurang"
        int required_cm "Hasil rumus deterministik"
        int available_cm "Sama dengan FABRIC_ITEM.length_cm"
        int delta_cm "available_cm - required_cm"
        string wa_language "id | jv_krama"
        text wa_message_preview "Draft pesan WA santun"
        datetime created_at
    }

    QR_SCAN_EVENT {
        string id PK
        string fabric_id FK
        string source "qr_gallery | wa_link | direct"
        datetime scanned_at
    }
```

### Strategi Storage MVP (Cepat, Andal, & Siap Offline)
- **Adapter Pattern (`src/lib/storage.ts`)**:
  - **Default MVP (Local / Hackathon Demo)**: Menyimpan data JSON ke `data/runtime-fabrics.json` (dev) + fallback in-memory & `localStorage` saat deploy serverless tanpa DB eksternal, dilengkapi **3 kain sampel bawaan** (`public/samples/`) agar `/reka` dan `/jahit` **selalu hidup 100%** bahkan pada cold-start Vercel!
  - **Upgrade Mudah**: Cukup isi `BLOB_READ_WRITE_TOKEN` (Vercel Blob) atau `SUPABASE_URL` di `.env` tanpa mengubah 1 baris pun komponen UI.

---

## 4. Spesifikasi Mesin Hitung Deterministik (`src/core/cutting-engine.ts`)

**ATURAN KERAS: 0% AI/LLM dalam seluruh perhitungan meteran kain!**
Semua angka mengacu pada standar konveksi kain batik lebar `110–115 cm` (dengan koreksi otomatis jika lebar kain `< 110 cm` ditambah `+15 cm`).

### Tabel Kebutuhan Dasar Panjang Kain (`base_cm` untuk lebar `115 cm`, non-*sanggit*, full batik)

| Model Baju (`model_type`) | `S` | `M` | `L` | `XL` | `XXL` | Tambahan *Sanggit* (`+cm`) | Penghematan Kombinasi Polos (`-cm`)* |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`kemeja_panjang`** (Kemeja Lengan Panjang) | `190` | `200` | `215` | `230` | `245` | **`+25 cm`** | **`-45 cm`** *(lengan & kerah polos)* |
| **`kemeja_pendek`** (Kemeja Lengan Pendek) | `165` | `175` | `185` | `200` | `215` | **`+20 cm`** | **`-25 cm`** *(kerah & list lengan polos)* |
| **`outer_modern`** (Outer / Kimono Gen Z) | `175` | `185` | `195` | `210` | `225` | **`+15 cm`** | **`-35 cm`** *(lengan & bisban polos)* |
| **`tunik_dress`** (Tunik / Dress Modern) | `205` | `215` | `225` | `240` | `255` | **`+25 cm`** | **`-40 cm`** *(lengan & panel bawah/kerah polos)* |

*\*Catatan: `custom_measurements` menghitung ukuran efektif berbasis `chest_cm` (≤96=S, ≤104=M, ≤112=L, ≤120=XL, >120=XXL) ditambah koreksi langsung jika `length_cm > 74` (+selisih × 2) atau `sleeve_cm > 62` (+selisih).*

### Rumus Deterministik & Aturan Lampu Lalu Lintas
```ts
const widthCorrectionCm = fabricWidthCm < 110 ? 15 : 0;
const sanggitExtraCm = sanggitEnabled ? SANGGIT_EXTRA[modelType] : 0;
const comboSavingCm = comboSolidEnabled ? COMBO_SAVING[modelType] : 0;
const requiredCm = baseCm + customExtraCm + widthCorrectionCm + sanggitExtraCm - comboSavingCm;
const deltaCm = fabricLengthCm - requiredCm;

// Threshold Tegas:
// deltaCm >= 15      → 🟢 'cukup'  ("CUKUP AMAN — sisa ±{deltaCm} cm bisa untuk saku/pouch")
// 0 <= deltaCm < 15  → 🟡 'pas'    ("PAS / MEPEK — toleransi potong sangat ketat")
// deltaCm < 0        → 🔴 'kurang' ("TIDAK CUKUP 1 LEMBAR — kurang {Math.abs(deltaCm)} cm!")
```

### Bukti Uji Batas Nyata (Contoh Kasus Kritis Wukirsari `225 × 115 cm`)
- `Kemeja Pendek L` + *Sanggit* → `185 + 20 = 205 cm` vs `225 cm` → `delta = +20 cm` → **🟢 CUKUP AMAN**.
- `Kemeja Panjang XL` + *Sanggit* → `230 + 25 = 255 cm` vs `225 cm` → `delta = -30 cm` → **🔴 TIDAK CUKUP 1 LEMBAR!**
  - Jika pembeli klik solusi **"Aktifkan Kombinasi Lengan Polos"**: `255 - 45 = 210 cm` vs `225 cm` → `delta = +15 cm` → langsung berubah **🟢 CUKUP AMAN** dan model 3D langsung berganti lengan polos!

---

## 5. Kontrak Aset 3D — 4 Model `.glb` UV-Clean (`public/models/`)

Karena tim memilih membangun **4 model baju sekaligus sejak awal**, semua file `.glb` WAJIB mengikuti **Kontrak Material & UV** yang identik agar 1 komponen `<GarmentMesh />` bisa mengendalikan semuanya tanpa *hardcode*:

| File `.glb` | Target Polycount | Target Ukuran | Nama Material Wajib di dalam `.glb` |
| :--- | :---: | :---: | :--- |
| `kemeja-panjang.glb` | `8k – 20k tris` | `< 1.5 MB` | `mat_batik_body`, `mat_batik_sleeves`, `mat_batik_collar_cuff`, `mat_trim` |
| `kemeja-pendek.glb` | `8k – 18k tris` | `< 1.2 MB` | `mat_batik_body`, `mat_batik_sleeves`, `mat_batik_collar_cuff`, `mat_trim` |
| `outer-modern.glb` | `8k – 18k tris` | `< 1.2 MB` | `mat_batik_body`, `mat_batik_sleeves`, `mat_batik_collar_cuff`, `mat_trim` |
| `tunik-dress.glb` | `10k – 22k tris` | `< 1.5 MB` | `mat_batik_body`, `mat_batik_sleeves`, `mat_batik_collar_cuff`, `mat_trim` |

### Aturan UV Mapping & Shader/Material Control (`src/three/GarmentMesh.tsx`)
1. **Arah Serat Kain (*Grainline*)**: Seluruh pulau UV pada `mat_batik_body` dan `mat_batik_sleeves` harus menghadap **tegak lurus (0° / vertikal)** dengan kepadatan texel seragam (*uniform texel density*) agar motif parang/floral tidak miring atau melar.
2. **Kontrol Geser Motif & Skala**:
   - Menggunakan `THREE.Texture` (`wrapS = RepeatWrapping`, `wrapT = RepeatWrapping`, `colorSpace = SRGBColorSpace`, `anisotropy = 8`) yang `offset.set(uvOffsetX, uvOffsetY)` dan `repeat.set(uvScale, uvScale)`-nya berubah *real-time* saat slider digeser.
3. **Simulasi *Sanggit* (Simetri Kancing Depan)**:
   - Panel depan kiri dan kanan di-UV mirror/aligned pada garis kancing tengah (`u = 0.5`), sehingga saat `sanggit_enabled = true`, offset UV diselaraskan simetris (`MirroredRepeatWrapping` / aligned seam), sedangkan saat `false`, panel kanan bergeser offset natural (+0.18) untuk menunjukkan perbedaan visual nyata antara jahitan *sanggit* vs biasa!
4. **Toggle Kombinasi Polos**:
   - Saat `combo_solid_enabled = true`, material `mat_batik_sleeves` dan `mat_batik_collar_cuff` diganti ke `MeshStandardMaterial({ color: comboColorHex, roughness: 0.85, metalness: 0.0 })` (pilihan warna sogan tua `#3A2318`, hitam arang `#1C1917`, indigo `#1E3A5F`, atau krem mori `#EAE2D3`).
5. **Snapshot 3D untuk *Tech Pack Mini***:
   - Canvas dipasang `gl={{ preserveDrawingBuffer: true }}` sehingga tombol "Buat *Tech Pack*" dapat langsung mengambil gambar `canvas.toDataURL('image/png')` sudut depan & belakang (rotasi otomatis `0°` → capture → `180°` → capture → kembalikan kamera!).

### Cara Pembuatan 4 `.glb` Cepat & Bersih (Hari 1–2)
- Kita buat langsung lewat **Blender (Python script / Blender MCP)** atau adaptasi mesh baju berlisensi **CC0** lalu **re-UV + assign 4 slot material standar + ekspor glTF Binary (`.glb` + Draco compression)** + verifikasi visual pakai tekstur kotak-kotak (*UV checkerboard*) dan tekstur batik nyata sebelum masuk ke Three.js!

---

## 6. Pembagian Tugas Paralel Tim (2 Orang — Nol Konflik Merge!)

| Jalur Kerja | Fokus File / Folder | Target Checkpoint #1 (Kamis 09:00) | Target Checkpoint #2 (Sabtu 10:30) |
| :--- | :--- | :--- | :--- |
| **Developer A — 3D Engine, UI & Aset Visual** | `public/models/*`, `src/three/*`, `src/core/perspective-dewarp.ts`, `src/features/reka/*`, `src/features/jahit/*`, `src/app/*` | 4 model `.glb` UV-clean jalan di `/reka/[id]`, kontrol putar/geser/kombinasi polos lancar, UI `/unggah` & `/jahit` tersambung. | Snapshot depan-belakang *Tech Pack*, QR tag cetak rapi, tes 60fps di HP Android 4G, video backup demo HD. |
| **Developer B — AI Gemini Pipeline, Cutting Math & Eval Suite** | `src/core/cutting-engine.ts`, `src/core/wa-formatter.ts`, `src/ai/*`, `src/app/api/*`, `prompts/*`, `evals/*` | API `/analyze` (Gemini Vision + guardrail pakem) & `/fabrics` jalan; unit test kalkulator `100%` lulus; Eval `v1` mulai jalan. | Fitur opsional `/api/try-on` ephemeral; Eval **`v1 → v2` (20 kasus uji)** tuntas & terdokumentasi; audit keamanan `.env` & Zero PII. |
