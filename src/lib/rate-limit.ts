const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

/** New guides one account, or one IP address, can start per hour. Counted per server process. */
export const MAX_GUIDES_PER_HOUR = 10;
/** New guides across all visitors per 24 hours. See startsInLastDay for how they are counted. */
export const MAX_GUIDES_PER_DAY = 50;

const startsByKey = new Map<string, number[]>();
let allStarts: number[] = [];

/**
 * Runs started by this process, including ones that failed or replaced an existing guide. The
 * database count misses those, but it survives restarts and covers other processes, so use both.
 */
export function startsInLastDay(now = Date.now()) {
  allStarts = allStarts.filter((start) => now - start < DAY_MS);
  return allStarts.length;
}

/** Uses one slot for every key, or none at all if any key is over its limit. */
export function takeSlot(
  keys: string[],
  now = Date.now()
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  for (const [key, starts] of startsByKey) {
    const recent = starts.filter((start) => now - start < HOUR_MS);
    if (recent.length) startsByKey.set(key, recent);
    else startsByKey.delete(key);
  }

  for (const key of keys) {
    const starts = startsByKey.get(key) ?? [];
    if (starts.length >= MAX_GUIDES_PER_HOUR) {
      return { allowed: false, retryAfterSeconds: Math.ceil((starts[0] + HOUR_MS - now) / 1000) };
    }
  }
  for (const key of keys) startsByKey.set(key, [...(startsByKey.get(key) ?? []), now]);
  allStarts.push(now);
  return { allowed: true };
}
