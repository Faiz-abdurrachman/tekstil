import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvas } from "@napi-rs/canvas";
import { generateCatalogImage, isImageGenConfigured } from "./openrouter-image";

/**
 * Mocks the OpenRouter Images API so no paid call is ever made in tests.
 * Proves: correct endpoint/body shape, base64 decoding, cost accounting, and
 * graceful failure when the provider returns errors or empty data.
 */

function realPngB64(): string {
  const size = 512;
  const c = createCanvas(size, size);
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#241912");
  g.addColorStop(1, "#e6d2b5");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2000; i += 1) {
    ctx.fillStyle = `rgba(${i % 255},${(i * 3) % 255},${(i * 7) % 255},0.6)`;
    ctx.fillRect((i * 37) % size, (i * 53) % size, 4, 4);
  }
  return c.toBuffer("image/png").toString("base64");
}

function mockJsonResponse(payload: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => payload,
  } as unknown as Response;
}

describe("openrouter image adapter", () => {
  const saved: Record<string, string | undefined> = {};
  const KEYS = ["OPENROUTER_API_KEY", "OPENROUTER_IMAGE_MODEL", "OPENROUTER_BASE_URL"];

  beforeEach(() => {
    for (const k of KEYS) {
      saved[k] = process.env[k];
      delete process.env[k];
    }
  });

  afterEach(() => {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
    vi.restoreAllMocks();
  });

  it("is not configured without a key", () => {
    expect(isImageGenConfigured()).toBe(false);
  });

  it("returns IMAGE_NOT_CONFIGURED (no network) when key is missing", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await generateCatalogImage({ referenceImage: "data:image/png;base64,AAAA", presentation: "kain" });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("IMAGE_NOT_CONFIGURED");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("calls the Images endpoint and decodes base64 on success", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    process.env.OPENROUTER_IMAGE_MODEL = "google/gemini-2.5-flash-image";
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockJsonResponse({
        data: [{ b64_json: realPngB64(), media_type: "image/png" }],
        usage: { prompt_tokens: 100, completion_tokens: 1290, cost: 0.04 },
      })
    );

    const res = await generateCatalogImage({
      referenceImage: "data:image/jpeg;base64,SOURCE",
      presentation: "kemeja_panjang",
      aspectRatio: "1:1",
    });

    expect(res.ok).toBe(true);
    expect(res.buffer && res.buffer.length > 0).toBe(true);
    expect(res.costSource).toBe("usage.cost");
    expect(res.costIdr).toBeGreaterThan(0);

    const [url, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("/images");
    expect(url).not.toContain("/chat/completions");
    const body = JSON.parse(String(init.body));
    expect(body.input_references[0].image_url.url).toBe("data:image/jpeg;base64,SOURCE");
    expect(body.response_format).toBe("b64_json");
    expect(body.prompt).toContain("batik");
  });

  it("surfaces provider errors without throwing", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockJsonResponse({ error: { message: "insufficient credits" } }, false, 402)
    );
    const res = await generateCatalogImage({
      referenceImage: "data:image/jpeg;base64,SOURCE",
      presentation: "kain",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain("insufficient");
  });

  it("uses actual per-image provider billing when usage is nested in the image response", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(mockJsonResponse({
      data: [{ b64_json: realPngB64(), media_type: "image/png", usage: { cost: 0.04 } }],
    }));
    const res = await generateCatalogImage({ referenceImage: "data:image/png;base64,SOURCE", presentation: "outer_modern" });
    expect(res.ok).toBe(true);
    expect(res.costSource).toBe("usage.cost");
    expect(res.costIdr).toBe(660);
  });

  it("rejects an empty image payload", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(mockJsonResponse({ data: [] }));
    const res = await generateCatalogImage({
      referenceImage: "data:image/jpeg;base64,SOURCE",
      presentation: "kain",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("EMPTY_IMAGE");
  });
});
