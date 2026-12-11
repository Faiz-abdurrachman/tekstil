import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runMarketingAgent } from "./agent";

/**
 * Exercises the LLM ↔ tool loop against a mocked OpenAI-compatible endpoint, so
 * we can prove the agent routes to the right tools and queues posters without
 * any network cost. The real transport is a plain fetch to the resolved
 * provider base URL (Mux / OpenRouter / custom).
 */

function mockFetchSequence(responses: unknown[]) {
  let i = 0;
  return vi.fn(async () => {
    const body = responses[Math.min(i, responses.length - 1)];
    i += 1;
    return {
      ok: true,
      status: 200,
      json: async () => body,
    } as unknown as Response;
  });
}

const PROVIDER_ENV = [
  "LLM_PROVIDER",
  "LLM_BASE_URL",
  "LLM_API_KEY",
  "LLM_MODEL",
  "MUX_API_KEY",
  "MUX_BASE_URL",
  "MUX_MODEL",
  "OPENROUTER_API_KEY",
  "OPENROUTER_BASE_URL",
  "OPENROUTER_MODEL",
];

describe("marketing agent loop (mocked provider)", () => {
  const saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const k of PROVIDER_ENV) {
      saved[k] = process.env[k];
      delete process.env[k];
    }
    process.env.OPENROUTER_API_KEY = "test-key-1234567890";
    process.env.OPENROUTER_BASE_URL = "https://mock.openrouter.local/v1";
  });

  afterEach(() => {
    for (const k of PROVIDER_ENV) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
    vi.restoreAllMocks();
  });

  it("calls a tool then answers, without inventing data", async () => {
    const fetchMock = mockFetchSequence([
      {
        model: "deepseek/deepseek-chat",
        usage: { prompt_tokens: 100, completion_tokens: 20, total_tokens: 120 },
        choices: [
          {
            message: {
              content: null,
              tool_calls: [
                {
                  id: "call_1",
                  type: "function",
                  function: { name: "get_fabric", arguments: '{"ref":"WKR-2026-001"}' },
                },
              ],
            },
          },
        ],
      },
      {
        model: "deepseek/deepseek-chat",
        usage: { prompt_tokens: 150, completion_tokens: 40, total_tokens: 190 },
        choices: [
          {
            message: {
              content: "Kain WKR-2026-001 adalah Wahyu Tumurun Sogan, 225x115 cm, Rp 850.000.",
            },
          },
        ],
      },
    ]);
    vi.stubGlobal("fetch", fetchMock);

    const res = await runMarketingAgent({
      chatId: 1,
      isAdmin: true,
      userText: "info kain WKR-2026-001",
    });

    expect(res.ok).toBe(true);
    expect(res.toolCalls).toContain("get_fabric");
    expect(res.reply).toContain("WKR-2026-001");
    expect(res.pendingPosters).toHaveLength(0);
  });

  it("queues a poster when the model requests render_poster", async () => {
    const fetchMock = mockFetchSequence([
      {
        model: "deepseek/deepseek-chat",
        usage: { prompt_tokens: 90, completion_tokens: 20, total_tokens: 110 },
        choices: [
          {
            message: {
              content: null,
              tool_calls: [
                {
                  id: "call_p",
                  type: "function",
                  function: {
                    name: "render_poster",
                    arguments: '{"ref":"WKR-2026-001","kind":"instagram"}',
                  },
                },
              ],
            },
          },
        ],
      },
      {
        model: "deepseek/deepseek-chat",
        usage: { prompt_tokens: 120, completion_tokens: 15, total_tokens: 135 },
        choices: [{ message: { content: "Poster feed sudah saya siapkan." } }],
      },
    ]);
    vi.stubGlobal("fetch", fetchMock);

    const res = await runMarketingAgent({
      chatId: 1,
      isAdmin: true,
      userText: "buat kit instagram WKR-2026-001",
    });

    expect(res.ok).toBe(true);
    expect(res.toolCalls).toContain("render_poster");
    expect(res.pendingPosters).toEqual([{ fabric_id: "kain_wkr_001", kind: "instagram" }]);
  });

  it("returns ok:false when the LLM is not configured", async () => {
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.MUX_API_KEY;
    delete process.env.LLM_API_KEY;
    const res = await runMarketingAgent({ chatId: 1, isAdmin: true, userText: "halo" });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("LLM_NOT_CONFIGURED");
  });

  it("auto-detects Mux provider from MUX_API_KEY", async () => {
    delete process.env.OPENROUTER_API_KEY;
    process.env.MUX_API_KEY = "mux-key-1234567890";
    process.env.MUX_BASE_URL = "https://mock.mux.local/v1";
    const fetchMock = mockFetchSequence([
      {
        model: "deepseek-v4.1-flash",
        usage: { prompt_tokens: 80, completion_tokens: 10, total_tokens: 90 },
        choices: [{ message: { content: "Halo dari Mux." } }],
      },
    ]);
    vi.stubGlobal("fetch", fetchMock);

    const res = await runMarketingAgent({ chatId: 1, isAdmin: true, userText: "halo" });
    expect(res.ok).toBe(true);
    expect(res.reply).toContain("Mux");

    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toContain("mock.mux.local");
    expect(url).toContain("/chat/completions");
  });
});
