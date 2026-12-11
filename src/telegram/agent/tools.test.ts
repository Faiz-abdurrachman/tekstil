import { describe, expect, it } from "vitest";
import { executeAgentTool, type AgentToolContext } from "./tools";

function ctx(overrides: Partial<AgentToolContext> = {}): AgentToolContext {
  return {
    chatId: 1,
    isAdmin: true,
    pendingPosters: [],
    ...overrides,
  };
}

describe("agent tools (deterministic, validated)", () => {
  it("get_fabric returns verified facts for a sample code", async () => {
    const res = await executeAgentTool("get_fabric", JSON.stringify({ ref: "WKR-2026-001" }), ctx());
    const data = res.data as { ok: boolean; fabric?: { code: string; price_idr: number } };
    expect(data.ok).toBe(true);
    expect(data.fabric?.code).toBe("WKR-2026-001");
    expect(data.fabric?.price_idr).toBeGreaterThan(0);
  });

  it("get_fabric reports not-found instead of inventing data", async () => {
    const res = await executeAgentTool("get_fabric", JSON.stringify({ ref: "WKR-9999-999" }), ctx());
    expect((res.data as { ok: boolean }).ok).toBe(false);
  });

  it("list_fabrics respects the limit", async () => {
    const res = await executeAgentTool("list_fabrics", JSON.stringify({ limit: 2 }), ctx());
    const data = res.data as { ok: boolean; fabrics: unknown[] };
    expect(data.ok).toBe(true);
    expect(data.fabrics.length).toBeLessThanOrEqual(2);
  });

  it("build_captions returns a deterministic kit with price and dims", async () => {
    const res = await executeAgentTool(
      "build_captions",
      JSON.stringify({ ref: "WKR-2026-001" }),
      ctx()
    );
    const data = res.data as {
      ok: boolean;
      kit?: { ig_feed_direct: string; shopee_title: string };
    };
    expect(data.ok).toBe(true);
    expect(data.kit?.ig_feed_direct).toContain("850.000");
    expect(data.kit?.ig_feed_direct).toContain("225");
  });

  it("calculate_cutting returns a real status and numbers", async () => {
    const res = await executeAgentTool(
      "calculate_cutting",
      JSON.stringify({ ref: "WKR-2026-001", model_type: "kemeja_panjang", size_code: "XL" }),
      ctx()
    );
    const data = res.data as {
      ok: boolean;
      status?: string;
      required_cm?: number;
      available_cm?: number;
    };
    expect(data.ok).toBe(true);
    expect(["cukup", "pas", "kurang"]).toContain(data.status);
    expect(data.available_cm).toBe(225);
  });

  it("render_poster queues a poster and leaves delivery to the bot layer", async () => {
    const context = ctx();
    const res = await executeAgentTool(
      "render_poster",
      JSON.stringify({ ref: "WKR-2026-001", kind: "instagram" }),
      context
    );
    expect((res.data as { ok: boolean }).ok).toBe(true);
    expect(context.pendingPosters).toEqual([{ fabric_id: "kain_wkr_001", kind: "instagram" }]);
  });

  it("rejects invalid arguments via zod without throwing", async () => {
    const res = await executeAgentTool(
      "render_poster",
      JSON.stringify({ ref: "WKR-2026-001", kind: "bogus" }),
      ctx()
    );
    const data = res.data as { ok: boolean; error?: string };
    expect(data.ok).toBe(false);
    expect(data.error).toBe("INVALID_ARGS");
  });

  it("rejects malformed JSON without throwing", async () => {
    const res = await executeAgentTool("get_fabric", "{not json", ctx());
    expect((res.data as { error?: string }).error).toBe("INVALID_JSON_ARGS");
  });

  it("unknown tool is reported, not executed", async () => {
    const res = await executeAgentTool("delete_everything", "{}", ctx());
    expect((res.data as { error?: string }).error).toBe("UNKNOWN_TOOL");
  });
});
