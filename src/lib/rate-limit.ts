const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

/** New guides one visitor can start per hour. Counted in memory, so per server process. */
export const MAX_GUIDES_PER_VISITOR_HOUR = 10;
/** New guides across all visitors per 24 hours. See startsInLastDay for how they are counted. */
export const MAX_GUIDES_PER_DAY = 50;

const startsByVisitor = new Map<string, number[]>();
let allStarts: number[] = [];

/**
 * Runs started by this process, including ones that failed or replaced an existing guide. The
 * database count misses those, but it survives restarts and covers other processes, so use both.
 */
export function startsInLastDay(now = Date.now()) {
  allStarts = allStarts.filter((start) => now - start < DAY_MS);
  return allStarts.length;
}

export function takeVisitorSlot(
  visitor: string,
  now = Date.now()
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  for (const [key, starts] of startsByVisitor) {
    const recent = starts.filter((start) => now - start < HOUR_MS);
    if (recent.length) startsByVisitor.set(key, recent);
    else startsByVisitor.delete(key);
  }

  const starts = startsByVisitor.get(visitor) ?? [];
  if (starts.length >= MAX_GUIDES_PER_VISITOR_HOUR) {
    return { allowed: false, retryAfterSeconds: Math.ceil((starts[0] + HOUR_MS - now) / 1000) };
  }
  startsByVisitor.set(visitor, [...starts, now]);
  allStarts.push(now);
  return { allowed: true };
}
