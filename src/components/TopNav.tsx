"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Monitor,
  RefreshCw,
  Smartphone,
  X,
} from "lucide-react";
import { useDemoViewport } from "@/components/DemoViewportShell";
import { BatikTumpalTrim } from "@/components/ui/BatikOrnaments";
import { LiquidModal } from "@/components/ui/LiquidPrimitives";
import { JELLY_SPRING } from "@/lib/jelly";

interface HealthPayload {
  ok: boolean;
  backend_ok?: boolean;
  storage_writable?: boolean;
  blob_storage_ready?: boolean;
  services?: {
    gemini_vision: { ready: boolean; primary_model: string };
    neural_vton: { ready: boolean; fal_key_set?: boolean; hf_token_set: boolean; engines: string[] };
    telegram_bot: { ready: boolean; bot_token_set: boolean; tailor_chat_set: boolean };
    cutting_engine_3d: { ready: boolean; offline_capable: boolean };
  };
  issues?: Array<{ code: string; component: string; message_id: string; fix_hint: string }>;
}

export function TopNav() {
  const pathname = usePathname();
  const { canToggle, openMobileMode } = useDemoViewport();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [offlineError, setOfflineError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setChecking(true);
    setOfflineError(null);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) {
        setHealth(null);
        setOfflineError(`Server backend merespons HTTP ${res.status}.`);
      } else {
        setHealth(await res.json());
      }
    } catch {
      setHealth(null);
      setOfflineError("Koneksi ke server sedang terputus. Pastikan internet aktif.");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const isBackendDown = Boolean(offlineError);
  const isGeminiMissing = health ? !health.services?.gemini_vision.ready : false;
  const hasRealIssue = isBackendDown || isGeminiMissing;

  return (
    <>
      <header className="liquid-nav sticky top-0 z-30">
        <BatikTumpalTrim height={7} />
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-16 sm:gap-3 sm:px-6">
          {/* Editorial Keraton Brand Signature */}
          <Link href="/" className="group flex min-w-0 shrink items-center gap-2 overflow-hidden sm:gap-2.5">
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={JELLY_SPRING}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] p-1 shadow-[0_4px_12px_-6px_rgba(29,22,18,0.22)] sm:h-10 sm:w-10"
            >
              <img
                src="/brand/sanggit-mark.png"
                alt="Logo SANGGIT"
                className="h-6 w-6 object-contain sm:h-8 sm:w-8"
              />
            </motion.div>
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="min-w-0 leading-none">
                <span className="font-editorial block truncate text-lg font-bold tracking-[0.05em] text-[#1D1612] sm:text-2xl">
                  SANGGIT
                </span>
                <span className="mt-0.5 block truncate text-[9px] font-semibold tracking-[0.12em] uppercase text-[#8B4A1E] sm:hidden">
                  Giriloyo
                </span>
              </div>
              <span
                className="hidden h-5 w-px bg-[#C5A059]/45 sm:block"
                aria-hidden="true"
              />
              <span className="hidden text-[10px] font-semibold tracking-[0.18em] uppercase text-[#5C4E44] sm:block">
                Atelier Batik Tulis Giriloyo
              </span>
            </div>
          </Link>

          <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
            {hasRealIssue && (
              <button
                type="button"
                onClick={() => {
                  setStatusModalOpen(true);
                  fetchHealth();
                }}
                title="Ada kendala koneksi sistem"
                aria-label={isBackendDown ? "Status Offline" : "Cek API"}
                className="jelly-btn-glass jelly-interactive inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-[#A9281D] sm:h-9 sm:w-auto sm:px-3"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#A9281D]" />
                <span className="hidden sm:inline">
                  {isBackendDown ? "Offline" : "Cek API"}
                </span>
              </button>
            )}

            <Link
              href="/"
              className={`relative inline-flex h-9 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors sm:px-3.5 sm:text-[13px] ${
                pathname === "/"
                  ? "text-[#1D1612]"
                  : "text-[#5C4E44] hover:text-[#1D1612]"
              }`}
            >
              <span>Koleksi</span>
              {pathname === "/" && (
                <span className="absolute right-2.5 bottom-1 left-2.5 h-[1.5px] rounded-full bg-[#C5A059] sm:right-3 sm:left-3" />
              )}
            </Link>

            <Link
              href="/studi-kasus"
              className={`relative inline-flex h-9 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors sm:px-3 sm:text-[13px] ${
                pathname === "/studi-kasus"
                  ? "text-[#1D1612]"
                  : "text-[#5C4E44] hover:text-[#1D1612]"
              }`}
            >
              <span className="sm:hidden">Warisan</span>
              <span className="hidden sm:inline">Warisan Desa</span>
              {pathname === "/studi-kasus" && (
                <span className="absolute right-2.5 bottom-1 left-2.5 h-[1.5px] rounded-full bg-[#C5A059] sm:right-3 sm:left-3" />
              )}
            </Link>

            {canToggle && (
              <div
                role="group"
                aria-label="Pilih tampilan layar"
                className="ml-1 hidden items-center rounded-full border border-[#C5A059]/40 bg-[#F3ECE1] p-0.5 md:inline-flex"
              >
                <button
                  type="button"
                  onClick={openMobileMode}
                  aria-pressed="false"
                  data-testid="switch-to-mobile-btn"
                  title="Tampilkan dalam Mode HP (390px) untuk presentasi di laptop"
                  className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold text-[#5C4E44] transition-colors hover:bg-[#FFFDF9] hover:text-[#8B4A1E]"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Mode HP</span>
                </button>
                <button
                  type="button"
                  aria-pressed="true"
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#1B3654] px-2.5 text-[11px] font-semibold text-[#FAF6F0]"
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop</span>
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <LiquidModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        ariaLabel="Diagnostik Status Sistem SANGGIT"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-[#1B3654]" />
              <h2 className="font-editorial text-xl font-semibold text-[#1D1612]">
                Status Sistem SANGGIT
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setStatusModalOpen(false)}
              className="jelly-btn-glass inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5C4E44]"
              aria-label="Tutup diagnostik"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {offlineError ? (
            <div className="rounded-2xl border border-[#A9281D]/35 bg-[#FEF3F2] p-3.5 text-xs text-[#7A271A]">
              <p className="font-bold">Koneksi Server Terputus</p>
              <p className="mt-1 leading-relaxed">{offlineError}</p>
            </div>
          ) : health?.services ? (
            <div className="space-y-2.5 text-xs">
              <div className="liquid-subcard flex items-center justify-between p-3">
                <span className="font-semibold text-[#1D1612]">Cloud &amp; QR Lintas HP</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#1E6B47]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {health.blob_storage_ready ? "Vercel Blob Aktif" : "Lokal"}
                </span>
              </div>
              <div className="liquid-subcard flex items-center justify-between p-3">
                <span className="font-semibold text-[#1D1612]">Gemini Vision (Analisis Foto)</span>
                {health.services.gemini_vision.ready ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1E6B47]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Siap
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#A9281D]">
                    <AlertCircle className="h-3.5 w-3.5" /> API Key Kosong
                  </span>
                )}
              </div>
              <div className="liquid-subcard flex items-center justify-between p-3">
                <span className="font-semibold text-[#1D1612]">Bot Telegram</span>
                {health.services.telegram_bot.ready ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1E6B47]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Aktif
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#A6600E]">
                    <AlertTriangle className="h-3.5 w-3.5" /> Share Link
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-6 text-xs text-[#5C4E44]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Mengecek status sistem...
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={checking}
              onClick={fetchHealth}
              className="jelly-btn-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white"
            >
              {checking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Cek Ulang</span>
            </button>
          </div>
        </div>
      </LiquidModal>
    </>
  );
}
