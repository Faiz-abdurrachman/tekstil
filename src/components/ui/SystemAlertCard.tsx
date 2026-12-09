"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { resolveErrorGuide, type SystemErrorCode } from "@/lib/error-guide";

export interface AlertQuickAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}

interface HealthCheckResult {
  ok: boolean;
  backend_ok?: boolean;
  services?: {
    gemini_vision: { ready: boolean; primary_model: string };
    neural_vton: { ready: boolean; hf_token_set: boolean; engines: string[] };
    telegram_bot: { ready: boolean; bot_token_set: boolean; tailor_chat_set: boolean };
    cutting_engine_3d: { ready: boolean };
  };
  error?: string;
}

interface SystemAlertCardProps {
  code: SystemErrorCode | string;
  customTitle?: string;
  customExplanation?: string | null;
  customTips?: string[];
  actions?: AlertQuickAction[];
  showDiagnosticsButton?: boolean;
  compact?: boolean;
  className?: string;
}

export function SystemAlertCard({
  code,
  customTitle,
  customExplanation,
  customTips,
  actions = [],
  showDiagnosticsButton = true,
  compact = false,
  className = "",
}: SystemAlertCardProps) {
  const guide = resolveErrorGuide(code, customExplanation, customTips);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [health, setHealth] = useState<HealthCheckResult | null>(null);

  const tone =
    guide.severity === "error"
      ? {
          wrap: "border-[#B42318]/35 bg-[#FEF3F2]/92 text-[#7A271A]",
          badge: "bg-[#B42318] text-white",
          iconBox: "bg-[#FEE4E2] text-[#B42318]",
          Icon: AlertCircle,
        }
      : guide.severity === "warning"
        ? {
            wrap: "border-[#B4690E]/35 bg-[#FEF9EC]/92 text-[#713F12]",
            badge: "bg-[#B4690E] text-white",
            iconBox: "bg-[#FEF0C7] text-[#B4690E]",
            Icon: AlertTriangle,
          }
        : {
            wrap: "border-[#1E3A5F]/25 bg-[#F0F5FA]/92 text-[#1E3A5F]",
            badge: "bg-[#1E3A5F] text-white",
            iconBox: "bg-[#DBEAFE] text-[#1E3A5F]",
            Icon: Info,
          };

  const ToneIcon = tone.Icon;

  const handleCopyEnv = async () => {
    if (!guide.env_snippet) return;
    try {
      await navigator.clipboard.writeText(guide.env_snippet);
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleRunDiagnostics = async () => {
    setCheckingHealth(true);
    try {
      const r = await fetch("/api/health", { cache: "no-store" });
      if (!r.ok) {
        setHealth({ ok: false, error: `Server merespons HTTP ${r.status}` });
      } else {
        const data = await r.json();
        setHealth(data);
      }
    } catch {
      const originLabel =
        typeof window !== "undefined" ? window.location.origin : "server backend";
      setHealth({
        ok: false,
        error: `Server backend (${originLabel}) tidak merespons. Pastikan server aktif dan koneksi internet stabil.`,
      });
    } finally {
      setCheckingHealth(false);
    }
  };

  return (
    <div
      role="alert"
      className={`rounded-3xl border backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(30,21,16,0.16)] ${tone.wrap} ${
        compact ? "p-3.5" : "p-4 sm:p-5"
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${tone.iconBox}`}
        >
          <ToneIcon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold leading-snug">{customTitle || guide.title_id}</h3>
            <span
              className={`font-mono-num rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${tone.badge}`}
            >
              {guide.code}
            </span>
          </div>

          <p className="text-xs leading-relaxed opacity-95">{guide.explanation_id}</p>

          {/* Actionable Numbered Solution Steps */}
          <div className="rounded-2xl border border-white/80 bg-white/75 p-3 text-[#1E1510]">
            <p className="text-[11px] font-bold tracking-wide text-[#5A4A3F]">
              Solusi Cepat yang Bisa Langsung Dijalankan:
            </p>
            <ol className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#3E2F25]">
              {guide.solve_steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono-num mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F]/12 text-[10px] font-bold text-[#1E3A5F]">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {guide.env_snippet && (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#1E1510] px-3 py-2 text-[11px] text-[#F9F4EC]">
                <code className="font-mono-num overflow-x-auto whitespace-pre">
                  {guide.env_snippet}
                </code>
                <button
                  type="button"
                  onClick={handleCopyEnv}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25"
                >
                  {copiedEnv ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedEnv ? "Disalin" : "Salin"}
                </button>
              </div>
            )}
          </div>

          {/* 1-Click Action Buttons */}
          {(actions.length > 0 || showDiagnosticsButton) && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {actions.map((act, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={act.disabled}
                  onClick={act.onClick}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 py-1.5 text-left text-xs font-semibold leading-tight transition active:scale-[0.97] disabled:opacity-50 ${
                    act.variant === "primary"
                      ? "jelly-btn-primary text-white"
                      : "jelly-btn-glass text-[#1E1510]"
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                  <span>{act.label}</span>
                </button>
              ))}

              {showDiagnosticsButton && (
                <button
                  type="button"
                  disabled={checkingHealth}
                  onClick={handleRunDiagnostics}
                  className="jelly-btn-glass inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold leading-tight text-[#1E1510] transition active:scale-[0.97]"
                >
                  {checkingHealth ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Activity className="h-3.5 w-3.5 text-[#1E3A5F]" />
                  )}
                  <span>{checkingHealth ? "Mengecek..." : "Cek Status Sistem"}</span>
                </button>
              )}
            </div>
          )}

          {/* Live Inline System Diagnostics Output */}
          {health && (
            <div className="rounded-2xl border border-white/80 bg-white/88 p-3 text-xs text-[#1E1510]">
              {!health.ok || !health.services ? (
                <p className="font-semibold text-[#B42318]">
                  Backend Offline: {health.error || "Tidak dapat menghubungi /api/health."}
                </p>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#1E3A5F]">
                    Hasil Diagnosa Sistem Langsung (/api/health):
                  </p>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1F7A4C]" />
                      <span>Backend & 3D Engine: Aktif</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {health.services.gemini_vision.ready ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1F7A4C]" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#B42318]" />
                      )}
                      <span>
                        Gemini Vision:{" "}
                        {health.services.gemini_vision.ready ? "Siap" : "API Key Kosong"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1F7A4C]" />
                      <span>
                        Neural Try-On:{" "}
                        {health.services.neural_vton.hf_token_set
                          ? "Siap (HF Token Aktif)"
                          : "Siap (Mode Gratis ZeroGPU)"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {health.services.telegram_bot.ready ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1F7A4C]" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B4690E]" />
                      )}
                      <span>
                        Bot Telegram:{" "}
                        {health.services.telegram_bot.ready ? "Aktif" : "Mode Share Link"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
