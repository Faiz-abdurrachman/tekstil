"use client";

import React from "react";

/**
 * Slide 1: High-contrast proportional bar visualization comparing 315 batik textile sellers vs 25 village tailors.
 */
export function VillageDisparityChartSvg() {
  return (
    <svg
      viewBox="0 0 460 132"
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
        fontSize="12"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Usaha Tekstil Kain Lembaran
      </text>
      <text
        x="458"
        y="18"
        textAnchor="end"
        fill="#0284C7"
        fontSize="13"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        315 usaha (38%)
      </text>
      <rect x="2" y="28" width="456" height="18" rx="9" fill="#E0F2FE" />
      <rect x="2" y="28" width="418" height="18" rx="9" fill="url(#textileBarGrad)" />

      {/* Row 2: 25 Penjahit Desa (3% UMKM Desa) -> true proportional width ~34px */}
      <text
        x="2"
        y="74"
        fill="#0F172A"
        fontSize="12"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Usaha Penjahit di Desa
      </text>
      <text
        x="458"
        y="74"
        textAnchor="end"
        fill="#E11D48"
        fontSize="13"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        25 usaha (3%)
      </text>
      <rect x="2" y="84" width="456" height="18" rx="9" fill="#FFE4E6" />
      <rect x="2" y="84" width="34" height="18" rx="9" fill="#E11D48" />

      {/* Proportion callout */}
      <line x1="42" y1="93" x2="118" y2="93" stroke="#E11D48" strokeWidth="1.2" strokeDasharray="3 3" />
      <text
        x="126"
        y="97"
        fill="#E11D48"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        Rasio 12,6 : 1
      </text>

      {/* Source Line */}
      <text
        x="2"
        y="124"
        fill="#64748B"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Sumber: Dashboard GSDI Survey 2026 (solidaritasdigital.id, 6 Nov 2026) dari 838 UMKM desa
      </text>
    </svg>
  );
}

/**
 * Slide 2: Crisp matrix QR graphic with genuine 7x7 finder patterns and alignment modules.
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
 * Slide 2 & Slide 3: Detailed sartorial pattern drafting board (250 x 115 cm calibrated mat).
 */
export function TailorPatternSvg({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 360 190"
      role="img"
      aria-label="Skema pola jahit kemeja sanggit pada kain ukuran 250 kali 115 sentimeter"
      className="h-auto w-full"
    >
      <defs>
        <pattern id="cuttingGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
        </pattern>
      </defs>

      <rect x="14" y="18" width="332" height="144" rx="14" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.4" />
      <rect x="14" y="18" width="332" height="144" rx="14" fill="url(#cuttingGrid)" />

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
        d="M 28 32 L 74 32 L 82 40 L 82 148 L 28 148 Z"
        fill="#E0F2FE"
        fillOpacity="0.75"
        stroke="#0284C7"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <text
        x="55"
        y="94"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        BELAKANG
      </text>

      <path
        d="M 94 32 L 136 32 L 142 46 L 142 148 L 94 148 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <line x1="149" y1="26" x2="149" y2="154" stroke="#E11D48" strokeWidth="1.4" strokeDasharray="3 3" />

      <path
        d="M 156 46 L 162 32 L 204 32 L 204 148 L 156 148 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <text
        x="149"
        y="94"
        textAnchor="middle"
        fill="#E11D48"
        fontSize="8.2"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        SANGGIT
      </text>

      <path
        d="M 218 32 L 266 32 L 272 68 L 258 96 L 226 96 L 214 68 Z"
        fill="#ECFDF5"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <path
        d="M 284 32 L 332 32 L 336 68 L 324 96 L 292 96 L 280 68 Z"
        fill="#ECFDF5"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="4 2.5"
      />
      <text
        x="275"
        y="66"
        textAnchor="middle"
        fill="#059669"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        LENGAN
      </text>

      <path
        d="M 218 112 Q 275 104 334 112 L 330 132 Q 275 125 222 132 Z"
        fill="#F0F9FF"
        stroke="#0284C7"
        strokeWidth="1.3"
      />
      <text
        x="276"
        y="122"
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
        y="180"
        fill="#0F172A"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        {compact ? "Kain 250 x 115 cm" : "KAIN 250 x 115 CM  |  POLA XL SANGGIT"}
      </text>
      <text
        x="344"
        y="180"
        textAnchor="end"
        fill="#059669"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        CUKUP + SISA 12 CM
      </text>
    </svg>
  );
}

/**
 * Slide 4 (Investor Value Engine): Direct Field Economics Arbitrage Chart
 * comparing outer-city tailoring fee (Rp 500rb - 700rb) vs Wukirsari village fee (Rp 250rb).
 */
export function TailorArbitrageChartSvg() {
  return (
    <svg
      viewBox="0 0 460 138"
      role="img"
      aria-label="Perbandingan biaya jahit di luar desa 500 sampai 700 ribu rupiah dibanding penjahit lokal Giriloyo 250 ribu rupiah"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="villageTailorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Bar 1: Outer City Tailor Fee */}
      <text
        x="2"
        y="18"
        fill="#475569"
        fontSize="12"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Ongkos Jahit Luar / Kota (Setara Mid-Up)
      </text>
      <text
        x="458"
        y="18"
        textAnchor="end"
        fill="#0F172A"
        fontSize="12.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        Rp 500 - 700 rb
      </text>
      <rect x="2" y="28" width="456" height="22" rx="11" fill="#F1F5F9" />
      <rect x="2" y="28" width="456" height="22" rx="11" fill="#94A3B8" />

      {/* Bar 2: Wukirsari Village Tailor Fee (Rp 250rb) */}
      <text
        x="2"
        y="78"
        fill="#0F172A"
        fontSize="12"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Penjahit Lokal Giriloyo (Kualitas Premium)
      </text>
      <text
        x="458"
        y="78"
        textAnchor="end"
        fill="#059669"
        fontSize="12.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        Rp 250 rb / baju
      </text>
      <rect x="2" y="88" width="456" height="22" rx="11" fill="#D1FAE5" />
      <rect x="2" y="88" width="168" height="22" rx="11" fill="url(#villageTailorGrad)" />

      {/* Callout inside remaining savings zone */}
      <text
        x="184"
        y="103"
        fill="#059669"
        fontSize="10.5"
        fontWeight="800"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        PEMBELI HEMAT 50%+, UANG BERPUTAR DI DESA
      </text>

      {/* Source Line */}
      <text
        x="2"
        y="131"
        fill="#64748B"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Sumber: Wawancara langsung Narasumber W1 &amp; W2 di Giriloyo (10 Des 2026)
      </text>
    </svg>
  );
}

/**
 * Slide 5: Stylized Geographic Expansion Topology connecting Wukirsari (Bantul) -> Klaten -> Kulon Progo.
 */
export function BatikBeltMapSvg() {
  return (
    <svg
      viewBox="0 0 380 184"
      role="img"
      aria-label="Peta sebaran replikasi sentra kain lembaran DIY dan Klaten"
      className="h-auto w-full"
    >
      <circle cx="195" cy="92" r="34" fill="none" stroke="#BAE6FD" strokeWidth="1" />
      <circle cx="195" cy="92" r="68" fill="none" stroke="#BAE6FD" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="195" cy="92" r="108" fill="none" stroke="#E0F2FE" strokeWidth="1.2" />

      <path d="M 195 92 Q 130 55 76 71" fill="none" stroke="#0284C7" strokeWidth="2" strokeDasharray="5 4" />
      <path d="M 195 92 Q 256 43 310 53" fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="5 4" />

      <circle cx="76" cy="71" r="9" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
      <circle cx="76" cy="71" r="3.5" fill="#0284C7" />
      <text
        x="76"
        y="99"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="11"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Gulurejo
      </text>
      <text
        x="76"
        y="113"
        textAnchor="middle"
        fill="#475569"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Batik Kulon Progo
      </text>

      <circle cx="195" cy="92" r="14" fill="#0284C7" fillOpacity="0.16" />
      <circle cx="195" cy="92" r="8" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
      <text
        x="195"
        y="127"
        textAnchor="middle"
        fill="#0284C7"
        fontSize="12"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Wukirsari, Bantul
      </text>
      <text
        x="195"
        y="142"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font-jetbrains-mono), monospace"
      >
        IZIN PILOT GALERI (W2)
      </text>

      <circle cx="310" cy="53" r="9" fill="#FFFFFF" stroke="#059669" strokeWidth="2.4" />
      <circle cx="310" cy="53" r="3.5" fill="#059669" />
      <text
        x="310"
        y="81"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="11"
        fontWeight="800"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Cawas / Pedan
      </text>
      <text
        x="310"
        y="95"
        textAnchor="middle"
        fill="#475569"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Tenun Lurik Klaten
      </text>

      <text
        x="190"
        y="175"
        textAnchor="middle"
        fill="#64748B"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        Selaras cakupan peta desa GSDI: DIY, Magelang, dan Klaten
      </text>
    </svg>
  );
}
