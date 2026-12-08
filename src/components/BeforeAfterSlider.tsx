"use client";

import React, { useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Foto Asli",
  afterLabel = "Pakai Batik Wukirsari",
}: BeforeAfterSliderProps) {
  const [pos, setPos] = useState(16);

  return (
    <div className="relative aspect-[3/4] w-full select-none overflow-hidden rounded-[22px] border border-white/90 bg-[#EEE5D8] shadow-[0_14px_34px_-12px_rgba(56,38,22,0.22)]">
      {/* After image (full width underneath) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        className="pointer-events-none h-full w-full object-cover"
      />

      {/* Before image clipped cleanly by slider percentage */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Divider line & glossy jelly handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/95 shadow-[0_0_10px_rgba(30,21,16,0.45)]"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="jelly-btn-primary flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/90">
            <MoveHorizontal className="relative z-10 h-4 w-4 text-white" />
          </div>
        </div>
      </div>

      {/* Frosted glass labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/30 bg-[#1E1510]/72 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/40 bg-[#9C5525]/86 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-md">
        {afterLabel}
      </span>

      {/* Accessible full-overlay range slider for smooth mouse + mobile touch drag */}
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Geser perbandingan sebelum dan sesudah pakai batik"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
