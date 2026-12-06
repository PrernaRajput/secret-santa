/**
 * Privacy-conscious client-side performance & error diagnostics.
 *
 * Strictly client-local (bounded in-memory ring buffer; zero Firestore writes).
 * Never logs participant addresses, emails, anonymous messages, secrets,
 * or invitation tokens — query strings and email-like strings are redacted.
 */

export type DiagnosticCategory = 'error' | 'rejection' | 'longtask' | 'paint' | 'navigation';

export interface DiagnosticRecord {
  ts: number;
  category: DiagnosticCategory;
  name: string;
  durationMs?: number;
  detail?: string;
}

const MAX_RECORDS = 40;
const records: DiagnosticRecord[] = [];
let installed = false;

const SENSITIVE_QUERY_RE = /([?&](?:invite|token|key|code|secret|auth)=)[^&#\s]+/gi;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const HEX_TOKEN_RE = /\b[a-f0-9]{24,}\b/gi;

function sanitizeText(raw: unknown): string {
  if (raw == null) return '';
  const text = String(raw).slice(0, 240);
  return text
    .replace(SENSITIVE_QUERY_RE, '$1[redacted]')
    .replace(EMAIL_RE, '[redacted-email]')
    .replace(HEX_TOKEN_RE, '[redacted-token]');
}

export function recordDiagnosticEvent(
  category: DiagnosticCategory,
  name: string,
  durationMs?: number,
  detail?: string
): void {
  if (records.length >= MAX_RECORDS) {
    records.shift();
  }
  records.push({
    ts: Date.now(),
    category,
    name: sanitizeText(name),
    durationMs: typeof durationMs === 'number' ? Math.round(durationMs * 10) / 10 : undefined,
    detail: detail ? sanitizeText(detail) : undefined,
  });
}

export function getDiagnosticsSnapshot(): readonly DiagnosticRecord[] {
  return [...records];
}

export function clearDiagnosticsSnapshot(): void {
  records.length = 0;
}

export function installProductionDiagnostics(): () => void {
  if (installed || typeof window === 'undefined') {
    return () => {};
  }
  installed = true;

  const onError = (event: ErrorEvent) => {
    recordDiagnosticEvent(
      'error',
      event.error?.name || 'WindowError',
      undefined,
      event.message || 'Unhandled script error'
    );
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const message =
      reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason || 'Rejected promise');
    recordDiagnosticEvent('rejection', 'UnhandledRejection', undefined, message);
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  const observers: PerformanceObserver[] = [];
  if (typeof PerformanceObserver !== 'undefined') {
    const supported = PerformanceObserver.supportedEntryTypes || [];

    if (supported.includes('longtask')) {
      try {
        const longTaskObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration >= 50) {
              recordDiagnosticEvent('longtask', entry.name || 'self', entry.duration);
            }
          }
        });
        longTaskObserver.observe({ entryTypes: ['longtask'] });
        observers.push(longTaskObserver);
      } catch {
        // unsupported in some browsers
      }
    }

    if (supported.includes('largest-contentful-paint')) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) {
            recordDiagnosticEvent('paint', 'LCP', last.startTime);
          }
        });
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        observers.push(lcpObserver);
      } catch {
        // unsupported
      }
    }
  }

  return () => {
    installed = false;
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    observers.forEach((obs) => {
      try {
        obs.disconnect();
      } catch {
        // ignore
      }
    });
  };
}
