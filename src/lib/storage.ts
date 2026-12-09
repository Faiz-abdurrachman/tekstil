import fs from "fs";
import os from "os";
import path from "path";
import type { FabricItem } from "@/core/types";
import { SAMPLE_FABRICS } from "@/data/sample-fabrics";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sanggit-data")
  : path.join(process.cwd(), "data");
const RUNTIME_FILE = path.join(DATA_DIR, "runtime-fabrics.json");

// In-memory cache fallback for read-only serverless filesystems (e.g. Vercel)
let memoryStore: FabricItem[] = [];

function readRuntimeFile(): FabricItem[] {
  try {
    if (fs.existsSync(RUNTIME_FILE)) {
      const raw = fs.readFileSync(RUNTIME_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to memoryStore on read-only environments
  }
  return memoryStore;
}

const MAX_CUSTOM_FABRICS = 50;

function writeRuntimeFile(items: FabricItem[]): void {
  const capped = items.slice(0, MAX_CUSTOM_FABRICS);
  memoryStore = capped;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${RUNTIME_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(capped, null, 2), "utf-8");
    fs.renameSync(tmpFile, RUNTIME_FILE);
  } catch {
    // Silently stay in memoryStore if serverless filesystem is read-only
  }
}

export function listAllFabrics(): FabricItem[] {
  const custom = readRuntimeFile();
  const sampleIds = new Set(SAMPLE_FABRICS.map((f) => f.id));
  const filteredCustom = custom.filter((f) => !sampleIds.has(f.id));
  return [...filteredCustom, ...SAMPLE_FABRICS];
}

export function getFabricById(id: string): FabricItem | null {
  const all = listAllFabrics();
  return all.find((f) => f.id === id) ?? null;
}

export function saveFabric(item: FabricItem): FabricItem {
  const existing = readRuntimeFile();
  const updated = [item, ...existing.filter((f) => f.id !== item.id)].slice(
    0,
    MAX_CUSTOM_FABRICS
  );
  writeRuntimeFile(updated);
  return item;
}

export function incrementFabricScan(id: string): number {
  const existing = readRuntimeFile();
  const idx = existing.findIndex((f) => f.id === id);
  if (idx >= 0) {
    existing[idx].scan_count = (existing[idx].scan_count ?? 0) + 1;
    writeRuntimeFile(existing);
    return existing[idx].scan_count;
  }
  const sample = SAMPLE_FABRICS.find((f) => f.id === id);
  if (sample) {
    sample.scan_count += 1;
    return sample.scan_count;
  }
  return 0;
}
