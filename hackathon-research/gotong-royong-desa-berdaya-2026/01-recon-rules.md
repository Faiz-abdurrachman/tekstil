# Stage 1: Forensic Recon — Rules, Judging Criteria, Schedule & Discovered Signals

> **Event**: Free Workshop & Mini Hackathon — **Gotong Royong Desa Berdaya 2026**
> **Tagline**: *"Pemanfaatan AI untuk Solusi Praktis bagi Masyarakat Desa"*
> **Dates**: **Selasa 8 Des 2026** (Day 1: Discover Day) · **Kamis 10 Des 2026** (Day 2: Build Day) · **Sabtu 12 Des 2026** (Day 3: Demo Day)
> **Venue**: **Garuda Spark Innovation Hub — Yogyakarta**, Ruang Rapat Lantai 2, Gedung Transformasi Digital, STMM Yogyakarta ([Google Maps](https://maps.app.goo.gl/zDpywyYkEJHLrCEd7))
> **Prize Pool**: **Rp 6.000.000** untuk **2 Kategori Pemenang** (+ Bersertifikat, **Free akses API**, **AI Mentor**)

---

## 1. Primary Sources Audited (100% Visual Slide-by-Slide Verification)

| Source | Type | Slides / Pages Audited | Local Artifact |
| :--- | :--- | :---: | :--- |
| [Competition Rules (`Dgmlyf4Er1u`)](https://www.instagram.com/p/Dgmlyf4Er1u/) | IG Carousel (`@dflabs_`, 6 Des 2026) | **5 / 5 slides** | `assets/ig/Dgmlyf4Er1u/slide_01..05.jpg` |
| [Judging Criteria (`DgpRcuYEp-m`)](https://www.instagram.com/p/DgpRcuYEp-m/) | IG Carousel (`@dflabs_`, 7 Des 2026) | **4 / 4 slides** | `assets/ig/DgpRcuYEp-m/slide_01..04.jpg` |
| [Main Announcement Poster (`Dgh3AsOojRd`)](https://www.instagram.com/p/Dgh3AsOojRd/) | IG Collab Post (`@dflabs_` × `@bpdhipmi_diy`, 4 Des 2026) | **1 / 1 slide** | `assets/ig/Dgh3AsOojRd/slide_01.webp` |
| [Schedules Poster (`DgkH0yPkged`)](https://www.instagram.com/p/DgkH0yPkged/) | IG Post (`@dflabs_`, 5 Des 2026) | **1 / 1 slide** | `assets/ig/DgkH0yPkged/slide_01.jpg` |
| [Hackathon-Schedule.pdf](file:///home/faiz/hackaton/dflabs/Hackathon-Schedule.pdf) | Official Participant Rundown PDF | **1 / 1 page** | Workspace root |
| `https://dflabs.id/workshopdesaberdaya` | Registration Google Form | Full metadata & description | Closed (quota met) |
| `https://desa.dflabs.id` | Internal DF Labs × GSDI Tool Login Page | Public metadata inspected | **SMOKING GUN** (see §6) |
| `@dflabs_` & `@bpdhipmi_diy` Profiles | IG Profiles via Playwright + Embed Extractor | Top 12 posts each + bio + highlights | `assets/ig/` & `assets/ig_hipmi/` |

---

## 2. Slide-by-Slide Forensic Transcript

### Post A — Competition Rules (`Dgmlyf4Er1u`, 5/5 Slides)
- **Header Organizers (Slide 1)**: **DF Labs** | **GSDI (Gerakan Solidaritas Digital Indonesia)** | **Garuda Spark Innovation Hub — KOMDIGI**.
- **Slide 02 — `01 Peserta & Tim`**:
  - **20 Peserta** · **10 Tim** · **2 Orang per Tim** *(CRUCIAL: Hanya ada 10 tim total! Win rate 2 dari 10 tim = 20%, sangat tinggi jika eksekusi tajam!)*
  - Terbuka untuk umum; kuota terbatas 20 peserta berdasarkan urutan pendaftaran.
  - Pendaftaran bisa sendiri atau bersama partner (pendaftar solo dipasangkan pada Day 1).
  - **Wajib hadir pada ketiga pertemuan: 8, 10, dan 12 Desember 2026.**
  - Setiap peserta wajib membawa laptop masing-masing.
  - **Catatan penting**: *"Terbuka untuk semua latar belakang, dengan atau tanpa pengalaman programming."*
- **Slide 03 — `02 Submission`**:
  Setiap tim mengumpulkan **satu karya** yang terdiri dari:
  1. **Deskripsi singkat masalah, pengguna, dan konteks desa.**
  2. **Satu contoh solusi**: mock-up dengan simulasi penggunaan, output AI beserta workflow-nya, **atau working demo**.
  3. **Penjelasan cara kerja solusi.**
  4. **Deck maksimal 5 slide** dan ringkasan singkat. *(HARD CONSTRAINT: JANGAN lebih dari 5 slide!)*
  - **CATATAN WAJIB**: *"Konsep saja tidak cukup; tim perlu menunjukkan solusi yang dapat didemonstrasikan. Sebutkan bagian mana yang sudah diuji dan mana yang masih berupa simulasi. Deploy aplikasi tidak diwajibkan."*
- **Slide 04 — `03 Showcase`**:
  - **Slot per tim: 10 menit total = `5'` Pitch dan Demo + `5'` Tanya Jawab.**
  - Alur presentasi wajib: **`Masalah & pengguna` → `Solusi` → `Demo solusi`**.
  - **BACKUP**: Siapkan backup berupa **screenshot, PDF, atau rekaman singkat** untuk mengantisipasi kendala demo atau koneksi internet.
  - **KETERBATASAN**: *"Jika ada kendala mendasar, sampaikan keterbatasan dan asumsi solusi secara terbuka, tanpa mengklaim solusi siap di-deploy."*
- **Slide 05 — `04 Data & Pendaftaran` + Partner Footer**:
  - **DATA PRIBADI**: *"Data pribadi yang digunakan harus berupa data contoh atau data yang telah dianonimkan."*
  - **API KEY**: *"API key tidak boleh ditampilkan di deck, repository publik, galeri, maupun kode yang dapat diakses publik."*
  - **Collaborator (footer)**: **BPD HIPMI DIY**
  - **Community Partners (footer, 7 entitas)**:
    1. **Telkom AI Center of Excellence**
    2. **Ai Connect**
    3. **AFED (AI for Entrepreneur Development)**
    4. **B71 (An NUSX Venture Platform / BLOCK71)**
    5. **INNOVATION FACTORY**
    6. **JOGJA CODING HOUSE**
    7. **PC PMII SLEMAN** *(ditambahkan antara 4 Des → 5 Des!)*

---

### Post B — Judging Criteria (`DgpRcuYEp-m`, 4/4 Slides)

Total hadiah **Rp 6.000.000** dibagi untuk **2 Kategori Pemenang**:

#### Kategori 1: **Solusi Paling Relevan untuk Desa**
> Pertanyaan kunci juri: *"Apakah solusi menyasar kebutuhan pengguna yang tepat, dan realistis dipakai dalam kondisi desa?"*

| Kriteria | Bobot | Fokus Detail Resmi | Implikasi Strategis |
| :--- | :---: | :--- | :--- |
| **Pemahaman dan konfirmasi masalah** | **35%** | Tidak hanya asumsi — harus ada **konfirmasi masalah** nyata | Bobot terbesar! Wajib kutip data primer **BPS Podes 2024 / DIY-Magelang-Klaten** + serap/konfirmasi temuan langsung dari sesi *Membaca Desa* Thomas Tatag di Day 1 (dan/atau konfirmasi singkat ke praktisi/perangkat/warga desa di jeda Day 1→2!). |
| **Kesesuaian solusi dengan kebutuhan** | **30%** | Solusi tepat sasaran menjawab akar masalah, bukan fitur hiasan | Fokus 1 bottleneck kritis yang langsung terasa manfaatnya; hindari super-app serba ada. |
| **Kesesuaian dengan kondisi penggunaan nyata** | **20%** | **`PERANGKAT · KONEKSI · KETERAMPILAN · BAHASA`** | **GOLDMINE!** Wajib rancang untuk: HP Android murah/PWA/WA (**Perangkat**), tahan sinyal lemah/offline queue (**Koneksi**), 1-tap/suara/foto tanpa form rumit (**Keterampilan**), dan dukung **Bahasa Indonesia sehari-hari + Bahasa Jawa Ngoko/Krama** (**Bahasa**)! |
| **Kelayakan uji coba pertama** | **15%** | Bisa langsung dipilotkan di 1 desa/kalurahan tanpa anggaran miliaran | Sertakan rencana pilot 2–4 minggu di 1 kalurahan nyata (misal Sleman/Bantul/Klaten/Magelang) + keterbatasan jujur. |

#### Kategori 2: **Pemanfaatan AI Paling Tepat Guna**
> Pertanyaan kunci juri: *"Apakah AI jelas membantu tim membangun atau menjalankan solusi, dan bisakah bantuan itu dibuktikan?"*

| Kriteria | Bobot | Fokus Detail Resmi | Implikasi Strategis |
| :--- | :---: | :--- | :--- |
| **Ketepatan peran AI** | **30%** | AI dipakai di titik di mana software biasa/CRUD/Excel gagal | Tunjukkan *mengapa* input tak terstruktur (suara dialek Jawa, foto nota/dokumen tulis tangan, regulasi berlapis, verifikasi silang) bikin AI tidak tergantikan — sekaligus tunjukkan bagian mana yang sengaja **tidak** pakai AI (deterministik)! |
| **Bukti penggunaan AI** | **30%** | Bukti nyata AI bekerja dalam produk & proses build | Live working demo + tampilkan *trace/workflow* nyata (input mentah → proses AI → output terverifikasi) DAN dokumentasi *AI coding agent workflow* selama build. |
| **Pengecekan kualitas dan perbaikan** | **25%** | **Anti-AI-Slop!** Evaluasi, guardrail, validasi, iterasi perbaikan | **KEY DIFFERENTIATOR!** Tunjukkan mekanisme *quality check* otomatis + *human-in-the-loop* (schema validation, grounding check, test cases gagal → perbaikan prompt/rule, confidence flag & fallback jika ragu). |
| **Kejelasan dan keterulangan** | **15%** | Reproducible, alur jelas, tidak "hoki sekali jalan" | Prompt/pipeline terstruktur & terdokumentasi, deterministic fallback, dan hasil konsisten jika diuji ulang juri dengan input berbeda. |

> **Strategi Dual-Category**: Karena tim kita diisi developer pro, kita bisa membidik **dominasi di KEDUA kategori sekaligus** — punya fondasi riset desa + UX *Perangkat/Koneksi/Keterampilan/Bahasa* sekelas Juara Kategori 1, DAN arsitektur AI grounded + eval/quality-check + reproducible SDLC sekelas Juara Kategori 2!

---

### Post C & D — Main Poster (`Dgh3AsOojRd`) & Schedules (`DgkH0yPkged`)
- **Benefits tertulis di poster**: Bersertifikat, **Free akses API** *(cek di Day 1 API provider apa yang dibagikan panitia!)*, **AI Mentor**.
- **Jadwal non-berurutan (KEUNTUNGAN TAKTIS BESAR!)**:
  - **Day 1 — Selasa, 8 Des 2026 (08.30–16.00)**: *Discover Day* — Pembekalan konteks & peningkatan kapasitas.
  - **[JEDA PENUH — Rabu, 9 Des 2026]**: **24+ jam emas** buat konfirmasi lapangan/telepon/WA ke pelaku desa nyata + mulai build MVP + bangun benchmark/eval sebelum Checkpoint #1!
  - **Day 2 — Kamis, 10 Des 2026 (08.30–16.00)**: *Build Day* — Klinik mentoring & Build Sprint.
  - **[JEDA PENUH — Jumat, 11 Des 2026]**: **24+ jam emas** buat hardening SDLC, uji coba user desa asli (user testing nyata = poin mutlak di *"mana yang sudah diuji"*!), polish UI, rekam video backup, dan matangkan deck 5 slide!
  - **Day 3 — Sabtu, 12 Des 2026 (08.30–16.30)**: *Demo Day* — Pitch Your MVP, Checkpoint #2, Final Sprint, dan Panggung Karya (15.00–selesai).

---

## 3. Schedule & Checkpoint Breakdown (from `Hackathon-Schedule.pdf`)

| Hari & Waktu | Sesi | Pembicara | Sinyal Strategis & Aksi Tim |
| :--- | :--- | :--- | :--- |
| **Day 1** 08.30–09.00 | Registrasi & Pembukaan | Panitia | Cek akses Free API & apakah ada pengumuman daftar juri resmi + dataset dari GSDI. |
| **Day 1** 09.00–11.00 | **Membaca Desa** | **Thomas Tatag**, Koordinator GSDI | **WAJIB CATAT SEMUA!** Ini "kunci jawaban" resmi untuk bobot 35% *Pemahaman & konfirmasi masalah*. Ajukan pertanyaan tajam untuk validasi hipotesis masalah kita langsung ke Thomas Tatag! |
| **Day 1** 11.00–12.00 | Kick-off Hackathon | Panitia | Konfirmasi aturan final (repo, format submit, apakah boleh 1 tim hanya 2 orang resmi). |
| **Day 1** 13.00–14.00 | **AI Coding Agent** | **Noel Cahyanto**, Co-Founder & Chief Strategist DF Labs | Serap workflow/terminologi AI coding agent yang ia sukai untuk pembuktian Kategori 2. |
| **Day 1** 14.30–15.30 | **Vibe Coding: From Ideas to Prototype** | **Noel Cahyanto** | Catat standar kualitas prototipe yang ia harapkan (ingat essay DF Labs: *Deslopification*!). |
| **Day 2** 09.00–10.00 | **Hackathon Checkpoint #1** | Mentor/Panitia | Target: Problem terkonfirmasi (data Podes 2024 + validasi) + clickable/working prototype v0 + arsitektur AI clear! |
| **Day 2** 10.30–12.00 | **Software Development Lifecycle: Best Practice** | **Shean Michael**, Tech Lead DF Labs | Serap checklist SDLC beliau (testing, guardrails, env/secrets hygiene, modularitas) dan terapkan langsung ke repo! |
| **Day 2** 13.00–15.30 | Build Sprint I & II (Klinik Mentoring) | Mentor | Gunakan mentor untuk *stress-test* asumsi desa & cek potensi celah penilaian. |
| **Day 3** 09.00–10.00 | **Pitch Your MVP** | **Risang Panggalih**, Co-Founder & CTO DF Labs | Sesuaikan struktur 5 slide & narasi 5 menit tepat dengan framework yang diajarkan Risang! |
| **Day 3** 10.30–12.00 | **Hackathon Checkpoint #2** | Mentor/Panitia | Target: Working demo 100% stabil + video backup + draft 5 slide + eval log siap! |
| **Day 3** 13.00–14.30 | Final Sprint | Tim | Rehearsal stopwatch ketat (5:00 pitch+demo, zero stutter) + simulasi 5 menit Q&A. |
| **Day 3** 15.00–Selesai | **Panggung Karya: Showcase & Penjurian** | Juri | 10 tim × 10 menit ≈ ~2 jam. Juri akan lelah di paruh kedua → 60 detik pertama harus langsung menghantam dengan data nyata & demo konkret! |

---

## 4. Hard Anti-Disqualification & Compliance Traps

1. **Tim resmi = 2 orang per tim** (20 peserta / 10 tim). Pastikan kehadiran kedua anggota di ketiga hari (8, 10, 12 Des).
2. **Deck MAKSIMAL 5 slide** (+ ringkasan singkat). Jangan buat 12 slide!
3. **Wajib sebutkan jujur**: *"bagian mana yang sudah diuji dan mana yang masih berupa simulasi"* + *"keterbatasan dan asumsi solusi secara terbuka, tanpa mengklaim solusi siap di-deploy"*.
4. **DILARANG keras bocorkan API key** di deck, repo publik, screenshot, atau kode! Pakai `.env` + `.gitignore` + proxy backend.
5. **DILARANG pakai data pribadi warga asli** (NIK/KTP/nama+alamat asli) tanpa anonimisasi — gunakan data sintetis/contoh atau data teranonimisasi!
6. **Wajib bawa backup demo offline** (rekaman singkat + screenshot/PDF) antisipasi Wi-Fi venue/API timeout.

---

## 5. Smoking-Gun Discoveries Fed into Stage 2

1. **`https://desa.dflabs.id`** (*"Masuk — GSDI Desa Filtering · Peta Potensi Desa"*) secara publik menampilkan:
   - Cakupan wilayah: **`DIY · Magelang · Klaten`**
   - Sumber data resmi: **`Data: Pendataan Potensi Desa (Podes) 2024, BPS.`**
   *(Catatan: kita tidak menyentuh/menerobos form login; informasi di atas murni dari teks halaman depan publiknya.)*
2. **Filosofi Terbaru DF Labs** ([*The Long Climb to Deslopification*](https://dflabs.substack.com/p/the-long-climb-to-deslopification), 24 Nov 2026):
   > *"Slop: work optimised for the maker's speed and cost, not the receiver's experience."*
   Ini adalah kode etik tidak tertulis dari penyelenggara — mereka **anti AI-slop** dan menilai ketelitian *craftsmanship* untuk penerima akhir (warga desa).
3. **Prioritas Utama BPD HIPMI DIY 2026** (dari pinned post `@bpdhipmi_diy` `DUZNaMRk7pg` & `DgaUzDbzVFG`):
   - **Penguatan Koperasi Desa/Kelurahan Merah Putih (KDKMP / KDMP)** (termasuk visit KDMP Tamanmartani Sleman bersama Menteri Koperasi RI Dr. Ferry Juliantono & Launching Produk HIPMI DIY untuk KDKMP).
   - Inisiatif **"100 Perusahaan DIY Naik Kelas"** (permodalan, pasar, investasi, SDM).
4. **Minat Riset CTO DF Labs (Risang Panggalih)** (dari `dflabs.id/projects`):
   - Open-source coding agent tooling (`risangpanggalih/Mata`) + **fine-tuning LLM bahasa daerah Indonesia** (`betawi-v0`, `Bokap-Betawi-v0-Qwen2.5-7B`) — menjelaskan langsung kenapa aspek **`BAHASA`** masuk secara eksplisit di bobot 20% Kategori 1!
