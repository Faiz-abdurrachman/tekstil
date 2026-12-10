const SEEN_TTL_MS = 10 * 60_000;
const MAX_ENTRIES = 1_000;

const seenUpdates = new Map<number, number>();

function prune(now: number): void {
  for (const [id, ts] of seenUpdates) {
    if (now - ts > SEEN_TTL_MS) seenUpdates.delete(id);
    else break;
  }
  while (seenUpdates.size > MAX_ENTRIES) {
    const oldest = seenUpdates.keys().next().value;
    if (oldest === undefined) break;
    seenUpdates.delete(oldest);
  }
}

/**
 * Returns false when this Telegram update_id was already processed.
 * Protects against Telegram webhook redelivery (5xx -> retry) causing
 * duplicate replies and duplicate paid AI calls.
 */
export function claimUpdate(updateId: number): boolean {
  const now = Date.now();
  prune(now);
  if (seenUpdates.has(updateId)) return false;
  seenUpdates.set(updateId, now);
  return true;
}

export function resetUpdateDedupForTests(): void {
  seenUpdates.clear();
}
