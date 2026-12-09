/**
 * Apply wear and repair events to a durability counter.
 * Events are arguments. No oracle and no NFT is read.
 */

export type WearEvent = { at: number; delta: bigint };

export type Condition = "new" | "worn" | "spent";

export type WearResult =
  | { ok: false; reason: string }
  | { ok: true; remaining: bigint; condition: Condition };

export function applyWear(max: bigint, events: readonly WearEvent[]): WearResult {
  if (max <= 0n) return { ok: false, reason: "max durability must be positive" };
  let previous = -1;
  let remaining = max;
  for (const event of events) {
    if (!Number.isInteger(event.at) || event.at < previous) return { ok: false, reason: "events must be in time order" };
    previous = event.at;
    if (event.delta === 0n) return { ok: false, reason: "a zero delta changes nothing" };
    remaining += event.delta;
    if (remaining < 0n) remaining = 0n;
    if (remaining > max) remaining = max;
  }
  const condition: Condition = remaining === max ? "new" : remaining === 0n ? "spent" : "worn";
  return { ok: true, remaining, condition };
}

/**
 * How many equal wear hits of `wearEach` (positive) take a full item to spent.
 * Uses the same clamp as applyWear. 100 durability at 30 per hit is 4 hits.
 */
export function hitsUntilSpent(
  max: bigint,
  wearEach: bigint
): { ok: false; reason: string } | { ok: true; hits: number } {
  if (max <= 0n || max > 1_000_000n) {
    return { ok: false, reason: "max must be from 1 to 1000000" };
  }
  if (wearEach <= 0n || wearEach > max) {
    return { ok: false, reason: "wearEach must be from 1 to max" };
  }
  let remaining = max;
  let hits = 0;
  while (remaining > 0n) {
    remaining -= wearEach;
    if (remaining < 0n) remaining = 0n;
    hits += 1;
    if (hits > 1_000_000) return { ok: false, reason: "hit count exceeded 1000000" };
  }
  return { ok: true, hits };
}

/** Floor basis points of remaining durability (0–10000). */
export function durabilityBps(
  remaining: bigint,
  max: bigint
): { ok: false; reason: string } | { ok: true; bps: bigint } {
  if (max <= 0n) return { ok: false, reason: "max durability must be positive" };
  if (remaining < 0n || remaining > max) return { ok: false, reason: "remaining out of range" };
  return { ok: true, bps: (remaining * 10_000n) / max };
}

/** True when remaining is exactly zero. */
export function isSpent(remaining: bigint): boolean {
  return remaining === 0n;
}

/** True when remaining equals max. */
export function isNew(remaining: bigint, max: bigint): boolean {
  return max > 0n && remaining === max;
}

/** True when remaining is strictly between 0 and max (partial wear). */
export function isWorn(remaining: bigint, max: bigint): boolean {
  return max > 0n && remaining > 0n && remaining < max;
}

/** True when remaining is below max, including spent. No oracle. */
export function isRepairable(remaining: bigint, max: bigint): boolean {
  return max > 0n && remaining >= 0n && remaining < max;
}
