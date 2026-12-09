import type { Transition, Variants } from "framer-motion";

export const AGAR_SPRING: Transition = {
  type: "spring",
  stiffness: 280,
  damping: 24,
  mass: 0.9,
};

export const SNAPPY_SPRING: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 28,
  mass: 0.8,
};

export const SOFT_SPRING: Transition = {
  type: "spring",
  stiffness: 210,
  damping: 26,
  mass: 1,
};

export const SLIDE_VARIANTS: Variants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 56 : -56,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: AGAR_SPRING,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -48 : 48,
    opacity: 0,
    scale: 0.985,
    transition: {
      duration: 0.22,
      ease: [0.32, 0.72, 0, 1],
    },
  }),
};

export const FADE_UP_ITEM: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      ...AGAR_SPRING,
      delay: 0.04 + index * 0.055,
    },
  }),
};
