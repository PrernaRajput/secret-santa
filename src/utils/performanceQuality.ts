import { useEffect, useState } from 'react';

export type AnimationQualityPreference = 'auto' | 'high' | 'balanced' | 'low';
export type ResolvedAnimationQuality = 'high' | 'balanced' | 'low';

export interface AnimationQualityState {
  preference: AnimationQualityPreference;
  resolved: ResolvedAnimationQuality;
  reducedMotion: boolean;
  pageVisible: boolean;
  isIdle: boolean;
  interactivePriority: boolean;
  autoDegraded: boolean;
}

const STORAGE_KEY = 'ss_anim_quality_v1';
const IDLE_TIMEOUT_MS = 45_000;

interface NavigatorWithCapabilities extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

function readStoredPreference(): AnimationQualityPreference {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'auto' || raw === 'high' || raw === 'balanced' || raw === 'low') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function detectPageVisible(): boolean {
  if (typeof document === 'undefined') return true;
  return !document.hidden;
}

function detectAutoBaseline(reducedMotion: boolean): ResolvedAnimationQuality {
  if (reducedMotion) return 'low';
  if (typeof navigator === 'undefined') return 'balanced';

  const nav = navigator as NavigatorWithCapabilities;
  if (nav.connection?.saveData) return 'low';
  const effectiveType = nav.connection?.effectiveType;
  if (effectiveType === 'slow-2g' || effectiveType === '2g') return 'low';

  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 4;
  const memoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 4;

  if (cores <= 2 || memoryGb <= 2) return 'low';
  if (cores <= 4 || memoryGb <= 4) return 'balanced';

  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return 'balanced';
  }

  return 'balanced';
}

function computeResolved(
  preference: AnimationQualityPreference,
  reducedMotion: boolean,
  autoDegradedSteps: number
): ResolvedAnimationQuality {
  if (preference !== 'auto') {
    return preference;
  }
  const base = detectAutoBaseline(reducedMotion);
  if (autoDegradedSteps <= 0) return base;
  if (base === 'high') {
    return autoDegradedSteps === 1 ? 'balanced' : 'low';
  }
  return 'low';
}

let preference: AnimationQualityPreference =
  typeof window !== 'undefined' ? readStoredPreference() : 'auto';
let reducedMotion = detectReducedMotion();
let pageVisible = detectPageVisible();
let isIdle = false;
let autoDegradedSteps = 0;

const activeInteractions = new Set<string>();
const activeCanvasEngines = new Map<string, () => void>();

let cachedState: AnimationQualityState = {
  preference,
  resolved: computeResolved(preference, reducedMotion, autoDegradedSteps),
  reducedMotion,
  pageVisible,
  isIdle,
  interactivePriority: false,
  autoDegraded: autoDegradedSteps > 0,
};

const listeners = new Set<() => void>();
let initialized = false;
let watchdogTimer: number | undefined;
let watchdogRaf: number | undefined;
let idleTimer: number | undefined;
let lastActivityMs = 0;

function syncDocumentAttributes(
  resolved: ResolvedAnimationQuality,
  idle: boolean,
  interactivePriority: boolean
) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;
  root.setAttribute('data-anim-quality', resolved);
  root.toggleAttribute('data-anim-idle', idle && !interactivePriority);
  root.toggleAttribute('data-anim-priority', interactivePriority);
}

function notify() {
  const nextResolved = computeResolved(preference, reducedMotion, autoDegradedSteps);
  const nextPriority = activeInteractions.size > 0;
  const nextIdle = isIdle && !nextPriority;
  if (
    cachedState.preference === preference &&
    cachedState.resolved === nextResolved &&
    cachedState.reducedMotion === reducedMotion &&
    cachedState.pageVisible === pageVisible &&
    cachedState.isIdle === nextIdle &&
    cachedState.interactivePriority === nextPriority &&
    cachedState.autoDegraded === (autoDegradedSteps > 0)
  ) {
    syncDocumentAttributes(nextResolved, nextIdle, nextPriority);
    return;
  }
  cachedState = {
    preference,
    resolved: nextResolved,
    reducedMotion,
    pageVisible,
    isIdle: nextIdle,
    interactivePriority: nextPriority,
    autoDegraded: autoDegradedSteps > 0,
  };
  syncDocumentAttributes(nextResolved, nextIdle, nextPriority);
  listeners.forEach((cb) => cb());
}

function stopWatchdog() {
  if (watchdogTimer !== undefined) {
    window.clearTimeout(watchdogTimer);
    watchdogTimer = undefined;
  }
  if (watchdogRaf !== undefined) {
    window.cancelAnimationFrame(watchdogRaf);
    watchdogRaf = undefined;
  }
}

function resetIdleTimer() {
  if (typeof window === 'undefined') return;
  if (idleTimer !== undefined) {
    window.clearTimeout(idleTimer);
    idleTimer = undefined;
  }
  if (!pageVisible) return;
  idleTimer = window.setTimeout(() => {
    idleTimer = undefined;
    if (activeInteractions.size === 0 && pageVisible) {
      isIdle = true;
      stopWatchdog();
      notify();
    }
  }, IDLE_TIMEOUT_MS);
}

/**
 * Lightweight periodic FPS sampler (runs only when page is visible,
 * user is active, preference === 'auto', and quality is not already 'low').
 * Samples a short 36-frame burst every 12 seconds to detect sustained jank
 * without adding continuous rAF overhead.
 */
function scheduleWatchdogSample(consecutiveLowSamples = 0) {
  stopWatchdog();
  if (
    typeof window === 'undefined' ||
    !pageVisible ||
    isIdle ||
    preference !== 'auto' ||
    cachedState.resolved === 'low'
  ) {
    return;
  }

  watchdogTimer = window.setTimeout(() => {
    watchdogTimer = undefined;
    if (!pageVisible || isIdle || preference !== 'auto' || cachedState.resolved === 'low') {
      return;
    }

    let frames = 0;
    const startTs = performance.now();
    const targetFrames = 36;

    const tick = (now: number) => {
      if (!pageVisible || isIdle || preference !== 'auto') {
        watchdogRaf = undefined;
        return;
      }
      frames += 1;
      const elapsed = now - startTs;
      if (frames >= targetFrames || elapsed >= 2200) {
        watchdogRaf = undefined;
        const fps = elapsed > 0 ? (frames * 1000) / elapsed : 60;
        if (fps < 36) {
          const nextCount = consecutiveLowSamples + 1;
          if (nextCount >= 2) {
            autoDegradedSteps = Math.min(2, autoDegradedSteps + 1);
            notify();
            scheduleWatchdogSample(0);
          } else {
            scheduleWatchdogSample(nextCount);
          }
        } else {
          scheduleWatchdogSample(0);
        }
        return;
      }
      watchdogRaf = window.requestAnimationFrame(tick);
    };

    watchdogRaf = window.requestAnimationFrame(tick);
  }, 12_000);
}

function ensureInitialized() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  syncDocumentAttributes(cachedState.resolved, cachedState.isIdle, cachedState.interactivePriority);

  const handleVisibility = () => {
    pageVisible = !document.hidden;
    if (!pageVisible) {
      stopWatchdog();
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
        idleTimer = undefined;
      }
    } else {
      isIdle = false;
      resetIdleTimer();
      scheduleWatchdogSample(0);
    }
    notify();
  };
  document.addEventListener('visibilitychange', handleVisibility);

  const handleActivity = () => {
    const now = performance.now();
    // Throttle passive activity pings to once per 750ms
    if (!isIdle && now - lastActivityMs < 750) return;
    lastActivityMs = now;
    if (isIdle) {
      isIdle = false;
      notify();
      scheduleWatchdogSample(0);
    }
    resetIdleTimer();
  };

  window.addEventListener('pointerdown', handleActivity, { passive: true });
  window.addEventListener('keydown', handleActivity, { passive: true });
  window.addEventListener('scroll', handleActivity, { passive: true });
  window.addEventListener('touchstart', handleActivity, { passive: true });

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (ev: MediaQueryListEvent) => {
      reducedMotion = ev.matches;
      notify();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleMotionChange);
    }
  }

  resetIdleTimer();
  scheduleWatchdogSample(0);
}

/**
 * Marks a high-priority foreground interaction (e.g. Scratch Card, Snow Globe
 * shake/drag, Gingerbread drag, Golden World reveal). Background decorative
 * CSS animations pause immediately so GPU/main-thread stay locked on the user.
 */
export function beginActiveInteraction(id: string): void {
  ensureInitialized();
  activeInteractions.add(id);
  isIdle = false;
  resetIdleTimer();
  notify();
}

export function endActiveInteraction(id: string): void {
  if (!activeInteractions.delete(id)) return;
  notify();
  if (activeInteractions.size === 0) {
    resetIdleTimer();
  }
}

/**
 * Registers an exclusive foreground Canvas engine (e.g., Golden World or Confetti
 * overlay). Any previously active lower-priority canvas engine is paused/disposed
 * so multiple Canvas animation loops never compete.
 */
export function registerCanvasEngine(id: string, stopFn: () => void): () => void {
  ensureInitialized();
  activeCanvasEngines.forEach((otherStop, otherId) => {
    if (otherId !== id) {
      try {
        otherStop();
      } catch {
        // ignore cleanup errors
      }
      activeCanvasEngines.delete(otherId);
    }
  });
  activeCanvasEngines.set(id, stopFn);
  return () => {
    if (activeCanvasEngines.get(id) === stopFn) {
      activeCanvasEngines.delete(id);
    }
  };
}

export function getAnimationQualityState(): AnimationQualityState {
  ensureInitialized();
  return cachedState;
}

export function getResolvedAnimationQuality(): ResolvedAnimationQuality {
  return getAnimationQualityState().resolved;
}

export function setAnimationQualityPreference(next: AnimationQualityPreference): void {
  ensureInitialized();
  preference = next;
  if (next === 'auto') {
    autoDegradedSteps = 0;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  notify();
  scheduleWatchdogSample(0);
}

export function subscribeAnimationQuality(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAnimationQuality(): AnimationQualityState {
  const [state, setState] = useState<AnimationQualityState>(() => getAnimationQualityState());
  useEffect(() => {
    setState(getAnimationQualityState());
    return subscribeAnimationQuality(() => {
      setState(getAnimationQualityState());
    });
  }, []);
  return state;
}

export function usePageVisible(): boolean {
  const { pageVisible: visible } = useAnimationQuality();
  return visible;
}
