import { describe, expect, it } from "vitest";
import { checkRateLimit } from "./rate-limit";

function reqFromIp(ip: string): Request {
  return new Request("http://localhost/api/test", {
    headers: { "x-forwarded-for": ip },
  });
}

describe("rate limiter", () => {
  it("allows up to the limit then blocks within the window", () => {
    const ip = "10.0.0.1";
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit(reqFromIp(ip), { key: "t1", limit: 3 }).allowed).toBe(true);
    }
    const blocked = checkRateLimit(reqFromIp(ip), { key: "t1", limit: 3 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("tracks different IPs and keys independently", () => {
    expect(checkRateLimit(reqFromIp("10.0.0.2"), { key: "t2", limit: 1 }).allowed).toBe(true);
    expect(checkRateLimit(reqFromIp("10.0.0.2"), { key: "t2", limit: 1 }).allowed).toBe(false);
    expect(checkRateLimit(reqFromIp("10.0.0.3"), { key: "t2", limit: 1 }).allowed).toBe(true);
    expect(checkRateLimit(reqFromIp("10.0.0.2"), { key: "t3", limit: 1 }).allowed).toBe(true);
  });
});
