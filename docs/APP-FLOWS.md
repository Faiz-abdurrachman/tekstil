# APP FLOWS — Struktur, Orkestrasi Fungsi & Diagram Proses `SANGGIT`

> **Sumber kebenaran**: kode pada `main` (merge PR #1, commit `88b4217`).
> Dokumen ini menggambarkan **implementasi yang ada sekarang**, bukan rencana. Untuk status risiko & gap, lihat [`../status.md`](../status.md). Dokumen rancangan historis ada di `ARCHITECTURE-AND-ERD.md`, `API-AND-AI-SPEC.md`, dan `TELEGRAM-INTEGRATION-SPEC.md`.

---

## 1. Topologi Runtime

Aplikasi adalah **satu repo Next.js fullstack** (App Router) dengan empat runtime yang berbeda:

```mermaid
flowchart LR
    subgraph Browser["Browser pembeli/admin (mobile-first)"]
        P["Next.js pages<br/>/ · /unggah · /reka/[id] · /jahit/[id] · /pasar/[id]"]
        R3F["React Three Fiber<br/>Three.js WebGL + GLB"]
        LOCAL["LocalStorage cache<br/>+ client canvas compose"]
    end

    subgraph Next["Next.js server (Node runtime)"]
        API["Route Handlers /api/*"]
        CORE["core/*<br/>cutting-engine · marketing-templates · wa-formatter"]
        AILIB["ai/*<br/>analyze · try-on · vton · guardrails · tracer"]
        TGLIB["telegram/*<br/>handler · caption-parser · draft-store"]
    end

    subgraph BotProc["Bot process (lokal) / webhook (Vercel)"]
        BOT["scripts/telegram-bot-polling.ts<br/>atau POST /api/telegram/webhook"]
    end

    subgraph Ext["Layanan eksternal"]
        GEM["Google Gemini<br/>(vision · image-gen)"]
        FAL["fal.ai<br/>(FASHN · Kolors)"]
        HF["HuggingFace Gradio<br/>(IDM-VTON · Leffa · OOTD)"]
        TG["Telegram Bot API"]
        BLOB["Vercel Blob<br/>(opsional)"]
        WA["WhatsApp deep link<br/>(wa.me)"]
    end

    P --> API
    R3F --> P
    LOCAL --> P
    API --> CORE
    API --> AILIB
    API --> TGLIB
    API --> GEM
    API --> FAL
    API --> HF
    API --> BLOB
    API --> WA
    BOT --> TGLIB
    TGLIB --> TG
    BOT --> GEM
```

**Catatan penting runtime:**

- **Bot Telegram punya dua mode** yang berbagi handler yang sama: `pnpm bot:telegram` (long-polling lokal, tanpa ngrok) dan webhook Vercel. Mode polling berjalan sebagai **proses terpisah** dari server Next.js.
- Semua pemanggilan AI **server-side**. Browser tidak pernah memegang API key.
- Preview 3D dan kalkulator berjalan **100% di browser** (biaya API Rp 0).
- Vercel Blob bersifat **opsional**; tanpa token, data kustom hanya hidup di file `/tmp` instance + localStorage perangkat pengunggah.

---

## 2. Peta Modul

| Direktori | Peran | File kunci |
|---|---|---|
| `src/app` | Halaman App Router & route handler | `unggah/page.tsx`, `reka/[id]`, `jahit/[id]`, `pasar/[id]`, `api/**` |
| `src/features` | Komponen klien per layar | `reka/RekaClient.tsx`, `jahit/JahitClient.tsx`, `pasar/PasarClient.tsx` |
| `src/core` | Logika deterministik murni (0% AI) | `cutting-engine.ts`, `marketing-templates.ts`, `wa-formatter.ts`, `perspective-dewarp.ts`, `types.ts` |
| `src/ai` | Semua pemanggilan AI + guardrail + observability | `analyze-fabric.ts`, `guardrails.ts`, `try-on.ts`, `vton-neural.ts`, `observability.ts`, `pricing.ts`, `prompt-fallbacks.ts` |
| `src/telegram` | Bot API wrapper & orkestrasi chat | `bot-handler.ts`, `caption-parser.ts`, `draft-store.ts`, `update-dedup.ts`, `telegram-api.ts` |
| `src/three` | Engine 3D | `GarmentCanvas.tsx`, `GarmentMesh.tsx`, `model-registry.ts` |
| `src/lib` | Utilitas lintas layer | `storage.ts`, `security.ts`, `rate-limit.ts`, `error-guide.ts`, `client-fabric-cache.ts`, `image-resize.ts`, `app-url.ts` |
| `src/data` | Data sampel & konstanta | `sample-fabrics.ts`, `sample-partners.ts` |
| `prompts` | Prompt terversi | `v1/analyze-fabric.txt`, `v2/analyze-fabric.txt`, `v2/try-on-garment.txt`, `v1/clean-scene.txt` |
| `evals` | Suite evaluasi 20 kasus | `run-eval.ts`, `golden_dataset.json`, `reports/` |
| `scripts` | Proses operasional | `telegram-bot-polling.ts`, `build_garments.py` |

---

## 3. Entry Point

### Halaman

| Route | Jenis | Fungsi masuk | Data |
|---|---|---|---|
| `/` | Server (dynamic) | `HomePage` → `listAllFabrics()` | Galeri sampel + kustom |
| `/unggah` | Client | `UnggahPage` (`runAnalysis`, `handleApproveAndPublish`) | Upload → AI → publish |
| `/reka/[id]` | Server + client | `RekaPage` → `getFabricById` → `FabricRouteLoader` → `RekaClient` | 3D + Try-On |
| `/jahit/[id]` | Server + client | `JahitPage` → `FabricRouteLoader` → `JahitClient` | Kalkulator + tech pack |
| `/pasar/[id]` | Server + client | `PasarPage` → `FabricRouteLoader` → `PasarClient` | Kit jualan |
| `/studi-kasus`, `/presentasi` | Server/static | — | Materi studi kasus & deck |

### API

| Route | Method | Rate limit | Trace | Orkestrasi |
|---|---|---|---|---|
| `/api/fabrics` | GET / POST | POST 20/mnt | — | `listAllFabrics` / `saveFabric` |
| `/api/fabrics/[id]` | GET | — | — | `getFabricById`, `incrementFabricScan` bila `?src=` |
| `/api/fabrics/analyze` | POST | 10/mnt | ✅ `web` | `analyzeFabricWithGemini` |
| `/api/try-on` | POST | 10/mnt | ✅ `web` | `runEphemeralTryOn` |
| `/api/marketing/clean` | POST | 6/mnt | ✅ `web` | Gemini image-gen |
| `/api/orders/tech-pack` | POST | — | — | `calculateFabricCutting` + `formatTailorWaMessage` (WA deep link) |
| `/api/telegram/send-tech-pack` | POST | 10/mnt | — | Kirim tech pack ke chat penjahit / share link |
| `/api/telegram/webhook` | POST | — | ✅ `telegram` | `handleTelegramUpdate` |
| `/api/telegram/status` | GET | — | — | Boolean konfigurasi |
| `/api/health` | GET | — | — | Diagnostik boolean |
| `/api/traces` | GET | — | — | `getRecentSpans` + `summarizeSpans` |

### Bot Telegram

Entry: `handleTelegramUpdate(update)` → dedup `update_id` → `runInTrace("telegram")` → `handleTelegramUpdateInner`.

| Input | Fungsi |
|---|---|
| `message.photo` | `handlePhotoUpload` (Flow B) |
| `/start` `/help` `/bantuan` | `handleHelpCommand` |
| `/katalog` | `handleKatalogCommand` |
| `/cek ...` | `handleCekCommand` → `calculateFabricCutting` |
| `/stat` `/status` | `handleStatCommand` → `summarizeSpans` |
| `/kit <kode>` | `handleKitCommand` → `sendKitMenu` |
| `callback_query` | `handleCallback` (lihat tabel callback) |

---

## 4. Flow A — Unggah Kain via Web (`/unggah`)

```mermaid
sequenceDiagram
    autonumber
    participant U as Admin (browser)
    participant W as UnggahPage
    participant A as POST /api/fabrics/analyze
    participant G as Gemini Vision
    participant D as perspective-dewarp (browser)
    participant F as POST /api/fabrics
    participant S as storage.ts

    U->>W: Pilih foto + dimensi/harga/pewarna
    W->>W: compressImageFileToDataUrl (≤1280px)
    W->>A: image_base64 + metadata
    A->>A: rate limit 10/mnt
    A->>G: generateContent (prompt v2 + schema)
    G-->>A: JSON (kualitas, corners, cerita ID/EN)
    A->>A: applyFabricGuardrails
    A-->>W: hasil / error_code
    alt foto ditolak
        W-->>U: SystemAlertCard + opsi "Lanjutkan Tanpa AI"
        opt fallback manual
            W->>D: dewarp dengan corners default
            D-->>W: tekstur 768px
        end
    else lolos
        W->>D: dewarpFabricImageInBrowser(corners_norm, 768)
        D-->>W: tekstur bersih
    end
    U->>W: Review & edit (nama motif, cerita)
    W->>F: POST data kain + gambar
    F->>S: saveFabric (Blob bila aktif, lalu local/memory)
    F-->>W: fabric + share_url + qr_payload
    W->>W: QRCode.toDataURL + saveClientFabric(localStorage)
    W-->>U: Layar terbit + unduh QR
```

**Rantai fungsi utama**

| Tahap | Fungsi | File |
|---|---|---|
| Kompresi klien | `compressImageFileToDataUrl` | `src/lib/image-resize.ts:5` |
| Analisis | `analyzeFabricWithGemini` → loop model chain → `applyFabricGuardrails` | `src/ai/analyze-fabric.ts:142`, `src/ai/guardrails.ts:101` |
| Prompt | `loadFabricPrompt("v2")` (fallback tertanam) | `src/ai/prompt-fallbacks.ts:109` |
| Dewarp | `dewarpFabricImageInBrowser` | `src/core/perspective-dewarp.ts` |
| Simpan | `saveFabric` | `src/lib/storage.ts:161` |
| Cache klien | `saveClientFabric` | `src/lib/client-fabric-cache.ts:6` |

**Fallback**: setiap kegagalan analisis menawarkan *“Lanjutkan Foto Ini (Tanpa AI)”* (kecuali error yang memang harus foto ulang: blur/gelap/bukan kain/invalid payload). Jalur manual memakai 4 titik sudut default dan cerita generik.

---

## 5. Flow B — Unggah Kain via Telegram

```mermaid
flowchart TD
    T["update masuk"] --> DEDUP{"klaim update_id?"}
    DEDUP -->|sudah| X["abaikan (return)"]
    DEDUP -->|baru| TR["runInTrace telegram"]
    TR --> CMD{"jenis pesan"}
    CMD -->|foto| HP["handlePhotoUpload"]
    CMD -->|/kit| KIT["handleKitCommand"]
    CMD -->|/cek| CEK["handleCekCommand"]
    CMD -->|/stat| STAT["handleStatCommand"]
    CMD -->|callback| CB["handleCallback"]

    HP --> ADM{"admin diizinkan?"}
    ADM -->|tidak| REJ["balas: khusus admin"]
    ADM -->|ya| DL["tgDownloadPhotoAsDataUrl"]
    DL --> PARSE["parseFabricCaption"]
    PARSE --> AN["analyzeFabricWithGemini (try/catch)"]
    AN -->|gagal| ERR["balas: AI sibuk + arahkan /unggah"]
    AN -->|ditolak| TIPS["balas tips foto ulang"]
    AN -->|lolos| DRAFT["putDraft + ringkasan review"]
    DRAFT --> BTN{"tombol admin"}
    BTN -->|approve| PUB["saveFabric + QR + tombol Kit"]
    BTN -->|edit/dim/cancel| DRAFT
    BTN -->|kit| KIT
```

**Tabel callback `handleCallback`**

| Callback | Efek | Guard |
|---|---|---|
| `approve:<draftId>` | Bangun `FabricItem`, `saveFabric`, kirim QR + tombol kit | Admin + pemilik draft |
| `edit:<draftId>` | Set `awaiting_edit`, balas pesan edit | Admin + pemilik draft |
| `dim:<len>:<draftId>` | Ubah panjang kain (120–400) | Admin + pemilik draft |
| `cancel:<draftId>` | Hapus draft | Admin + pemilik draft |
| `kit:<fabricId>` | Buka menu kit | Admin |
| `kit_ig` / `kit_story` / `kit_shopee` / `kit_all` | Kirim caption deterministik | Admin |
| `kit_3d` / `kit_page` | Kirim tautan `/reka` / `/pasar` | Admin |
| `order_ok:<code>` / `order_check:<code>` | Balasan konfirmasi penjahit | **Tanpa guard admin** (sebelum gate) |

**Catatan implementasi penting**

- Draf disimpan **satu per chat**, TTL 30 menit (`src/telegram/draft-store.ts`).
- Jalur Telegram **tidak melakukan dewarp**: `original_image_url` dan `texture_image_url` sama-sama memakai gambar yang diunduh (`src/telegram/bot-handler.ts:492–515`). Berbeda dari Flow A.
- Callback `approve` selalu menulis `motif_status: "confirmed"` (`bot-handler.ts:502–504`), termasuk saat draf semula `needs_artisan_confirmation`.
- Webhook selalu membalas `200` setelah autentikasi; dedup mencegah update diproses dua kali (`src/app/api/telegram/webhook/route.ts:32–42`).

---

## 6. Flow C — Galeri → Pratinjau 3D → Handoff ke Jahit

```mermaid
flowchart LR
    HOME["/ (galeri)"] -->|pilih kain| REKA["/reka/[id]"]
    HOME -->|"listAllFabrics"| STORE[("storage")]
    REKA -->|"getFabricById"| STORE
    REKA --> LOADER["FabricRouteLoader"]
    LOADER -->|server null| CACHE["localStorage cache"]
    LOADER -->|masih null| RETRY["GET /api/fabrics/:id (1x retry)"]
    LOADER --> VIEW["RekaClient"]
    VIEW --> CANVAS["GarmentCanvas + GarmentMesh<br/>4 GLB, UV offset/scale, sanggit, combo"]
    VIEW --> CONFIG["RekaConfig state"]
    CONFIG -->|"URL params"| JAHIT["/jahit/[id]?model&fit&ox&oy&sc&sg&cb&cc"]
```

- Konfigurasi 3D (model, fit, offset motif, skala, sanggit, kombinasi polos + warna) diteruskan sebagai query string ke `/jahit/[id]` (`src/features/reka/RekaClient.tsx:117–129`).
- Snapshot 3D (transparan/studio) diambil dari handles canvas (`captureCurrent`, `captureStudioJpeg`) untuk dipakai Try-On dan tech pack.
- Loader mencoba 1× fetch ulang ±800 ms sebelum menampilkan “kain belum ditemukan” (`src/components/FabricRouteLoader.tsx:24–61`).

---

## 7. Flow D — Virtual Try-On (3 Tier + Fallback Browser)

```mermaid
flowchart TD
    B["RekaClient: pilih foto badan"] --> C["kompres 1280px + ambil snap 3D"]
    C --> API["POST /api/try-on"]
    API --> RL["rate limit 10/mnt"]
    RL --> RUN["runEphemeralTryOn"]
    RUN --> RES{"tekstur kain tersedia?"}
    RES -->|tidak| T2
    RES -->|ya| T1A["Tier 1A runNeuralVton<br/>fal (bila FAL_KEY) → HF"]
    T1A -->|sukses| OK["hasil neural_vton"]
    T1A -->|gagal| T1B{"GEMINI ada & sisa budget < 38s?"}
    T1B -->|ya| IMG["Tier 1B Gemini image-gen<br/>model chain, timeout 11s"]
    IMG -->|sukses| OK2["hasil neural_image"]
    IMG -->|gagal| T2
    T1B -->|tidak| T2["Tier 2 runVisionPoseFitting<br/>deadline min(now+11s, start+53s)"]
    T2 --> LM["gemini.pose_fit landmarks"]
    LM -->|sukses| OK3["vision_pose_3d_fitting"]
    LM -->|gagal| DET["landmark deterministik (offline)"]
    DET --> OK4["overlay 3D server-side"]
    OK3 --> CLIENT["RekaClient komposit di browser"]
    OK4 --> CLIENT
    API -. gagal total .-> CLIENT2["compositeGarmentOnBody lokal"]
```

| Tier | Fungsi | Provider | Batas waktu |
|---|---|---|---|
| 1A | `runNeuralVton` → `callFalFashnV16` / `callFalKolors` / `callIdmVton` / `callLeffa` / `callOotDiffusion` | fal.ai, HuggingFace | deadline 44s (Vercel) / 75s (lokal); fal abort = sisa deadline −1,5s |
| 1B | Gemini image (`getTryOnModel`, `gemini-3.1-flash-image`) | Gemini | gate <38s, loop berhenti >40s, 11s per model |
| 2 | `runVisionPoseFitting` | Gemini vision | ≤ `started+53s`; fallback landmark deterministik |

Fallback klien: `compositeGarmentOnBody` (canvas browser) bila server gagal/timeout (`RekaClient.runLocalTryOnFallback`).

---

## 8. Flow E — Asisten Jualan (`/kit`, `/pasar`, Foto Clean AI)

```mermaid
flowchart TD
    PUB["Kain terbit (bot)"] --> BTN["tombol 🎨 Buat Kit Jualan"]
    KITCMD["/kit WKR-..."] --> RESOLVE["resolveFabricForKit"]
    BTN --> RESOLVE
    RESOLVE --> MENU["sendKitMenu (callback kit_*)"]
    MENU --> CAP["buildMarketingKit<br/>(0% AI, deterministik)"]
    CAP --> SEND["caption IG / Story / WA / Shopee"]
    MENU --> PAGE["tautan /pasar/[id]"]

    PAGE --> PLOAD["getFabricById → FabricRouteLoader(pasar)"]
    PLOAD --> PCLIENT["PasarClient"]
    PCLIENT --> CARD["kartu canvas: feed / story / shopee / pricetag"]
    CARD --> DL["unduh PNG (QR → /reka)"]
    PCLIENT --> CLEAN["POST /api/marketing/clean"]
    CLEAN --> RL["rate limit 6/mnt"]
    RL --> KEY{"GEMINI_API_KEY ada?"}
    KEY -->|tidak| E503["503 API_KEY_MISSING"]
    KEY -->|ya| TEX["resolveFabricTextureBase64"]
    TEX --> GEN["Gemini image-gen + prompt clean-scene"]
    GEN --> RESULT["data URL hasil"]
    RESULT --> GATE["UI: Asli vs Hasil<br/>konfirmasi manusia"]
    GATE -->|setuju| DL2["unduh hasil"]
```

| Komponen | Fungsi | Sifat |
|---|---|---|
| Caption | `buildMarketingKit` | Deterministik; nama pakem disamarkan bila belum dikonfirmasi |
| Kartu | `renderCard` (canvas 2D) | Memakai foto asli; **`drawCover` memotong/menskalakan** agar mengisi frame |
| QR kartu | `QRCode.toDataURL` (client) | Mengarah ke `/reka/[id]` |
| Foto Clean | `/api/marketing/clean` → Gemini image-gen | Dengan prompt “motif tidak boleh berubah”; verifikasi = mata manusia + tombol setuju |

---

## 9. Flow F — Kalkulator Jahit & Handoff Tech Pack

```mermaid
flowchart LR
    Q["/jahit/[id]?..."] --> J["JahitClient"]
    J --> CALC["calculateFabricCutting (client useMemo)"]
    CALC --> STATUS{"cukup / pas / kurang"}
    STATUS --> SUG["cutting.suggestions[]"]
    J --> WA["formatTailorWaMessage (ID / Jawa Krama)"]
    J --> PNG["canvas 1200×820 tech pack PNG"]
    J --> SEND["POST /api/telegram/send-tech-pack"]
    SEND --> TG["chat penjahit (bot) / share link fallback"]
    WA --> WALINK["wa.me deep link"]
```

- Rumus 100% deterministik di klien: `src/core/cutting-engine.ts` (konstanta di `:51–70`, klasifikasi `:80–84`).
- Tech pack PNG digambar langsung di canvas (`src/features/jahit/JahitClient.tsx:177–285`).
- `/api/orders/tech-pack` tersedia sebagai endpoint murni (WA deep link), tetapi **UI saat ini memakai** `/api/telegram/send-tech-pack` + preview WA lokal.

---

## 10. Flow G — Penyimpanan & Cache

```mermaid
flowchart TD
    GET["getFabricById(id)"] --> S{"sampel?"}
    S -->|ya| SAMP["SAMPLE_FABRICS (in-code)"]
    S -->|tidak| M{"memory / local file?"}
    M -->|ya| MEM["data/runtime-fabrics.json<br/>(Vercel: /tmp)"]
    M -->|tidak| B{"BLOB_READ_WRITE_TOKEN?"}
    B -->|ya| BLOB["Vercel Blob<br/>fabrics/items/:id.json"]
    B -->|tidak| NF["null → halaman tidak ditemukan"]
    SAVE["saveFabric(item)"] --> UP{"gambar data URL & Blob aktif?"}
    UP -->|ya| IMG["upload gambar ke Blob"]
    UP -->|tidak| SKIP["pertahankan data URL/path"]
    IMG --> PUT["put item JSON ke Blob"]
    PUT --> LOC["write local file + memory (cap 50)"]
    SKIP --> LOC
```

- `listAllFabrics` menggabungkan **Blob → local/memory → sampel**, sampel selalu tersedia (offline-capable).
- Tanpa Blob, kain terbit dari perangkat A tidak dikenal perangkat B (hanya localStorage A + memori instance). Ini adalah ketergantungan demo QR.
- `incrementFabricScan` hanya dipanggil oleh `GET /api/fabrics/[id]` bila `src=qr_gallery|wa_link`; **kunjungan `/reka` tidak menghitung scan**.

---

## 11. Flow H — Observability (Trace AI)

```mermaid
flowchart LR
    subgraph Sumber
        U1["handleTelegramUpdate"] --> T1["runInTrace telegram"]
        U2["/api/fabrics/analyze"] --> T2["runInTrace web"]
        U3["/api/try-on"] --> T3["runInTrace web"]
        U4["/api/marketing/clean"] --> T4["runInTrace web"]
    end
    T1 & T2 & T3 & T4 --> REC["recordSpan / traceSpan<br/>AsyncLocalStorage"]
    REC --> BUF["ring buffer 400 span (per proses)"]
    REC --> JSONL["data/runtime-traces.jsonl<br/>(gitignored, efemeral di Vercel)"]
    BUF --> TR["GET /api/traces"]
    BUF --> STAT["bot /stat → summarizeSpans(24 jam)"]
```

| Span | Sumber | Atribut |
|---|---|---|
| `gemini.analyze_fabric` | per attempt model | model, attempt, tokens in/out, `est_cost_idr` |
| `gemini.pose_fit` | per model | model, tokens, biaya |
| `gemini.image_gen` | Tier 1B per model | model, tier, tokens, biaya |
| `gemini.clean_image` | Foto Clean per model | model, scene, tokens, biaya |
| `vton.<engine>` / `.retry` | per engine | engine, biaya fal flat |
| `tg.download_photo`, `bot.photo_upload` | bot | durasi/status |

**Batasan terverifikasi**: buffer & dedup bersifat per-instance; proses polling bot dan server Next.js **tidak berbagi** buffer; `/stat` hanya melihat span proses tempatnya berjalan.

---

## 12. Kontrol Lintas-Potong

| Kontrol | Lokasi | Catatan |
|---|---|---|
| Rate limit | `src/lib/rate-limit.ts` | In-memory, per-instance; 10/mnt analyze & try-on, 20/mnt create, 6/mnt clean, 10/mnt send-tech-pack |
| Dedup update | `src/telegram/update-dedup.ts` | Map in-memory 10 menit, maks 1.000 |
| Admin gate | `src/telegram/telegram-api.ts:58` | Terbuka bila `TELEGRAM_ALLOWED_ADMIN_IDS` kosong |
| Webhook auth | `src/app/api/telegram/webhook/route.ts:17–30` | Timing-safe; fail-closed di production |
| Validasi input | `src/lib/security.ts` | Data URL aman, path containment, regex ID |
| Guardrail AI | `src/ai/guardrails.ts` | Tolak blur/gelap/bukan kain; strip pakem tak terkonfirmasi |
| Prompt fallback | `src/ai/prompt-fallbacks.ts` | Cegah ENOENT fatal |
| Budget/deadline | `try-on.ts`, `vton-neural.ts` | Ceiling 53s; abort fal sesuai sisa waktu |
| Secret handling | `.env.example`, route status/health | Hanya boolean yang diekspos |

---

## 13. Matriks Fallback

| Kegagalan | Perilaku |
|---|---|
| Gemini gagal di web | UI menawarkan “Lanjutkan Foto Ini (Tanpa AI)” |
| Gemini gagal di bot | Balasan ramah + arahkan ke `/unggah` (tidak 500) |
| Webhook error | Tetap balas 200; dedup mencegah proses ganda |
| Tanpa `FAL_KEY` | Tier 1A memakai HF Gradio (antrean lebih flaky) |
| Try-On gagal total | Tier 2 pose fitting → landmark deterministik → komposit browser |
| Tanpa `GEMINI_API_KEY` | Analyzer memakai `buildLocalFallback`; Foto Clean membalas 503; kartu & caption tetap jalan |
| Tanpa `BLOB_READ_WRITE_TOKEN` | Data kustom hanya lokal; QR lintas perangkat berisiko |
| Prompt file hilang | Fallback prompt tertanam |
| Blob hiccup di `/reka` | 1× retry fetch, lalu layar “kain belum ditemukan” |
