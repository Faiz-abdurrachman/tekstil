import React from "react";

/**
 * Full-viewport breathable Yogyakarta Kawung & Cecek canvas wallpaper.
 * Uses a dual-layer radial vignette mask: whisper-soft (4.8%) behind the central reading
 * column for WCAG AAA eye comfort, blooming to ~17% along outer margins & corners so every
 * atelier page unmistakably breathes handcrafted Keraton batik without clutter.
 */
export function BatikGlobalBackdropPattern() {
  const id = React.useId();
  const patId = `global-kawung-${id.replace(/:/g, "")}`;
  const maskId = `global-kawung-mask-${id.replace(/:/g, "")}`;
  const gradId = `global-kawung-grad-${id.replace(/:/g, "")}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 select-none overflow-hidden"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patId}
            x="0"
            y="0"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            {/* Classic 4-lobe Yogyakarta Kawung */}
            <ellipse cx="40" cy="20" rx="10" ry="18" stroke="#8B4A1E" strokeWidth="1.2" fill="none" />
            <ellipse cx="40" cy="60" rx="10" ry="18" stroke="#8B4A1E" strokeWidth="1.2" fill="none" />
            <ellipse cx="20" cy="40" rx="18" ry="10" stroke="#8B4A1E" strokeWidth="1.2" fill="none" />
            <ellipse cx="60" cy="40" rx="18" ry="10" stroke="#8B4A1E" strokeWidth="1.2" fill="none" />
            {/* Inner delicate Kawung veins */}
            <ellipse cx="40" cy="20" rx="4.2" ry="9.5" stroke="#C5A059" strokeWidth="0.75" fill="none" />
            <ellipse cx="40" cy="60" rx="4.2" ry="9.5" stroke="#C5A059" strokeWidth="0.75" fill="none" />
            <ellipse cx="20" cy="40" rx="9.5" ry="4.2" stroke="#C5A059" strokeWidth="0.75" fill="none" />
            <ellipse cx="60" cy="40" rx="9.5" ry="4.2" stroke="#C5A059" strokeWidth="0.75" fill="none" />
            {/* Cecek (canting dots) & central Nitik star */}
            <polygon points="40,34.5 45,40 40,45.5 35,40" fill="#C5A059" fillOpacity="0.7" />
            <circle cx="40" cy="40" r="2.1" fill="#8B4A1E" />
            <circle cx="40" cy="18" r="1.4" fill="#8B4A1E" />
            <circle cx="40" cy="62" r="1.4" fill="#8B4A1E" />
            <circle cx="18" cy="40" r="1.4" fill="#8B4A1E" />
            <circle cx="62" cy="40" r="1.4" fill="#8B4A1E" />
            {/* Corner Nitik diamond connectors */}
            <polygon points="0,0 7,0 0,7" fill="#C5A059" fillOpacity="0.55" />
            <polygon points="80,0 73,0 80,7" fill="#C5A059" fillOpacity="0.55" />
            <polygon points="0,80 7,80 0,73" fill="#C5A059" fillOpacity="0.55" />
            <polygon points="80,80 73,80 80,73" fill="#C5A059" fillOpacity="0.55" />
            <circle cx="0" cy="40" r="1.5" fill="#1B3654" fillOpacity="0.45" />
            <circle cx="80" cy="40" r="1.5" fill="#1B3654" fillOpacity="0.45" />
            <circle cx="40" cy="0" r="1.5" fill="#1B3654" fillOpacity="0.45" />
            <circle cx="40" cy="80" r="1.5" fill="#1B3654" fillOpacity="0.45" />
          </pattern>

          <radialGradient id={gradId} cx="50%" cy="46%" r="65%">
            <stop offset="0%" stopColor="white" stopOpacity="0.28" />
            <stop offset="52%" stopColor="white" stopOpacity="0.45" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </radialGradient>

          <mask id={maskId}>
            <rect width="100%" height="100%" fill={`url(#${gradId})`} />
          </mask>
        </defs>

        {/* Breathable Kawung canvas: gentle behind cards, richer framing along outer Mori margins */}
        <rect width="100%" height="100%" fill={`url(#${patId})`} opacity="0.16" mask={`url(#${maskId})`} />
      </svg>
    </div>
  );
}

/**
 * Architectural Yogyakarta Batik Tumpal / Pinggiran (selvage) ornamental ribbon.
 * Accents the top edge of TopNav and primary Atelier cards with refined Sogan, Prada Gold,
 * and Indigo Nila geometric craft rhythm.
 */
export function BatikTumpalTrim({
  className = "",
  height = 7,
}: {
  className?: string;
  height?: number;
}) {
  const id = React.useId();
  const patId = `tumpal-trim-${id.replace(/:/g, "")}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full select-none overflow-hidden ${className}`}
      style={{ height }}
    >
      <svg className="block h-full w-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patId}
            x="0"
            y="0"
            width="28"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            {/* Warm Mori paper backing */}
            <rect width="28" height="8" fill="#F2E9DB" />
            {/* Top & bottom antique gold selvedge lines */}
            <line x1="0" y1="0.5" x2="28" y2="0.5" stroke="#C5A059" strokeWidth="1" />
            <line x1="0" y1="7.5" x2="28" y2="7.5" stroke="#C5A059" strokeWidth="0.9" strokeOpacity="0.65" />
            {/* Classic Tumpal diamond & Sogan chevron */}
            <polygon points="14,1.2 19,4 14,6.8 9,4" fill="#8B4A1E" fillOpacity="0.82" />
            <circle cx="14" cy="4" r="1.05" fill="#FAF6F0" />
            {/* Alternating Indigo Nila cecek & gold micro-dots */}
            <polygon points="0,4 3.5,1.8 3.5,6.2" fill="#1B3654" fillOpacity="0.72" />
            <polygon points="28,4 24.5,1.8 24.5,6.2" fill="#1B3654" fillOpacity="0.72" />
            <circle cx="6.2" cy="4" r="0.85" fill="#C5A059" />
            <circle cx="21.8" cy="4" r="0.85" fill="#C5A059" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
    </div>
  );
}

/**
 * Authentic Javanese Kawung geometric filigree watermark (4-lobe interlocking pattern).
 * Soft radial fade mask ensures the motif dissolves organically into Mori surfaces.
 */
export function KawungCornerWatermark({
  className = "",
  opacity = 0.2,
}: {
  className?: string;
  opacity?: number;
}) {
  const id = React.useId();
  const patId = `kawung-pat-${id.replace(/:/g, "")}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 320"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{
        opacity,
        maskImage: "radial-gradient(circle at 65% 65%, black 18%, rgba(0,0,0,0.45) 55%, transparent 82%)",
        WebkitMaskImage:
          "radial-gradient(circle at 65% 65%, black 18%, rgba(0,0,0,0.45) 55%, transparent 82%)",
      }}
    >
      <defs>
        <pattern id={patId} x="0" y="0" width="64" height="64" patternUnits="userSpaceOnUse">
          {/* Four classic Kawung almond petals radiating from center */}
          <ellipse cx="32" cy="16" rx="8.5" ry="15" stroke="#8B4A1E" strokeWidth="1.15" />
          <ellipse cx="32" cy="48" rx="8.5" ry="15" stroke="#8B4A1E" strokeWidth="1.15" />
          <ellipse cx="16" cy="32" rx="15" ry="8.5" stroke="#8B4A1E" strokeWidth="1.15" />
          <ellipse cx="48" cy="32" rx="15" ry="8.5" stroke="#8B4A1E" strokeWidth="1.15" />
          {/* Subtle central cecek (canting dots) */}
          <circle cx="32" cy="32" r="2.4" fill="#C5A059" />
          <circle cx="32" cy="14" r="1.35" fill="#8B4A1E" />
          <circle cx="32" cy="50" r="1.35" fill="#8B4A1E" />
          <circle cx="14" cy="32" r="1.35" fill="#8B4A1E" />
          <circle cx="50" cy="32" r="1.35" fill="#8B4A1E" />
          {/* Intersecting corner diamond */}
          <path
            d="M 0 0 L 6 0 L 0 6 Z M 64 0 L 58 0 L 64 6 Z M 0 64 L 6 64 L 0 58 Z M 64 64 L 58 64 L 64 58 Z"
            fill="#C5A059"
            fillOpacity="0.6"
          />
        </pattern>
      </defs>
      <rect width="320" height="320" fill={`url(#${patId})`} />
    </svg>
  );
}

/**
 * Architectural diagonal Javanese Parang S-wave filigree watermark.
 * Used delicately behind 3D studio stages to anchor the Yogyakarta craft heritage.
 */
export function ParangDiagonalWatermark({
  className = "",
  opacity = 0.135,
}: {
  className?: string;
  opacity?: number;
}) {
  const id = React.useId();
  const patId = `parang-pat-${id.replace(/:/g, "")}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 360"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{
        opacity,
        maskImage: "radial-gradient(circle at 65% 65%, black 22%, rgba(0,0,0,0.4) 60%, transparent 86%)",
        WebkitMaskImage:
          "radial-gradient(circle at 65% 65%, black 22%, rgba(0,0,0,0.4) 60%, transparent 86%)",
      }}
    >
      <defs>
        <pattern
          id={patId}
          x="0"
          y="0"
          width="56"
          height="56"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-38)"
        >
          {/* Classic Parang diagonal wave bands */}
          <line x1="0" y1="8" x2="56" y2="8" stroke="#9C6B32" strokeWidth="1" />
          <line x1="0" y1="48" x2="56" y2="48" stroke="#9C6B32" strokeWidth="1" />
          {/* Flowing parang S-scroll */}
          <path
            d="M 6 38 C 12 16, 26 16, 28 28 C 30 40, 44 40, 50 18"
            stroke="#8B4A1E"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          {/* Mlinjon diamond separator */}
          <polygon points="28,12 31.5,15.5 28,19 24.5,15.5" fill="#C5A059" />
          <polygon points="28,37 31.5,40.5 28,44 24.5,40.5" fill="#C5A059" />
        </pattern>
      </defs>
      <rect width="360" height="360" fill={`url(#${patId})`} />
    </svg>
  );
}

/**
 * Delicate Nitik diamond-and-hairline section divider inspired by antique Yogyakarta batik borders.
 */
export function NitikDivider({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden={!label}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C5A059]/60 to-[#C5A059]/60" />
      <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B4A1E]">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M6 0.8 L11.2 6 L6 11.2 L0.8 6 Z" stroke="#C5A059" strokeWidth="1.15" />
          <circle cx="6" cy="6" r="1.6" fill="#8B4A1E" />
        </svg>
        {label && <span>{label}</span>}
        {label && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M6 0.8 L11.2 6 L6 11.2 L0.8 6 Z" stroke="#C5A059" strokeWidth="1.15" />
            <circle cx="6" cy="6" r="1.6" fill="#8B4A1E" />
          </svg>
        )}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C5A059]/60 to-[#C5A059]/60" />
    </div>
  );
}
