"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera } from "lucide-react";
import type { FabricItem } from "@/core/types";
import { getClientFabricById } from "@/lib/client-fabric-cache";
import { TopNav } from "@/components/TopNav";
import { RekaClient } from "@/features/reka/RekaClient";
import { JahitClient } from "@/features/jahit/JahitClient";
import { PasarClient } from "@/features/pasar/PasarClient";

export function FabricRouteLoader({
  fabricId,
  initialFabric,
  mode,
}: {
  fabricId: string;
  initialFabric: FabricItem | null;
  mode: "reka" | "jahit" | "pasar";
}) {
  const [fabric, setFabric] = useState<FabricItem | null>(initialFabric);
  const [checkedLocal, setCheckedLocal] = useState<boolean>(Boolean(initialFabric));

  useEffect(() => {
    if (initialFabric) return;
    const cached = getClientFabricById(fabricId);
    if (cached) {
      setFabric(cached);
      setCheckedLocal(true);
      return;
    }

    // One-shot server retry: a transient Blob read / cold lambda on the QR
    // scanner's phone should not permanently show "Kain belum ditemukan".
    // No ?src= -> does not inflate gallery scan counters.
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/fabrics/${encodeURIComponent(fabricId)}`);
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; fabric?: FabricItem };
          if (!cancelled && data?.fabric?.id) setFabric(data.fabric);
        }
      } catch {
        // Ignore: fall through to the not-found screen.
      }
      if (!cancelled) setCheckedLocal(true);
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [fabricId, initialFabric]);

  if (!fabric && !checkedLocal) {
    return (
      <div className="min-h-screen">
        <TopNav />
        <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-[#635449]">
          Memuat data kain batik...
        </div>
      </div>
    );
  }

  if (!fabric) {
    return (
      <div className="min-h-screen">
        <TopNav />
        <main className="mx-auto max-w-xl px-4 py-14">
          <div className="liquid-glass space-y-4 p-6 text-center sm:p-8">
            <h1 className="font-editorial text-2xl font-semibold text-[#1E1510]">
              Kain belum ditemukan di sesi server ini
            </h1>
            <p className="text-sm leading-relaxed text-[#5A4A3F]">
              Kain kustom yang baru diunggah tersimpan sementara di perangkat pengunggah dan memori
              server. Anda dapat memilih kain sampel galeri Wukirsari atau mengunggah ulang foto
              kain.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <Link
                href="/"
                className="jelly-btn-primary jelly-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Galeri
              </Link>
              <Link
                href="/unggah"
                className="jelly-btn-glass jelly-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-[#1E1510]"
              >
                <Camera className="h-4 w-4" />
                Unggah Foto Kain
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (mode === "reka") {
    return <RekaClient fabric={fabric} />;
  }

  if (mode === "pasar") {
    return <PasarClient fabric={fabric} />;
  }

  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#635449]">Memuat kalkulator kain...</div>
      }
    >
      <JahitClient fabric={fabric} />
    </Suspense>
  );
}
