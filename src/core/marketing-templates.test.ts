import { describe, expect, it } from "vitest";
import type { FabricItem } from "@/core/types";
import { buildMarketingKit } from "./marketing-templates";

const baseFabric: FabricItem = {
  id: "kain_wkr_abcd",
  code: "WKR-2026-012",
  group_id: "grp_a",
  group_name: "Kelompok Batik Sampel A",
  dusun: "Karang Kulon",
  motif_name: "Sido Mukti",
  motif_status: "confirmed",
  ai_motif_confidence: 0.9,
  length_cm: 250,
  width_cm: 115,
  price_idr: 850_000,
  dye_type: "alam",
  process_label: "Batik tulis tangan (pewarna alam)",
  original_image_url: "/samples/wahyu-tumurun.jpg",
  texture_image_url: "/samples/wahyu-tumurun.jpg",
  corners_norm: [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  palette_hex: ["#3B2A20", "#C8A165"],
  story_id: "Kain batik tulis dengan motif Sido Mukti.",
  story_en: "Hand-drawn batik cloth with Sido Mukti motif.",
  recommended_models: ["kemeja_panjang"],
  publish_status: "published",
  scan_count: 3,
  created_at: "2026-12-08T00:00:00.000Z",
  approved_at: "2026-12-08T00:00:00.000Z",
};

const BASE_URL = "https://sanggit.example";

describe("marketing kit (deterministic, 0% AI)", () => {
  it("includes verified dims, price and links in each platform caption", () => {
    const kit = buildMarketingKit(baseFabric, BASE_URL);
    for (const text of [
      kit.ig_feed_story,
      kit.ig_feed_direct,
      kit.ig_story,
      kit.wa_status,
      kit.shopee_description,
    ]) {
      expect(text).toContain("250 x 115 cm");
      expect(text).toContain("850.000");
    }
    expect(kit.ig_feed_story).toContain(`${BASE_URL}/reka/kain_wkr_abcd`);
    expect(kit.shopee_description).toContain(`${BASE_URL}/pasar/kain_wkr_abcd`);
    expect(kit.hashtags).toContain("#BatikTulisAsli");
  });

  it("never calls synthetic dye natural", () => {
    const kit = buildMarketingKit({ ...baseFabric, dye_type: "sintetis" }, BASE_URL);
    const all = [kit.ig_feed_story, kit.ig_feed_direct, kit.shopee_title, kit.shopee_description].join("\n");
    expect(all).not.toMatch(/pewarna(?:an)?\s+alam(?:i)?|natural dye/i);
    expect(all).toMatch(/sintetis/i);
  });

  it("does not claim a pakem name when motif needs artisan confirmation", () => {
    const kit = buildMarketingKit(
      {
        ...baseFabric,
        motif_name: "Batik Tulis Wukirsari (Belum Dinamai)",
        motif_status: "needs_artisan_confirmation",
      },
      BASE_URL
    );
    expect(kit.ig_feed_story).not.toContain("Belum Dinamai");
    expect(kit.shopee_title).not.toContain("Belum Dinamai");
    expect(kit.shopee_title).toContain("Batik Tulis Khas Giriloyo");
  });

  it("keeps the Shopee title within the 255 character limit", () => {
    const kit = buildMarketingKit(
      { ...baseFabric, motif_name: "M".repeat(400) },
      BASE_URL
    );
    expect(kit.shopee_title.length).toBeLessThanOrEqual(255);
  });
});
