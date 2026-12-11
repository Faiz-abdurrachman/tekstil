import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getLlmConfig, getLlmProvider, getLlmModel, isLlmConfigured } from "./llm-client";

const KEYS = [
  "LLM_PROVIDER",
  "LLM_BASE_URL",
  "LLM_API_KEY",
  "LLM_MODEL",
  "LLM_MAX_TOKENS",
  "MUX_API_KEY",
  "MUX_BASE_URL",
  "MUX_MODEL",
  "OPENROUTER_API_KEY",
  "OPENROUTER_BASE_URL",
  "OPENROUTER_MODEL",
];

describe("dynamic LLM provider resolution", () => {
  const saved: Record<string, string | undefined> = {};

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
  });

  it("returns null config when nothing is set", () => {
    expect(getLlmConfig()).toBeNull();
    expect(isLlmConfigured()).toBe(false);
    expect(getLlmProvider()).toBeNull();
  });

  it("defaults to Mux when MUX_API_KEY is present", () => {
    process.env.MUX_API_KEY = "mux-key-1234567890";
    const cfg = getLlmConfig();
    expect(cfg?.provider).toBe("mux");
    expect(cfg?.baseUrl).toBe("https://gateway.devscale.id/v1");
    expect(cfg?.model).toBe("deepseek-v4.1-flash");
    expect(getLlmModel()).toBe("deepseek-v4.1-flash");
  });

  it("prefers OpenRouter when OPENROUTER_API_KEY is present", () => {
    process.env.MUX_API_KEY = "mux-key-1234567890";
    process.env.OPENROUTER_API_KEY = "sk-or-1234567890";
    expect(getLlmProvider()).toBe("openrouter");
  });

  it("explicit LLM_PROVIDER overrides auto-detection", () => {
    process.env.MUX_API_KEY = "mux-key-1234567890";
    process.env.OPENROUTER_API_KEY = "sk-or-1234567890";
    process.env.LLM_PROVIDER = "mux";
    expect(getLlmProvider()).toBe("mux");
  });

  it("supports a fully custom OpenAI-compatible endpoint", () => {
    process.env.LLM_PROVIDER = "custom";
    process.env.LLM_BASE_URL = "https://my-llm.example/v1";
    process.env.LLM_API_KEY = "custom-key-1234567890";
    process.env.LLM_MODEL = "my-model";
    const cfg = getLlmConfig();
    expect(cfg?.provider).toBe("custom");
    expect(cfg?.baseUrl).toBe("https://my-llm.example/v1");
    expect(cfg?.model).toBe("my-model");
  });

  it("generic LLM_* overrides win over provider-specific values", () => {
    process.env.MUX_API_KEY = "mux-key-1234567890";
    process.env.LLM_MODEL = "override-model";
    process.env.LLM_BASE_URL = "https://override.example/v1";
    const cfg = getLlmConfig();
    expect(cfg?.model).toBe("override-model");
    expect(cfg?.baseUrl).toBe("https://override.example/v1");
  });

  it("treats a short key as unconfigured", () => {
    process.env.MUX_API_KEY = "short";
    expect(getLlmConfig()).toBeNull();
  });
});
