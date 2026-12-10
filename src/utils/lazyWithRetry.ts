import React, { lazy } from 'react';

const RELOAD_GUARD_KEY = 'ss_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : '';
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk \d+ failed/i.test(
    message
  );
}

async function importWithRetry<T>(
  loader: () => Promise<T>,
  retries = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await loader();
    } catch (err) {
      lastError = err;
      if (!isDynamicImportError(err) || attempt === retries) {
        break;
      }
      await new Promise((resolve) =>
        window.setTimeout(resolve, attempt === 0 ? 250 : 750)
      );
    }
  }

  // If a stale deployment or dev-server restart invalidated chunk URLs, reload once safely.
  if (typeof window !== 'undefined' && isDynamicImportError(lastError)) {
    try {
      const now = Date.now();
      const lastReload = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
      if (!lastReload || now - lastReload > RELOAD_COOLDOWN_MS) {
        window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
        window.location.reload();
        // Keep Suspense fallback visible while browser navigates to fresh assets.
        return await new Promise<T>(() => {});
      }
    } catch {
      // sessionStorage may be blocked; fall through to ErrorBoundary.
    }
  }

  throw lastError;
}

/**
 * Drop-in replacement for React.lazy that automatically retries transient
 * dynamic import fetch failures and recovers once from stale chunk hashes.
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  loader: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(() => importWithRetry(loader));
}
