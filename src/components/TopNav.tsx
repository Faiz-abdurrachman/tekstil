"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Grid, Scissors } from "lucide-react";

export function TopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3D8CA] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A5F] text-[#FAF7F2]">
            <Scissors className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span className="font-editorial text-lg font-semibold tracking-tight text-[#241912]">
              REKA KAIN
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#635449]">
              Wukirsari · Giriloyo
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/"
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-[#F1EAE0] text-[#241912]"
                : "text-[#635449] hover:bg-[#F1EAE0]/70 hover:text-[#241912]"
            }`}
          >
            <Grid className="h-4 w-4" />
            <span className="hidden sm:inline">Galeri</span>
          </Link>

          <Link
            href="/unggah"
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
              pathname === "/unggah"
                ? "bg-[#9C5525] text-white"
                : "bg-[#1E3A5F] text-white hover:bg-[#162C49]"
            }`}
          >
            <Camera className="h-4 w-4" />
            <span>Unggah Kain</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
