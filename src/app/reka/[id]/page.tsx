import React from "react";
import { getFabricById } from "@/lib/storage";
import { FabricRouteLoader } from "@/components/FabricRouteLoader";

export const dynamic = "force-dynamic";

export default async function RekaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fabric = await getFabricById(id);
  return <FabricRouteLoader fabricId={id} initialFabric={fabric} mode="reka" />;
}
