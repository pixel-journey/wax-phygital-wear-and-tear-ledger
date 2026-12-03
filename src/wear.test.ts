import { describe, expect, it } from "vitest";
import { applyWear, durabilityBps, hitsUntilSpent } from "./wear";

describe("wear", () => {
  it("clamps at zero and then accepts a repair", () => {
    const worn = applyWear(100n, [
      { at: 1, delta: -30n },
      { at: 2, delta: -80n },
      { at: 3, delta: 10n },
    ]);
    expect(worn).toEqual({ ok: true, remaining: 10n, condition: "worn" });
  });

  it("rejects events that go backwards", () => {
    expect(applyWear(100n, [{ at: 2, delta: -1n }, { at: 1, delta: -1n }]).ok).toBe(false);
  });

  it("starts new, clamps a repair to max, and spends at zero", () => {
    expect(applyWear(10n, [])).toEqual({ ok: true, remaining: 10n, condition: "new" });
    expect(applyWear(10n, [{ at: 1, delta: 5n }])).toEqual({ ok: true, remaining: 10n, condition: "new" });
    expect(applyWear(10n, [{ at: 1, delta: -10n }])).toEqual({ ok: true, remaining: 0n, condition: "spent" });
  });

  it("100 durability at 30 per hit is spent on the fourth hit", () => {
    const row = hitsUntilSpent(100n, 30n);
    expect(row).toEqual({ ok: true, hits: 4 });
    const events = [1, 2, 3, 4].map((at) => ({ at, delta: -30n }));
    expect(applyWear(100n, events)).toEqual({ ok: true, remaining: 0n, condition: "spent" });
    expect(applyWear(100n, events.slice(0, 3))).toEqual({
      ok: true,
      remaining: 10n,
      condition: "worn",
    });
  });

  it("10 of 100 is 1000 bps", () => {
    expect(durabilityBps(10n, 100n)).toEqual({ ok: true, bps: 1000n });
    expect(durabilityBps(100n, 100n)).toEqual({ ok: true, bps: 10000n });
    expect(durabilityBps(0n, 100n)).toEqual({ ok: true, bps: 0n });
  });
});
