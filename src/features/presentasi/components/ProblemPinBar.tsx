"use client";

import React from "react";
import { motion } from "framer-motion";
import type { PinTone, ProblemPinState } from "@/data/presentation-slides";
import { EXPO_OUT } from "../motion";

const TONE_STYLES: Record<
  PinTone,
  { dot: string; badge: string; border: string }
> = {
  alert: {
    dot: "bg-[#BE123C]",
    badge: "bg-[#FFF1F2] text-[#BE123C]",
    border: "border-[#F3D3D9]",
  },
  active: {
    dot: "bg-[#8B5A2B]",
    badge: "bg-[#FBF3E8] text-[#8B5A2B]",
    border: "border-[#E5D3BC]",
  },
  solved: {
    dot: "bg-[#0F766E]",
    badge: "bg-[#E6F6F4] text-[#0F766E]",
    border: "border-[#BFE5DF]",
  },
  measured: {
    dot: "bg-[#13294B]",
    badge: "bg-[#EEF3F9] text-[#13294B]",
    border: "border-[#CBD7E6]",
  },
  pilot: {
    dot: "bg-[#0F766E]",
    badge: "bg-[#E6F6F4] text-[#0F766E]",
    border: "border-[#BFE5DF]",
  },
};

function PinPill({
  code,
  label,
  status,
  tone,
}: {
  code: string;
  label: string;
  status: string;
  tone: PinTone;
}) {
  const style = TONE_STYLES[tone];

  return (
    <motion.div
      layout
      transition={{ duration: 0.35, ease: EXPO_OUT }}
      className={`inline-flex items-center gap-2 rounded-full border bg-white/82 px-3 py-1 backdrop-blur-md ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
      <span className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#8B5A2B]">
        {code}
      </span>
      <span className="hidden text-[11px] font-semibold text-[#142235] md:inline">
        {label}
      </span>
      <span
        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold transition-colors ${style.badge}`}
      >
        {status}
      </span>
    </motion.div>
  );
}

/**
 * Persistent 2-pin story thread strip inspired by progressive interactive explainers.
 * Tracks both core Giriloyo problems as they move from discovery -> solution -> cost -> pilot.
 */
export function ProblemPinBar({
  pins,
  dimmed = false,
}: {
  pins: ProblemPinState;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`mx-auto mt-1.5 hidden max-w-[1200px] items-center justify-center gap-2.5 transition-opacity duration-300 sm:flex ${
        dimmed ? "opacity-55" : "opacity-100"
      }`}
    >
      <PinPill
        code="PIN 01"
        label={pins.buyer.label}
        status={pins.buyer.status}
        tone={pins.buyer.tone}
      />
      <PinPill
        code="PIN 02"
        label={pins.seller.label}
        status={pins.seller.status}
        tone={pins.seller.tone}
      />
    </div>
  );
}
