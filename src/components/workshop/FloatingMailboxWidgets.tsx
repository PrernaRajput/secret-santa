import React, { useId } from "react";
import { motion } from "motion/react";
import { Lock } from "lucide-react";
import { ThemeId } from "../../types/secretSanta";
import { playPopSound } from "../../utils/sound";

interface FloatingMailboxWidgetsProps {
  theme: ThemeId;
  incomingUnread: number;
  outgoingUnread: number;
  incomingLocked?: boolean;
  outgoingLocked?: boolean;
  onOpenIncoming: () => void;
  onOpenOutgoing: () => void;
  variant: "floating" | "compact";
  reducedMotion?: boolean;
}

const THEME_WIDGET_STYLES: Record<
  ThemeId,
  {
    glowRgb: string;
    cocoaBg: string;
    rimGradient: string;
    stripeA: string;
    stripeB: string;
    badgeBg: string;
  }
> = {
  santa: {
    glowRgb: "251, 191, 36",
    cocoaBg: "linear-gradient(180deg, #75381b 0%, #4d1f0d 55%, #301106 100%)",
    rimGradient: "linear-gradient(135deg, #fde68a 0%, #f59e0b 45%, #fff7ed 100%)",
    stripeA: "#dc2626",
    stripeB: "#fff8ef",
    badgeBg: "linear-gradient(180deg, #ff5e56 0%, #e11d48 58%, #9f1239 100%)",
  },
  chocolate: {
    glowRgb: "245, 185, 97",
    cocoaBg: "linear-gradient(180deg, #633117 0%, #401c0b 55%, #240e05 100%)",
    rimGradient: "linear-gradient(135deg, #fef08a 0%, #d97706 50%, #ffedd5 100%)",
    stripeA: "#b45309",
    stripeB: "#fff6e5",
    badgeBg: "linear-gradient(180deg, #ff6470 0%, #be123c 60%, #881337 100%)",
  },
  funny: {
    glowRgb: "252, 211, 77",
    cocoaBg: "linear-gradient(180deg, #73234b 0%, #4b1330 55%, #2a0a1c 100%)",
    rimGradient: "linear-gradient(135deg, #fde047 0%, #f472b6 50%, #fef9c3 100%)",
    stripeA: "#ec4899",
    stripeB: "#fff5f7",
    badgeBg: "linear-gradient(180deg, #fb7185 0%, #e11d48 58%, #9f1239 100%)",
  },
};

const HollySprigSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  const idA = `${uid}-leafA`;
  const idB = `${uid}-leafB`;
  const idC = `${uid}-leafC`;
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left leaf */}
      <path
        d="M28 29 C20 26, 13 30, 8 24 C11 19, 10 14, 7 10 C15 11, 20 8, 25 13 C28 17, 29 22, 28 29 Z"
        fill={`url(#${idA})`}
        stroke="#14532d"
        strokeWidth="1.2"
      />
      <path d="M10 14 L26 26" stroke="#86efac" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
      {/* Right leaf */}
      <path
        d="M34 26 C38 19, 46 19, 54 15 C51 22, 54 27, 58 31 C50 32, 46 37, 39 34 C35 32, 34 29, 34 26 Z"
        fill={`url(#${idB})`}
        stroke="#14532d"
        strokeWidth="1.2"
      />
      <path d="M37 28 L53 20" stroke="#86efac" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      {/* Top leaf */}
      <path
        d="M31 24 C27 17, 24 12, 26 4 C32 8, 36 8, 41 4 C42 12, 39 17, 35 24 Z"
        fill={`url(#${idC})`}
        stroke="#14532d"
        strokeWidth="1.2"
      />
      <path d="M33 22 L33.5 8" stroke="#bbf7d0" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
      {/* Glossy red berries */}
      <circle cx="27.5" cy="27.5" r="5.3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
      <circle cx="36.5" cy="29.5" r="5.1" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
      <circle cx="31.5" cy="21.5" r="5.5" fill="#f43f5e" stroke="#7f1d1d" strokeWidth="1" />
      <circle cx="25.8" cy="25.6" r="1.6" fill="#fff" opacity="0.85" />
      <circle cx="35" cy="27.6" r="1.5" fill="#fff" opacity="0.85" />
      <circle cx="29.8" cy="19.6" r="1.8" fill="#fff" opacity="0.9" />
      <defs>
        <linearGradient id={idA} x1="8" y1="10" x2="29" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4ade80" />
          <stop offset="0.55" stopColor="#16a34a" />
          <stop offset="1" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id={idB} x1="34" y1="15" x2="58" y2="35" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22c55e" />
          <stop offset="1" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id={idC} x1="25" y1="4" x2="42" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#86efac" />
          <stop offset="0.45" stopColor="#16a34a" />
          <stop offset="1" stopColor="#15803d" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const SantaHatSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  const idRed = `${uid}-hatRed`;
  const idFur = `${uid}-hatFur`;
  return (
    <svg
      viewBox="0 0 72 58"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Red velvet cone */}
      <path
        d="M15 39 C17 17, 36 5, 58 9 C51 12, 46 18, 49 27 C43 22, 34 28, 30 39 Z"
        fill={`url(#${idRed})`}
        stroke="#7f1d1d"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Subtle velvet highlight */}
      <path
        d="M22 33 C25 18, 37 10, 49 11"
        stroke="#fca5a5"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Pom-pom */}
      <circle cx="10.5" cy="39.5" r="7" fill={`url(#${idFur})`} stroke="#e2e8f0" strokeWidth="1" />
      <circle cx="8.5" cy="37" r="2.2" fill="#ffffff" opacity="0.9" />
      {/* White fluffy brim */}
      <path
        d="M15 41 C16 34, 24 31, 30 34 C34 30, 44 29, 50 32 C56 30, 65 34, 64 42 C63 48, 55 50, 47 47 C40 50, 31 50, 24 48 C18 48, 14 45, 15 41 Z"
        fill={`url(#${idFur})`}
        stroke="#cbd5e1"
        strokeWidth="1.2"
      />
      <defs>
        <linearGradient id={idRed} x1="20" y1="8" x2="54" y2="39" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f87171" />
          <stop offset="0.45" stopColor="#dc2626" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id={idFur} x1="14" y1="30" x2="62" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#e2e8f0" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const WaxSealSnowflakeSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  const idOuter = `${uid}-waxOuter`;
  const idInner = `${uid}-waxInner`;
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Organic wax rim */}
      <path
        d="M20 2.5 C25 2, 29.5 4.2, 32.8 7.5 C36.2 10.8, 38.2 15.2, 37.8 20.4 C37.4 25.5, 35.1 30.2, 31.2 33.4 C27.2 36.7, 22.4 38.1, 17.4 37.5 C12.4 36.9, 7.6 34.4, 4.9 30 C2.1 25.6, 1.5 19.9, 3.1 14.9 C4.7 9.9, 8.6 5.9, 13.4 3.9 C15.5 3.1, 17.7 2.7, 20 2.5 Z"
        fill={`url(#${idOuter})`}
        stroke="#7f1d1d"
        strokeWidth="1.2"
      />
      {/* Embossed inner ring */}
      <circle cx="20" cy="20" r="12.5" fill={`url(#${idInner})`} stroke="#fca5a5" strokeWidth="1" strokeOpacity="0.6" />
      {/* Crisp snowflake emblem */}
      <g stroke="#ffe4b5" strokeWidth="1.9" strokeLinecap="round">
        <line x1="20" y1="10.8" x2="20" y2="29.2" />
        <line x1="12" y1="15.4" x2="28" y2="24.6" />
        <line x1="28" y1="15.4" x2="12" y2="24.6" />
        <path d="M17.2 13.6 L20 11.4 L22.8 13.6" strokeWidth="1.4" />
        <path d="M17.2 26.4 L20 28.6 L22.8 26.4" strokeWidth="1.4" />
      </g>
      <circle cx="20" cy="20" r="2.2" fill="#ffe4b5" />
      <circle cx="14.5" cy="12" r="2.2" fill="#fff" opacity="0.22" />
      <defs>
        <radialGradient id={idOuter} cx="0.35" cy="0.3" r="0.75">
          <stop stopColor="#f87171" />
          <stop offset="0.55" stopColor="#b91c1c" />
          <stop offset="1" stopColor="#6b1111" />
        </radialGradient>
        <radialGradient id={idInner} cx="0.4" cy="0.35" r="0.7">
          <stop stopColor="#dc2626" />
          <stop offset="1" stopColor="#881337" />
        </radialGradient>
      </defs>
    </svg>
  );
};

const SpeechBubble3DSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  const idBubble = `${uid}-bubble`;
  return (
    <svg
      viewBox="0 0 56 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M28 5 C42.4 5, 53 13.2, 53 23.2 C53 33.2, 42.4 41.2, 28 41.2 C23.6 41.2, 19.5 40.4, 15.9 39 L6.5 43.2 C5.6 43.6, 4.7 42.8, 5 41.8 L8.4 33 C5 29.8, 3 26.6, 3 23.2 C3 13.2, 13.6 5, 28 5 Z"
        fill={`url(#${idBubble})`}
        stroke="#d6a577"
        strokeWidth="1.5"
      />
      {/* Glossy top sheen */}
      <ellipse cx="26" cy="12.5" rx="14" ry="4" fill="#ffffff" opacity="0.75" />
      {/* Three terracotta dots */}
      <circle cx="19" cy="23.5" r="3.4" fill="#c2410c" />
      <circle cx="28.5" cy="23.5" r="3.4" fill="#dc2626" />
      <circle cx="38" cy="23.5" r="3.4" fill="#b91c1c" />
      <defs>
        <linearGradient id={idBubble} x1="28" y1="5" x2="28" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fffdf7" />
          <stop offset="0.65" stopColor="#fcead2" />
          <stop offset="1" stopColor="#f0cfa8" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const SparkleDot: React.FC<{
  className?: string;
  size?: number;
  delay?: number;
  active: boolean;
}> = ({ className, size = 10, delay = 0, active }) => (
  <svg
    viewBox="0 0 20 20"
    width={size}
    height={size}
    className={`pointer-events-none select-none absolute text-amber-200 drop-shadow-[0_0_6px_rgba(253,224,71,0.95)] ${
      active ? "animate-sparkle" : ""
    } ${className || ""}`}
    style={active ? { animationDelay: `${delay}s` } : undefined}
    aria-hidden="true"
  >
    <path
      d="M10 1 L11.9 7.8 L19 10 L11.9 12.2 L10 19 L8.1 12.2 L1 10 L8.1 7.8 Z"
      fill="currentColor"
    />
  </svg>
);

const NotificationBadge: React.FC<{
  count: number;
  locked?: boolean;
  badgeBg: string;
  compact?: boolean;
}> = ({ count, locked, badgeBg, compact }) => {
  if (locked) {
    return (
      <span
        aria-hidden="true"
        className={`absolute ${
          compact ? "-top-1.5 -right-1.5 w-6 h-6" : "-top-2.5 -right-2 w-7 h-7"
        } rounded-full bg-gradient-to-b from-amber-300 to-amber-600 border-2 border-[#fff8eb] text-[#3b1512] shadow-[0_4px_12px_rgba(0,0,0,0.4)] flex items-center justify-center z-30`}
      >
        <Lock className={compact ? "w-3 h-3" : "w-3.5 h-3.5"} strokeWidth={2.6} />
      </span>
    );
  }
  if (count <= 0) return null;
  const label = count > 99 ? "99+" : String(count);
  return (
    <motion.span
      key={count}
      initial={{ scale: 0.6, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
      aria-hidden="true"
      style={{ background: badgeBg }}
      className={`absolute ${
        compact
          ? "-top-2 -right-1.5 min-w-[26px] h-[26px] px-1.5 text-xs"
          : "-top-3 -right-2 min-w-[34px] h-[34px] px-2 text-base"
      } rounded-full border-2 border-[#fff5f5]/90 text-white font-display font-bold font-mono-tabular leading-none flex items-center justify-center shadow-[0_6px_16px_rgba(225,29,72,0.65),inset_0_2px_3px_rgba(255,255,255,0.45)] z-30`}
    >
      {label}
    </motion.span>
  );
};

export const FloatingMailboxWidgets: React.FC<FloatingMailboxWidgetsProps> =
  React.memo(
    ({
      theme,
      incomingUnread,
      outgoingUnread,
      incomingLocked = false,
      outgoingLocked = false,
      onOpenIncoming,
      onOpenOutgoing,
      variant,
      reducedMotion = false,
    }) => {
      const st = THEME_WIDGET_STYLES[theme];
      const uid = useId();
      const snowCapSantaId = `${uid}-snowSanta`;
      const snowCapGifteeId = `${uid}-snowGiftee`;
      const isCompact = variant === "compact";
      const animateFloat = !reducedMotion && !isCompact;

      const incomingAria = incomingLocked
        ? "Letters from Your Santa (available once matching completes)"
        : incomingUnread > 0
          ? `Letters from Your Santa, ${incomingUnread} unread ${incomingUnread === 1 ? "message" : "messages"}`
          : "Letters from Your Santa";

      const outgoingAria = outgoingLocked
        ? "Message Your Giftee (unlocks after Giftee Reveal)"
        : outgoingUnread > 0
          ? `Message Your Giftee, ${outgoingUnread} unread ${outgoingUnread === 1 ? "message" : "messages"}`
          : "Message Your Giftee";

      return (
        <div
          className={
            isCompact
              ? "grid grid-cols-2 gap-3 w-full pt-1"
              : "flex flex-col items-end gap-7 w-[224px] 2xl:w-[260px]"
          }
          aria-label="Anonymous mailbox quick notifications"
        >
          {/* 1. LETTERS FROM YOUR SANTA — Envelope + Wax Seal + Holly Sprig */}
          <motion.button
            type="button"
            onClick={() => {
              playPopSound();
              onOpenIncoming();
            }}
            aria-label={incomingAria}
            whileHover={reducedMotion ? undefined : { scale: 1.045, y: -3 }}
            whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            animate={
              animateFloat
                ? { y: [0, -6, 0] }
                : undefined
            }
            transition={
              animateFloat
                ? { duration: 4.4, repeat: Infinity, ease: "easeInOut" }
                : { type: "spring", stiffness: 320, damping: 22 }
            }
            className={`group relative w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/90 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-[28px] ${
              incomingLocked ? "opacity-90" : ""
            }`}
          >
            {/* Outer warm golden sparkle aura */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-[32px] opacity-85 blur-[6px] transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background: `radial-gradient(ellipse at center, rgba(${st.glowRgb}, 0.55) 0%, rgba(${st.glowRgb}, 0.08) 70%, transparent 100%)`,
              }}
            />

            {!isCompact && (
              <>
                <SparkleDot active={!reducedMotion} size={12} delay={0.1} className="-top-4 left-12" />
                <SparkleDot active={!reducedMotion} size={9} delay={0.9} className="-right-3 top-14" />
                <SparkleDot active={!reducedMotion} size={10} delay={1.7} className="-bottom-3 left-6" />
              </>
            )}

            {/* Golden rim + rich cocoa plaque */}
            <div
              className="relative rounded-[28px] p-[2.5px] shadow-[0_14px_30px_-6px_rgba(0,0,0,0.6),0_0_22px_rgba(251,191,36,0.42)]"
              style={{ background: st.rimGradient }}
            >
              <div
                className={`relative rounded-[25.5px] ${
                  isCompact ? "px-2.5 pt-3.5 pb-3" : "px-3.5 pt-4 pb-3.5"
                } overflow-visible`}
                style={{ background: st.cocoaBg }}
              >
                {/* Snow frosting cap along top left */}
                <svg
                  viewBox="0 0 180 28"
                  preserveAspectRatio="none"
                  className={`pointer-events-none absolute -top-[3px] left-1 ${
                    isCompact ? "w-[74%] h-4" : "w-[76%] h-5"
                  } z-10`}
                  aria-hidden="true"
                >
                  <path
                    d="M4 18 C8 6, 28 2, 54 6 C72 9, 88 2, 114 4 C138 6, 158 2, 174 12 C164 16, 150 13, 138 18 C122 24, 108 14, 92 20 C76 26, 62 15, 44 21 C26 26, 14 23, 4 18 Z"
                    fill={`url(#${snowCapSantaId})`}
                  />
                  <defs>
                    <linearGradient id={snowCapSantaId} x1="0" y1="0" x2="0" y2="26" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ffffff" />
                      <stop offset="0.78" stopColor="#f1f5f9" />
                      <stop offset="1" stopColor="#dbeafe" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Holly sprig perched on top-left corner */}
                <HollySprigSvg
                  className={`pointer-events-none absolute z-20 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)] ${
                    isCompact
                      ? "-top-4 -left-2 w-10 h-8"
                      : "-top-5 -left-3 w-14 h-11"
                  }`}
                />

                {/* Tilted cream parchment envelope inside */}
                <div
                  className={`relative mx-auto -rotate-[1.5deg] rounded-[12px] border border-[#e7c59c] bg-gradient-to-b from-[#fffaf0] via-[#fcebd1] to-[#f4d3a7] shadow-[0_6px_14px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.9)] ${
                    isCompact ? "px-2 pt-2 pb-3.5" : "px-3 pt-2.5 pb-4"
                  } text-center`}
                >
                  {/* Envelope crease lines */}
                  <svg
                    viewBox="0 0 200 84"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full rounded-[12px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 78 L72 40 L100 56 L128 40 L200 78 L200 84 L0 84 Z"
                      fill="rgba(217,119,6,0.12)"
                    />
                    <path
                      d="M2 80 L76 42 M198 80 L124 42"
                      stroke="rgba(180,83,9,0.28)"
                      strokeWidth="1.5"
                    />
                  </svg>

                  <span
                    className={`relative z-10 block font-bold leading-[1.12] text-[#3a1608] ${
                      isCompact ? "text-[13px] sm:text-sm" : "text-[19px] 2xl:text-[21px]"
                    }`}
                    style={{ fontFamily: "var(--font-letter)" }}
                  >
                    Letters from
                    <span className="inline-flex items-center justify-center gap-1 mt-0.5">
                      <span>Your Santa</span>
                      {/* Mini love-letter stamp */}
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center justify-center rounded-[3px] bg-white border border-amber-300 shadow-sm shrink-0 ${
                          isCompact ? "w-4 h-3 text-[8px]" : "w-5 h-3.5 text-[9px]"
                        }`}
                      >
                        ❤️
                      </span>
                    </span>
                  </span>

                  {/* Red Wax Seal with snowflake stamp at bottom center */}
                  <WaxSealSnowflakeSvg
                    className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)] ${
                      isCompact
                        ? "-bottom-3.5 w-7 h-7"
                        : "-bottom-4.5 w-9 h-9"
                    }`}
                  />
                </div>
              </div>
            </div>

            <NotificationBadge
              count={incomingUnread}
              locked={incomingLocked}
              badgeBg={st.badgeBg}
              compact={isCompact}
            />
          </motion.button>

          {/* 2. MESSAGE YOUR GIFTEE — Candy-Cane Border + Santa Hat + 3D Speech Bubble */}
          <motion.button
            type="button"
            onClick={() => {
              playPopSound();
              onOpenOutgoing();
            }}
            aria-label={outgoingAria}
            whileHover={reducedMotion ? undefined : { scale: 1.045, y: -3 }}
            whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            animate={
              animateFloat
                ? { y: [0, 6, 0] }
                : undefined
            }
            transition={
              animateFloat
                ? { duration: 4.9, repeat: Infinity, ease: "easeInOut", delay: 0.6 }
                : { type: "spring", stiffness: 320, damping: 22 }
            }
            className={`group relative w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/90 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-full ${
              outgoingLocked ? "opacity-90" : ""
            }`}
          >
            {/* Outer warm golden sparkle aura */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-full opacity-85 blur-[6px] transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background: `radial-gradient(ellipse at center, rgba(${st.glowRgb}, 0.55) 0%, rgba(${st.glowRgb}, 0.08) 70%, transparent 100%)`,
              }}
            />

            {!isCompact && (
              <>
                <SparkleDot active={!reducedMotion} size={11} delay={0.5} className="-top-4 right-16" />
                <SparkleDot active={!reducedMotion} size={9} delay={1.3} className="-left-3 top-12" />
                <SparkleDot active={!reducedMotion} size={11} delay={2.1} className="-bottom-3.5 right-10" />
              </>
            )}

            {/* Candy-cane striped pill border */}
            <div
              className={`relative rounded-full ${
                isCompact ? "p-[3px]" : "p-[4px]"
              } shadow-[0_14px_30px_-6px_rgba(0,0,0,0.62),0_0_24px_rgba(251,191,36,0.42)]`}
              style={{
                backgroundImage: `repeating-linear-gradient(-45deg, ${st.stripeA} 0px, ${st.stripeA} 9px, ${st.stripeB} 9px, ${st.stripeB} 18px)`,
              }}
            >
              {/* Rich cocoa inner stadium */}
              <div
                className={`relative rounded-full flex items-center gap-2 ${
                  isCompact ? "pl-2 pr-2.5 py-2.5 min-h-[72px]" : "pl-3 pr-3.5 py-3 min-h-[84px]"
                } shadow-[inset_0_2px_6px_rgba(255,255,255,0.22),inset_0_-6px_12px_rgba(0,0,0,0.35)]`}
                style={{ background: st.cocoaBg }}
              >
                {/* Thick white snow cap along top */}
                <svg
                  viewBox="0 0 210 26"
                  preserveAspectRatio="none"
                  className={`pointer-events-none absolute -top-[4px] left-5 ${
                    isCompact ? "w-[70%] h-3.5" : "w-[74%] h-4.5"
                  } z-10`}
                  aria-hidden="true"
                >
                  <path
                    d="M4 17 C12 5, 36 2, 62 7 C82 11, 100 3, 128 5 C154 7, 178 3, 204 14 C194 18, 178 13, 166 19 C150 25, 134 15, 118 20 C98 26, 82 14, 62 19 C40 24, 20 21, 4 17 Z"
                    fill={`url(#${snowCapGifteeId})`}
                  />
                  <defs>
                    <linearGradient id={snowCapGifteeId} x1="0" y1="0" x2="0" y2="26" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ffffff" />
                      <stop offset="0.78" stopColor="#f1f5f9" />
                      <stop offset="1" stopColor="#dbeafe" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Cute tilted Santa hat perched on top-left */}
                <SantaHatSvg
                  className={`pointer-events-none absolute z-20 -rotate-[12deg] drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)] ${
                    isCompact
                      ? "-top-5 -left-2.5 w-11 h-9"
                      : "-top-7 -left-3.5 w-16 h-13"
                  }`}
                />

                {/* Cream 3D Speech Bubble with 3 red dots */}
                <SpeechBubble3DSvg
                  className={`relative z-10 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] ${
                    isCompact ? "w-9 h-8" : "w-12 h-10"
                  }`}
                />

                {/* Display copy + tiny white bubble */}
                <div className="relative z-10 flex-1 min-w-0 text-center pr-0.5">
                  <span
                    className={`block font-display font-bold text-[#fff8ee] leading-[1.12] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] ${
                      isCompact ? "text-[12.5px] sm:text-[13.5px]" : "text-[17px] 2xl:text-[18.5px]"
                    }`}
                  >
                    Message
                    <span className="inline-flex items-center justify-center gap-1 flex-wrap">
                      <span>Your Giftee</span>
                      {!isCompact && (
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center justify-center w-4 h-3.5 rounded-full bg-white text-[#4d1f0d] text-[8px] font-black leading-none shadow-sm"
                        >
                          •••
                        </span>
                      )}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <NotificationBadge
              count={outgoingUnread}
              locked={outgoingLocked}
              badgeBg={st.badgeBg}
              compact={isCompact}
            />
          </motion.button>
        </div>
      );
    },
  );

FloatingMailboxWidgets.displayName = "FloatingMailboxWidgets";
