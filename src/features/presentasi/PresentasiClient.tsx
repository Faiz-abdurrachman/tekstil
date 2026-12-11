"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ExternalLink, Layers } from "lucide-react";
import { SLIDES } from "@/data/presentation-slides";
import "./glacial-deck.css";
import { SLIDE_VARIANTS } from "./motion";
import { GlacialFluidBackdrop } from "./components/GlacialFluidBackdrop";
import {
  FloatingDock,
  OverviewGrid,
  SpeakerNotesDrawer,
} from "./components/GlassPrimitives";
import {
  Slide1HeroHook,
  Slide2ParadoxContrast,
  Slide3FieldGapQuote,
  Slide4ThreeStepFlow,
  Slide5MagicTryOn,
  Slide6SacredBoundary,
  Slide7AiRigorProof,
  Slide8VillageEconomics,
  Slide9ScaleAndDemo,
  Slide10DataSourcesAppendix,
} from "./components/SlideViews";

function subscribeCoarsePointer(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getCoarsePointerSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

function getCoarsePointerServerSnapshot(): boolean {
  return false;
}

export function PresentasiClient() {
  const totalSlides = SLIDES.length;
  const [slideState, setSlideState] = useState({ index: 0, direction: 1 });
  const [gridOpen, setGridOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isTouchDevice = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    getCoarsePointerServerSnapshot
  );

  const stageScrollRef = useRef<HTMLDivElement>(null);
  const hasInitializedHashRef = useRef(false);

  const parseHash = useCallback(
    (hash: string): number | null => {
      const match = /^#slide-(\d+)$/.exec(hash.trim());
      if (!match) return null;
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isNaN(parsed) || parsed < 1 || parsed > totalSlides) return null;
      return parsed - 1;
    },
    [totalSlides]
  );

  const goToSlide = useCallback(
    (targetIndex: number) => {
      setSlideState((prev) => {
        const clamped = Math.max(0, Math.min(totalSlides - 1, targetIndex));
        if (clamped === prev.index) return prev;
        return { index: clamped, direction: clamped > prev.index ? 1 : -1 };
      });
    },
    [totalSlides]
  );

  const goNext = useCallback(() => {
    setSlideState((prev) =>
      prev.index >= totalSlides - 1
        ? prev
        : { index: prev.index + 1, direction: 1 }
    );
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setSlideState((prev) =>
      prev.index <= 0 ? prev : { index: prev.index - 1, direction: -1 }
    );
  }, []);

  const toggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const fromHash = parseHash(window.location.hash);
      hasInitializedHashRef.current = true;
      if (fromHash !== null) goToSlide(fromHash);
      else if (!window.location.hash) {
        window.history.replaceState(null, "", "#slide-1");
      }
    });
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      if (next !== null) goToSlide(next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [goToSlide, parseHash]);

  useEffect(() => {
    if (hasInitializedHashRef.current) {
      const desired = `#slide-${slideState.index + 1}`;
      if (window.location.hash !== desired) {
        window.history.replaceState(null, "", desired);
      }
    }
    stageScrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [slideState.index]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isRangeInput = tag === "input" && (target as HTMLInputElement).type === "range";
      if (
        (!isRangeInput && (tag === "input" || tag === "textarea" || tag === "select")) ||
        target?.isContentEditable
      ) {
        return;
      }
      if (isRangeInput && (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "PageDown" || e.key === "PageUp")) {
        target?.blur();
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") {
        if (gridOpen) {
          e.preventDefault();
          setGridOpen(false);
        } else if (notesOpen) {
          e.preventDefault();
          setNotesOpen(false);
        }
        return;
      }

      if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        setGridOpen((p) => !p);
        return;
      }

      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setNotesOpen((p) => !p);
        return;
      }

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (gridOpen) return;

      if (
        e.key === "ArrowRight" ||
        e.key === "PageDown" ||
        (e.key === " " && tag !== "button" && tag !== "a")
      ) {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number.parseInt(e.key, 10) - 1;
        if (idx < totalSlides) {
          e.preventDefault();
          goToSlide(idx);
        }
      } else if (e.key === "0" && totalSlides >= 10) {
        e.preventDefault();
        goToSlide(9);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, goToSlide, gridOpen, notesOpen, toggleFullscreen, totalSlides]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -58 || info.velocity.x < -380) goNext();
    else if (info.offset.x > 58 || info.velocity.x > 380) goPrev();
  };

  const currentSlide = SLIDES[slideState.index];

  const renderSlide = (idx: number) => {
    switch (idx) {
      case 0:
        return <Slide1HeroHook onNext={goNext} />;
      case 1:
        return <Slide2ParadoxContrast />;
      case 2:
        return <Slide3FieldGapQuote />;
      case 3:
        return <Slide4ThreeStepFlow />;
      case 4:
        return <Slide5MagicTryOn />;
      case 5:
        return <Slide6SacredBoundary />;
      case 6:
        return <Slide7AiRigorProof />;
      case 7:
        return <Slide8VillageEconomics />;
      case 8:
        return <Slide9ScaleAndDemo />;
      default:
        return <Slide10DataSourcesAppendix />;
    }
  };

  return (
    <div className="glacial-deck-root relative flex h-[100dvh] w-full flex-col overflow-hidden">
      <GlacialFluidBackdrop />

      {/* Minimal Keynote Top Chrome */}
      <header className="relative z-20 shrink-0 px-4 pt-3 pb-1 sm:px-6 sm:pt-4 lg:px-10">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToSlide(0)}
            className="inline-flex cursor-pointer items-center gap-2 py-1 text-[#0F172A] transition-colors hover:text-[#0284C7]"
          >
            <Layers className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
            <span className="text-xs font-extrabold tracking-tight sm:text-[13px]">
              SANGGIT
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNotesOpen((p) => !p)}
              className="glass-interactive rounded-full px-3 py-1 text-[11px] font-bold text-[#475569] hover:text-[#0284C7]"
            >
              Panduan (N)
            </button>
            <Link
              href="/reka/kain_wkr_001"
              target="_blank"
              className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#0284C7]"
            >
              <span>Demo App</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Vertically Centered Stage (mobile-scrollable with bottom dock clearance) */}
      <main
        ref={stageScrollRef}
        className="glass-scroll relative z-10 flex flex-1 flex-col overflow-x-hidden overflow-y-auto px-4 pt-2 pb-22 sm:px-6 sm:pb-24 lg:px-10"
      >
        <div className="mx-auto my-auto w-full max-w-[1200px] py-2 sm:py-3">
          <AnimatePresence mode="wait" custom={slideState.direction} initial={false}>
            <motion.section
              key={currentSlide.id}
              custom={slideState.direction}
              variants={SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              drag={isTouchDevice ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.16}
              dragDirectionLock
              onDragEnd={isTouchDevice ? handleDragEnd : undefined}
              aria-roledescription="slide"
              aria-label={`Slide ${currentSlide.id} dari ${totalSlides}: ${currentSlide.title}`}
              className="w-full"
            >
              {renderSlide(slideState.index)}
            </motion.section>
          </AnimatePresence>
        </div>
      </main>

      <FloatingDock
        slides={SLIDES}
        currentIndex={slideState.index}
        onPrev={goPrev}
        onNext={goNext}
        onGoTo={goToSlide}
        onOpenGrid={() => setGridOpen(true)}
        onToggleNotes={() => setNotesOpen((p) => !p)}
        notesOpen={notesOpen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      <OverviewGrid
        open={gridOpen}
        slides={SLIDES}
        currentIndex={slideState.index}
        onSelect={goToSlide}
        onClose={() => setGridOpen(false)}
      />

      <SpeakerNotesDrawer
        open={notesOpen}
        slide={currentSlide}
        onClose={() => setNotesOpen(false)}
      />
    </div>
  );
}
