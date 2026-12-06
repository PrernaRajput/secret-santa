import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  getSoundMuted,
  subscribeSoundMuted,
  startLoaderMusic,
  pauseLoaderMusic,
  stopLoaderMusic,
} from "../../utils/sound";
import { useAnimationQuality } from "../../utils/performanceQuality";
import desiSantaDesktopImg from "../../assets/images/desi_santa_buffalo_desktop_1795638737527.webp";
import desiSantaMobileImg from "../../assets/images/desi_santa_buffalo_mobile_1795638738554.webp";

interface DesiSantaLoaderProps {
  onComplete: () => void;
}

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: 4 + (i % 5) * 1.8,
  delay: `${(i % 7) * 0.45}s`,
  duration: `${6 + (i % 5) * 1.4}s`,
  opacity: 0.45 + (i % 4) * 0.14,
}));

const GOLDEN_SPARKLES = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 19) % 52)}%`,
  top: `${28 + ((i * 23) % 48)}%`,
  delay: `${(i % 6) * 0.35}s`,
  size: 4 + (i % 3) * 1.8,
}));

export const DesiSantaLoader: React.FC<DesiSantaLoaderProps> = ({
  onComplete,
}) => {
  const { resolved, reducedMotion, pageVisible } = useAnimationQuality();
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [globalMuted, setGlobalMuted] = useState(getSoundMuted);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const musicEnabledRef = useRef(true);
  const activeRef = useRef(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishLoader = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopLoaderMusic();
    onCompleteRef.current();
  };

  const ensureMusicStartedIfWanted = () => {
    if (!musicEnabledRef.current || getSoundMuted() || document.hidden) return;
    void startLoaderMusic().then((ok) => {
      if (activeRef.current) setIsMusicPlaying(ok);
    });
  };

  useEffect(() => {
    let active = true;
    activeRef.current = true;
    const startIfWanted = () => {
      if (!musicEnabledRef.current || getSoundMuted() || document.hidden)
        return;
      void startLoaderMusic().then((ok) => {
        if (active) setIsMusicPlaying(ok);
      });
    };
    const unsubMute = subscribeSoundMuted((muted) => {
      if (!active) return;
      setGlobalMuted(muted);
      if (muted) setIsMusicPlaying(false);
      else startIfWanted();
    });
    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseLoaderMusic();
        setIsMusicPlaying(false);
      } else startIfWanted();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    startIfWanted();
    return () => {
      active = false;
      activeRef.current = false;
      unsubMute();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stopLoaderMusic();
    };
  }, []);

  const toggleMusic = () => {
    if (getSoundMuted()) return;
    if (musicEnabledRef.current && isMusicPlaying) {
      musicEnabledRef.current = false;
      pauseLoaderMusic();
      setIsMusicPlaying(false);
    } else {
      musicEnabledRef.current = true;
      ensureMusicStartedIfWanted();
    }
  };

  const [isDesktop, setIsDesktop] = useState(
    () => window.matchMedia("(min-width: 768px)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Dismiss promptly once the hero artwork is decoded (capped at 1.2s max, no fake 5s wait)
  useEffect(() => {
    const minDisplayMs = reducedMotion || resolved === "low" ? 450 : 900;
    const maxDisplayMs = reducedMotion || resolved === "low" ? 700 : 1400;
    let minElapsed = false;

    const minTimer = window.setTimeout(() => {
      minElapsed = true;
      if (heroLoaded) {
        finishLoader();
      }
    }, minDisplayMs);

    const maxTimer = window.setTimeout(() => {
      finishLoader();
    }, maxDisplayMs);

    if (heroLoaded && minElapsed) {
      finishLoader();
    }

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [heroLoaded, reducedMotion, resolved]);

  const snowCount =
    reducedMotion || !pageVisible || resolved === "low"
      ? 0
      : resolved === "balanced"
        ? 10
        : 18;
  const sparkleCount =
    reducedMotion || !pageVisible || resolved === "low"
      ? 0
      : resolved === "balanced"
        ? 6
        : 10;

  const artwork = useMemo(
    () => (
      <>
        {isDesktop ? (
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              initial={{ x: 40, scale: 1.04, opacity: 0.75 }}
              animate={{ x: 0, scale: 1.01, opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <img
                src={desiSantaDesktopImg}
                fetchPriority="high"
                decoding="async"
                onLoad={() => setHeroLoaded(true)}
                onError={() => setHeroLoaded(true)}
                alt="Desi Santa Claus riding a decorated black Indian water buffalo in a snowy midnight village"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-left ${
                  resolved === "low" || reducedMotion ? "" : "animate-gallop"
                }`}
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#060d24]/35 to-[#060d24]/95" />
          </div>
        ) : (
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              initial={{ x: 32, scale: 1.04, opacity: 0.75 }}
              animate={{ x: 0, scale: 1.01, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <img
                src={desiSantaMobileImg}
                fetchPriority="high"
                decoding="async"
                onLoad={() => setHeroLoaded(true)}
                onError={() => setHeroLoaded(true)}
                alt="Desi Santa Claus riding a decorated black Indian water buffalo"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-top ${
                  resolved === "low" || reducedMotion ? "" : "animate-gallop"
                }`}
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#060d24]/25 to-[#060d24]/95" />
          </div>
        )}

        {sparkleCount > 0 && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {GOLDEN_SPARKLES.slice(0, sparkleCount).map((sp) => (
              <span
                key={sp.id}
                style={{
                  left: sp.left,
                  top: sp.top,
                  width: sp.size,
                  height: sp.size,
                  animationDelay: sp.delay,
                }}
                className="absolute rounded-full bg-amber-300 animate-sparkle"
              />
            ))}
          </div>
        )}

        {snowCount > 0 && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {SNOWFLAKES.slice(0, snowCount).map((f) => (
              <span
                key={f.id}
                style={{
                  left: f.left,
                  width: f.size,
                  height: f.size,
                  opacity: f.opacity,
                  animationDelay: f.delay,
                  animationDuration: f.duration,
                }}
                className="snowflake-particle absolute -top-4 rounded-full bg-white/95"
              />
            ))}
          </div>
        )}
      </>
    ),
    [isDesktop, reducedMotion, resolved, snowCount, sparkleCount],
  );

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#060d24] text-[#fef3c7] select-none"
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("[data-loader-control]")
        )
          return;
        ensureMusicStartedIfWanted();
      }}
      onKeyDown={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("[data-loader-control]")
        )
          return;
        ensureMusicStartedIfWanted();
      }}
      role="status"
      aria-live="polite"
      aria-label="Opening Secret Santa"
    >
      {artwork}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMusic}
          disabled={globalMuted}
          aria-pressed={isMusicPlaying && !globalMuted}
          data-loader-control
          aria-label={
            globalMuted
              ? "Sound muted"
              : isMusicPlaying
                ? "Pause loading music"
                : "Play loading music"
          }
          className="rounded-full border border-amber-200/40 bg-[#060d24]/80 px-4 py-2.5 text-xs sm:text-sm text-amber-100 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
        >
          {globalMuted
            ? "Sound muted"
            : isMusicPlaying
              ? "Pause music"
              : "Play music"}
        </button>
        <button
          type="button"
          onClick={finishLoader}
          data-loader-control
          aria-label="Skip intro"
          className="rounded-full border border-amber-200/40 bg-[#060d24]/80 hover:bg-[#0f1f4a] px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
        >
          Skip
        </button>
      </div>

      {/* Responsive UI Overlay: Desktop Right Half / Mobile Lower Safe Area */}
      <div className="relative z-10 h-full w-full flex flex-col justify-end md:justify-center md:items-end px-6 pb-12 md:pb-0 md:pr-16 lg:pr-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md text-center space-y-5"
        >
          {/* Golden Festive Crest */}
          <div className="flex items-center justify-center gap-3 text-amber-300/90">
            <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-amber-300/80" />
            <span className="text-xl" aria-hidden="true">
              🎁
            </span>
            <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-amber-300/80" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#fde68a] to-[#f59e0b]">
              Secret Santa
            </h1>
            <p className="text-sm sm:text-base text-amber-100/90 font-medium tracking-wide">
              Santa is preparing something magical...
            </p>
          </div>

          {/* Lightweight GPU Transform Candy-Cane Progress Bar (zero layout thrash) */}
          <div className="space-y-2 pt-1">
            <div className="relative h-4 w-full rounded-full p-0.5 bg-[#0b1536]/90 border border-amber-300/60 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0.08 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: reducedMotion || resolved === "low" ? 0.5 : 1.0,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: "left center" }}
                className="h-full w-full rounded-full candy-cane-bar"
              />
            </div>
          </div>

          <p className="inline-block max-w-full rounded-2xl border border-amber-200/50 bg-[#060d24]/85 px-5 py-3 text-base sm:text-lg font-bold leading-relaxed text-amber-100">
            Made by धीरज and प्रेरणा Pvt LTD
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};
