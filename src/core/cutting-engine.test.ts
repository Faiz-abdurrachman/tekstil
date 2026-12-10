import { describe, expect, it } from "vitest";
import { calculateFabricCutting, inferSizeFromChest } from "./cutting-engine";

describe("Deterministic Cutting & Sanggit Engine (0% AI)", () => {
  it("E12: 225x115cm Kemeja Pendek L + Sanggit ON -> CUKUP (+20 cm)", () => {
    const res = calculateFabricCutting({
      model_type: "kemeja_pendek",
      fabric_length_cm: 225,
      fabric_width_cm: 115,
      size_mode: "standard",
      size_code: "L",
      sanggit_enabled: true,
      combo_solid_enabled: false,
    });
    expect(res.status).toBe("cukup");
    expect(res.required_cm).toBe(205);
    expect(res.delta_cm).toBe(20);
  });

  it("E13: 225x115cm Kemeja Panjang XL + Sanggit ON -> KURANG (-30 cm)", () => {
    const res = calculateFabricCutting({
      model_type: "kemeja_panjang",
      fabric_length_cm: 225,
      fabric_width_cm: 115,
      size_mode: "standard",
      size_code: "XL",
      sanggit_enabled: true,
      combo_solid_enabled: false,
    });
    expect(res.status).toBe("kurang");
    expect(res.required_cm).toBe(255);
    expect(res.delta_cm).toBe(-30);
    expect(res.suggestions.some((s) => s.id === "enable_combo")).toBe(true);
    expect(res.suggestions.some((s) => s.id === "switch_short_sleeve")).toBe(true);
  });

  it("E14: 225x115cm Kemeja Panjang XL + Sanggit ON + Combo Polos ON -> CUKUP (+15 cm)", () => {
    const res = calculateFabricCutting({
      model_type: "kemeja_panjang",
      fabric_length_cm: 225,
      fabric_width_cm: 115,
      size_mode: "standard",
      size_code: "XL",
      sanggit_enabled: true,
      combo_solid_enabled: true,
    });
    expect(res.status).toBe("cukup");
    expect(res.required_cm).toBe(210);
    expect(res.delta_cm).toBe(15);
  });

  it("E15: 225x115cm Tunik/Dress L + Sanggit OFF -> PAS (delta 0 cm)", () => {
    const res = calculateFabricCutting({
      model_type: "tunik_dress",
      fabric_length_cm: 225,
      fabric_width_cm: 115,
      size_mode: "standard",
      size_code: "L",
      sanggit_enabled: false,
      combo_solid_enabled: false,
    });
    expect(res.status).toBe("pas");
    expect(res.required_cm).toBe(225);
    expect(res.delta_cm).toBe(0);
  });

  it("E16: 200x105cm narrow fabric (<110cm) Outer XL + Sanggit ON -> KURANG with +15cm width correction", () => {
    const res = calculateFabricCutting({
      model_type: "outer_modern",
      fabric_length_cm: 200,
      fabric_width_cm: 105,
      size_mode: "standard",
      size_code: "XL",
      sanggit_enabled: true,
      combo_solid_enabled: false,
    });
    expect(res.width_correction_cm).toBe(15);
    expect(res.required_cm).toBe(240);
    expect(res.status).toBe("kurang");
  });

  it("Custom measurements accurately infer size and extra length allowance", () => {
    expect(inferSizeFromChest(116)).toBe("XL");
    const res = calculateFabricCutting({
      model_type: "kemeja_panjang",
      fabric_length_cm: 250,
      fabric_width_cm: 115,
      size_mode: "custom",
      size_code: "M",
      custom_measurements: { chest_cm: 116, length_cm: 80, sleeve_cm: 66 },
      sanggit_enabled: true,
      combo_solid_enabled: false,
    });
    expect(res.effective_size).toBe("XL");
    expect(res.custom_extra_cm).toBe(16); // (80-74)*2 + (66-62)
    expect(res.required_cm).toBe(271);
    expect(res.status).toBe("kurang");
  });

  it("FitStyle deterministically adjusts required yardage (slim -5cm, regular 0cm, relaxed +15cm)", () => {
    const base = {
      model_type: "kemeja_panjang" as const,
      fabric_length_cm: 225,
      fabric_width_cm: 115,
      size_mode: "standard" as const,
      size_code: "L" as const,
      sanggit_enabled: false,
      combo_solid_enabled: false,
    };
    const slim = calculateFabricCutting({ ...base, fit_style: "slim" });
    const reg = calculateFabricCutting({ ...base, fit_style: "regular" });
    const relaxed = calculateFabricCutting({ ...base, fit_style: "relaxed" });

    expect(slim.fit_extra_cm).toBe(-5);
    expect(slim.required_cm).toBe(210);
    expect(slim.status).toBe("cukup");

    expect(reg.fit_extra_cm).toBe(0);
    expect(reg.required_cm).toBe(215);
    expect(reg.status).toBe("pas");

    expect(relaxed.fit_extra_cm).toBe(15);
    expect(relaxed.required_cm).toBe(230);
    expect(relaxed.status).toBe("kurang");
  });

  it("order_two_sheets never claims 'cukup' when two sheets are still short", () => {
    const short = calculateFabricCutting({
      model_type: "kemeja_panjang",
      fabric_length_cm: 130,
      fabric_width_cm: 115,
      size_mode: "custom",
      size_code: "XXL",
      custom_measurements: { chest_cm: 140, length_cm: 105, sleeve_cm: 75 },
      sanggit_enabled: true,
      combo_solid_enabled: false,
    });
    const two = short.suggestions.find((s) => s.id === "order_two_sheets");
    expect(two).toBeDefined();
    expect(two!.resulting_delta_cm).toBe(260 - short.required_cm);
    const expectedStatus =
      two!.resulting_delta_cm >= 15 ? "cukup" : two!.resulting_delta_cm >= 0 ? "pas" : "kurang";
    expect(two!.resulting_status).toBe(expectedStatus);
  });
});
