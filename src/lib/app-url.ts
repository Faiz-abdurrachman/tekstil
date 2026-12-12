/**
 * Resolves the public origin URL reliably across localhost, Vercel Preview,
 * and Vercel Production without ever leaking localhost URLs in production QR/links.
 */
export function getAppBaseUrl(req?: Request): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const isVercel = Boolean(process.env.VERCEL);

  if (explicit && (!isVercel || !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(explicit))) {
    return explicit.replace(/\/$/, "");
  }

  if (req) {
    const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = forwardedHost || req.headers.get("host")?.trim();
    if (host) {
      const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
      const proto = forwardedProto || (/^(localhost|127\.0\.0\.1)/i.test(host) ? "http" : "https");
      return `${proto}://${host}`.replace(/\/$/, "");
    }
  }

  const prodUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodUrl) {
    return `https://${prodUrl.replace(/^https?:\/\//, "")}`.replace(/\/$/, "");
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "")}`.replace(/\/$/, "");
  }

  return "http://localhost:3000";
}

export interface PublicLinkReadiness {
  baseUrl: string;
  /** True only when the resolved app URL is a real https origin buyers can open. */
  isHttps: boolean;
  /** Mirrors isVercelBlobEnabled(): a Blob token lets the bot and Vercel web share fabrics. */
  sharedStorage: boolean;
  /** A buyer-facing 3D link is only trustworthy when both gates are satisfied. */
  ready: boolean;
}

/**
 * Explains *why* a buyer-facing /reka link may not open, so the Telegram bot can
 * tell the operator which env var to fix instead of showing one vague message.
 * The shared-storage check intentionally mirrors `isVercelBlobEnabled()` in
 * storage.ts without importing it (keeps this module dependency-free).
 */
export function getPublicLinkReadiness(): PublicLinkReadiness {
  const baseUrl = getAppBaseUrl();
  const isHttps = baseUrl.startsWith("https://");
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  const sharedStorage = Boolean(blobToken && blobToken.length > 10);
  return { baseUrl, isHttps, sharedStorage, ready: isHttps && sharedStorage };
}
