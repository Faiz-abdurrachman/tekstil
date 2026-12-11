"use client";

import React from "react";

/**
 * Apple Light Porcelain Keynote backdrop with a delicate, breathable Batik Kawung
 * watermark (radially masked so center content stays ultra-legible on bright projectors)
 * and a razor-thin 5px Batik Tumpal top trim.
 */
export function GlacialFluidBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#FAF7F2]"
    >
      {/* Clean sunlit porcelain base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(125% 95% at 15% 6%, #FFFFFF 0%, #FAF7F2 54%, #F2EAE0 100%)",
        }}
      />

      {/* Soft ambient light orbs (warm sogan gold + cool keraton mist) */}
      <div
        className="animate-caustic-a absolute -top-[20%] -left-[10%] h-[58vw] w-[58vw] max-h-[760px] max-w-[760px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle at 45% 45%, rgba(217, 179, 130, 0.34) 0%, rgba(243, 232, 216, 0.14) 48%, rgba(255, 255, 255, 0) 76%)",
          filter: "blur(64px)",
        }}
      />

      <div
        className="animate-caustic-b absolute -right-[10%] -bottom-[22%] h-[64vw] w-[64vw] max-h-[840px] max-w-[840px] rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle at 55% 50%, rgba(19, 41, 75, 0.10) 0%, rgba(139, 90, 43, 0.08) 45%, rgba(255, 255, 255, 0) 74%)",
          filter: "blur(72px)",
        }}
      />

      {/* Delicate Batik Kawung geometric watermark — strongest near edges, airy at center */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.065]"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          maskImage:
            "radial-gradient(ellipse 72% 68% at 50% 50%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.85) 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 68% at 50% 50%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.85) 100%)",
        }}
      >
        <defs>
          <pattern
            id="apple-batik-kawung"
            width="84"
            height="84"
            patternUnits="userSpaceOnUse"
          >
            <ellipse
              cx="42"
              cy="21"
              rx="10.5"
              ry="18"
              fill="none"
              stroke="#8B5A2B"
              strokeWidth="1.25"
            />
            <ellipse
              cx="42"
              cy="63"
              rx="10.5"
              ry="18"
              fill="none"
              stroke="#8B5A2B"
              strokeWidth="1.25"
            />
            <ellipse
              cx="21"
              cy="42"
              rx="18"
              ry="10.5"
              fill="none"
              stroke="#8B5A2B"
              strokeWidth="1.25"
            />
            <ellipse
              cx="63"
              cy="42"
              rx="18"
              ry="10.5"
              fill="none"
              stroke="#8B5A2B"
              strokeWidth="1.25"
            />
            <circle cx="42" cy="42" r="2.6" fill="#8B5A2B" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#apple-batik-kawung)" />
      </svg>

      {/* Razor-thin 5px Batik Tumpal accent trim along top edge */}
      <div
        className="absolute top-0 right-0 left-0 h-[5px]"
        style={{
          background:
            "repeating-linear-gradient(90deg, #13294B 0px, #13294B 20px, #8B5A2B 20px, #8B5A2B 40px, #D9B382 40px, #D9B382 50px)",
        }}
      />
    </div>
  );
}
