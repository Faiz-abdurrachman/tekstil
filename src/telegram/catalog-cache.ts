import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { list, put } from "@vercel/blob";
import type { CatalogPresentation } from "@/ai/openrouter-image";

/**
 * File-based cache for generated catalog visuals.
 *
 * Key = fabric + source-photo hash + presentation + model + prompt version.
 * Goal: a single paid image can be reused across Feed/Story/Shopee without
 * re-billing, while "Coba Lagi" can bypass it deliberately.
 *
 * Local dev writes under data/ (gitignored). Serverless uses tmp; production
 * reuse should move to Blob, which is out of scope for this local demo step.
 */

const CACHE_VERSION = "v2-five-slide";
const OUTER_VERSION = "v3-short-outer";
const BLOB_PREFIX = "marketing/catalog-cache/";

const CACHE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sanggit-data", "catalog-cache")
  : path.join(process.cwd(), "data", "catalog-cache");

export interface CacheKeyInput {
  fabricId: string;
  imageHash: string;
  presentation: CatalogPresentation;
  model: string;
}

export function hashImage(input: string | Buffer): string {
  return crypto.createHash("sha1").update(input).digest("hex").slice(0, 16);
}

export function makeCacheKey(input: CacheKeyInput): string {
  const raw = [input.presentation === "outer_modern" ? OUTER_VERSION : CACHE_VERSION, input.fabricId, input.imageHash, input.presentation, input.model].join("|");
  return crypto.createHash("sha1").update(raw).digest("hex");
}

export interface CachedImage {
  buffer: Buffer;
  mimeType: string;
}

export function readCachedImage(key: string): CachedImage | null {
  try {
    const file = path.join(CACHE_DIR, `${key}.bin`);
    const meta = path.join(CACHE_DIR, `${key}.json`);
    if (!fs.existsSync(file) || !fs.existsSync(meta)) return null;
    const info = JSON.parse(fs.readFileSync(meta, "utf-8")) as { mimeType?: string };
    return {
      buffer: fs.readFileSync(file),
      mimeType: info.mimeType || "image/png",
    };
  } catch {
    return null;
  }
}

export function writeCachedImage(key: string, image: CachedImage): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(path.join(CACHE_DIR, `${key}.bin`), image.buffer);
    fs.writeFileSync(
      path.join(CACHE_DIR, `${key}.json`),
      JSON.stringify({ mimeType: image.mimeType, cached_at: new Date().toISOString() })
    );
  } catch {
    // Cache is best-effort; never fail the request on FS issues.
  }
}

/** Share generated images between the always-on bot and the Vercel web app. */
export async function readCatalogImage(key: string): Promise<CachedImage | null> {
  const local = readCachedImage(key);
  if (local) return local;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const pathname = `${BLOB_PREFIX}${key}.png`;
    const { blobs } = await list({ prefix: pathname, limit: 1 });
    const blob = blobs.find((entry) => entry.pathname === pathname);
    if (!blob) return null;
    const response = await fetch(blob.url, { cache: "no-store" });
    if (!response.ok) return null;
    const image = { buffer: Buffer.from(await response.arrayBuffer()), mimeType: response.headers.get("content-type") || "image/png" };
    writeCachedImage(key, image);
    return image;
  } catch {
    return null;
  }
}

export async function writeCatalogImage(key: string, image: CachedImage): Promise<void> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await put(`${BLOB_PREFIX}${key}.png`, image.buffer, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: image.mimeType,
    });
  }
  writeCachedImage(key, image);
}

// --- Per-chat daily image budget (in-memory, per instance) -----------------

const DAY_MS = 24 * 60 * 60 * 1000;
const budgetByChat = new Map<number, { spentIdr: number; resetAt: number }>();

function dailyBudgetIdr(): number {
  const n = Number(process.env.IMAGE_DAILY_BUDGET_IDR);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function getImageBudgetRemainingIdr(chatId: number): number {
  const budget = dailyBudgetIdr();
  if (budget <= 0) return Number.POSITIVE_INFINITY;
  const entry = budgetByChat.get(chatId);
  const spent = entry && entry.resetAt > Date.now() ? entry.spentIdr : 0;
  return Math.max(0, budget - spent);
}

export function addImageSpend(chatId: number, costIdr: number): void {
  const now = Date.now();
  const entry = budgetByChat.get(chatId);
  const within = entry && entry.resetAt > now;
  budgetByChat.set(chatId, {
    spentIdr: (within ? entry!.spentIdr : 0) + Math.max(0, costIdr),
    resetAt: within ? entry!.resetAt : now + DAY_MS,
  });
}
