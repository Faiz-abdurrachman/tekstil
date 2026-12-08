import type { Transition } from "framer-motion";

/**
 * "Agar-Agar" Jelly Physics Module for REKA KAIN (Framer Motion).
 * Uses volume-preserving squash-and-stretch (scaleX > 1, scaleY < 1 on press)
 * calibrated by physical element weight so small controls feel playfully tactile
 * while reading & craft cards remain calm and dignified.
 */

export const JELLY_SPRING: Transition = {
  type: "spring",
  stiffness: 460,
  damping: 15,
  mass: 0.72,
};

export const JELLY_GENTLE: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 18,
  mass: 0.85,
};

export const JELLY_POP: Transition = {
  type: "spring",
  stiffness: 480,
  damping: 16,
  mass: 0.68,
};

export const JELLY_TAB_SLIDE: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 22,
  mass: 0.75,
};

export const jellyButtonProps = {
  whileHover: { scale: 1.035, y: -2 },
  whileTap: { scaleX: 1.09, scaleY: 0.87, y: 1.5 },
  transition: JELLY_SPRING,
};

export const jellyPillProps = {
  whileHover: { scale: 1.045, y: -1.5 },
  whileTap: { scaleX: 1.08, scaleY: 0.88, y: 1 },
  transition: JELLY_SPRING,
};

export const jellyCardHoverProps = {
  whileHover: { y: -3, scale: 1.007 },
  transition: JELLY_GENTLE,
};

export const jellyTileProps = {
  whileHover: { scale: 1.016, y: -2 },
  whileTap: { scaleX: 1.026, scaleY: 0.968, y: 0.5 },
  transition: JELLY_SPRING,
};

/** Helper for staggered KPI / card entrance without duplicating transition props */
export function staggerJellyTransition(index: number, stepSec = 0.045): Transition {
  return { ...JELLY_GENTLE, delay: index * stepSec };
}
