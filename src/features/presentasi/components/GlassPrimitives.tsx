"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Database,
  LayoutGrid,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  ShieldCheck,
  Sparkles,
  StickyNote,
  X,
} from "lucide-react";
import type { SlideMeta } from "@/data/presentation-slides";
import { AGAR_SPRING, SNAPPY_SPRING } from "../motion";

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

interface SlideHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function SlideHeader({
  eyebrow,
  title,
  subtitle,
  rightSlot,
  className = "",
}: SlideHeaderProps) {
  return (
    <div
      className={`mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between lg:mb-6 ${className}`}
    >
      <div className="min-w-0">
        <span className="mb-1 block font-mono text-[11px] font-semibold tracking-[0.08em] text-[#8B5A2B]">
          {eyebrow}
        </span>
        <h2 className="text-[28px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0F172A] sm:text-[34px] lg:text-[40px]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#475569] sm:text-[16px]">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="mt-2 shrink-0 sm:mt-0">{rightSlot}</div>}
    </div>
  );
}

interface FloatingDockProps {
  slides: SlideMeta[];
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onGoTo: (index: number) => void;
  onOpenGrid: () => void;
  onToggleNotes: () => void;
  notesOpen: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function FloatingDock({
  slides,
  currentIndex,
  onPrev,
  onNext,
  onGoTo,
  onOpenGrid,
  onToggleNotes,
  notesOpen,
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

  return (
    <div className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-24px)] max-w-[640px] -translate-x-1/2 sm:bottom-5">
      <div className="glacial-glass-elevated flex items-center gap-2 rounded-full px-2.5 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SNAPPY_SPRING}
          onClick={onPrev}
          disabled={currentIndex === 0}
          aria-label="Slide sebelumnya"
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
          disabled={currentIndex === total - 1}
          aria-label="Slide berikutnya"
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
          onClick={onToggleNotes}
          title="Arah Cerita & Naskah (N)"
          aria-label="Buka Catatan Pembicara"
          className={`glass-interactive flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
            notesOpen
              ? "bg-[#8B5A2B] text-white shadow-[0_6px_16px_-4px_rgba(139,90,43,0.45)]"
              : "glacial-pill text-[#0F172A]"
          }`}
        >
          <StickyNote className="h-4 w-4" strokeWidth={1.65} />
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
          className="fixed inset-0 z-50 flex flex-col bg-[#FAF7F2]/85 p-4 backdrop-blur-xl sm:p-8"
        >
          <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between pb-4">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#8B5A2B]">
                Navigasi Cepat
              </span>
              <h2 className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                Peta Pitch Deck ({slides.length} Slide)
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

          <div className="glass-scroll mx-auto grid w-full max-w-[1160px] flex-1 content-start grid-cols-1 gap-4 overflow-y-auto pb-8 sm:grid-cols-2 lg:grid-cols-3">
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#8B5A2B]">
                        {String(s.id).padStart(2, "0")} {s.chapterShort}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-[#475569]">
                        {s.notes.duration.split(" ")[0]}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-lg font-extrabold leading-snug text-[#0F172A]">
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

interface SpeakerNotesDrawerProps {
  open: boolean;
  slide: SlideMeta;
  onClose: () => void;
}

export function SpeakerNotesDrawer({ open, slide, onClose }: SpeakerNotesDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ x: "105%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "105%", opacity: 0 }}
          transition={AGAR_SPRING}
          role="complementary"
          aria-label="Panduan Panggung, Data Kunci, dan Q&A Juri"
          className="glacial-glass-elevated fixed top-3 right-3 bottom-3 z-50 flex w-[calc(100%-24px)] flex-col overflow-hidden rounded-[28px] sm:w-[460px]"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/80 px-5 py-4">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#8B5A2B]">
                Panduan Panggung {String(slide.id).padStart(2, "0")}
              </span>
              <h3 className="text-base font-extrabold text-[#0F172A]">{slide.chapterShort}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Catatan Pembicara"
              className="glacial-pill glass-interactive flex h-9 w-9 items-center justify-center rounded-full text-[#0F172A]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="glass-scroll flex-1 space-y-4 overflow-y-auto p-5 text-sm">
            {/* 1. Timing */}
            <div className="flex items-center justify-between gap-4 rounded-[16px] border border-white bg-white/85 px-3.5 py-2.5">
              <div className="flex shrink-0 items-center gap-2 font-mono text-xs font-bold text-[#8B5A2B]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>DURASI</span>
              </div>
              <span className="text-right font-mono text-xs font-bold text-[#0F172A]">
                {slide.notes.duration}
              </span>
            </div>

            {/* 2. Clear 3-Beat Narrative Direction */}
            <div className="glacial-glass-azure space-y-2 rounded-[20px] p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#8B5A2B]">
                <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>ARAH CERITA DI PANGGUNG</span>
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed text-[#0F172A]">
                <p>
                  <strong className="text-[#8B5A2B]">Awal:</strong> {slide.notes.storyBeat.start}
                </p>
                <p>
                  <strong className="text-[#8B5A2B]">Inti:</strong> {slide.notes.storyBeat.turn}
                </p>
                <p>
                  <strong className="text-[#059669]">Jembatan:</strong> {slide.notes.storyBeat.bridge}
                </p>
              </div>
            </div>

            {/* 3. Key Verified Numbers for Verbal Mention */}
            <div className="rounded-[20px] border border-white bg-white/85 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#0F172A]">
                <Database className="h-3.5 w-3.5 text-[#8B5A2B]" strokeWidth={1.75} />
                <span>DATA WAJIB DISEBUT</span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {slide.notes.keyNumbers.map((num) => (
                  <li key={num} className="flex items-start gap-2 text-xs text-[#0F172A]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B5A2B]" />
                    <span className="font-medium">{num}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Verbatim Opening Quote */}
            <div className="rounded-[20px] border border-white bg-white/85 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#8B5A2B]">
                <MessageSquareQuote className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>CONTOH KALIMAT PEMBUKA</span>
              </div>
              <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-[#0F172A]">
                {slide.notes.scriptQuote}
              </p>
            </div>

            {/* 5. Stage Talking Points */}
            <div className="rounded-[20px] border border-white bg-white/85 p-4">
              <p className="font-mono text-xs font-bold text-[#0F172A]">POIN AKSI DAN BICARA</p>
              <ol className="mt-2 space-y-2">
                {slide.notes.talkingPoints.map((pt, i) => (
                  <li key={pt} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0F172A]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#F5EBDC] font-mono text-[10px] font-bold text-[#8B5A2B]">
                      {i + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* 6. Stage Cue */}
            <div className="glacial-glass-emerald rounded-[20px] p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#059669]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>TIPS GESTUR PANGGUNG</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#0F172A]">
                {slide.notes.stageTip}
              </p>
            </div>

            {/* 7. Judge Q&A */}
            {slide.notes.judgeQa.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#0F172A]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#8B5A2B]" strokeWidth={1.75} />
                  <span>PERTAHANAN JAWABAN JURI</span>
                </div>
                {slide.notes.judgeQa.map((qa) => (
                  <div
                    key={qa.judge}
                    className="rounded-[18px] border border-[#E8DEC8] bg-[#FAF7F2] p-3.5 text-xs"
                  >
                    <p className="font-mono text-[11px] font-bold text-[#8B5A2B]">{qa.judge}</p>
                    <p className="mt-1 font-bold text-[#0F172A]">{qa.question}</p>
                    <p className="mt-1.5 leading-relaxed text-[#475569]">{qa.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
