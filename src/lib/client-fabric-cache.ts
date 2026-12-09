import type { FabricItem } from "@/core/types";

const STORAGE_KEY = "sanggit_custom_fabrics_v1";
const MAX_LOCAL_FABRICS = 8;

export function saveClientFabric(item: FabricItem): void {
  if (typeof window === "undefined") return;
  try {
    const existing = listClientFabrics().filter((f) => f.id !== item.id);
    const next = [item, ...existing].slice(0, MAX_LOCAL_FABRICS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage quota or private-mode restrictions
  }
}

export function listClientFabrics(): FabricItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FabricItem[]) : [];
  } catch {
    return [];
  }
}

export function getClientFabricById(id: string): FabricItem | null {
  return listClientFabrics().find((f) => f.id === id) ?? null;
}
