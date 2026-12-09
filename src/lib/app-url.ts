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
