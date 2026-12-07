import { describe, expect, it } from "vitest";
import { applyWear, isNew, isSpent, isWorn } from "./wear";

describe("isWorn", () => {
  it("is true only for partial remaining", () => {
    expect(isNew(100n, 100n)).toBe(true);
    expect(isWorn(100n, 100n)).toBe(false);
    const mid = applyWear(100n, [{ at: 1, delta: -40n }]);
    expect(mid.ok).toBe(true);
    if (!mid.ok) return;
    expect(mid.remaining).toBe(60n);
    expect(isWorn(mid.remaining, 100n)).toBe(true);
    expect(isSpent(0n)).toBe(true);
    expect(isWorn(0n, 100n)).toBe(false);
  });
});
