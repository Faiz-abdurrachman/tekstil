export type SystemErrorCode =
  | "API_KEY_MISSING"
  | "AI_QUOTA_EXCEEDED"
  | "AI_OVERLOADED"
  | "VTON_GPU_BUSY"
  | "BACKEND_UNREACHABLE"
  | "BLURRY_IMAGE"
  | "TOO_DARK"
  | "NOT_A_FABRIC"
  | "NO_PERSON_DETECTED"
  | "TELEGRAM_UNAVAILABLE"
  | "WEBGL_UNAVAILABLE"
  | "INVALID_PAYLOAD"
  | "PUBLISH_FAILED"
  | "UNKNOWN_ERROR";

export type AlertSeverity = "error" | "warning" | "info";

export interface ErrorGuideEntry {
  code: SystemErrorCode;
  severity: AlertSeverity;
  title_id: string;
  explanation_id: string;
  cause_id: string;
  solve_steps: string[];
  env_snippet?: string;
}

export const ERROR_GUIDE_CATALOG: Record<SystemErrorCode, ErrorGuideEntry> = {
  API_KEY_MISSING: {
    code: "API_KEY_MISSING",
    severity: "warning",
    title_id: "API Key Gemini Belum Terpasang di Server",
    explanation_id:
      "Fitur analisis foto AI belum bisa menghubungi Gemini karena GEMINI_API_KEY di berkas .env.local masih kosong atau belum aktif.",
    cause_id: "Server lokal / hosting belum diberi GEMINI_API_KEY.",
    solve_steps: [
      "Ambil API Key gratis di Google AI Studio (aistudio.google.com/apikey).",
      "Tempel ke berkas .env.local pada baris GEMINI_API_KEY=\"AIzaSy...\".",
      "Restart server lokal (pnpm dev) lalu klik tombol Coba Lagi di bawah.",
    ],
    env_snippet: 'GEMINI_API_KEY="AIzaSy..."',
  },
  AI_QUOTA_EXCEEDED: {
    code: "AI_QUOTA_EXCEEDED",
    severity: "warning",
    title_id: "Kuota Harian API AI Sementara Habis (429)",
    explanation_id:
      "Batas pemakaian gratis API AI sedang penuh sementara. Fitur 3D 360° dan Kalkulator Meteran tetap berjalan 100% normal tanpa kuota AI.",
    cause_id: "Limit harian / per-menit pada API key gratis tercapai (HTTP 429).",
    solve_steps: [
      "Tunggu 1–2 menit lalu klik Coba Lagi, atau ganti ke Engine Cadangan.",
      "Untuk demo jangka panjang, buat API Key gratis baru di Google AI Studio / HuggingFace Token (HF_TOKEN) lalu simpan di .env.local.",
      "Sementara itu, pembeli tetap bisa memutar Baju 3D 360° dan menghitung kecukupan kain secara langsung.",
    ],
    env_snippet: 'HF_TOKEN="hf_xxxxxxxxx"\nGEMINI_API_KEY="AIzaSy..."',
  },
  AI_OVERLOADED: {
    code: "AI_OVERLOADED",
    severity: "warning",
    title_id: "Server AI Sedang Padat Sementara (503)",
    explanation_id:
      "Server AI sedang menerima banyak antrean sehingga respons melambat. Sistem otomatis menyiapkan model cadangan saat Anda mencoba ulang.",
    cause_id: "Lonjakan trafik sementara pada endpoint AI publik (HTTP 503 / timeout).",
    solve_steps: [
      "Klik tombol Coba Lagi Sekarang — sistem akan otomatis berpindah ke model AI tercepat yang tersedia.",
      "Atau gunakan Pratinjau 3D 360° yang berjalan langsung di browser HP/laptop tanpa antrean server.",
    ],
  },
  VTON_GPU_BUSY: {
    code: "VTON_GPU_BUSY",
    severity: "warning",
    title_id: "Antrean GPU Virtual Try-On Publik Sedang Penuh",
    explanation_id:
      "Server GPU publik gratis (IDM-VTON / Leffa) sedang padat atau mencapai batas anonim. Untuk hasil fotorealistik cepat 5–12 detik tanpa antrean, pasang FAL_KEY dari fal.ai (FASHN v1.6).",
    cause_id: "Batas antrean GPU gratis publik tercapai tanpa FAL_KEY / HF_TOKEN.",
    solve_steps: [
      "Klik Coba AI Fotorealistik untuk mencoba ulang server VTON cadangan.",
      "Solusi Permanen Demo Juri (5–12 dtk, 0 antrean): ambil API Key di fal.ai/dashboard/keys lalu isi FAL_KEY=\"...\" di .env.local dan restart pnpm dev.",
      "Alternatif gratis: buat Read Token di huggingface.co/settings/tokens lalu isi HF_TOKEN=\"hf_...\" di .env.local.",
    ],
    env_snippet: 'FAL_KEY="your_fal_api_key"\nHF_TOKEN="hf_xxxxxxxxxxxxxxxxxxxx"',
  },
  BACKEND_UNREACHABLE: {
    code: "BACKEND_UNREACHABLE",
    severity: "error",
    title_id: "Koneksi ke Server Backend Terputus",
    explanation_id:
      "Browser tidak menerima balasan dari server SANGGIT. Biasanya terjadi karena server lokal belum menyala atau sinyal internet HP terputus sesaat.",
    cause_id: "Permintaan HTTP ke /api/* gagal terhubung (Network Error / Server Down).",
    solve_steps: [
      "Pastikan koneksi internet/Wi-Fi di perangkat Anda aktif.",
      "Jika menjalankan di laptop sendiri, pastikan terminal menjalankan perintah: pnpm dev (di port 3000).",
      "Klik tombol Tes Koneksi Backend di bawah untuk mengecek status server secara langsung.",
    ],
  },
  BLURRY_IMAGE: {
    code: "BLURRY_IMAGE",
    severity: "warning",
    title_id: "Foto Kain Terdeteksi Buram (Blur)",
    explanation_id:
      "Detail guratan malam/canting pada foto belum cukup tajam untuk dijadikan tekstur baju 3D yang akurat.",
    cause_id: "Kamera bergoyang saat memotret atau fokus belum mengunci kain.",
    solve_steps: [
      "Tahan HP stabil sekitar 50–80 cm tegak lurus di atas bentangan kain.",
      "Ketuk layar HP tepat di bagian motif agar fokus mengunci sebelum memotret.",
      "Foto ulang di tempat terang atau gunakan tombol Foto Sampel untuk uji cepat.",
    ],
  },
  TOO_DARK: {
    code: "TOO_DARK",
    severity: "warning",
    title_id: "Pencahayaan Foto Terlalu Gelap",
    explanation_id:
      "Warna asli pewarna alam / sogan sulit dibaca dengan tepat karena cahaya ruangan terlalu redup.",
    cause_id: "Foto diambil membelakangi cahaya atau tanpa penerangan cukup.",
    solve_steps: [
      "Buka tirai atau bentangkan kain dekat jendela/teras galeri.",
      "Hindari bayangan tubuh Anda jatuh menutupi permukaan kain.",
      "Foto ulang dan unggah kembali ke studio.",
    ],
  },
  NOT_A_FABRIC: {
    code: "NOT_A_FABRIC",
    severity: "warning",
    title_id: "Foto Tidak Terdeteksi Sebagai Lembaran Kain Batik",
    explanation_id:
      "Sistem menjaga galeri agar hanya kain batik utuh yang masuk ke pratinjau 3D.",
    cause_id: "Objek foto bukan lembaran kain atau kain terlipat terlalu kecil.",
    solve_steps: [
      "Bentangkan 1 lembar kain batik secara rata di meja atau lantai bersih.",
      "Pastikan permukaan motif kain mengisi sebagian besar bingkai kamera.",
    ],
  },
  NO_PERSON_DETECTED: {
    code: "NO_PERSON_DETECTED",
    severity: "warning",
    title_id: "Tubuh Pembeli Belum Terlihat Jelas di Foto",
    explanation_id:
      "AI tidak menemukan sosok orang berdiri utuh sehingga baju batik belum dapat dipasangkan dengan pas.",
    cause_id: "Foto terlalu dekat (hanya wajah), terpotong, atau terlalu gelap.",
    solve_steps: [
      "Unggah foto 1 orang berdiri menghadap kamera (minimal kepala sampai pinggul/lutut).",
      "Gunakan cahaya terang dan latar sederhana, atau klik tombol Model Pria / Model Wanita untuk uji cepat.",
    ],
  },
  TELEGRAM_UNAVAILABLE: {
    code: "TELEGRAM_UNAVAILABLE",
    severity: "warning",
    title_id: "Bot Telegram Penjahit Belum Terhubung Langsung",
    explanation_id:
      "Pengiriman otomatis foto 3D lewat Bot Telegram belum aktif atau koneksi Telegram terputus. Pesanan tetap bisa dikirim langsung lewat Telegram Share Link atau WhatsApp.",
    cause_id: "TELEGRAM_BOT_TOKEN / TELEGRAM_TAILOR_CHAT_ID belum diset atau tidak aktif.",
    solve_steps: [
      "Klik tombol Buka Telegram Share Link atau Kirim via WhatsApp agar pesanan tetap langsung terkirim.",
      "Untuk kirim foto 3D otomatis ke grup penjahit, isi TELEGRAM_BOT_TOKEN dan TELEGRAM_TAILOR_CHAT_ID di .env.local lalu jalankan pnpm bot:telegram.",
    ],
    env_snippet: 'TELEGRAM_BOT_TOKEN="791234..."\nTELEGRAM_TAILOR_CHAT_ID="1121755782"',
  },
  WEBGL_UNAVAILABLE: {
    code: "WEBGL_UNAVAILABLE",
    severity: "info",
    title_id: "Mode Hemat Perangkat (Tanpa WebGL 3D)",
    explanation_id:
      "Browser atau HP ini menonaktifkan akselerasi 3D WebGL. Pratinjau 2D tajam dan Kalkulator Potong Kain tetap berfungsi penuh.",
    cause_id: "Hardware acceleration browser mati atau GPU perangkat terbatas.",
    solve_steps: [
      "Aktifkan Hardware Acceleration di pengaturan Chrome/Safari bila ingin memutar baju 3D.",
      "Atau lanjutkan langsung ke Kalkulator Kecukupan Kain & Pesan Jahit yang 100% ringan tanpa WebGL.",
    ],
  },
  INVALID_PAYLOAD: {
    code: "INVALID_PAYLOAD",
    severity: "warning",
    title_id: "Format Foto atau Isian Belum Lengkap",
    explanation_id:
      "Ukuran foto melebihi batas aman (~5 MB) atau format berkas bukan JPEG/PNG/WebP.",
    cause_id: "Berkas gambar tidak didukung atau ada kolom ukuran yang di luar rentang wajar.",
    solve_steps: [
      "Pilih foto standar berformat JPG, PNG, atau WebP (sistem otomatis mengecilkan foto HP besar).",
      "Pastikan panjang kain 120–400 cm dan lebar 80–160 cm.",
    ],
  },
  PUBLISH_FAILED: {
    code: "PUBLISH_FAILED",
    severity: "error",
    title_id: "Gagal Menerbitkan Kain ke Galeri",
    explanation_id:
      "Data kain belum berhasil disimpan ke server. Periksa kelengkapan nama motif dan cerita lalu coba klik ulang.",
    cause_id: "Validasi data gagal atau server sementara tidak merespons.",
    solve_steps: [
      "Pastikan Nama Motif minimal 2 huruf dan Kartu Cerita ID & EN minimal 10 huruf.",
      "Klik Coba Terbitkan Ulang atau jalankan Tes Koneksi Backend.",
    ],
  },
  UNKNOWN_ERROR: {
    code: "UNKNOWN_ERROR",
    severity: "error",
    title_id: "Terjadi Kendala Sementara pada Sistem",
    explanation_id:
      "Ada gangguan teknis tak terduga saat memproses permintaan Anda.",
    cause_id: "Kesalahan jaringan atau respons layanan eksternal.",
    solve_steps: [
      "Klik tombol Coba Lagi di bawah.",
      "Klik Cek Status Sistem untuk melihat komponen mana (Backend / Gemini / VTON / Telegram) yang sedang bermasalah.",
    ],
  },
};

export function resolveErrorGuide(
  code?: string | null,
  customExplanation?: string | null,
  customTips?: string[]
): ErrorGuideEntry {
  const normalized = (code || "UNKNOWN_ERROR").toUpperCase() as SystemErrorCode;
  const base = ERROR_GUIDE_CATALOG[normalized] ?? ERROR_GUIDE_CATALOG.UNKNOWN_ERROR;
  return {
    ...base,
    explanation_id: customExplanation?.trim() ? customExplanation.trim() : base.explanation_id,
    solve_steps: customTips && customTips.length > 0 ? customTips : base.solve_steps,
  };
}

/** Classifies raw HTTP status / thrown error into an actionable SystemErrorCode. */
export function classifyClientError(err: unknown, httpStatus?: number): SystemErrorCode {
  if (httpStatus === 429) return "AI_QUOTA_EXCEEDED";
  if (httpStatus === 503 || httpStatus === 504) return "AI_OVERLOADED";
  if (httpStatus === 400) return "INVALID_PAYLOAD";
  const msg = err instanceof Error ? err.message : String(err ?? "");
  if (/Failed to fetch|NetworkError|ECONNREFUSED|Load failed|AbortError/i.test(msg)) {
    return "BACKEND_UNREACHABLE";
  }
  if (/API_KEY|GEMINI_API_KEY/i.test(msg)) return "API_KEY_MISSING";
  if (/ZeroGPU|GPU|quota|429|RESOURCE_EXHAUSTED/i.test(msg)) return "AI_QUOTA_EXCEEDED";
  if (/503|UNAVAILABLE|TIMEOUT/i.test(msg)) return "AI_OVERLOADED";
  return "UNKNOWN_ERROR";
}
