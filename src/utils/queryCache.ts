/**
 * Lightweight bounded in-memory TTL query cache with in-flight request deduplication.
 *
 * Security & correctness invariant:
 * NEVER use this cache for authentication state, admin role authorization,
 * or time-locked Secret Santa reveal eligibility checks.
 */

export const STALE_FIVE_MIN_MS = 5 * 60 * 1000;
export const STALE_TWO_MIN_MS = 2 * 60 * 1000;
export const STALE_ONE_MIN_MS = 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MAX_ENTRIES = 160;
const store = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

function pruneIfNeeded(): void {
  if (store.size <= MAX_ENTRIES) return;
  const now = Date.now();
  for (const [k, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(k);
    }
  }
  while (store.size > MAX_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

export function getCachedValue<T>(key: string): { hit: true; value: T } | { hit: false } {
  const entry = store.get(key);
  if (!entry) return { hit: false };
  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return { hit: false };
  }
  // Refresh LRU order
  store.delete(key);
  store.set(key, entry);
  return { hit: true, value: entry.value as T };
}

export function setCachedValue<T>(key: string, value: T, ttlMs: number): void {
  if (ttlMs <= 0) return;
  store.delete(key);
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
  pruneIfNeeded();
}

export function invalidateCacheKey(key: string): void {
  store.delete(key);
  inFlight.delete(key);
}

export function invalidateCachePrefix(prefix: string): void {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
  for (const key of inFlight.keys()) {
    if (key.startsWith(prefix)) {
      inFlight.delete(key);
    }
  }
}

export function clearQueryCache(): void {
  store.clear();
  inFlight.clear();
}

export function getQueryCacheSize(): number {
  return store.size;
}

/**
 * Reads from TTL cache if fresh, deduplicates concurrent requests for the same key,
 * and caches successful results for `ttlMs`.
 */
export async function cachedQuery<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
  options?: { shouldCache?: (value: T) => boolean }
): Promise<T> {
  const hit = getCachedValue<T>(key);
  if (hit.hit) {
    return hit.value;
  }

  const pending = inFlight.get(key) as Promise<T> | undefined;
  if (pending) {
    return pending;
  }

  const request = fetcher()
    .then((result) => {
      if (inFlight.get(key) === request && (!options?.shouldCache || options.shouldCache(result))) {
        setCachedValue(key, result, ttlMs);
      }
      return result;
    })
    .finally(() => {
      if (inFlight.get(key) === request) {
        inFlight.delete(key);
      }
    });

  inFlight.set(key, request);
  return request;
}
