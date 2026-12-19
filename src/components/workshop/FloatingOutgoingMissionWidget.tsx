import React, { useId } from "react";
import { motion } from "motion/react";
import { Lock, Truck } from "lucide-react";
import { ThemeId } from "../../types/secretSanta";
import { playPopSound } from "../../utils/sound";

interface FloatingOutgoingMissionWidgetProps {
  theme: ThemeId;
  senderReady: boolean;
  waitingOutgoing: boolean;
  hasSyncError: boolean;
  stageLabel: string;
  stageEmoji: string;
  stepText: string;
  progressPct: number;
  recipientLabel: string;
  onUpdateStatus: () => void;
  variant: "floating" | "compact";
  reducedMotion?: boolean;
}

const THEME_STYLES: Record<
  ThemeId,
  {
    glowRgb: string;
    cocoaBg: string;
    rimGradient: string;
    accentLabel: string;
    trackBg: string;
    barGradient: string;
    ctaClass: string;
    promptText: string;
    mutedText: string;
  }
> = {
  santa: {
    glowRgb: "251, 191, 36",
    cocoaBg: "linear-gradient(180deg, #6e351a 0%, #461c0c 58%, #2a0f05 100%)",
    rimGradient: "linear-gradient(135deg, #fde68a 0%, #f59e0b 48%, #fff7ed 100%)",
    accentLabel: "text-amber-300",
    trackBg: "bg-white/15",
    barGradient: "from-amber-400 via-emerald-400 to-emerald-300",
    ctaClass:
      "bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-[#3b1506] shadow-[0_4px_14px_rgba(245,158,11,0.42),inset_0_1px_1px_rgba(255,255,255,0.65)]",
    promptText: "text-[#fff8ee]",
    mutedText: "text-amber-100/80",
  },
  chocolate: {
    glowRgb: "245, 185, 97",
    cocoaBg: "linear-gradient(180deg, #5e2e16 0%, #3b190a 58%, #210d04 100%)",
    rimGradient: "linear-gradient(135deg, #fef08a 0%, #d97706 50%, #ffedd5 100%)",
    accentLabel: "text-amber-200",
    trackBg: "bg-white/15",
    barGradient: "from-amber-300 via-orange-300 to-yellow-200",
    ctaClass:
      "bg-gradient-to-b from-[#fce3b6] via-[#f0c075] to-[#d9933b] hover:from-[#fff0d1] hover:to-[#e5a34e] text-[#3a1606] shadow-[0_4px_14px_rgba(217,119,6,0.4),inset_0_1px_1px_rgba(255,255,255,0.7)]",
    promptText: "text-[#fff6e8]",
    mutedText: "text-amber-100/80",
  },
  funny: {
    glowRgb: "252, 211, 77",
    cocoaBg: "linear-gradient(180deg, #6b2146 0%, #44112c 58%, #260919 100%)",
    rimGradient: "linear-gradient(135deg, #fde047 0%, #f472b6 52%, #fef9c3 100%)",
    accentLabel: "text-pink-200",
    trackBg: "bg-white/15",
    barGradient: "from-pink-400 via-amber-300 to-teal-300",
    ctaClass:
      "bg-gradient-to-b from-pink-400 via-pink-500 to-rose-600 hover:from-pink-300 hover:to-rose-500 text-white shadow-[0_4px_14px_rgba(236,72,153,0.48),inset_0_1px_1px_rgba(255,255,255,0.45)]",
    promptText: "text-[#fff7fb]",
    mutedText: "text-pink-100/85",
  },
};

const SleighBadgeSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  const bodyId = `${uid}-sleigh`;
  return (
    <svg viewBox="0 0 56 36" fill="none" className={className} aria-hidden="true">
      {/* Golden runners */}
      <path
        d="M6 29 C10 34, 42 34, 49 27 C52 24, 53 21, 50 19"
        stroke="#fbbf24"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M16 25 L16 31 M36 25 L36 31" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
      {/* Red sleigh body */}
      <path
        d="M8 15 L15 26 L40 26 C44 26, 47 21, 45 14 L38 14 C36 18, 32 19, 24 19 L14 14 Z"
        fill={`url(#${bodyId})`}
        stroke="#7f1d1d"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Gift box peeking out */}
      <rect x="20" y="7" width="12" height="11" rx="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
      <rect x="25" y="7" width="2.2" height="11" fill="#fde047" />
      <rect x="20" y="11.5" width="12" height="2" fill="#fde047" />
      {/* Tiny gold trim */}
      <path d="M9 15 L44 15" stroke="#fde68a" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
      <defs>
        <linearGradient id={bodyId} x1="12" y1="13" x2="42" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f87171" />
          <stop offset="0.55" stopColor="#dc2626" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const FloatingOutgoingMissionWidget: React.FC<FloatingOutgoingMissionWidgetProps> =
  React.memo(
    ({
      theme,
      senderReady,
      waitingOutgoing,
      hasSyncError,
      stageLabel,
      stageEmoji,
      stepText,
      progressPct,
      recipientLabel,
      onUpdateStatus,
      variant,
      reducedMotion = false,
    }) => {
      const st = THEME_STYLES[theme];
      const uid = useId();
      const snowId = `${uid}-snow`;
      const isCompact = variant === "compact";
      const animateFloat = !reducedMotion && !isCompact;
      const disabled = !senderReady || waitingOutgoing;

      const statusHeading = senderReady
        ? waitingOutgoing
          ? hasSyncError
            ? "Delivery status unavailable"
            : "Syncing sleigh channel..."
          : `${stageEmoji} ${stageLabel}`
        : "🔒 Unlocks After Giftee Reveal";

      return (
        <motion.div
          animate={animateFloat ? { y: [0, -5, 0] } : undefined}
          transition={
            animateFloat
              ? { duration: 5.1, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
          className={`relative ${
            isCompact ? "w-full" : "w-[232px] 2xl:w-[266px]"
          }`}
          aria-label="Outgoing Gift Mission floating update widget"
        >
          {/* Warm golden halo behind floating widget */}
          {!isCompact && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-[30px] opacity-80 blur-[8px]"
              style={{
                background: `radial-gradient(ellipse at center, rgba(${st.glowRgb}, 0.5) 0%, rgba(${st.glowRgb}, 0.08) 70%, transparent 100%)`,
              }}
            />
          )}

          {/* Golden rim frame */}
          <div
            className="relative rounded-[26px] p-[2.5px] shadow-[0_16px_34px_-8px_rgba(0,0,0,0.62),0_0_22px_rgba(251,191,36,0.34)]"
            style={{ background: st.rimGradient }}
          >
            <div
              className={`relative rounded-[23.5px] ${
                isCompact ? "p-4 space-y-3" : "px-4 pt-5 pb-4 space-y-3.5"
              }`}
              style={{ background: st.cocoaBg }}
            >
              {/* Sculpted snow cap along top edge */}
              <svg
                viewBox="0 0 220 28"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -top-[3px] left-3 w-[78%] h-4.5 z-10"
                aria-hidden="true"
              >
                <path
                  d="M4 18 C12 5, 36 2, 62 7 C84 11, 102 2, 130 5 C158 8, 186 2, 214 13 C202 18, 184 13, 170 19 C152 26, 136 15, 118 20 C98 26, 80 14, 60 19 C38 25, 18 22, 4 18 Z"
                  fill={`url(#${snowId})`}
                />
                <defs>
                  <linearGradient id={snowId} x1="0" y1="0" x2="0" y2="26" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" />
                    <stop offset="0.78" stopColor="#f1f5f9" />
                    <stop offset="1" stopColor="#dbeafe" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Cute miniature sleigh icon perched top-right */}
              <SleighBadgeSvg
                className={`pointer-events-none absolute z-20 drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)] ${
                  isCompact ? "-top-4 right-3 w-12 h-8" : "-top-5 right-3 w-14 h-9"
                }`}
              />

              {/* Santa Prompt Copy */}
              <div className="relative z-10 space-y-1.5 pt-1">
                <p
                  className={`font-display font-bold leading-snug ${
                    isCompact ? "text-sm sm:text-base" : "text-[15px]"
                  } ${st.promptText}`}
                >
                  🎅 Psst... Santa needs a status update! 🛷
                </p>
                <p className={`text-[11px] leading-relaxed ${st.mutedText}`}>
                  🎁 Keep your gift’s delivery status updated so your Giftee can
                  track the magic without spoiling the surprise! 👀✨
                </p>
              </div>

              {/* Inner Mission Status Box */}
              <div className="relative z-10 rounded-2xl bg-black/25 border border-white/15 p-3 space-y-2 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${st.accentLabel}`}
                  >
                    Outgoing Gift Mission
                  </span>
                  <span className="text-[10px] font-mono-tabular font-semibold text-white/75 inline-flex items-center gap-1">
                    {!senderReady && <Lock className="w-2.5 h-2.5" />}
                    {stepText}
                  </span>
                </div>

                <p className="font-display text-sm font-bold text-white leading-tight truncate">
                  {statusHeading}
                </p>

                <div className={`h-1.5 rounded-full overflow-hidden ${st.trackBg}`}>
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${st.barGradient} transition-all duration-500`}
                    style={{
                      width: senderReady && !waitingOutgoing ? `${progressPct}%` : "0%",
                    }}
                  />
                </div>

                <p className="text-[10.5px] text-white/75 leading-snug">
                  {senderReady
                    ? `Sending to ${recipientLabel}`
                    : "Update checkpoints once your giftee is revealed"}
                </p>
              </div>

              {/* Primary Action CTA */}
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  playPopSound();
                  onUpdateStatus();
                }}
                className={`relative z-10 w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${st.ctaClass}`}
              >
                <Truck className="w-3.5 h-3.5 shrink-0" />
                Update Sleigh Status →
              </button>
            </div>
          </div>
        </motion.div>
      );
    },
  );

FloatingOutgoingMissionWidget.displayName = "FloatingOutgoingMissionWidget";
