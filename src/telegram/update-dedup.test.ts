import { describe, expect, it } from "vitest";
import { claimUpdate, resetUpdateDedupForTests } from "./update-dedup";

describe("update dedup", () => {
  it("claims an update exactly once", () => {
    resetUpdateDedupForTests();
    expect(claimUpdate(101)).toBe(true);
    expect(claimUpdate(101)).toBe(false);
    expect(claimUpdate(102)).toBe(true);
  });
});
