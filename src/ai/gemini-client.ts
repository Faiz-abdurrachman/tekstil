import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

export function hasGeminiApiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in server environment.");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

export function getVisionModel(): string {
  return process.env.GEMINI_VISION_MODEL?.trim() || "gemini-3.5-flash-lite";
}

/**
 * Active Free Tier Gemini Vision fallback chain spanning independent rate-limit buckets:
 * 3.5 Flash-Lite (500 RPD) -> 3.1 Flash-Lite (500 RPD) -> 3.6 Flash -> 3.8 Flash -> 4 Hydrogen.
 */
export function getVisionModelFallbackChain(): string[] {
  return Array.from(
    new Set([
      getVisionModel(),
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3.6-flash",
      "gemini-3.8-flash",
      "gemini-4-hydrogen",
    ])
  );
}

/**
 * Gemini 3.5+ and 4+ deprecate sampling params (`temperature`, `topP`, `topK`).
 * Only pass `temperature` to legacy Gemini 2.x / pre-3.5 models.
 */
export function supportsLegacySamplingParams(model: string): boolean {
  return /^gemini-(2\.|3\.0|3\.1)/i.test(model);
}

export function getTryOnModel(): string {
  return process.env.GEMINI_TRYON_MODEL?.trim() || "gemini-3.1-flash-lite-image";
}
