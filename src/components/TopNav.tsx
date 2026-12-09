"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Grid,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import { LiquidModal } from "@/components/ui/LiquidPrimitives";
import { JELLY_SPRING, jellyPillProps } from "@/lib/jelly";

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
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5">
            <motion.div
              whileHover={jellyPillProps.whileHover}
              whileTap={jellyPillProps.whileTap}
              transition={JELLY_SPRING}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-[#C8894B]/40 bg-gradient-to-br from-[#FFFDF9] to-[#F3E9DC] p-1 shadow-[0_6px_16px_-6px_rgba(30,21,16,0.22),inset_0_1px_1px_rgba(255,255,255,0.9)] sm:h-10 sm:w-10"
            >
              <img
                src="/brand/sanggit-mark.png"
                alt="Logo SANGGIT"
                className="h-7 w-7 object-contain sm:h-8 sm:w-8"
              />
            </motion.div>
            <div className="min-w-0 leading-tight">
              <span className="font-editorial block whitespace-nowrap text-base font-semibold tracking-[0.05em] text-[#1E1510] sm:text-lg">
                SANGGIT
              </span>
              <span className="block truncate text-[10px] font-medium text-[#5A4A3F] sm:text-[11px]">
                Batik Tulis Giriloyo
              </span>
            </div>
          </Link>

          <nav className="flex shrink-0 items-center gap-2">
            {/* Only surface diagnostic alert button if a real backend/API problem occurs */}
            {hasRealIssue && (
              <button
                type="button"
                onClick={() => {
                  setStatusModalOpen(true);
                  fetchHealth();
                }}
                title="Ada kendala koneksi sistem"
                className="jelly-btn-glass jelly-interactive inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#B42318]"
              >
                <span className="h-2 w-2 rounded-full bg-[#B42318]" />
                <span className="hidden sm:inline">
                  {isBackendDown ? "Offline" : "Cek API"}
                </span>
              </button>
            )}

            <Link
              href="/"
              className={`jelly-interactive inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors sm:h-10 sm:px-4 sm:text-sm ${
                pathname === "/"
                  ? "jelly-btn-glass text-[#1E1510]"
                  : "text-[#5A4A3F] hover:bg-white/60 hover:text-[#1E1510]"
              }`}
            >
              <Grid className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span>Galeri</span>
            </Link>

            <Link
              href="/unggah"
              className={`jelly-interactive inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold sm:h-10 sm:px-4 sm:text-sm ${
                pathname === "/unggah" ? "jelly-btn-sogan" : "jelly-btn-primary"
              }`}
            >
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>Unggah Kain</span>
              </span>
            </Link>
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
              <Activity className="h-4.5 w-4.5 text-[#1E3A5F]" />
              <h2 className="font-editorial text-lg font-semibold text-[#1E1510]">
                Status Sistem SANGGIT
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setStatusModalOpen(false)}
              className="jelly-btn-glass inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5A4A3F]"
              aria-label="Tutup diagnostik"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {offlineError ? (
            <div className="rounded-2xl border border-[#B42318]/35 bg-[#FEF3F2] p-3.5 text-xs text-[#7A271A]">
              <p className="font-bold">Koneksi Server Terputus</p>
              <p className="mt-1 leading-relaxed">{offlineError}</p>
            </div>
          ) : health?.services ? (
            <div className="space-y-2.5 text-xs">
              <div className="liquid-subcard flex items-center justify-between p-3">
                <span className="font-semibold text-[#1E1510]">Cloud &amp; QR Lintas HP</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#1F7A4C]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {health.blob_storage_ready ? "Vercel Blob Aktif" : "Lokal"}
                </span>
              </div>
              <div className="liquid-subcard flex items-center justify-between p-3">
                <span className="font-semibold text-[#1E1510]">Gemini Vision (Analisis Foto)</span>
                {health.services.gemini_vision.ready ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1F7A4C]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Siap
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" /> API Key Kosong
                  </span>
                )}
              </div>
              <div className="liquid-subcard flex items-center justify-between p-3">
                <span className="font-semibold text-[#1E1510]">Bot Telegram</span>
                {health.services.telegram_bot.ready ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1F7A4C]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Aktif
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#B4690E]">
                    <AlertTriangle className="h-3.5 w-3.5" /> Share Link
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-6 text-xs text-[#5A4A3F]">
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
