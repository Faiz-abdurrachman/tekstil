import React from "react";
import { notFound } from "next/navigation";
import { getFabricById } from "@/lib/storage";
import { RekaClient } from "@/features/reka/RekaClient";

export const dynamic = "force-dynamic";

export default async function RekaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fabric = getFabricById(id);
  if (!fabric) {
    notFound();
  }
  return <RekaClient fabric={fabric} />;
}
