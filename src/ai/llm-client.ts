/**
 * Provider-agnostic OpenAI-compatible LLM client (native fetch, no new deps).
 *
 * Supports Mux (https://gateway.devscale.id), OpenRouter, or any custom
 * OpenAI-compatible endpoint. Provider is resolved dynamically so switching
 * from Mux to OpenRouter only requires changing environment variables.
 *
 * Resolution order:
 *   1. LLM_PROVIDER=mux|openrouter|custom (explicit wins)
 *   2. Auto: OPENROUTER_API_KEY -> openrouter, else MUX_API_KEY -> mux,
 *      else LLM_BASE_URL + LLM_API_KEY -> custom
 *   3. Generic LLM_* overrides win over provider-specific values.
 *
 * When nothing is configured, isLlmConfigured() returns false and the Telegram
 * bot keeps its fully deterministic behaviour. Server-side only: the key never
 * reaches the browser or Telegram.
 */

export type LlmProvider = "mux" | "openrouter" | "custom";

export interface LlmToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export interface LlmMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_call_id?: string;
  tool_calls?: LlmToolCall[];
}

export interface LlmToolDef {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface LlmUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface LlmResponse {
  ok: boolean;
  content?: string;
  tool_calls?: LlmToolCall[];
  usage?: LlmUsage;
  model?: string;
  provider?: LlmProvider;
  error?: string;
  latency_ms: number;
}

export interface LlmConfig {
  provider: LlmProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
}

const PROVIDER_DEFAULTS: Record<LlmProvider, { baseUrl: string; model: string }> = {
  mux: { baseUrl: "https://gateway.devscale.id/v1", model: "deepseek-v4.1-flash" },
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "deepseek/deepseek-chat" },
  custom: { baseUrl: "", model: "" },
};

function clean(v: string | undefined | null): string | null {
  const t = v?.trim();
  return t && t.length > 0 ? t : null;
}

function isUsableKey(key: string | null): key is string {
  return Boolean(key && key.length > 8);
}

function detectProvider(): LlmProvider | null {
  const explicit = clean(process.env.LLM_PROVIDER)?.toLowerCase();
  if (explicit === "mux" || explicit === "openrouter" || explicit === "custom") {
    return explicit;
  }
  if (isUsableKey(clean(process.env.OPENROUTER_API_KEY))) return "openrouter";
  if (isUsableKey(clean(process.env.MUX_API_KEY))) return "mux";
  if (clean(process.env.LLM_BASE_URL) && isUsableKey(clean(process.env.LLM_API_KEY))) {
    return "custom";
  }
  return null;
}

function providerApiKey(provider: LlmProvider): string | null {
  const generic = clean(process.env.LLM_API_KEY);
  if (isUsableKey(generic)) return generic;
  if (provider === "mux") return clean(process.env.MUX_API_KEY);
  if (provider === "openrouter") return clean(process.env.OPENROUTER_API_KEY);
  return null;
}

function providerBaseUrl(provider: LlmProvider): string {
  const generic = clean(process.env.LLM_BASE_URL);
  if (generic) return generic.replace(/\/$/, "");
  if (provider === "mux") {
    return (clean(process.env.MUX_BASE_URL) || PROVIDER_DEFAULTS.mux.baseUrl).replace(/\/$/, "");
  }
  if (provider === "openrouter") {
    return (clean(process.env.OPENROUTER_BASE_URL) || PROVIDER_DEFAULTS.openrouter.baseUrl).replace(
      /\/$/,
      ""
    );
  }
  return "";
}

function providerModel(provider: LlmProvider): string {
  const generic = clean(process.env.LLM_MODEL);
  if (generic) return generic;
  if (provider === "mux") return clean(process.env.MUX_MODEL) || PROVIDER_DEFAULTS.mux.model;
  if (provider === "openrouter") {
    return clean(process.env.OPENROUTER_MODEL) || PROVIDER_DEFAULTS.openrouter.model;
  }
  return "";
}

function resolveMaxTokens(): number {
  const candidates = [
    process.env.LLM_MAX_TOKENS,
    process.env.OPENROUTER_MAX_TOKENS,
    process.env.MUX_MAX_TOKENS,
  ];
  for (const raw of candidates) {
    const n = Number(raw);
    if (Number.isFinite(n) && n > 0) return Math.min(2048, Math.round(n));
  }
  return 512;
}

/** Returns the resolved config, or null when no provider is usable. */
export function getLlmConfig(): LlmConfig | null {
  const provider = detectProvider();
  if (!provider) return null;
  const apiKey = providerApiKey(provider);
  const baseUrl = providerBaseUrl(provider);
  const model = providerModel(provider);
  if (!isUsableKey(apiKey) || !baseUrl || !model) return null;
  return { provider, baseUrl, apiKey, model, maxTokens: resolveMaxTokens() };
}

export function isLlmConfigured(): boolean {
  return getLlmConfig() !== null;
}

export function getLlmProvider(): LlmProvider | null {
  return getLlmConfig()?.provider ?? null;
}

export function getLlmModel(): string {
  return getLlmConfig()?.model ?? "";
}

/** @deprecated Kept for backwards compatibility; prefer getLlmModel(). */
export function getOpenRouterModel(): string {
  return getLlmModel();
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("LLM_TIMEOUT")), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

function buildHeaders(config: LlmConfig): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    "Content-Type": "application/json",
  };
  // OpenRouter-specific optional attribution headers (non-secret).
  if (config.provider === "openrouter") {
    headers["HTTP-Referer"] =
      process.env.NEXT_PUBLIC_APP_URL || "https://sanggit-wukirsari.vercel.app";
    headers["X-Title"] = "SANGGIT Telegram Agent";
  }
  return headers;
}

export async function chatCompletion(opts: {
  messages: LlmMessage[];
  tools?: LlmToolDef[];
  model?: string;
  timeoutMs?: number;
}): Promise<LlmResponse> {
  const started = Date.now();
  const config = getLlmConfig();
  if (!config) {
    return { ok: false, error: "LLM_NOT_CONFIGURED", latency_ms: 0 };
  }

  const model = opts.model || config.model;
  const body: Record<string, unknown> = {
    model,
    messages: opts.messages,
    max_tokens: config.maxTokens,
    temperature: 0.2,
  };
  if (opts.tools && opts.tools.length > 0) {
    body.tools = opts.tools;
    body.tool_choice = "auto";
  }

  const timeoutMs = opts.timeoutMs ?? 25_000;
  const maxAttempts = 2;
  let lastError = "LLM_REQUEST_FAILED";

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await withTimeout(
        fetch(`${config.baseUrl}/chat/completions`, {
          method: "POST",
          headers: buildHeaders(config),
          body: JSON.stringify(body),
        }),
        timeoutMs
      );

      const json = (await res.json()) as {
        choices?: Array<{
          message?: {
            content?: string | null;
            tool_calls?: LlmToolCall[];
          };
        }>;
        usage?: LlmUsage;
        model?: string;
        error?: { message?: string } | string;
      };

      if (!res.ok || json.error) {
        const errMsg =
          typeof json.error === "string"
            ? json.error
            : json.error?.message || `HTTP_${res.status}`;
        // Retry only on transient server errors (5xx); client errors are final.
        if (res.status >= 500 && attempt < maxAttempts) {
          lastError = errMsg;
          await new Promise((r) => setTimeout(r, 700));
          continue;
        }
        return {
          ok: false,
          error: errMsg,
          latency_ms: Date.now() - started,
          model,
          provider: config.provider,
          usage: json.usage,
        };
      }

      const message = json.choices?.[0]?.message;
      return {
        ok: true,
        content: message?.content ?? undefined,
        tool_calls: message?.tool_calls,
        usage: json.usage,
        model: json.model || model,
        provider: config.provider,
        latency_ms: Date.now() - started,
      };
    } catch (err) {
      // Transient network/timeout: retry once unless it was the last attempt.
      lastError = err instanceof Error ? err.message : "LLM_REQUEST_FAILED";
      const transient = /fetch failed|LLM_TIMEOUT|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i.test(
        lastError
      );
      if (transient && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
      return {
        ok: false,
        error: lastError,
        latency_ms: Date.now() - started,
        model,
        provider: config.provider,
      };
    }
  }

  return {
    ok: false,
    error: lastError,
    latency_ms: Date.now() - started,
    model,
    provider: config.provider,
  };
}
