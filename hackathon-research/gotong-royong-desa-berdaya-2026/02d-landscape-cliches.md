# Stage 2D: Prior Art, Cliché Watchlist & Village Tech/AI Reality Audit

> Grounded audit of existing Indonesian & DIY village software, empirical causes of *"kuburan aplikasi"*, Top 10 clichés other teams will build, and exact engineering specifications for **Kategori 1 (`20%` Perangkat · Koneksi · Keterampilan · Bahasa)** and **Kategori 2 (`100%` AI Craftsmanship, Quality Checks & Repeatability)**.

---

## 1. Existing Village & Kalurahan Tech Landscape (DO NOT CLONE!)

| Platform | Owner / Scale | Already Ships (Clone = Instant Dismissal) | Real Unsolved Gap (White Space) | Sources |
| :--- | :--- | :--- | :--- | :--- |
| **Smart Village Nusantara (SVN) & Simpeldesa** *(Telkom = Community Partner!)* | PT Telkom + Kemendes PDTT | E-surat, kependudukan, APBDes, pengaduan, BUMDes/UMKM marketplace, kasir iKAS, QRIS, e-Posyandu, panic button + Telkom *AI Clinic for Business* / *Rural Youth AI*. | Heavy top-down suite; post-pilot drop-off; APK install friction; zero messy voice/handwritten ingestion or cross-system reconciliation. | [Telkom SVN](https://www.telkom.co.id/sites/berita/id_ID/news/dukung-digitalisasi-dan-perkembangan-ekonomi-desa,-telkom-hadirkan-smart-village-nusantara-1191) · [Telkom AI CoE](https://www.telkom.co.id/sites/berita/id_ID/news/telkom-luncurkan-ai-center-of-excellence-untuk-percepat-adopsi-ai-di-indonesia-3237) |
| **OpenSID / SID** | OpenDesa (**7,400+ active villages**) | Kependudukan, e-surat mandiri, APBDes, GIS peta desa, Lapak Desa UMKM, Prodeskel sync. | Manual entry bottlenecks; 1 overworked operator; citizens prefer WhatsApp over web portals. | [OpenDesa](https://opendesa.id) · [PantauSID](https://pantau.opensid.my.id) |
| **Digides** | Commercial SaaS | Village admin, e-surat, PBB, bansos, **ALREADY ships AI Village News Writer**. | APBDes cost burden; AI limited to generic news copywriting. | [Digides AI](https://digitaldesa.id/artikel/fitur-baru-digides-airobot-pembuat-artikel-berita-desa-otomatis) |
| **Siskeudes / Sipades / Prodeskel** | Kemendagri + BPKP + Kemendes | Mandatory APBDes budgeting/LPJ across ~75,753 villages; asset/profile registries. | Severe double/triple entry; manual receipt-to-RAB/LPJ reconciliation; zero auto-sync across silos. | [Jurnal Kemendagri](https://jurnal.kemendagri.go.id/index.php/mp/id/article/view/1576) |
| **SIDA Samekta / SINKAL / JSS (DIY)** | Pemkab Gunungkidul (144) / Pemda DIY (392 kalurahan) / Kota Yogya (45 kelurahan) | One-data kalurahan portal, e-surat, APBKal, complaints, PPID, JSS public services. | Academic audits (UGM, Komdigi *IPTEKKOM*) show low citizen adoption, lagging updates, slow follow-up. | [IPTEKKOM SIDA](https://jkd.komdigi.go.id/index.php/iptekkom/article/view/2424) · [UGM ETD](https://etd.repository.ugm.ac.id/penelitian/detail/213782) |
| **SiBakul Jogja & Desa Preneur DIY** | Diskop UKM DIY (audited by SMERU) | UMKM registry, MarketHUB, Teras Malioboro/YIA channels, mentoring. | Dormant post-grant registrations; real gap is daily bookkeeping, HPP/margin math, and B2B/KDKMP supply consistency—not another marketplace. | [SiBakul](https://sibakuljogja.jogjaprov.go.id) · [SMERU Study](https://smeru.or.id/id/publication-id/pengembangan-sibakul-sebagai-ekosistem-digital-umkm-yang-inklusif-di-daerah-istimewa) |
| **Simkopdes / KDKMP** *(BPD HIPMI DIY priority!)* | Kemenkop RI | Auto-microsite, member CRUD, BUMN proposal form, digital finance dashboard. | Newly formed pengurus KDKMP drown in raw handwritten supplier slips, WA warung orders, cash/credit mismatches, and translating daily ops into Simkopdes/SAK EP records. | [SIMKOPDES](https://simkopdes.go.id) |
| **i-Pubers & eHDW** | Kementan / Kemendes + World Bank | Subsidized fertilizer KTP+geotag redemption; stunting convergence monitoring. | Breaks in rural *blank spots*; double/triple entry (paper + e-PPGBM + eHDW); NIK mismatches. | [Kumparan i-Pubers](https://kumparan.com/kumparanbisnis/masalah-pupuk-subsidi-dinilai-tak-selesai-dengan-hanya-ganti-kartu-tani-ke-ktp-21jgIqIHrOj) · [Meraja eHDW](https://merajajournal.com/index.php/mrj/article/download/518/401) |
| **Desa Krandegan (Purworejo)** | Village showcase (1 hr west of Jogja!) | **Already live 24/7 AI Village FAQ Chatbot** + e-surat + IoT flood EWS. | Proves basic "AI FAQ Chatbot Desa" is already commodity prior art next door! | [GovInsider Krandegan](https://govinsider.asia/indo-en/article/transformasi-desa-cerdas-krandegan-dari-chatbot-ai-sampai-iot) |

### Why Rural Digital Apps Become "Kuburan Aplikasi" (7 Empirical Failure Modes)
1. **Double-Entry Fatigue (*Beban Input Ganda*)** across ~27,000 siloed government apps → **Rule: build an upstream capture/validation bridge exporting CSV/PDF/WA ready for existing systems, never another silo.**
2. **Single-Operator Bus Factor & Pilkades Turnover**.
3. **Top-Down "Project-Budget" Design** with zero APBDes maintenance loop ([UAJY SVN Study](https://repository.uajy.ac.id/id/eprint/31312/2/195403152_Bab%201.pdf)).
4. **Citizen APK Install & Storage Friction** on 32GB/3GB-RAM Androids ([Counterpoint Q1 2026](https://counterpointresearch.com/en/insights/indonesia-smartphone-market-q1-2026)).
5. **WhatsApp Gravity** (~87–90%+ usage; voice note + photo beats 15-field web forms every time).
6. **Online-Only Fragility** in rural blank spots (broke i-Pubers & eHDW).
7. **Unresponsive Feedback Loops** (documented in SIDA Samekta UGM/Komdigi audits).

---

## 2. Top 10 Clichés the Other 9 Teams Will Almost Certainly Build (AVOID!)

1. **Generic "AI Chatbot Layanan Surat & FAQ Desa"** → Already built in OpenSID, Simpeldesa, & Desa Krandegan Purworejo; fails DF Labs' anti-slop test.
2. **Marketplace UMKM Desa + AI Poster/Caption Generator** → Collides with SiBakul Jogja, Telkom SVN/AI Clinic, Shopee/TikTok Shop; misses real HPP/supply-chain bottleneck.
3. **Generic "Foto Daun Deteksi Hama AI"** → Plantix exists free offline; dangerous pesticide hallucination risk; zero distribution/business model.
4. **"AI Wisata Desa" Itinerary Planner** → Serves urban tourists, not practical village problems.
5. **"Smart Village Super-App" (6 fake tabs)** → Shallow clone of partner **Telkom SVN** + OpenSID; guaranteed broken demo.
6. **"AI Kalkulator Stunting / Resep MPASI"** → **WHO Z-score is deterministic math (LMS table), NOT an LLM task!** Plus adds double entry to e-PPGBM/eHDW.
7. **"AI Tutor / Generator Modul Belajar Anak Desa"** → Generic ChatGPT wrapper ignoring rural shared-phone reality.
8. **"Lapor Jalan Rusak Foto + AI"** → Duplicates SP4N Lapor!/JSS/SIDA; Pak Lurah already knows via WA; bottleneck is APBKal budget priority.
9. **"AI Prediksi Harga Panen / Cuaca"** (from 10 rows of dummy CSV) → Fake AI, fails *Bukti Penggunaan AI* & *Keterulangan*.
10. **"AI Generator Berita Desa / Proposal Dana Desa"** → Digides already ships AI news writer; ungrounded Dana Desa text creates BPK/Inspektorat audit hazard!

---

## 3. Rural Deployment & AI Engineering Constraints (Mapped 1:1 to Official Rubric)

### A. Kategori 1 (20%): `PERANGKAT · KONEKSI · KETERAMPILAN · BAHASA`
- **PERANGKAT**: Entry-level Android (<Rp 2 jt, 2–4GB RAM, 32–64GB storage; [Counterpoint Q1 2026](https://counterpointresearch.com/en/insights/indonesia-smartphone-market-q1-2026)). **Mandate**: Zero-install mobile PWA (<500KB) or WA-compatible flow, client-side image compression (`<=1024px`, ~150KB), `>=48px` tap targets, outdoor sunlight contrast.
- **KONEKSI**: **BPS Podes 2024** shows **3,117 blank-spot + 14,766 weak-signal villages (>21% nationally)** ([BPS Podes 2024](https://www.bps.go.id/id/publication/2024/12/10/2f5217e2d6a695a0830290a7/statistik-potensi-desa-indonesia-2024.html)); **Gunungkidul still has 78 blank-spot padukuhan** unresolved until 2028 ([Antara Jogja](https://jogja.antaranews.com/berita/865211/gunungkidul-menargetkan-perluasan-akses-internet-di-wilayah-pinggiran)). **Mandate**: Offline-first IndexedDB store-and-forward draft queue + lightweight 25–40KB voice payloads + deterministic tools work 100% offline.
- **KETERAMPILAN**: Max **3 taps or 1 voice/photo input**, visual confirmation card (*"Apakah data ini sudah benar? [Ya, Simpan] [Ubah]"*), 1-click export to WA/CSV/PDF (zero double-entry).
- **BAHASA (MASSIVE EDGE)**:
  - **~90.1–90.3% of DIY** & **~96.1–96.5% of Central Java** speak **Bahasa Jawa** daily ([Espos / BPS](https://regional.espos.id/ungguli-jatim-dan-diy-jateng-jadi-provinsi-penggunaan-bahasa-daerah-tertinggi-2234045)).
  - **ACL 2025 (*Unggah-Ungguh* paper, [arXiv:2502.20864](https://arxiv.org/abs/2502.20864))**: LLMs struggle with Javanese honorifics (*Krama/Krama Alus*) and default rudely to *Ngoko* — socially disrespectful to village elders/officials!
  - **Zero-shot Whisper-large-v3 suffers ~52.25% WER on Javanese** ([ITS Scholar](https://scholar.its.ac.id/en/publications/enhancing-zero-shot-whisper-asr-for-under-resourced-javanese-and-/)).
  - **Mandate**: Ingest Javanese Ngoko/Krama + Indonesian code-switching natively (with explicit local unit/numeral glossary: *selawe, seket, ewu, atus, rong kwintal, sak, patok*), output strictly polite Indonesian or controlled **Krama Madya/Alus**, and enforce **mandatory 1-tap human read-back confirmation** on every extracted Rupiah/quantity field!

### B. Kategori 2 (100%): How to Score 95+/100 in 5 Days (Dec 8–12)
1. **Ketepatan Peran AI (30%) — Strict Neuro-Symbolic Boundary**:
   - **AI ONLY handles**: messy Javanese/Indonesian audio, handwritten photo extraction, colloquial unit normalization, plain-language drafting.
   - **Deterministic Code ONLY handles**: ALL arithmetic, totals, margins, debt/interest math, WHO z-scores, regulatory/OJK/Pergub checks, strict `Zod`/`Pydantic` schema validation, and explicit **Confidence/Abstention Flags** (amber/red warning when illegible or line-items ≠ total!).
2. **Bukti Penggunaan AI (30%)**: Live demo with messy Javanese audio + crumpled handwritten note (plus offline video backup) showing raw input → structured JSON → deterministic verifier → final output, PLUS `/docs/ai-build-log.md` documenting AI coding-agent build iterations.
3. **Pengecekan Kualitas & Perbaikan (25%) — Killer Differentiator**:
   - Commit **`evals/golden_dataset.json`** (15–25 realistic anonymized Javanese/Indonesian/adversarial cases) + automated `npm run eval` runner measuring: **Schema Valid %, Field Extraction F1 %, Math/Hallucination Catch Rate (target 100%), Honorific/Politeness Safety %**.
   - Show concrete **`v1 Failure → Root Cause → v2 Fix → Measured Accuracy Gain`** table right on Slide 4!
4. **Kejelasan & Keterulangan (15%)**: Versioned prompt files (`temperature: 0` for extraction), `.env.example` (zero secrets!), synthetic anonymized seed data, 1-command eval reproducibility, and an explicit **Honest Limitations Box** (tested vs. simulated).

### C. Recommended 5-Day Tech Stack (Free/Accessible + Offline Resilient)
- **Primary Brain**: **Gemini 2.5 Flash / 2.0 Flash** (or organizer-provided Free API) — native multimodal audio + image → strict JSON schema in 1 call (beats Whisper's 52% zero-shot Javanese WER!).
- **Fast Fallback ASR**: Groq `whisper-large-v3-turbo` (free 2,000 RPD) + LLM Javanese numeral post-correction.
- **Delivery Surface**: Offline-first Mobile Web **PWA** (Next.js/Vite + IndexedDB + client image/audio compression) + 1-click **WhatsApp share (`wa.me`)** & CSV/PDF export (avoid risking 2 days on Meta WhatsApp Business verification unless already pre-approved).
- **Deterministic Harness**: TypeScript + Zod + SQLite/IndexedDB + automated CLI eval harness.
