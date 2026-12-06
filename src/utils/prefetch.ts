import { getAnimationQualityState } from './performanceQuality';

const prefetchedKeys = new Set<string>();

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

function shouldAllowIdlePrefetch(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (document.hidden) return false;
  const nav = navigator as NavigatorWithConnection;
  if (nav.connection?.saveData) return false;
  const effectiveType = nav.connection?.effectiveType;
  if (effectiveType === 'slow-2g' || effectiveType === '2g') return false;
  const quality = getAnimationQualityState();
  if (quality.resolved === 'low' || quality.reducedMotion) return false;
  return true;
}

/**
 * Schedules a single low-priority chunk prefetch during browser idle time.
 * Deduplicated per key and automatically skipped on constrained devices/networks.
 */
export function scheduleIdlePrefetch(
  key: string,
  loader: () => Promise<unknown>,
  timeoutMs = 2400
): () => void {
  if (prefetchedKeys.has(key) || !shouldAllowIdlePrefetch()) {
    return () => {};
  }

  let cancelled = false;
  const run = () => {
    if (cancelled || prefetchedKeys.has(key) || !shouldAllowIdlePrefetch()) return;
    prefetchedKeys.add(key);
    void loader().catch(() => {
      prefetchedKeys.delete(key);
    });
  };

  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(run, { timeout: timeoutMs });
    return () => {
      cancelled = true;
      w.cancelIdleCallback?.(id);
    };
  }

  const timer = window.setTimeout(run, Math.min(timeoutMs, 1200));
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}
