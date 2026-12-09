import { describe, expect, it } from "vitest";
import { isNew, isRepairable, isSpent, isWorn } from "./wear";

describe("isRepairable", () => {
  it("is true for worn and spent, false when new", () => {
    expect(isNew(100n, 100n)).toBe(true);
    expect(isRepairable(100n, 100n)).toBe(false);
    expect(isWorn(40n, 100n)).toBe(true);
    expect(isRepairable(40n, 100n)).toBe(true);
    expect(isSpent(0n)).toBe(true);
    expect(isRepairable(0n, 100n)).toBe(true);
  });
});
