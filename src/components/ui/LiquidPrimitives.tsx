"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { BatikGlobalBackdropPattern } from "@/components/ui/BatikOrnaments";
import {
  JELLY_GENTLE,
  JELLY_POP,
  JELLY_SPRING,
  JELLY_TAB_SLIDE,
  jellyButtonProps,
  jellyCardHoverProps,
  jellyTileProps,
} from "@/lib/jelly";

/**
 * 1. Ambient Sunlit Warm Batik Refraction Backdrop.
 * Mounted ONCE inside root layout behind all pages so atelier surfaces rest over
 * subtle Yogyakarta Kawung filigree and sunlit Mori washes (skipped on /presentasi).
 */
export function LiquidBackdrop() {
  const pathname = usePathname();
  if (pathname?.startsWith("/presentasi")) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      <div
        className="orb-float-a absolute -left-28 -top-32 h-[540px] w-[540px] rounded-full blur-[110px]"
        style={{
          background: "radial-gradient(circle, var(--orb-1), transparent 72%)",
        }}
      />
      <div
        className="orb-float-b absolute -right-24 top-12 h-[500px] w-[500px] rounded-full blur-[110px]"
        style={{
          background: "radial-gradient(circle, var(--orb-2), transparent 72%)",
        }}
      />
      <div
        className="orb-float-c absolute bottom-4 left-1/3 h-[460px] w-[560px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, var(--orb-3), var(--orb-3-secondary) 55%, transparent 76%)",
        }}
      />
      <BatikGlobalBackdropPattern />
    </div>
  );
}

/** 2. Primary Liquid Glass Card (auto-wraps children in relative z-10 above specular gloss) */
interface LiquidCardProps extends HTMLMotionProps<"div"> {
  hoverLift?: boolean;
  children: React.ReactNode;
}

export function LiquidCard({
  hoverLift = false,
  className = "",
  children,
  ...rest
}: LiquidCardProps) {
  return (
    <motion.div
      whileHover={hoverLift ? jellyCardHoverProps.whileHover : undefined}
      transition={JELLY_GENTLE}
      className={`liquid-glass ${className}`}
      {...rest}
    >
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

/** 3. Nested Squishy Liquid Cushion (stat tiles, quick-action cards, info docks) */
export function LiquidSubcard({
  interactive = false,
  className = "",
  children,
  ...rest
}: HTMLMotionProps<"div"> & { interactive?: boolean }) {
  return (
    <motion.div
      whileHover={interactive ? jellyTileProps.whileHover : undefined}
      whileTap={interactive ? jellyTileProps.whileTap : undefined}
      transition={interactive ? JELLY_SPRING : undefined}
      className={`liquid-subcard ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** 4. Squishy "Agar-Agar" Glossy Button */
type JellyVariant = "primary" | "sogan" | "dark" | "glass";

interface JellyButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: JellyVariant;
  children: React.ReactNode;
}

export function JellyButton({
  variant = "primary",
  className = "",
  children,
  disabled,
  ...rest
}: JellyButtonProps) {
  const variantCls =
    variant === "primary"
      ? "jelly-btn-primary"
      : variant === "sogan"
        ? "jelly-btn-sogan"
        : variant === "dark"
          ? "jelly-btn-dark"
          : "jelly-btn-glass text-[#1E1510]";

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileHover={disabled ? undefined : jellyButtonProps.whileHover}
      whileTap={disabled ? undefined : jellyButtonProps.whileTap}
      transition={JELLY_SPRING}
      className={`${variantCls} inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-center text-[13px] font-semibold leading-tight disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {children}
      </span>
    </motion.button>
  );
}

/** 5. Segmented Liquid Tab Bar with Sliding Glass Bubble (layoutId) */
export function LiquidTabBar<T extends string>({
  tabs,
  activeId,
  onChange,
  layoutId,
  fullWidth = false,
  className = "",
}: {
  tabs: ReadonlyArray<{ id: T; label: string; mobileLabel?: string; icon?: React.ReactNode }>;
  activeId: T;
  onChange: (id: T) => void;
  layoutId: string;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`liquid-well ${
        fullWidth ? "grid w-full" : "inline-flex items-center"
      } gap-1 rounded-full p-1 ${className}`}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <motion.button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            whileTap={{ scaleX: 1.06, scaleY: 0.91 }}
            transition={JELLY_SPRING}
            className={`relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm ${
              active ? "text-[#1E1510]" : "text-[#5A4A3F] hover:text-[#1E1510]"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={JELLY_TAB_SLIDE}
                className="liquid-tab-bubble absolute inset-0 rounded-full"
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
              {tab.icon}
              {tab.mobileLabel ? (
                <>
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              ) : (
                <span>{tab.label}</span>
              )}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

/** 6. Bouncy Liquid Glass Modal with AnimatePresence */
export function LiquidModal({
  open,
  onClose,
  ariaLabel,
  maxWidthClass = "max-w-sm",
  children,
}: {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1510]/30 p-4 backdrop-blur-[10px]"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={JELLY_POP}
            onClick={(e) => e.stopPropagation()}
            className={`liquid-glass max-h-[88vh] w-full overflow-y-auto text-[#1E1510] shadow-[0_28px_70px_-18px_rgba(30,21,16,0.34)] ${maxWidthClass}`}
            style={{
              background:
                "linear-gradient(155deg, rgba(255,253,250,0.92) 0%, rgba(250,245,237,0.84) 55%, rgba(247,241,232,0.90) 100%)",
            }}
          >
            <div className="relative z-10">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
