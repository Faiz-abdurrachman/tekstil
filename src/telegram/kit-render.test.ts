import { describe, expect, it } from "vitest";
import { loadImage } from "@napi-rs/canvas";
import { KIT_CHANNELS, renderKit, type KitChannel } from "./kit-render";
import { SAMPLE_FABRICS } from "@/data/sample-fabrics";

const EXPECTED: Record<KitChannel, { w: number; h: number }> = {
  instagram: { w: 1080, h: 1350 },
  tiktok: { w: 1080, h: 1920 },
  shopee: { w: 1000, h: 1000 },
  marketplace: { w: 1080, h: 1350 },
};

describe("two-slide kit renderer", () => {
  const fabric = SAMPLE_FABRICS[0];

  it("renders a single cloth slide at each channel's exact dimensions", async () => {
    for (const channel of KIT_CHANNELS) {
      const res = await renderKit({ fabric, channel, appBaseUrl: "https://sanggit.example" });
      expect(res.ok).toBe(true);
      expect(res.slides).toHaveLength(1);
      const img = await loadImage(res.slides[0].buffer);
      expect(img.width).toBe(EXPECTED[channel].w);
      expect(img.height).toBe(EXPECTED[channel].h);
      expect(res.slides[0].filename).toContain(channel);
    }
  });

  it("adds a second slide when an AI garment hero is supplied", async () => {
    const tex = await import("@/ai/try-on").then((m) => m.resolveFabricTextureBase64(fabric.id));
    const heroBuffer = Buffer.from(tex!.base64, "base64");
    const res = await renderKit({
      fabric,
      channel: "instagram",
      appBaseUrl: "https://sanggit.example",
      heroBuffer,
      presentation: "kemeja_panjang",
    });
    expect(res.ok).toBe(true);
    expect(res.slides).toHaveLength(2);
    expect(res.slides[1].filename).toContain("kemeja_panjang");
  });

  it("orders the five ready-to-upload cards with the authentic cloth first", async () => {
    const tex = await import("@/ai/try-on").then((m) => m.resolveFabricTextureBase64(fabric.id));
    const hero = Buffer.from(tex!.base64, "base64");
    const res = await renderKit({
      fabric,
      channel: "instagram",
      appBaseUrl: "https://sanggit.example",
      garmentImages: {
        kemeja_panjang: hero,
        kemeja_pendek: hero,
        outer_modern: hero,
        tunik_dress: hero,
      },
    });
    expect(res.ok).toBe(true);
    expect(res.slides.map((slide) => slide.filename)).toEqual([
      `${fabric.code}-instagram-1-kain.png`,
      `${fabric.code}-instagram-2-kemeja_panjang.png`,
      `${fabric.code}-instagram-3-kemeja_pendek.png`,
      `${fabric.code}-instagram-4-outer_modern.png`,
      `${fabric.code}-instagram-5-tunik_dress.png`,
    ]);
    for (const slide of res.slides) {
      const image = await loadImage(slide.buffer);
      expect([image.width, image.height]).toEqual([1080, 1350]);
    }
  });

  it("produces a non-empty channel-specific caption", async () => {
    for (const channel of KIT_CHANNELS) {
      const res = await renderKit({ fabric, channel, appBaseUrl: "https://sanggit.example" });
      expect(res.caption && res.caption.length).toBeGreaterThan(20);
    }
  });

  it("keeps the approved price intact while applying the same promo to rendered cards and captions", async () => {
    const priced = { ...fabric, price_idr: 750_000 };
    const regular = await renderKit({ fabric: priced, channel: "instagram", appBaseUrl: "https://sanggit.example" });
    const promo = await renderKit({ fabric: priced, channel: "instagram", appBaseUrl: "https://sanggit.example", promoPercent: 10 });
    expect(priced.price_idr).toBe(750_000);
    expect(promo.caption).toContain("675.000");
    expect(promo.caption).not.toBe(regular.caption);
    expect(promo.slides[0].buffer.equals(regular.slides[0].buffer)).toBe(false);
  });

  it("fails cleanly when the fabric photo cannot be resolved", async () => {
    const res = await renderKit({
      fabric: { ...fabric, id: "missing_id", texture_image_url: "/nope.png", original_image_url: "/nope.png" },
      channel: "shopee",
      appBaseUrl: "https://sanggit.example",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBeTruthy();
  });
});
