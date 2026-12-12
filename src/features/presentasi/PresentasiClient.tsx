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
import { ExternalLink } from "lucide-react";
import { SLIDES } from "@/data/presentation-slides";
import "./glacial-deck.css";
import {
  APPENDIX_SLIDE_VARIANTS,
  EXPO_OUT,
  STORY_SLIDE_VARIANTS,
} from "./motion";
import { GlacialFluidBackdrop } from "./components/GlacialFluidBackdrop";
import {
  FloatingDock,
  OverviewGrid,
  StoryActIndicator,
} from "./components/GlassPrimitives";
import { ProblemPinBar } from "./components/ProblemPinBar";
import {
  Slide1ProblemHook,
  Slide2FieldData,
  Slide3SolutionFlow,
  Slide4LiveDemoStage,
  Slide5AiCostProof,
  Slide6RoadmapGiriloyo,
  Slide7DataSourcesAppendix,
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

interface DeckState {
  index: number;
  beat: number;
  direction: number;
}

export function PresentasiClient() {
  const totalSlides = SLIDES.length;
  const [slideState, setSlideState] = useState<DeckState>({
    index: 0,
    beat: 0,
    direction: 1,
  });
  const [gridOpen, setGridOpen] = useState(false);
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
        const target = SLIDES[clamped];
        // Direct jump shows full state on data/roadmap slides; Slide 1 resets cleanly to beat 0.
        const initialBeat = clamped === 0 ? 0 : Math.max(0, target.beats - 1);
        if (clamped === prev.index && initialBeat === prev.beat) return prev;
        return {
          index: clamped,
          beat: initialBeat,
          direction: clamped >= prev.index ? 1 : -1,
        };
      });
    },
    [totalSlides]
  );

  const selectBeat = useCallback((nextBeat: number) => {
    setSlideState((prev) => {
      const maxBeat = Math.max(0, SLIDES[prev.index].beats - 1);
      const clamped = Math.max(0, Math.min(maxBeat, nextBeat));
      if (clamped === prev.beat) return prev;
      return { ...prev, beat: clamped };
    });
  }, []);

  const goNext = useCallback(() => {
    setSlideState((prev) => {
      const maxBeat = Math.max(0, SLIDES[prev.index].beats - 1);
      if (prev.beat < maxBeat) {
        return { ...prev, beat: prev.beat + 1 };
      }
      if (prev.index >= totalSlides - 1) return prev;
      return { index: prev.index + 1, beat: 0, direction: 1 };
    });
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setSlideState((prev) => {
      if (prev.beat > 0) {
        return { ...prev, beat: prev.beat - 1 };
      }
      if (prev.index <= 0) return prev;
      const prevIdx = prev.index - 1;
      return {
        index: prevIdx,
        beat: Math.max(0, SLIDES[prevIdx].beats - 1),
        direction: -1,
      };
    });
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
      if (
        isRangeInput &&
        (e.key === "ArrowRight" ||
          e.key === "ArrowLeft" ||
          e.key === "PageDown" ||
          e.key === "PageUp")
      ) {
        target?.blur();
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") {
        if (gridOpen) {
          e.preventDefault();
          setGridOpen(false);
        }
        return;
      }

      if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        setGridOpen((p) => !p);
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
      } else if (e.key === "0") {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, goToSlide, gridOpen, toggleFullscreen, totalSlides]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -58 || info.velocity.x < -380) goNext();
    else if (info.offset.x > 58 || info.velocity.x > 380) goPrev();
  };

  const currentSlide = SLIDES[slideState.index];
  const isAppendix = currentSlide.act === "lampiran";

  const renderSlide = (idx: number, beat: number) => {
    switch (idx) {
      case 0:
        return <Slide1ProblemHook beat={beat} onAdvance={goNext} />;
      case 1:
        return <Slide2FieldData beat={beat} />;
      case 2:
        return <Slide3SolutionFlow beat={beat} onSelectBeat={selectBeat} />;
      case 3:
        return <Slide4LiveDemoStage />;
      case 4:
        return <Slide5AiCostProof beat={beat} />;
      case 5:
        return <Slide6RoadmapGiriloyo beat={beat} onSelectBeat={selectBeat} />;
      default:
        return <Slide7DataSourcesAppendix />;
    }
  };

  return (
    <div className="glacial-deck-root relative flex h-[100dvh] w-full flex-col overflow-hidden">
      <GlacialFluidBackdrop slideIndex={slideState.index} />

      {/* Subtle golden-sogan silk sweep pulse on slide transition */}
      <motion.div
        key={`sweep-${currentSlide.id}`}
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0.75 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.55, ease: EXPO_OUT }}
        style={{ transformOrigin: slideState.direction >= 0 ? "left center" : "right center" }}
        className="pointer-events-none fixed top-[5px] right-0 left-0 z-30 h-[2px] bg-gradient-to-r from-transparent via-[#8B5A2B] to-transparent"
      />

      {/* Clean Public Keynote Top Chrome + Persistent Problem-Pin Thread */}
      <header className="relative z-20 shrink-0 px-4 pt-3 pb-1 sm:px-6 sm:pt-3.5 lg:px-10">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToSlide(0)}
            className="inline-flex cursor-pointer items-center gap-2 py-1 text-[#142235] transition-colors hover:text-[#8B5A2B]"
          >
            <img
              src="/brand/sanggit-mark.png"
              alt="SANGGIT"
              className="h-5 w-5 rounded-md object-contain"
            />
            <span className="text-xs font-extrabold tracking-wide sm:text-[13px]">
              SANGGIT
            </span>
          </button>

          <StoryActIndicator activeAct={currentSlide.act} onJump={goToSlide} />

          <Link
            href="/reka/kain_wkr_001?mode=mobile"
            target="_blank"
            className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold text-[#8B5A2B]"
          >
            <span>Demo HP</span>
            <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        <ProblemPinBar
          pins={currentSlide.pins}
          dimmed={slideState.index === 0 && slideState.beat === 0}
        />
      </header>

      {/* Main Vertically Centered Stage (mobile-scrollable with bottom dock clearance) */}
      <main
        ref={stageScrollRef}
        className="glass-scroll relative z-10 flex flex-1 flex-col overflow-x-hidden overflow-y-auto px-4 pt-1 pb-22 sm:px-6 sm:pb-24 lg:px-10"
      >
        <div className="mx-auto my-auto w-full max-w-[1200px] py-1.5 sm:py-2.5">
          <AnimatePresence mode="wait" custom={slideState.direction} initial={false}>
            <motion.section
              key={currentSlide.id}
              custom={slideState.direction}
              variants={isAppendix ? APPENDIX_SLIDE_VARIANTS : STORY_SLIDE_VARIANTS}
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
              {renderSlide(slideState.index, slideState.beat)}
            </motion.section>
          </AnimatePresence>
        </div>
      </main>

      <FloatingDock
        slides={SLIDES}
        currentIndex={slideState.index}
        beat={slideState.beat}
        totalBeats={currentSlide.beats}
        onSelectBeat={selectBeat}
        onPrev={goPrev}
        onNext={goNext}
        onGoTo={goToSlide}
        onOpenGrid={() => setGridOpen(true)}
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
    </div>
  );
}
