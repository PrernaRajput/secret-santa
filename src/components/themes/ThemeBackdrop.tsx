import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ThemeId } from '../../types/secretSanta';
import { THEME_CONFIGS } from './ThemeConfig';
import { useAnimationQuality } from '../../utils/performanceQuality';

interface ThemeBackdropProps {
  theme: ThemeId;
}

const ALL_PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${(i * 41) % 100}%`,
  size: 5 + (i % 5) * 2.2,
  delay: `${(i % 8) * 0.65}s`,
  duration: `${7 + (i % 6) * 1.5}s`,
  opacity: 0.42 + (i % 4) * 0.14,
  desiPetalColor: ['#f97316', '#facc15', '#ec4899', '#fbbf24', '#2dd4bf'][i % 5],
}));

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = React.memo(({ theme }) => {
  const cfg = THEME_CONFIGS[theme];
  const { resolved, reducedMotion, pageVisible } = useAnimationQuality();

  const particleCount = useMemo(() => {
    if (reducedMotion || !pageVisible) return 0;
    if (resolved === 'low') return 6;
    if (resolved === 'balanced') return 12;
    return 20;
  }, [pageVisible, reducedMotion, resolved]);

  const activeParticles = useMemo(
    () => (particleCount > 0 ? ALL_PARTICLES.slice(0, particleCount) : []),
    [particleCount]
  );

  return (
    <div
      style={{ background: cfg.backdropFallback }}
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none contain-strict"
    >
      {/* Smooth Cross-Fading 3D Backdrop Scene */}
      {resolved === 'low' || reducedMotion ? (
        <div
          key={theme}
          style={{ background: cfg.backdropFallback }}
          className="absolute inset-0"
        >
          <img
            src={cfg.backdropImage}
            fetchPriority="high"
            decoding="async"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className={`absolute inset-0 ${cfg.scrimClass}`} />
        </div>
      ) : (
        <AnimatePresence mode="sync">
          <motion.div
            key={theme}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{ background: cfg.backdropFallback }}
            className="absolute inset-0"
          >
            <img
              src={cfg.backdropImage}
              fetchPriority="high"
              decoding="async"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className={`absolute inset-0 ${cfg.scrimClass}`} />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Theme-Aware Lightweight CSS Falling Particles (transform + opacity only) */}
      {activeParticles.length > 0 && (
        <div className="absolute inset-0 overflow-hidden">
          {activeParticles.map((p) => {
            if (theme === 'chocolate') {
              return (
                <span
                  key={`choco-${p.id}`}
                  style={{
                    left: p.left,
                    width: p.size,
                    height: p.size,
                    opacity: p.opacity,
                    animationDelay: p.delay,
                    animationDuration: p.duration,
                  }}
                  className="snowflake-particle absolute -top-6 rounded-full bg-amber-100/90"
                />
              );
            }

            if (theme === 'funny') {
              return (
                <span
                  key={`desi-petal-${p.id}`}
                  style={{
                    left: p.left,
                    width: p.size + 4,
                    height: p.size * 0.85,
                    backgroundColor: p.desiPetalColor,
                    opacity: p.opacity + 0.16,
                    animationDelay: p.delay,
                    animationDuration: p.duration,
                    borderRadius: '65% 35% 65% 35% / 55% 45% 55% 45%',
                  }}
                  className="snowflake-particle absolute -top-6"
                />
              );
            }

            return (
              <span
                key={`snow-${p.id}`}
                style={{
                  left: p.left,
                  width: p.size,
                  height: p.size,
                  opacity: p.opacity,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                }}
                className="snowflake-particle absolute -top-6 rounded-full bg-white/95"
              />
            );
          })}
        </div>
      )}
    </div>
  );
});

ThemeBackdrop.displayName = 'ThemeBackdrop';
