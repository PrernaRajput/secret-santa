import type { Options as ConfettiOptions } from 'canvas-confetti';
import { getAnimationQualityState } from './performanceQuality';

type ConfettiFn = (options?: ConfettiOptions) => Promise<null> | null;

let confettiLoader: Promise<ConfettiFn> | null = null;

function loadConfetti(): Promise<ConfettiFn> {
  if (!confettiLoader) {
    confettiLoader = import('canvas-confetti').then(
      (mod) => (mod.default ?? mod) as unknown as ConfettiFn
    );
  }
  return confettiLoader;
}

/**
 * Lazy-loaded, adaptive confetti helper that respects hidden tabs,
 * prefers-reduced-motion, and the active Animation Quality mode.
 */
export function fireConfetti(options: ConfettiOptions = {}): void {
  if (typeof document !== 'undefined' && document.hidden) return;
  const { resolved, reducedMotion } = getAnimationQualityState();
  if (reducedMotion) return;

  const baseCount = options.particleCount ?? 60;
  const scale = resolved === 'high' ? 1 : resolved === 'balanced' ? 0.65 : 0.3;
  const scaledCount = Math.max(12, Math.min(110, Math.round(baseCount * scale)));

  void loadConfetti()
    .then((confetti) => {
      if (typeof document !== 'undefined' && document.hidden) return;
      confetti({
        disableForReducedMotion: true,
        ...options,
        particleCount: scaledCount,
      });
    })
    .catch(() => {
      // Non-critical visual enhancement
    });
}
