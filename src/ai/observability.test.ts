import { describe, expect, it } from "vitest";
import {
  currentTrace,
  getRecentSpans,
  recordSpan,
  resetTraceBufferForTests,
  runInTrace,
  summarizeSpans,
  traceSpan,
} from "./observability";

describe("micro tracer (GenAI/fal observability)", () => {
  it("records spans inside a trace with merged meta", async () => {
    resetTraceBufferForTests();
    await runInTrace(
      "telegram",
      async () => {
        await traceSpan("gemini.demo", async () => 42, { model: "m", est_cost_idr: 1.5 });
      },
      { update_id: 7 }
    );
    const spans = getRecentSpans(10);
    expect(spans).toHaveLength(1);
    expect(spans[0].name).toBe("gemini.demo");
    expect(spans[0].trace_id.startsWith("telegram_")).toBe(true);
    expect(spans[0].attrs.update_id).toBe(7);
    expect(spans[0].attrs.est_cost_idr).toBe(1.5);
    expect(spans[0].status).toBe("ok");
  });

  it("does nothing outside a trace (never breaks callers)", () => {
    resetTraceBufferForTests();
    recordSpan("orphan", Date.now(), "ok");
    expect(getRecentSpans()).toHaveLength(0);
    expect(currentTrace()).toBeUndefined();
  });

  it("records error spans and rethrows the original error", async () => {
    resetTraceBufferForTests();
    await expect(
      runInTrace("web", () =>
        traceSpan("boom", async () => {
          throw new Error("x");
        })
      )
    ).rejects.toThrow("x");
    const spans = getRecentSpans();
    expect(spans[0].status).toBe("error");
    expect(spans[0].error).toBe("x");
  });

  it("summarizes counts, average latency and estimated cost", async () => {
    resetTraceBufferForTests();
    await runInTrace("web", async () => {
      recordSpan("a", Date.now(), "ok", { est_cost_idr: 2 });
      recordSpan("a", Date.now(), "ok", { est_cost_idr: 3 });
      recordSpan("b", Date.now(), "error", { est_cost_idr: 0 });
    });
    const s = summarizeSpans();
    expect(s.total_spans).toBe(3);
    expect(s.error_spans).toBe(1);
    expect(s.total_est_cost_idr).toBe(5);
    expect(s.by_name.find((x) => x.name === "a")?.count).toBe(2);
  });

  it("redacts API keys and Bearer tokens from recorded error strings", async () => {
    resetTraceBufferForTests();
    await runInTrace("web", async () => {
      recordSpan(
        "secret_test",
        Date.now(),
        "error",
        {},
        "Request failed for ?key=AIzaSyDummyKey1234567890abcd with Authorization: Bearer sk-secret-token-9999"
      );
    });
    const spans = getRecentSpans(1);
    expect(spans[0].error).not.toContain("AIzaSyDummyKey");
    expect(spans[0].error).not.toContain("sk-secret-token-9999");
    expect(spans[0].error).toContain("[REDACTED");
  });
});
