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
    title_id: "Kunci API Gemini belum terpasang",
    explanation_id:
      "Analisis foto belum bisa berjalan karena kunci API Gemini di server masih kosong atau belum aktif.",
    cause_id: "Server belum diberi GEMINI_API_KEY.",
    solve_steps: [
      "Buka Google AI Studio di aistudio.google.com/apikey untuk membuat kunci API gratis.",
      'Tambahkan kunci itu ke berkas .env.local pada baris GEMINI_API_KEY="AIzaSy...".',
      "Jalankan ulang pnpm dev, lalu tekan Coba lagi.",
    ],
    env_snippet: 'GEMINI_API_KEY="AIzaSy..."',
  },
  AI_QUOTA_EXCEEDED: {
    code: "AI_QUOTA_EXCEEDED",
    severity: "warning",
    title_id: "Kuota AI sementara habis",
    explanation_id:
      "Batas pemakaian gratis AI sedang penuh. Baju 3D dan kalkulator kain tetap berjalan normal.",
    cause_id: "Batas harian atau per menit kunci API tercapai (HTTP 429).",
    solve_steps: [
      "Tunggu satu sampai dua menit, lalu tekan Coba lagi.",
      "Jika masih penuh, ganti ke mesin cadangan atau pakai kunci API baru dari Google AI Studio atau Hugging Face.",
      "Sementara itu, pembeli tetap bisa memutar baju 3D dan menghitung kebutuhan kain.",
    ],
    env_snippet: 'HF_TOKEN="hf_xxxxxxxxx"\nGEMINI_API_KEY="AIzaSy..."',
  },
  AI_OVERLOADED: {
    code: "AI_OVERLOADED",
    severity: "warning",
    title_id: "Server AI sedang sibuk",
    explanation_id:
      "Antrean server AI sedang panjang sehingga respons melambat. Sistem akan mencoba model cadangan saat Anda mengulang.",
    cause_id: "Trafik tinggi atau waktu tunggu habis di layanan AI (HTTP 503).",
    solve_steps: [
      "Tekan Coba lagi. Sistem akan memilih model AI tercepat yang tersedia.",
      "Anda juga bisa membuka pratinjau 3D yang berjalan langsung di browser tanpa antrean.",
    ],
  },
  VTON_GPU_BUSY: {
    code: "VTON_GPU_BUSY",
    severity: "warning",
    title_id: "Antrean try-on sedang penuh",
    explanation_id:
      "Server try-on gratis sedang padat atau mencapai batas pengguna. Untuk hasil yang lebih cepat dan fotorealistik, pasang kunci FAL dari fal.ai (FASHN v1.6).",
    cause_id: "Batas antrean GPU gratis tercapai karena FAL_KEY atau HF_TOKEN belum diisi.",
    solve_steps: [
      "Tekan Coba AI fotorealistik untuk mencoba ulang server try-on cadangan.",
      "Untuk demo tanpa antrean, buat kunci API di fal.ai/dashboard/keys lalu isi FAL_KEY di .env.local, kemudian jalankan ulang pnpm dev.",
      "Alternatif gratis: buat read token di huggingface.co/settings/tokens lalu isi HF_TOKEN di .env.local.",
    ],
    env_snippet: 'FAL_KEY="your_fal_api_key"\nHF_TOKEN="hf_xxxxxxxxxxxxxxxxxxxx"',
  },
  BACKEND_UNREACHABLE: {
    code: "BACKEND_UNREACHABLE",
    severity: "error",
    title_id: "Koneksi ke server terputus",
    explanation_id:
      "Browser tidak menerima balasan dari server SANGGIT. Biasanya server lokal belum menyala atau sinyal internet terputus sesaat.",
    cause_id: "Permintaan ke /api/* gagal terhubung (network error atau server mati).",
    solve_steps: [
      "Pastikan internet atau Wi-Fi di perangkat Anda aktif.",
      "Jika menjalankan di laptop, pastikan terminal masih menjalankan pnpm dev di port 3000.",
      "Tekan Cek status sistem di bawah untuk memeriksa server.",
    ],
  },
  BLURRY_IMAGE: {
    code: "BLURRY_IMAGE",
    severity: "warning",
    title_id: "Foto kain terlihat buram",
    explanation_id:
      "Guratan motif belum cukup tajam untuk dijadikan tekstur baju 3D yang akurat.",
    cause_id: "Kamera bergoyang atau fokus belum mengunci kain.",
    solve_steps: [
      "Pegang HP stabil sekitar 50–80 cm tegak lurus di atas bentangan kain.",
      "Ketuk layar HP tepat di bagian motif agar fokus mengunci sebelum memotret.",
      "Foto ulang di tempat terang atau pakai contoh untuk uji cepat.",
    ],
  },
  TOO_DARK: {
    code: "TOO_DARK",
    severity: "warning",
    title_id: "Foto terlalu gelap",
    explanation_id:
      "Warna asli kain sulit dibaca karena cahaya ruangan terlalu redup.",
    cause_id: "Foto diambil membelakangi cahaya atau tanpa penerangan cukup.",
    solve_steps: [
      "Bentangkan kain dekat jendela atau teras yang terang.",
      "Hindari bayangan tubuh Anda menutupi permukaan kain.",
      "Foto ulang, lalu unggah kembali.",
    ],
  },
  NOT_A_FABRIC: {
    code: "NOT_A_FABRIC",
    severity: "warning",
    title_id: "Foto belum terdeteksi sebagai kain",
    explanation_id:
      "Galeri hanya menerima kain batik utuh agar pratinjau 3D tetap akurat.",
    cause_id: "Objek di foto bukan lembaran kain, atau kain terlipat terlalu kecil.",
    solve_steps: [
      "Bentangkan satu lembar kain batik rata di meja atau lantai bersih.",
      "Pastikan motif kain mengisi sebagian besar bingkai kamera.",
    ],
  },
  NO_PERSON_DETECTED: {
    code: "NO_PERSON_DETECTED",
    severity: "warning",
    title_id: "Badan belum terlihat jelas di foto",
    explanation_id:
      "AI tidak menemukan orang berdiri utuh, sehingga baju belum bisa dipasangkan dengan pas.",
    cause_id: "Foto terlalu dekat, terpotong, atau terlalu gelap.",
    solve_steps: [
      "Unggah foto satu orang berdiri menghadap kamera, minimal dari kepala sampai pinggul atau lutut.",
      "Gunakan cahaya terang dan latar sederhana, atau pakai foto contoh pria atau wanita untuk uji cepat.",
    ],
  },
  TELEGRAM_UNAVAILABLE: {
    code: "TELEGRAM_UNAVAILABLE",
    severity: "warning",
    title_id: "Bot Telegram penjahit belum terhubung",
    explanation_id:
      "Pengiriman otomatis lewat bot Telegram belum aktif atau koneksi Telegram terputus. Pesanan tetap bisa dikirim lewat tautan Telegram atau WhatsApp.",
    cause_id: "TELEGRAM_BOT_TOKEN atau TELEGRAM_TAILOR_CHAT_ID belum diisi atau tidak aktif.",
    solve_steps: [
      "Tekan Buka tautan Telegram atau Kirim ke WhatsApp agar pesanan tetap terkirim.",
      "Untuk mengirim foto 3D otomatis ke grup penjahit, isi TELEGRAM_BOT_TOKEN dan TELEGRAM_TAILOR_CHAT_ID di .env.local, lalu jalankan pnpm bot:telegram.",
    ],
    env_snippet: 'TELEGRAM_BOT_TOKEN="791234..."\nTELEGRAM_TAILOR_CHAT_ID="1121755782"',
  },
  WEBGL_UNAVAILABLE: {
    code: "WEBGL_UNAVAILABLE",
    severity: "info",
    title_id: "Mode hemat perangkat",
    explanation_id:
      "Browser atau HP ini menonaktifkan akselerasi 3D. Pratinjau motif 2D dan kalkulator kain tetap berfungsi penuh.",
    cause_id: "Akselerasi perangkat mati atau GPU terbatas.",
    solve_steps: [
      "Aktifkan Hardware Acceleration di pengaturan Chrome atau Safari jika ingin memutar baju 3D.",
      "Atau lanjut ke kalkulator kebutuhan kain dan pesan jahit yang tetap ringan tanpa 3D.",
    ],
  },
  INVALID_PAYLOAD: {
    code: "INVALID_PAYLOAD",
    severity: "warning",
    title_id: "Foto atau isian belum lengkap",
    explanation_id:
      "Ukuran foto melewati batas aman sekitar 5 MB, atau format berkas bukan JPEG, PNG, atau WebP.",
    cause_id: "Berkas tidak didukung atau ada ukuran kain di luar rentang wajar.",
    solve_steps: [
      "Pilih foto berformat JPG, PNG, atau WebP. Sistem otomatis mengecilkan foto HP yang besar.",
      "Pastikan panjang kain 120–400 cm dan lebar 80–160 cm.",
    ],
  },
  PUBLISH_FAILED: {
    code: "PUBLISH_FAILED",
    severity: "error",
    title_id: "Kain belum bisa diterbitkan",
    explanation_id:
      "Data kain belum tersimpan ke server. Periksa nama motif dan kartu cerita, lalu coba lagi.",
    cause_id: "Validasi data gagal atau server sementara tidak merespons.",
    solve_steps: [
      "Pastikan nama motif minimal 2 huruf dan kartu cerita Indonesia serta Inggris minimal 10 huruf.",
      "Tekan Coba terbitkan ulang atau periksa koneksi backend.",
    ],
  },
  UNKNOWN_ERROR: {
    code: "UNKNOWN_ERROR",
    severity: "error",
    title_id: "Ada kendala sementara",
    explanation_id:
      "Sistem mengalami gangguan teknis saat memproses permintaan Anda.",
    cause_id: "Kesalahan jaringan atau respons layanan eksternal.",
    solve_steps: [
      "Tekan Coba lagi di bawah.",
      "Tekan Cek status sistem untuk melihat komponen yang bermasalah: backend, Gemini, try-on, atau Telegram.",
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
