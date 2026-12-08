import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getFabricById } from "@/lib/storage";
import { JahitClient } from "@/features/jahit/JahitClient";

export const dynamic = "force-dynamic";

export default async function JahitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fabric = getFabricById(id);
  if (!fabric) {
    notFound();
  }
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#635449]">Memuat kalkulator kain...</div>}>
      <JahitClient fabric={fabric} />
    </Suspense>
  );
}
