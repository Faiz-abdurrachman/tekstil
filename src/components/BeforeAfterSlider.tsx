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
    <div className="relative aspect-[3/4] w-full select-none overflow-hidden rounded-2xl border border-[#E3D8CA] bg-[#F1EAE0]">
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

      {/* Divider line & handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)]"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#1E3A5F] text-white shadow-md">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#241912]/80 px-2.5 py-1 text-[11px] font-semibold text-white">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#9C5525]/92 px-2.5 py-1 text-[11px] font-semibold text-white">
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
