"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EXPO_OUT } from "../motion";

interface GlacialFluidBackdropProps {
  slideIndex?: number;
}

const ACT_GLOWS = [
  // Act I (Slides 1-3: Masalah) - Warm Sogan Bronze glow
  {
    primary: "radial-gradient(circle, rgba(139, 90, 43, 0.095) 0%, transparent 70%)",
    secondary: "radial-gradient(circle, rgba(19, 41, 75, 0.055) 0%, transparent 68%)",
  },
  // Act II (Slides 4-5: Solusi & Demo) - Keraton Navy + Sogan Gold clarity
  {
    primary: "radial-gradient(circle, rgba(19, 41, 75, 0.085) 0%, transparent 70%)",
    secondary: "radial-gradient(circle, rgba(180, 123, 62, 0.085) 0%, transparent 68%)",
  },
  // Act III (Slides 6-7: Bukti & Dampak) - Desa Emerald + Warm Bronze
  {
    primary: "radial-gradient(circle, rgba(15, 118, 110, 0.09) 0%, transparent 70%)",
    secondary: "radial-gradient(circle, rgba(139, 90, 43, 0.07) 0%, transparent 68%)",
  },
  // Appendix (Slide 8: Q&A) - Crisp archival calm
  {
    primary: "radial-gradient(circle, rgba(139, 90, 43, 0.05) 0%, transparent 70%)",
    secondary: "radial-gradient(circle, rgba(15, 118, 110, 0.05) 0%, transparent 68%)",
  },
] as const;

function getActIndex(slideIndex: number): number {
  if (slideIndex <= 2) return 0;
  if (slideIndex <= 4) return 1;
  if (slideIndex <= 6) return 2;
  return 3;
}

/**
 * Living 3-Depth Batik Parallax Backdrop:
 * - Far Layer (0.22x parallax): Batik Kawung glides gently across slides
 * - Top Trim (0.55x parallax): 5px Batik Tumpal shifts with narrative direction
 * - Mid Ambient Glow: Subtle warm mood shifts per story act
 * - Corner Medallions: Whisper-soft Kawung compass accents rotating softly on transitions
 */
export function GlacialFluidBackdrop({ slideIndex = 0 }: GlacialFluidBackdropProps) {
  const reduced = useReducedMotion();
  const actIdx = getActIndex(slideIndex);
  const glow = ACT_GLOWS[actIdx];

  const kawungX = reduced ? 0 : -slideIndex * 46;
  const tumpalShift = reduced ? 0 : -slideIndex * 40;
  const medallionRotate = reduced ? 0 : slideIndex * 22;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        background:
          "linear-gradient(180deg, #FCF9F4 0%, #FAF7F2 55%, #F5EFE6 100%)",
      }}
    >
      {/* Top 5px Batik Tumpal geometric trim with 0.55x parallax glide */}
      <motion.div
        className="absolute top-0 right-0 left-0 h-[5px]"
        animate={{ backgroundPositionX: `${tumpalShift}px` }}
        transition={{ duration: 0.65, ease: EXPO_OUT }}
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #13294B 0px, #13294B 18px, #8B5A2B 18px, #8B5A2B 36px, #D9B382 36px, #D9B382 44px, #0F766E 44px, #0F766E 52px)",
          opacity: 0.9,
        }}
      />

      {/* Far Layer (0.22x parallax): Delicate Batik Kawung watermark */}
      <motion.div
        className="absolute -inset-x-[420px] inset-y-0"
        animate={{ x: kawungX }}
        transition={{ duration: 0.72, ease: EXPO_OUT }}
        style={{
          opacity: 0.058,
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cg fill='none' stroke='%238B5A2B' stroke-width='1.15'%3E%3Cellipse cx='48' cy='22' rx='12' ry='22'/%3E%3Cellipse cx='48' cy='74' rx='12' ry='22'/%3E%3Cellipse cx='22' cy='48' rx='22' ry='12'/%3E%3Cellipse cx='74' cy='48' rx='22' ry='12'/%3E%3Ccircle cx='48' cy='48' r='3.5' fill='%238B5A2B'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: "96px 96px",
          WebkitMaskImage:
            "radial-gradient(ellipse 84% 78% at 50% 48%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.88) 72%, rgba(0,0,0,1) 100%)",
          maskImage:
            "radial-gradient(ellipse 84% 78% at 50% 48%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.88) 72%, rgba(0,0,0,1) 100%)",
        }}
      />

      {/* Subtle corner Kawung filigree compasses rotating softly per slide */}
      <motion.svg
        viewBox="0 0 220 220"
        className="absolute -top-20 -right-20 h-[280px] w-[280px] text-[#8B5A2B]"
        animate={{ rotate: medallionRotate, opacity: actIdx === 3 ? 0.035 : 0.065 }}
        transition={{ duration: 0.8, ease: EXPO_OUT }}
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="110" cy="110" r="88" strokeDasharray="4 6" />
          <circle cx="110" cy="110" r="56" />
          <ellipse cx="110" cy="54" rx="18" ry="38" />
          <ellipse cx="110" cy="166" rx="18" ry="38" />
          <ellipse cx="54" cy="110" rx="38" ry="18" />
          <ellipse cx="166" cy="110" rx="38" ry="18" />
          <circle cx="110" cy="110" r="8" fill="currentColor" fillOpacity="0.35" />
        </g>
      </motion.svg>

      <motion.svg
        viewBox="0 0 220 220"
        className="absolute -bottom-24 -left-24 h-[300px] w-[300px] text-[#13294B]"
        animate={{ rotate: -medallionRotate * 0.75, opacity: actIdx === 3 ? 0.025 : 0.05 }}
        transition={{ duration: 0.85, ease: EXPO_OUT }}
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.1">
          <circle cx="110" cy="110" r="94" strokeDasharray="3 7" />
          <ellipse cx="110" cy="54" rx="18" ry="38" />
          <ellipse cx="110" cy="166" rx="18" ry="38" />
          <ellipse cx="54" cy="110" rx="38" ry="18" />
          <ellipse cx="166" cy="110" rx="38" ry="18" />
        </g>
      </motion.svg>

      {/* Atmospheric Act-responsive soft ambient glows (zero harsh banding on projectors) */}
      <motion.div
        className="absolute -top-24 -right-20 h-[440px] w-[440px] rounded-full"
        animate={{
          x: reduced ? 0 : -slideIndex * 18,
          y: reduced ? 0 : (actIdx % 2 === 0 ? 0 : 28),
        }}
        transition={{ duration: 0.9, ease: EXPO_OUT }}
        style={{ background: glow.primary }}
      />
      <motion.div
        className="absolute -bottom-28 -left-20 h-[440px] w-[440px] rounded-full"
        animate={{
          x: reduced ? 0 : slideIndex * 18,
          y: reduced ? 0 : (actIdx % 2 === 0 ? 0 : -24),
        }}
        transition={{ duration: 0.9, ease: EXPO_OUT }}
        style={{ background: glow.secondary }}
      />
    </div>
  );
}
