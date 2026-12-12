"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import {
  STORY_ACTS,
  type SlideMeta,
  type StoryAct,
} from "@/data/presentation-slides";
import { AGAR_SPRING, EXPO_OUT, SNAPPY_SPRING } from "../motion";

export type GlassTone =
  | "default"
  | "elevated"
  | "subtle"
  | "azure"
  | "emerald"
  | "coral";

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: GlassTone;
  rounded?: "2xl" | "3xl" | "pill";
  interactive?: boolean;
}

const TONE_CLASS: Record<GlassTone, string> = {
  default: "glacial-glass",
  elevated: "glacial-glass-elevated",
  subtle: "glacial-glass-subtle",
  azure: "glacial-glass-azure",
  emerald: "glacial-glass-emerald",
  coral: "glacial-glass-coral",
};

const RADIUS_CLASS: Record<"2xl" | "3xl" | "pill", string> = {
  "2xl": "rounded-[22px]",
  "3xl": "rounded-[28px]",
  pill: "rounded-full",
};

export function GlassPanel({
  tone = "default",
  rounded = "3xl",
  interactive = false,
  className = "",
  children,
  ...rest
}: GlassPanelProps) {
  return (
    <div
      className={`${TONE_CLASS[tone]} ${RADIUS_CLASS[rounded]} ${
        interactive ? "glass-interactive" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Editorial Masked Line Reveal (MotionSites.ai style):
 * Reveals typography cleanly out of an invisible baseline mask without layout shifts.
 */
export function MaskedReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={reduced ? { opacity: 0 } : { y: "104%", opacity: 0.01 }}
        animate={reduced ? { opacity: 1 } : { y: "0%", opacity: 1 }}
        transition={{ duration: 0.56, delay, ease: EXPO_OUT }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * GPU-friendly CountUp metric number powered by Framer Motion animate().
 */
export function CountUp({
  to,
  from = 0,
  duration = 0.7,
  delay = 0.14,
  prefix = "",
  suffix = "",
}: {
  to: number;
  from?: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
}) {
  const reduced = useReducedMotion();
  const [val, setVal] = useState(reduced ? to : from);

  useEffect(() => {
    if (reduced) {
      setVal(to);
      return;
    }
    const controls = animate(from, to, {
      duration,
      delay,
      ease: EXPO_OUT,
      onUpdate: (latest) => setVal(Math.round(latest)),
    });
    return () => controls.stop();
  }, [from, to, duration, delay, reduced]);

  return (
    <>
      {prefix}
      {val}
      {suffix}
    </>
  );
}

/**
 * Apple Keynote Magic Move 3-Act Story Spine Indicator.
 * Glides smoothly across Masalah -> Solusi & Demo -> Bukti & Dampak using layoutId.
 */
export function StoryActIndicator({
  activeAct,
  onJump,
}: {
  activeAct: StoryAct;
  onJump: (slideIndex: number) => void;
}) {
  return (
    <nav
      aria-label="Babak cerita presentasi"
      className="glacial-glass-subtle hidden items-center gap-1 rounded-full p-1 md:inline-flex"
    >
      {STORY_ACTS.map((act) => {
        const isActive = activeAct === act.id;
        return (
          <button
            key={act.id}
            type="button"
            onClick={() => onJump(act.startIndex)}
            className={`relative cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
              isActive ? "text-white" : "text-[#525D6B] hover:text-[#142235]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="batik-story-act-pill"
                transition={AGAR_SPRING}
                className="absolute inset-0 rounded-full bg-[#8B5A2B] shadow-[0_6px_16px_-4px_rgba(139,90,43,0.45)]"
              />
            )}
            <span className="relative z-10">{act.label}</span>
          </button>
        );
      })}
      {activeAct === "lampiran" && (
        <span className="rounded-full bg-[#13294B] px-3 py-1 font-mono text-[10.5px] font-bold text-white">
          Sumber Q&amp;A
        </span>
      )}
    </nav>
  );
}

interface FloatingDockProps {
  slides: SlideMeta[];
  currentIndex: number;
  beat: number;
  totalBeats: number;
  onSelectBeat: (beat: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onGoTo: (index: number) => void;
  onOpenGrid: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function FloatingDock({
  slides,
  currentIndex,
  beat,
  totalBeats,
  onSelectBeat,
  onPrev,
  onNext,
  onGoTo,
  onOpenGrid,
  isFullscreen,
  onToggleFullscreen,
}: FloatingDockProps) {
  const total = slides.length;
  const barRef = useRef<HTMLDivElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverPct, setHoverPct] = useState(0);

  const calcIndexFromClientX = (clientX: number) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return { idx: currentIndex, pct: 0 };
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.min(total - 1, Math.floor(ratio * total));
    return { idx, pct: ratio * 100 };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { idx, pct } = calcIndexFromClientX(e.clientX);
    setHoverIndex(idx);
    setHoverPct(pct);
    onGoTo(idx);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { idx, pct } = calcIndexFromClientX(e.clientX);
    setHoverIndex(idx);
    setHoverPct(pct);
    if (e.buttons === 1) {
      onGoTo(idx);
    }
  };

  const progressPct = ((currentIndex + 1) / total) * 100;
  const hoveredSlide = hoverIndex !== null ? slides[hoverIndex] : null;
  const isAtStart = currentIndex === 0 && beat === 0;
  const isAtEnd = currentIndex === total - 1 && beat >= totalBeats - 1;

  return (
    <div className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-24px)] max-w-[610px] -translate-x-1/2 sm:bottom-5">
      <div className="glacial-glass-elevated flex items-center gap-2 rounded-full px-2.5 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SNAPPY_SPRING}
          onClick={onPrev}
          disabled={isAtStart}
          aria-label="Langkah atau slide sebelumnya"
          className="glacial-pill glass-interactive flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#0F172A] disabled:opacity-40 sm:h-9 sm:w-9"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
        </motion.button>

        <span
          aria-live="polite"
          className="shrink-0 font-mono text-xs font-bold tabular-nums text-[#0F172A] sm:text-[13px]"
        >
          {String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>

        {totalBeats > 1 && (
          <div className="hidden items-center gap-1 sm:flex" aria-label="Tahap di slide ini">
            {Array.from({ length: totalBeats }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectBeat(idx)}
                aria-label={`Tahap ${idx + 1} dari ${totalBeats}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  idx === beat
                    ? "w-4 bg-[#8B5A2B]"
                    : idx < beat
                      ? "w-1.5 bg-[#8B5A2B]/55"
                      : "w-1.5 bg-[#DFD2BE] hover:bg-[#8B5A2B]/40"
                }`}
              />
            ))}
          </div>
        )}

        <div
          ref={barRef}
          role="slider"
          tabIndex={0}
          aria-label="Progres slide"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={currentIndex + 1}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIndex(null)}
          className="relative flex h-8 flex-1 cursor-pointer items-center touch-none select-none"
        >
          {hoveredSlide && (
            <div
              style={{ left: `${Math.min(84, Math.max(16, hoverPct))}%` }}
              className="glacial-glass-elevated pointer-events-none absolute -top-11 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold text-[#0F172A]"
            >
              <span className="mr-1.5 font-mono text-[#8B5A2B]">
                {String(hoveredSlide.id).padStart(2, "0")}
              </span>
              <span>{hoveredSlide.chapterShort}</span>
            </div>
          )}
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8DEC8]">
            <motion.div
              className="h-full rounded-full bg-[#8B5A2B]"
              animate={{ width: `${progressPct}%` }}
              transition={AGAR_SPRING}
            />
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SNAPPY_SPRING}
          onClick={onNext}
          disabled={isAtEnd}
          aria-label="Langkah atau slide berikutnya"
          className="glacial-pill glass-interactive flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#0F172A] disabled:opacity-40 sm:h-9 sm:w-9"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
        </motion.button>

        <div className="hidden h-5 w-px bg-[#E8DEC8] sm:block" aria-hidden="true" />

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SNAPPY_SPRING}
          onClick={onOpenGrid}
          title="Peta Slide (G)"
          aria-label="Buka Peta Slide"
          className="glacial-pill glass-interactive flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#0F172A] sm:h-9 sm:w-9"
        >
          <LayoutGrid className="h-4 w-4" strokeWidth={1.65} />
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SNAPPY_SPRING}
          onClick={onToggleFullscreen}
          title="Layar Penuh (F)"
          aria-label="Toggle Layar Penuh"
          className="glacial-pill glass-interactive hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#0F172A] sm:flex"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" strokeWidth={1.65} />
          ) : (
            <Maximize2 className="h-4 w-4" strokeWidth={1.65} />
          )}
        </motion.button>
      </div>
    </div>
  );
}

interface OverviewGridProps {
  open: boolean;
  slides: SlideMeta[];
  currentIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function OverviewGrid({
  open,
  slides,
  currentIndex,
  onSelect,
  onClose,
}: OverviewGridProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="Peta Seluruh Slide"
          className="fixed inset-0 z-50 flex flex-col bg-[#FAF7F2]/88 p-4 backdrop-blur-xl sm:p-8"
        >
          <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between pb-4">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#8B5A2B]">
                Navigasi Cepat
              </span>
              <h2 className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                Peta Presentasi ({slides.length} Slide)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="glacial-pill glass-interactive flex h-10 w-10 items-center justify-center rounded-full text-[#0F172A]"
              aria-label="Tutup Peta Slide"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="glass-scroll mx-auto grid w-full max-w-[1160px] flex-1 content-start grid-cols-1 gap-4 overflow-y-auto pb-8 sm:grid-cols-2 lg:grid-cols-4">
            {slides.map((s, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelect(idx);
                    onClose();
                  }}
                  className={`glass-interactive flex flex-col justify-between rounded-[24px] p-5 text-left transition-all ${
                    active
                      ? "glacial-glass-azure ring-2 ring-[#8B5A2B]"
                      : "glacial-glass hover:border-[#D4B590]"
                  }`}
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-[#8B5A2B]">
                      {String(s.id).padStart(2, "0")} · {s.chapterShort}
                    </span>
                    <h3 className="mt-2.5 text-base font-extrabold leading-snug text-[#0F172A]">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                      {s.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
