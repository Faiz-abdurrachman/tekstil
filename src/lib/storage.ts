import fs from "fs";
import os from "os";
import path from "path";
import { list, put } from "@vercel/blob";
import type { FabricItem } from "@/core/types";
import { SAMPLE_FABRICS } from "@/data/sample-fabrics";
import { FABRIC_ID_REGEX } from "@/lib/security";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sanggit-data")
  : path.join(process.cwd(), "data");
const RUNTIME_FILE = path.join(DATA_DIR, "runtime-fabrics.json");
const MAX_CUSTOM_FABRICS = 50;
const BLOB_ITEMS_PREFIX = "fabrics/items/";
const BLOB_IMAGES_PREFIX = "fabrics/images/";

// In-memory cache for ultra-fast repeat reads & local fallback
let memoryStore: FabricItem[] = [];

export function isVercelBlobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN && process.env.BLOB_READ_WRITE_TOKEN.trim().length > 10);
}

function readLocalRuntimeFile(): FabricItem[] {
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
    // Fallback cleanly to memoryStore
  }
  return memoryStore;
}

function writeLocalRuntimeFile(items: FabricItem[]): void {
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
    // Silently stay in memoryStore if filesystem is read-only
  }
}

async function uploadDataUrlToBlob(pathname: string, dataUrl: string): Promise<string> {
  const match = dataUrl.match(/^data:(image\/(jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\r\n]+)$/i);
  if (!match) return dataUrl;
  const mime = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const ext = match[2].toLowerCase() === "png" ? "png" : match[2].toLowerCase() === "webp" ? "webp" : "jpg";
  const buffer = Buffer.from(match[3], "base64");
  const blob = await put(`${pathname}.${ext}`, buffer, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: mime,
  });
  return blob.url;
}

async function uploadLocalFileToBlob(pathname: string, relativeUrl: string): Promise<string> {
  const publicDir = path.resolve(process.cwd(), "public");
  const cleanRel = relativeUrl.replace(/^\/+/, "");
  const filePath = path.resolve(publicDir, cleanRel);
  if (!filePath.startsWith(publicDir + path.sep) || !fs.existsSync(filePath)) return relativeUrl;

  const ext = path.extname(filePath).toLowerCase();
  const contentType =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  const buffer = fs.readFileSync(filePath);
  const blob = await put(`${pathname}${ext || ".jpg"}`, buffer, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType,
  });
  return blob.url;
}

/**
 * Resolves any stored image reference to a URL the Vercel web app can serve:
 * data URLs and local /uploads files are pushed to Blob; absolute URLs pass through.
 */
async function resolveImageUrlForBlob(pathname: string, url: string): Promise<string> {
  if (url.startsWith("data:image/")) return uploadDataUrlToBlob(pathname, url);
  if (/^\/?uploads\//.test(url)) return uploadLocalFileToBlob(pathname, url);
  return url;
}

async function fetchFabricFromBlobById(id: string): Promise<FabricItem | null> {
  if (!isVercelBlobEnabled() || !FABRIC_ID_REGEX.test(id)) return null;
  try {
    const exactPath = `${BLOB_ITEMS_PREFIX}${id}.json`;
    const { blobs } = await list({ prefix: exactPath, limit: 2 });
    const match = blobs.find((b) => b.pathname === exactPath);
    if (!match) return null;
    const resp = await fetch(match.url, { cache: "no-store" });
    if (!resp.ok) return null;
    const parsed = (await resp.json()) as FabricItem;
    if (!parsed || typeof parsed.id !== "string") return null;
    // Warm local/memory cache
    const local = readLocalRuntimeFile().filter((f) => f.id !== parsed.id);
    writeLocalRuntimeFile([parsed, ...local]);
    return parsed;
  } catch (err) {
    console.warn("[Storage Blob Get]", err instanceof Error ? err.message : "unknown");
    return null;
  }
}

async function listFabricsFromBlob(): Promise<FabricItem[]> {
  if (!isVercelBlobEnabled()) return [];
  try {
    const { blobs } = await list({ prefix: BLOB_ITEMS_PREFIX, limit: 25 });
    const jsonBlobs = blobs
      .filter((b) => b.pathname.endsWith(".json"))
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
      .slice(0, 20);

    if (jsonBlobs.length === 0) return [];

    const settled = await Promise.allSettled(
      jsonBlobs.map(async (b) => {
        const resp = await fetch(b.url, { cache: "no-store" });
        if (!resp.ok) return null;
        return (await resp.json()) as FabricItem;
      })
    );

    const items: FabricItem[] = [];
    for (const r of settled) {
      if (r.status === "fulfilled" && r.value && typeof r.value.id === "string") {
        items.push(r.value);
      }
    }
    return items;
  } catch (err) {
    console.warn("[Storage Blob List]", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function listAllFabrics(): Promise<FabricItem[]> {
  const sampleIds = new Set(SAMPLE_FABRICS.map((f) => f.id));
  const byId = new Map<string, FabricItem>();

  // 1. Pull cloud-persisted custom fabrics from Vercel Blob (shared across ALL devices & Lambdas)
  const blobItems = await listFabricsFromBlob();
  for (const item of blobItems) {
    if (!sampleIds.has(item.id)) byId.set(item.id, item);
  }

  // 2. Merge local/memory items (covers instant writes or local dev without Blob token)
  const localItems = readLocalRuntimeFile();
  for (const item of localItems) {
    if (!sampleIds.has(item.id) && !byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  const mergedCustom = Array.from(byId.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return [...mergedCustom, ...SAMPLE_FABRICS];
}

export async function getFabricById(id: string): Promise<FabricItem | null> {
  // 1. Sample fabrics (instant, 0 latency)
  const sample = SAMPLE_FABRICS.find((f) => f.id === id);
  if (sample) return sample;

  // 2. Warm memory / local file
  const local = readLocalRuntimeFile().find((f) => f.id === id);
  if (local) return local;

  // 3. Persistent cross-device lookup in Vercel Blob
  return await fetchFabricFromBlobById(id);
}

export async function saveFabric(item: FabricItem): Promise<FabricItem> {
  let finalItem: FabricItem = item;

  if (isVercelBlobEnabled() && FABRIC_ID_REGEX.test(item.id)) {
    try {
      const origUrl = await resolveImageUrlForBlob(
        `${BLOB_IMAGES_PREFIX}${item.id}-orig`,
        item.original_image_url
      );

      const texUrl =
        item.texture_image_url === item.original_image_url
          ? origUrl
          : await resolveImageUrlForBlob(
              `${BLOB_IMAGES_PREFIX}${item.id}-tex`,
              item.texture_image_url
            );

      finalItem = {
        ...item,
        original_image_url: origUrl,
        texture_image_url: texUrl,
      };

      await put(`${BLOB_ITEMS_PREFIX}${finalItem.id}.json`, JSON.stringify(finalItem), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
    } catch (err) {
      console.warn("[Storage Blob Save]", err instanceof Error ? err.message : "unknown");
      // Keep original item so local/memory save still succeeds cleanly
      finalItem = item;
    }
  }

  const existing = readLocalRuntimeFile();
  const updated = [finalItem, ...existing.filter((f) => f.id !== finalItem.id)].slice(
    0,
    MAX_CUSTOM_FABRICS
  );
  writeLocalRuntimeFile(updated);
  return finalItem;
}

export interface BackfillResult {
  id: string;
  code: string;
  status: "migrated" | "skipped" | "failed";
  reason?: string;
  original_image_url?: string;
}

/**
 * One-time backfill: pushes every locally-stored custom fabric (images sitting in
 * public/uploads or as data URLs) up to Vercel Blob so the deployed catalog can
 * serve them. Existing Blob items the web already reads are skipped. Safe to run
 * repeatedly — overwrite is enabled and remote URLs pass through untouched.
 */
export async function migrateLocalFabricsToBlob(): Promise<BackfillResult[]> {
  if (!isVercelBlobEnabled()) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN belum diisi. Isi token Blob yang sama seperti web Vercel dulu."
    );
  }

  const localItems = readLocalRuntimeFile();
  const results: BackfillResult[] = [];

  for (const item of localItems) {
    if (!FABRIC_ID_REGEX.test(item.id)) {
      results.push({ id: item.id, code: item.code, status: "skipped", reason: "id tidak valid" });
      continue;
    }
    try {
      const isLocal = (url: string) => url.startsWith("data:image/") || /^\/?uploads\//.test(url);
      if (!isLocal(item.original_image_url) && !isLocal(item.texture_image_url)) {
        results.push({
          id: item.id,
          code: item.code,
          status: "skipped",
          reason: "sudah memakai URL publik",
        });
        continue;
      }
      const saved = await saveFabric(item);
      results.push({
        id: saved.id,
        code: saved.code,
        status: "migrated",
        original_image_url: saved.original_image_url,
      });
    } catch (err) {
      results.push({
        id: item.id,
        code: item.code,
        status: "failed",
        reason: err instanceof Error ? err.message : "unknown",
      });
    }
  }

  return results;
}

export async function incrementFabricScan(id: string): Promise<number> {
  const sample = SAMPLE_FABRICS.find((f) => f.id === id);
  if (sample) {
    sample.scan_count += 1;
    return sample.scan_count;
  }

  const existing = readLocalRuntimeFile();
  const idx = existing.findIndex((f) => f.id === id);
  let target: FabricItem | null = idx >= 0 ? existing[idx] : await fetchFabricFromBlobById(id);
  if (!target) return 0;

  target = { ...target, scan_count: (target.scan_count ?? 0) + 1 };
  const updated = [target, ...existing.filter((f) => f.id !== target!.id)].slice(
    0,
    MAX_CUSTOM_FABRICS
  );
  writeLocalRuntimeFile(updated);

  if (isVercelBlobEnabled() && FABRIC_ID_REGEX.test(target.id)) {
    try {
      await put(`${BLOB_ITEMS_PREFIX}${target.id}.json`, JSON.stringify(target), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
    } catch {
      // Non-fatal scan counter update
    }
  }

  return target.scan_count;
}
