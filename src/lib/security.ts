import crypto from "crypto";
import path from "path";

export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const FABRIC_ID_REGEX = /^[a-zA-Z0-9_-]{3,48}$/;
export const SAFE_IMAGE_DATA_URL_REGEX =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\r\n]+$/i;
export const SAFE_LOCAL_IMAGE_PATH_REGEX =
  /^\/(samples|uploads)\/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$/i;

/** ~5.5 MB base64 ceiling to prevent memory/serverless body DoS while fitting crisp photos. */
export const MAX_IMAGE_DATA_URL_CHARS = 7_500_000;

/**
 * Strictly validates an inline raster image data URL (JPEG, PNG, WebP only).
 * Blocks image/svg+xml (stored XSS), javascript:, arbitrary URLs, and oversized payloads.
 */
export function isSafeImageDataUrl(value: string): boolean {
  if (!value || value.length < 24 || value.length > MAX_IMAGE_DATA_URL_CHARS) {
    return false;
  }
  return SAFE_IMAGE_DATA_URL_REGEX.test(value);
}

/**
 * Validates either a safe raster image data URL OR a constrained static path under /samples/ or /uploads/.
 * Prevents path traversal (..), SSRF external URLs, and stored SVG/script schemes.
 */
export function isSafeStoredImageUrl(value: string): boolean {
  if (!value || value.length > MAX_IMAGE_DATA_URL_CHARS) return false;
  if (value.startsWith("data:")) {
    return isSafeImageDataUrl(value);
  }
  if (value.includes("..") || value.includes("\\")) return false;
  return SAFE_LOCAL_IMAGE_PATH_REGEX.test(value);
}

/**
 * Strictly allows only Vercel Public Blob CDN URLs for trusted server-side texture fetches.
 */
export function isTrustedVercelBlobUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/**
 * Resolves a public/ static image path safely with canonical containment verification.
 * Returns null if the resolved path escapes <cwd>/public/.
 */
export function resolveSafePublicPath(relativeUrl: string): string | null {
  if (!relativeUrl || relativeUrl.includes("\0")) return null;
  const publicDir = path.resolve(process.cwd(), "public");
  const cleanRel = relativeUrl.replace(/^\/+/, "");
  const resolved = path.resolve(publicDir, cleanRel);
  if (!resolved.startsWith(publicDir + path.sep)) {
    return null;
  }
  return resolved;
}

/**
 * Constant-time secret token comparison using SHA-256 digests so token length never leaks timing.
 */
export function timingSafeSecretMatch(provided: string | null, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = crypto.createHash("sha256").update(provided, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Generates a cryptographically strong short alphanumeric ID.
 */
export function generateSafeId(prefix: string, bytes = 4): string {
  return `${prefix}_${crypto.randomBytes(bytes).toString("hex")}`;
}
