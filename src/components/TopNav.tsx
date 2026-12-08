"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Camera, Grid, Scissors } from "lucide-react";
import { JELLY_SPRING, jellyPillProps } from "@/lib/jelly";

export function TopNav() {
  const pathname = usePathname();

  return (
    <header className="liquid-nav sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <motion.div
            whileHover={jellyPillProps.whileHover}
            whileTap={jellyPillProps.whileTap}
            transition={JELLY_SPRING}
            className="jelly-btn-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
          >
            <Scissors className="relative z-10 h-4 w-4" />
          </motion.div>
          <div className="min-w-0 leading-tight">
            <span className="font-editorial block truncate text-lg font-semibold tracking-tight text-[#1E1510]">
              REKA KAIN
            </span>
            <span className="block truncate text-[11px] font-medium tracking-wide text-[#5A4A3F]">
              Wukirsari · Giriloyo
            </span>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className={`jelly-interactive inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors ${
              pathname === "/"
                ? "jelly-btn-glass text-[#1E1510]"
                : "text-[#5A4A3F] hover:bg-white/60 hover:text-[#1E1510]"
            }`}
          >
            <Grid className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Galeri</span>
          </Link>

          <Link
            href="/unggah"
            className={`jelly-interactive inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold ${
              pathname === "/unggah" ? "jelly-btn-sogan" : "jelly-btn-primary"
            }`}
          >
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Camera className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Unggah</span>
              <span className="hidden sm:inline">Unggah Kain</span>
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
