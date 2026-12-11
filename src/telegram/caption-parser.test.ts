import { describe, expect, it } from "vitest";
import { calculateFabricCutting } from "@/core/cutting-engine";
import { parseCekCommand, parseEditReply, parseFabricCaption } from "./caption-parser";

describe("Telegram Deterministic Parsers", () => {
  it("parses empty caption with Wukirsari standard defaults", () => {
    expect(parseFabricCaption("")).toEqual({
      length_cm: 250,
      width_cm: 110,
      price_idr: 1200000,
      dye_type: "alam",
      user_motif_hint: "",
    });
  });

  it("parses flexible caption with dimensions, rb/jt price, dye, and motif name", () => {
    expect(parseFabricCaption("250x115 850rb alam Sido Mukti")).toEqual({
      length_cm: 250,
      width_cm: 115,
      price_idr: 850000,
      dye_type: "alam",
      user_motif_hint: "Sido Mukti",
    });

    expect(parseFabricCaption("1.2jt sintetis 200x110 Sekar Jagad")).toEqual({
      length_cm: 200,
      width_cm: 110,
      price_idr: 1200000,
      dye_type: "sintetis",
      user_motif_hint: "Sekar Jagad",
    });
  });

  it("parses quick admin edit replies (motif name and/or price)", () => {
    expect(parseEditReply("Wahyu Tumurun Sogan, 950rb")).toMatchObject({
      motif_name: "Wahyu Tumurun Sogan",
      price_idr: 950000,
    });
    expect(parseEditReply("1100000")).toMatchObject({
      motif_name: undefined,
      price_idr: 1100000,
    });
    expect(parseEditReply("250x110, sintetis, 1.2jt")).toMatchObject({
      length_cm: 250,
      width_cm: 110,
      dye_type: "sintetis",
      price_idr: 1200000,
      motif_name: undefined,
    });
  });

  it("parses /cek command and produces exact deterministic cutting verdict", () => {
    const parsed = parseCekCommand("/cek panjang XL 225 sanggit");
    expect(parsed.ok).toBe(true);
    const verdict = calculateFabricCutting(parsed.input!);
    expect(verdict.status).toBe("kurang");
    expect(verdict.delta_cm).toBe(-30);

    const parsedCombo = parseCekCommand("/cek panjang XL 225 sanggit polos");
    expect(parsedCombo.ok).toBe(true);
    const verdictCombo = calculateFabricCutting(parsedCombo.input!);
    expect(verdictCombo.status).toBe("cukup");
    expect(verdictCombo.delta_cm).toBe(15);
  });
});
