import { describe, expect, it } from "vitest";
import { applyWear, durabilityBps, hitsUntilSpent, isNew, isSpent } from "./wear";

describe("wear", () => {
  it("tracks condition and hits", () => {
    expect(applyWear(100n, [{ at: 1, delta: -30n }])).toEqual({
      ok: true,
      remaining: 70n,
      condition: "worn",
    });
    expect(hitsUntilSpent(100n, 30n)).toEqual({ ok: true, hits: 4 });
    expect(durabilityBps(10n, 100n)).toEqual({ ok: true, bps: 1000n });
    expect(isSpent(0n)).toBe(true);
    expect(isSpent(1n)).toBe(false);
    expect(isNew(100n, 100n)).toBe(true);
    expect(isNew(70n, 100n)).toBe(false);
  });
});
