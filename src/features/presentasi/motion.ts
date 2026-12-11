import type { Transition, Variants } from "framer-motion";

export const EXPO_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const AGAR_SPRING: Transition = {
  type: "spring",
  stiffness: 290,
  damping: 26,
  mass: 0.9,
};

export const SNAPPY_SPRING: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.78,
};

export const SOFT_SPRING: Transition = {
  type: "spring",
  stiffness: 210,
  damping: 26,
  mass: 1,
};

/**
 * Storytelling depth-push transition ("Kain Tersibak"):
 * Old slide recedes cleanly in depth while new slide glides forward on editorial expo curve.
 */
export const STORY_SLIDE_VARIANTS: Variants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 78 : -78,
    opacity: 0,
    scale: 0.97,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.44,
      ease: EXPO_OUT,
    },
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -64 : 64,
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: 0.24,
      ease: [0.32, 0.72, 0, 1],
    },
  }),
};

/**
 * Snappy Q&A appendix entrance when pressing hotkey 0 / End.
 */
export const APPENDIX_SLIDE_VARIANTS: Variants = {
  enter: {
    y: 16,
    opacity: 0,
    scale: 0.99,
  },
  center: {
    y: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.22,
      ease: EXPO_OUT,
    },
  },
  exit: {
    y: -12,
    opacity: 0,
    scale: 0.99,
    transition: {
      duration: 0.15,
      ease: [0.32, 0.72, 0, 1],
    },
  },
};

export const SLIDE_VARIANTS = STORY_SLIDE_VARIANTS;

export const FADE_UP_ITEM: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.46,
      delay: 0.06 + index * 0.08,
      ease: EXPO_OUT,
    },
  }),
};
