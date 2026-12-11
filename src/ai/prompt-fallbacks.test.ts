import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  CATALOG_CARD_PROMPT,
  CLEAN_SCENE_PROMPT,
  FABRIC_PROMPT_V1,
  FABRIC_PROMPT_V2,
  TRYON_GARMENT_PROMPT,
  loadPromptFile,
} from "./prompt-fallbacks";

function readPromptFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf-8").trim();
}

describe("prompt fallbacks stay in sync with canonical prompt files", () => {
  it("embedded v1 fabric prompt matches prompts/v1/analyze-fabric.txt", () => {
    expect(FABRIC_PROMPT_V1.trim()).toBe(readPromptFile("prompts/v1/analyze-fabric.txt"));
  });

  it("embedded v2 fabric prompt matches prompts/v2/analyze-fabric.txt", () => {
    expect(FABRIC_PROMPT_V2.trim()).toBe(readPromptFile("prompts/v2/analyze-fabric.txt"));
  });

  it("embedded try-on prompt matches prompts/v2/try-on-garment.txt", () => {
    expect(TRYON_GARMENT_PROMPT.trim()).toBe(readPromptFile("prompts/v2/try-on-garment.txt"));
  });

  it("embedded clean-scene prompt matches prompts/v1/clean-scene.txt", () => {
    expect(CLEAN_SCENE_PROMPT.trim()).toBe(readPromptFile("prompts/v1/clean-scene.txt"));
  });

  it("embedded catalog-card prompt matches prompts/v2/catalog-card.txt", () => {
    expect(CATALOG_CARD_PROMPT.trim()).toBe(readPromptFile("prompts/v2/catalog-card.txt"));
  });
});

describe("loadPromptFile resilience", () => {
  it("returns the embedded fallback when the file is missing", () => {
    const out = loadPromptFile("prompts/does-not-exist.txt", "FALLBACK_BODY");
    expect(out).toBe("FALLBACK_BODY");
  });

  it("returns real file content when present", () => {
    const out = loadPromptFile("prompts/v1/analyze-fabric.txt", "FALLBACK_BODY");
    expect(out.trim()).toBe(readPromptFile("prompts/v1/analyze-fabric.txt"));
  });
});
