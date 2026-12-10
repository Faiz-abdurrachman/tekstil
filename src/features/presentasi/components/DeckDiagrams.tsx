"use client";

import React from "react";

/**
 * Slide 2: Crisp visual funnel comparing strong organic discovery (#1 Google & 45.000 visitors/yr)
 * against the visual hesitation drop-off on remote online orders.
 */
export function ParadoxFunnelSvg() {
  return (
    <svg
      viewBox="0 0 720 200"
      role="img"
      aria-label="Diagram paradoks pencarian peringkat satu Google dan 45 ribu tamu berbanding transaksi jarak jauh yang masih jarang"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="funnelSky" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="funnelCoral" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#E11D48" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Left: Strong Discovery Band */}
      <rect
        x="16"
        y="24"
        width="240"
        height="152"
        rx="22"
        fill="url(#funnelSky)"
        stroke="#0284C7"
        strokeWidth="1.8"
      />
      <text
        x="38"
        y="58"
        fill="#0284C7"
        fontSize="12"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        PINTU SURVEI ONLINE
      </text>
      <text
        x="38"
        y="108"
        fill="#0F172A"
        fontSize="40"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        #1
      </text>
      <text
        x="104"
        y="94"
        fill="#0F172A"
        fontSize="14"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Google &amp; AI Search
      </text>
      <text
        x="104"
        y="112"
        fill="#475569"
        fontSize="12"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        45.000 tamu / tahun
      </text>
      <text
        x="38"
        y="152"
        fill="#0284C7"
        fontSize="12"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        100 - 125 kain / bulan
      </text>

      {/* Center Bottleneck Trapezoid */}
      <path
        d="M 262 34 L 458 74 L 458 126 L 262 166 Z"
        fill="#FFFFFF"
        fillOpacity="0.88"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text
        x="360"
        y="92"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="13"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Hanya Foto Kain Datar
      </text>
      <text
        x="360"
        y="113"
        textAnchor="middle"
        fill="#E11D48"
        fontSize="12"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        59% RAGU BENTUK BAJU
      </text>

      {/* Right: Narrow Remote Conversion */}
      <rect
        x="464"
        y="52"
        width="240"
        height="96"
        rx="20"
        fill="url(#funnelCoral)"
        stroke="#E11D48"
        strokeWidth="1.8"
      />
      <text
        x="486"
        y="84"
        fill="#E11D48"
        fontSize="11.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        TRANSAKSI JARAK JAUH
      </text>
      <text
        x="486"
        y="112"
        fill="#0F172A"
        fontSize="18"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Dominan Tetap Offline
      </text>
      <text
        x="486"
        y="132"
        fill="#475569"
        fontSize="11.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Checkout online jarang (W1 &amp; W2)
      </text>
    </svg>
  );
}

/**
 * Slide 3: High-contrast proportional bar visualization comparing 315 batik textile sellers vs 25 village tailors.
 */
export function VillageDisparityChartSvg() {
  return (
    <svg
      viewBox="0 0 460 128"
      role="img"
      aria-label="Grafik perbandingan 315 usaha tekstil batik terhadap 25 usaha penjahit di Wukirsari"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="textileBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Row 1: 315 Usaha Tekstil (38% UMKM Desa) */}
      <text
        x="2"
        y="18"
        fill="#0F172A"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Pembatik Kain Lembaran
      </text>
      <text
        x="458"
        y="18"
        textAnchor="end"
        fill="#0284C7"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        315 usaha (38%)
      </text>
      <rect x="2" y="28" width="456" height="18" rx="9" fill="#E0F2FE" />
      <rect x="2" y="28" width="418" height="18" rx="9" fill="url(#textileBarGrad)" />

      {/* Row 2: 25 Penjahit Desa (3% UMKM Desa) */}
      <text
        x="2"
        y="74"
        fill="#0F172A"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Penjahit di Desa
      </text>
      <text
        x="458"
        y="74"
        textAnchor="end"
        fill="#E11D48"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        25 usaha (3%)
      </text>
      <rect x="2" y="84" width="456" height="18" rx="9" fill="#FFE4E6" />
      <rect x="2" y="84" width="34" height="18" rx="9" fill="#E11D48" />

      <line
        x1="44"
        y1="93"
        x2="112"
        y2="93"
        stroke="#E11D48"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      <text
        x="120"
        y="97"
        fill="#E11D48"
        fontSize="11"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        Rasio 12,6 : 1
      </text>

      <text
        x="2"
        y="122"
        fill="#64748B"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        GSDI Survey 2026 (solidaritasdigital.id) dari 838 UMKM Wukirsari
      </text>
    </svg>
  );
}

/**
 * Slide 4: Crisp matrix QR graphic with genuine 7x7 finder patterns and alignment modules.
 */
export function RealisticQrSvg() {
  const modules: [number, number][] = [
    [9, 1], [11, 1], [13, 1],
    [9, 3], [10, 3], [12, 3], [14, 3],
    [9, 5], [11, 5], [13, 5],
    [1, 9], [3, 9], [5, 9], [7, 9], [9, 9], [11, 9], [14, 9], [16, 9], [18, 9], [20, 9],
    [2, 11], [5, 11], [8, 11], [10, 11], [13, 11], [15, 11], [18, 11], [21, 11],
    [1, 13], [4, 13], [6, 13], [9, 13], [12, 13], [16, 13], [19, 13], [21, 13],
    [9, 15], [11, 15], [14, 15], [17, 15], [20, 15],
    [9, 17], [10, 17], [13, 17], [15, 17], [18, 17], [21, 17],
    [9, 19], [12, 19], [16, 19], [19, 19],
    [9, 21], [11, 21], [14, 21], [17, 21], [20, 21],
  ];

  const drawFinder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" rx="1.1" fill="#0F172A" />
      <rect x={x + 1} y={y + 1} width="5" height="5" rx="0.6" fill="#FFFFFF" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.4" fill="#0284C7" />
    </g>
  );

  return (
    <svg
      viewBox="-1 -1 25 25"
      role="img"
      aria-label="Ilustrasi label QR kain batik galeri"
      className="h-full w-full"
    >
      <rect x="-1" y="-1" width="25" height="25" rx="2" fill="#FFFFFF" />
      {drawFinder(0, 0)}
      {drawFinder(16, 0)}
      {drawFinder(0, 16)}
      {modules.map(([mx, my]) => (
        <rect
          key={`${mx}-${my}`}
          x={mx}
          y={my}
          width="1.35"
          height="1.35"
          rx="0.25"
          fill="#0F172A"
        />
      ))}
      <rect x="15" y="15" width="4" height="4" rx="0.7" fill="#0F172A" />
      <rect x="16" y="16" width="2" height="2" rx="0.3" fill="#FFFFFF" />
      <rect x="16.5" y="16.5" width="1" height="1" fill="#059669" />
    </svg>
  );
}

/**
 * Slide 4: Detailed sartorial pattern drafting board (250 x 110 cm Giriloyo mat).
 */
export function TailorPatternSvg({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 360 185"
      role="img"
      aria-label="Skema pola jahit kemeja sanggit pada kain ukuran 250 kali 110 sentimeter"
      className="h-auto w-full"
    >
      <defs>
        <pattern id="cuttingGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
        </pattern>
      </defs>

      <rect
        x="14"
        y="18"
        width="332"
        height="138"
        rx="14"
        fill="#F8FAFC"
        stroke="#94A3B8"
        strokeWidth="1.4"
      />
      <rect x="14" y="18" width="332" height="138" rx="14" fill="url(#cuttingGrid)" />

      {[0, 50, 100, 150, 200, 250].map((cm, idx) => {
        const px = 22 + idx * 62;
        return (
          <g key={cm}>
            <line x1={px} y1="14" x2={px} y2="22" stroke="#0284C7" strokeWidth="1.4" />
            <text
              x={px}
              y="11"
              textAnchor="middle"
              fill="#475569"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="var(--font-jetbrains-mono), monospace"
            >
              {cm}
            </text>
          </g>
        );
      })}

      <path
        d="M 28 32 L 74 32 L 82 40 L 82 142 L 28 142 Z"
        fill="#E0F2FE"
        fillOpacity="0.75"
        stroke="#0284C7"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <text
        x="55"
        y="92"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        BELAKANG
      </text>

      <path
        d="M 94 32 L 136 32 L 142 46 L 142 142 L 94 142 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <line
        x1="149"
        y1="26"
        x2="149"
        y2="148"
        stroke="#E11D48"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />

      <path
        d="M 156 46 L 162 32 L 204 32 L 204 142 L 156 142 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <text
        x="149"
        y="92"
        textAnchor="middle"
        fill="#E11D48"
        fontSize="8.2"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        SANGGIT
      </text>

      <path
        d="M 218 32 L 266 32 L 272 66 L 258 92 L 226 92 L 214 66 Z"
        fill="#ECFDF5"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <path
        d="M 284 32 L 332 32 L 336 66 L 324 92 L 292 92 L 280 66 Z"
        fill="#ECFDF5"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <text
        x="275"
        y="64"
        textAnchor="middle"
        fill="#059669"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        LENGAN
      </text>

      <path
        d="M 218 108 Q 275 100 334 108 L 330 128 Q 275 121 222 128 Z"
        fill="#F0F9FF"
        stroke="#0284C7"
        strokeWidth="1.3"
      />
      <text
        x="276"
        y="118"
        textAnchor="middle"
        fill="#0284C7"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        KERAH + MANSET
      </text>

      <text
        x="16"
        y="175"
        fill="#0F172A"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        {compact ? "Kain 250 x 110 cm" : "KAIN 250 x 110 CM  |  POLA XL SANGGIT"}
      </text>
      <text
        x="344"
        y="175"
        textAnchor="end"
        fill="#059669"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        CUKUP HINGGA XXL
      </text>
    </svg>
  );
}

/**
 * Slide 8: Monumental Field Economics Arbitrage Chart
 * comparing outer-city tailoring fee (Rp 500 - 700 rb) vs Wukirsari village fee (Rp 250 rb).
 */
export function TailorArbitrageChartSvg() {
  return (
    <svg
      viewBox="0 0 760 146"
      role="img"
      aria-label="Perbandingan biaya jahit di luar desa 500 sampai 700 ribu rupiah dibanding penjahit lokal Giriloyo 250 ribu rupiah"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="villageTailorGradLarge" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Bar 1: Outer City Tailor Fee */}
      <text
        x="4"
        y="20"
        fill="#475569"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Ongkos Jahit Luar Desa / Kota
      </text>
      <text
        x="756"
        y="20"
        textAnchor="end"
        fill="#0F172A"
        fontSize="17"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        Rp 500 - 700 rb
      </text>
      <rect x="4" y="30" width="752" height="24" rx="12" fill="#F1F5F9" />
      <rect x="4" y="30" width="752" height="24" rx="12" fill="#94A3B8" />

      {/* Bar 2: Wukirsari Village Tailor Fee (Rp 250rb) */}
      <text
        x="4"
        y="84"
        fill="#0F172A"
        fontSize="15"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Penjahit Mitra Lokal Giriloyo (Kualitas Premium)
      </text>
      <text
        x="756"
        y="84"
        textAnchor="end"
        fill="#059669"
        fontSize="17"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        Rp 250 rb / baju
      </text>
      <rect x="4" y="94" width="752" height="24" rx="12" fill="#D1FAE5" />
      <rect x="4" y="94" width="274" height="24" rx="12" fill="url(#villageTailorGradLarge)" />

      {/* Savings Callout inside remaining bar */}
      <text
        x="296"
        y="110.5"
        fill="#059669"
        fontSize="13"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        HEMAT LEBIH DARI 50%  |  UANG BERPUTAR DI DESA
      </text>

      {/* Source Line */}
      <text
        x="4"
        y="140"
        fill="#64748B"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Sumber: Wawancara lapangan Pengurus Paguyuban Giriloyo (W1 &amp; W2, 10 Des 2026)
      </text>
    </svg>
  );
}

/**
 * Slide 9: Stylized Geographic Expansion Topology connecting Wukirsari (Bantul), Klaten, and Kulon Progo.
 */
export function BatikBeltMapSvg() {
  return (
    <svg
      viewBox="0 0 420 192"
      role="img"
      aria-label="Peta sebaran replikasi sentra kain lembaran DIY dan Klaten"
      className="h-auto w-full"
    >
      <circle cx="210" cy="96" r="36" fill="none" stroke="#BAE6FD" strokeWidth="1.2" />
      <circle
        cx="210"
        cy="96"
        r="70"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <circle cx="210" cy="96" r="110" fill="none" stroke="#E0F2FE" strokeWidth="1.4" />

      <path
        d="M 210 96 Q 138 54 78 72"
        fill="none"
        stroke="#0284C7"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />
      <path
        d="M 210 96 Q 280 44 342 56"
        fill="none"
        stroke="#059669"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />

      {/* West: Kulon Progo */}
      <circle cx="78" cy="72" r="9.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
      <circle cx="78" cy="72" r="3.8" fill="#0284C7" />
      <text
        x="78"
        y="102"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="12"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Gulurejo
      </text>
      <text
        x="78"
        y="117"
        textAnchor="middle"
        fill="#475569"
        fontSize="10"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Batik Kulon Progo
      </text>

      {/* Center Hub: Wukirsari Bantul */}
      <circle cx="210" cy="96" r="16" fill="#0284C7" fillOpacity="0.16" />
      <circle cx="210" cy="96" r="9" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.8" />
      <text
        x="210"
        y="134"
        textAnchor="middle"
        fill="#0284C7"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Wukirsari, Bantul
      </text>
      <text
        x="210"
        y="151"
        textAnchor="middle"
        fill="#059669"
        fontSize="10"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        PILOT GALERI DISETUJUI (W2)
      </text>

      {/* East: Klaten */}
      <circle cx="342" cy="56" r="9.5" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
      <circle cx="342" cy="56" r="3.8" fill="#059669" />
      <text
        x="342"
        y="86"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="12"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Cawas / Pedan
      </text>
      <text
        x="342"
        y="101"
        textAnchor="middle"
        fill="#475569"
        fontSize="10"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Tenun Lurik Klaten
      </text>

      <text
        x="210"
        y="182"
        textAnchor="middle"
        fill="#64748B"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Selaras cakupan peta desa GSDI: DIY, Magelang, dan Klaten
      </text>
    </svg>
  );
}
