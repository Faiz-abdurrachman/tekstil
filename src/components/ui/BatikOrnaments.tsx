import React from "react";

/**
 * Authentic Javanese Kawung geometric filigree watermark (4-lobe interlocking pattern).
 * Ultra-low opacity brushed antique gold / sogan stroke so it evokes Yogyakarta Keraton craft
 * without ever competing with photography or text readability.
 */
export function KawungCornerWatermark({
  className = "",
  opacity = 0.12,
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
      style={{ opacity }}
    >
      <defs>
        <pattern id={patId} x="0" y="0" width="64" height="64" patternUnits="userSpaceOnUse">
          {/* Four classic Kawung almond petals radiating from center */}
          <ellipse
            cx="32"
            cy="16"
            rx="8.5"
            ry="15"
            stroke="#9C6B32"
            strokeWidth="1.05"
          />
          <ellipse
            cx="32"
            cy="48"
            rx="8.5"
            ry="15"
            stroke="#9C6B32"
            strokeWidth="1.05"
          />
          <ellipse
            cx="16"
            cy="32"
            rx="15"
            ry="8.5"
            stroke="#9C6B32"
            strokeWidth="1.05"
          />
          <ellipse
            cx="48"
            cy="32"
            rx="15"
            ry="8.5"
            stroke="#9C6B32"
            strokeWidth="1.05"
          />
          {/* Subtle central cecek (canting dots) */}
          <circle cx="32" cy="32" r="2.2" fill="#C5A059" />
          <circle cx="32" cy="14" r="1.2" fill="#9C6B32" />
          <circle cx="32" cy="50" r="1.2" fill="#9C6B32" />
          <circle cx="14" cy="32" r="1.2" fill="#9C6B32" />
          <circle cx="50" cy="32" r="1.2" fill="#9C6B32" />
          {/* Intersecting corner diamond */}
          <path
            d="M 0 0 L 6 0 L 0 6 Z M 64 0 L 58 0 L 64 6 Z M 0 64 L 6 64 L 0 58 Z M 64 64 L 58 64 L 64 58 Z"
            fill="#C5A059"
            fillOpacity="0.45"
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
  opacity = 0.085,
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
      style={{ opacity }}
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
          <line x1="0" y1="8" x2="56" y2="8" stroke="#9C6B32" strokeWidth="0.9" />
          <line x1="0" y1="48" x2="56" y2="48" stroke="#9C6B32" strokeWidth="0.9" />
          {/* Flowing parang S-scroll */}
          <path
            d="M 6 38 C 12 16, 26 16, 28 28 C 30 40, 44 40, 50 18"
            stroke="#8B4A1E"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Mlinjon diamond separator */}
          <polygon points="28,12 31,15 28,18 25,15" fill="#C5A059" />
          <polygon points="28,38 31,41 28,44 25,41" fill="#C5A059" />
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
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C5A059]/45 to-[#C5A059]/45" />
      <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B4A1E]">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M5 0.5 L9.5 5 L5 9.5 L0.5 5 Z" stroke="#C5A059" strokeWidth="1" />
          <circle cx="5" cy="5" r="1.3" fill="#8B4A1E" />
        </svg>
        {label && <span>{label}</span>}
        {label && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <path d="M5 0.5 L9.5 5 L5 9.5 L0.5 5 Z" stroke="#C5A059" strokeWidth="1" />
            <circle cx="5" cy="5" r="1.3" fill="#8B4A1E" />
          </svg>
        )}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C5A059]/45 to-[#C5A059]/45" />
    </div>
  );
}
