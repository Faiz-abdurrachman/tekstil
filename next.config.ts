import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["three"],
  serverExternalPackages: ["@gradio/client", "@napi-rs/canvas"],
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/api/fabrics/analyze": ["./prompts/**/*"],
    "/api/try-on": ["./prompts/**/*", "./public/samples/**/*"],
    "/api/telegram/webhook": ["./prompts/**/*", "./public/samples/**/*"],
    "/api/marketing/clean": ["./prompts/**/*"],
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
