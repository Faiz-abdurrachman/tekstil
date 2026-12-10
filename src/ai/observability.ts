import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import fs from "fs";
import os from "os";
import path from "path";

/**
 * Zero-dependency micro tracer for AI calls (Gemini / fal.ai / HuggingFace).
 *
 * One TraceContext per incoming unit of work (1 Telegram update, 1 web request).
 * Spans record latency, tokens and estimated cost so the demo can show
 * "every AI call is measured" without adding an external observability stack.
 * All functions never throw: tracing must never break the product.
 */

export type TraceSource = "telegram" | "web" | "system";
export type SpanStatus = "ok" | "error";
export type SpanAttrValue = string | number | boolean | undefined;

export interface TraceContext {
  id: string;
  source: TraceSource;
  meta: Record<string, SpanAttrValue>;
}

export interface SpanRecord {
  trace_id: string;
  source: TraceSource;
  name: string;
  started_at: number;
  duration_ms: number;
  status: SpanStatus;
  error?: string;
  attrs: Record<string, SpanAttrValue>;
}

const MAX_SPANS = 400;
const spanBuffer: SpanRecord[] = [];
const als = new AsyncLocalStorage<TraceContext>();

function makeTraceId(source: TraceSource): string {
  try {
    return `${source}_${randomUUID().slice(0, 8)}`;
  } catch {
    return `${source}_${Date.now().toString(36)}`;
  }
}

function traceFilePath(): string {
  const dir = process.env.VERCEL
    ? path.join(os.tmpdir(), "sanggit-data")
    : path.join(process.cwd(), "data");
  return path.join(dir, "runtime-traces.jsonl");
}

function persistSpan(span: SpanRecord): void {
  try {
    const file = traceFilePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, `${JSON.stringify(span)}\n`, "utf-8");
  } catch {
    // Ephemeral / read-only FS (Vercel) -- the in-memory buffer still works.
  }
}

/**
 * Runs `fn` inside a named trace context. Every recordSpan/traceSpan call
 * inside `fn` (including nested module calls) is attached to this trace id.
 */
export async function runInTrace<T>(
  source: TraceSource,
  fn: () => Promise<T>,
  meta: Record<string, SpanAttrValue> = {}
): Promise<T> {
  const ctx: TraceContext = { id: makeTraceId(source), source, meta };
  return als.run(ctx, fn);
}

export function currentTrace(): TraceContext | undefined {
  return als.getStore();
}

export function sanitizeTraceError(error?: string): string | undefined {
  if (!error) return undefined;
  return error
    .replace(/AIza[0-9A-Za-z_-]{16,}/g, "[REDACTED_KEY]")
    .replace(/(Bearer|Key)\s+[0-9A-Za-z._:-]{8,}/gi, "$1 [REDACTED]")
    .replace(/([?&](?:api_?key|key|token)=)[^&\s]+/gi, "$1[REDACTED]")
    .slice(0, 200);
}

export function recordSpan(
  name: string,
  startedAt: number,
  status: SpanStatus,
  attrs: Record<string, SpanAttrValue> = {},
  error?: string
): void {
  try {
    const ctx = als.getStore();
    if (!ctx) return;
    const span: SpanRecord = {
      trace_id: ctx.id,
      source: ctx.source,
      name,
      started_at: startedAt,
      duration_ms: Math.max(0, Date.now() - startedAt),
      status,
      error: sanitizeTraceError(error),
      attrs: { ...ctx.meta, ...attrs },
    };
    spanBuffer.push(span);
    if (spanBuffer.length > MAX_SPANS) spanBuffer.splice(0, spanBuffer.length - MAX_SPANS);
    persistSpan(span);
  } catch {
    // Never break the caller because of tracing.
  }
}

/** Times an async call and records ok/error automatically. */
export async function traceSpan<T>(
  name: string,
  fn: () => Promise<T>,
  attrs: Record<string, SpanAttrValue> = {}
): Promise<T> {
  const startedAt = Date.now();
  try {
    const result = await fn();
    recordSpan(name, startedAt, "ok", attrs);
    return result;
  } catch (err) {
    recordSpan(
      name,
      startedAt,
      "error",
      attrs,
      err instanceof Error ? err.message.slice(0, 200) : String(err).slice(0, 200)
    );
    throw err;
  }
}

export function getRecentSpans(limit = 100): SpanRecord[] {
  const n = Math.max(1, Math.min(MAX_SPANS, limit));
  return spanBuffer.slice(-n).reverse();
}

export interface TraceSummary {
  total_spans: number;
  error_spans: number;
  total_est_cost_idr: number;
  by_name: Array<{
    name: string;
    count: number;
    avg_ms: number;
    est_cost_idr: number;
  }>;
}

export function summarizeSpans(windowMs = 24 * 60 * 60_000): TraceSummary {
  const since = Date.now() - windowMs;
  const recent = spanBuffer.filter((s) => s.started_at >= since);
  const groups = new Map<string, { count: number; totalMs: number; cost: number }>();
  let errorSpans = 0;
  let totalCost = 0;

  for (const span of recent) {
    if (span.status === "error") errorSpans += 1;
    const cost = typeof span.attrs.est_cost_idr === "number" ? span.attrs.est_cost_idr : 0;
    totalCost += cost;
    const g = groups.get(span.name) ?? { count: 0, totalMs: 0, cost: 0 };
    g.count += 1;
    g.totalMs += span.duration_ms;
    g.cost += cost;
    groups.set(span.name, g);
  }

  return {
    total_spans: recent.length,
    error_spans: errorSpans,
    total_est_cost_idr: Math.round(totalCost),
    by_name: Array.from(groups.entries())
      .map(([name, g]) => ({
        name,
        count: g.count,
        avg_ms: Math.round(g.totalMs / g.count),
        est_cost_idr: Math.round(g.cost),
      }))
      .sort((a, b) => b.count - a.count),
  };
}

export function resetTraceBufferForTests(): void {
  spanBuffer.length = 0;
}
