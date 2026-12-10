import React, { useEffect, useState } from 'react';
import { Check, Info } from 'lucide-react';
import {
  ParticipantProfile,
  SecretSantaEvent,
  ThemeId,
  WorkshopFeatureId,
} from '../../types/secretSanta';
import { AvatarGraphic } from '../avatars/AvatarGraphic';
import { FestiveCharacters, ThemeCardTrim } from '../themes/FestiveCharacters';
import { MatchingWaitingView } from '../themes/MatchingWaitingView';
import { getCountdownParts } from '../../features/countdown/LiveCountdownBlocks';
import { playPopSound } from '../../utils/sound';

interface MobileHubHomeProps {
  theme: ThemeId;
  event: SecretSantaEvent;
  participant: ParticipantProfile;
  gifteeTargetMs: number;
  gifteeDateLabel: string;
  deadlineDateLabel: string;
  santaDateLabel: string;
  gifteeExpired: boolean;
  gifteeRevealed: boolean;
  hasActiveGiftee: boolean;
  isShowingRevealStage: boolean;
  revealStageNode?: React.ReactNode;
  extraSectionsNode?: React.ReactNode;
  onJumpToWorkshopFeature: (feature: WorkshopFeatureId) => void;
  onOpenWorkshopGames: () => void;
}

/** Isolated live Days / Hours / Mins ticker for the mobile theme-reactive Reveal Day card */
const MobileRevealDayCountdown: React.FC<{
  targetMs: number;
  theme: ThemeId;
  gifteeDateLabel: string;
  deadlineDateLabel: string;
  santaDateLabel: string;
}> = React.memo(
  ({ targetMs, theme, gifteeDateLabel, deadlineDateLabel, santaDateLabel }) => {
    const [nowMs, setNowMs] = useState(() => Date.now());
    const [showDates, setShowDates] = useState(false);

    useEffect(() => {
      let timer: number | undefined;
      const sync = () => {
        window.clearInterval(timer);
        if (document.hidden) return;
        const now = Date.now();
        setNowMs(now);
        if (now >= targetMs) return;
        timer = window.setInterval(() => {
          const current = Date.now();
          setNowMs(current);
          if (current >= targetMs) window.clearInterval(timer);
        }, 1000);
      };
      sync();
      document.addEventListener('visibilitychange', sync);
      return () => {
        window.clearInterval(timer);
        document.removeEventListener('visibilitychange', sync);
      };
    }, [targetMs]);

    const parts = getCountdownParts(targetMs, nowMs);

    const palette =
      theme === 'chocolate'
        ? {
            frameStripe:
              'bg-[repeating-linear-gradient(-45deg,#7c3818_0px,#7c3818_10px,#fff4e0_10px,#fff4e0_20px)]',
            innerSurface: 'bg-gradient-to-b from-[#fffaf2] via-[#fef3e2] to-[#f8e3c8]',
            titleText: 'text-[#5c260c]',
            infoBtn: 'bg-amber-700/15 hover:bg-amber-700/25 text-amber-900',
            tileSurface:
              'bg-gradient-to-b from-white to-[#f7e2c6] border-amber-300/80 shadow-[0_4px_10px_-4px_rgba(120,53,15,0.24)]',
            tileValue: 'text-[#6b2e0e]',
            tileLabel: 'text-[#78350f]/80',
            diamond: 'bg-amber-600/70',
            datesDivider: 'border-amber-900/15 text-[#5c260c]',
          }
        : theme === 'funny'
          ? {
              frameStripe:
                'bg-[repeating-linear-gradient(-45deg,#db2777_0px,#db2777_10px,#fef08a_10px,#fef08a_20px)]',
              innerSurface: 'bg-gradient-to-b from-[#fffbeb] via-[#fff3da] to-[#ffe6ee]',
              titleText: 'text-[#9d174d]',
              infoBtn: 'bg-pink-600/15 hover:bg-pink-600/25 text-pink-700',
              tileSurface:
                'bg-gradient-to-b from-white to-[#fde6f2] border-pink-300/80 shadow-[0_4px_10px_-4px_rgba(190,24,93,0.22)]',
              tileValue: 'text-[#be185d]',
              tileLabel: 'text-[#831843]/80',
              diamond: 'bg-amber-500/85',
              datesDivider: 'border-pink-900/15 text-[#831843]',
            }
          : {
              frameStripe:
                'bg-[repeating-linear-gradient(-45deg,#dc2626_0px,#dc2626_10px,#fff7ed_10px,#fff7ed_20px)]',
              innerSurface: 'bg-gradient-to-b from-[#fffaf5] via-[#fff3ea] to-[#fce7de]',
              titleText: 'text-[#7f1d1d]',
              infoBtn: 'bg-rose-600/15 hover:bg-rose-600/25 text-rose-700',
              tileSurface:
                'bg-gradient-to-b from-white to-[#fce4e4] border-rose-200/80 shadow-[0_4px_10px_-4px_rgba(159,18,57,0.22)]',
              tileValue: 'text-[#991b1b]',
              tileLabel: 'text-[#6b2121]/80',
              diamond: 'bg-rose-400/80',
              datesDivider: 'border-rose-900/10 text-[#5a221d]',
            };

    const blocks = [
      { value: parts.days, label: 'Days' },
      { value: parts.hours, label: 'Hours' },
      { value: parts.minutes, label: 'Mins' },
    ];

    return (
      <div className="relative flex flex-col items-center">
        {/* Theme-reactive animated Santa & buddies trio perched atop the Reveal Day banner */}
        <div className="relative z-20 -mb-3.5 shrink-0">
          <FestiveCharacters theme={theme} mood="checklist" compact />
        </div>

        {/* Full-width theme-striped rounded frame with theme-matched top trim */}
        <div
          className={`w-full rounded-[26px] p-[7px] shadow-[0_14px_30px_-8px_rgba(25,15,45,0.55)] ${palette.frameStripe}`}
        >
          <div className={`relative overflow-hidden rounded-[20px] text-center ${palette.innerSurface}`}>
            <ThemeCardTrim theme={theme} />

            <div className="px-4 pt-3 pb-4">
              {/* Reveal Day Title + Info toggle */}
              <div className="flex items-center justify-center gap-1.5 mb-3">
                <span aria-hidden="true" className="text-lg leading-none">
                  🎁
                </span>
                <h2 className={`font-display text-xl font-bold tracking-tight ${palette.titleText}`}>
                  Reveal Day
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setShowDates((v) => !v);
                  }}
                  aria-label="Toggle reveal schedule dates"
                  aria-expanded={showDates}
                  className={`w-6 h-6 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors ${palette.infoBtn}`}
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Warm Countdown Tiles (Days · Hours · Mins) */}
              <div
                role="timer"
                aria-live="off"
                aria-label={`${parts.daysNum} days, ${parts.hoursNum} hours, ${parts.minutesNum} minutes until Reveal Day`}
                className="flex items-center justify-center gap-1.5"
              >
                {blocks.map((b, idx) => (
                  <React.Fragment key={b.label}>
                    <div className={`flex-1 min-w-0 rounded-2xl border py-2.5 px-1 ${palette.tileSurface}`}>
                      <span
                        className={`block font-mono-tabular text-2xl font-extrabold leading-none ${palette.tileValue}`}
                      >
                        {b.value}
                      </span>
                      <span className={`block text-[11px] font-bold mt-1 ${palette.tileLabel}`}>
                        {b.label}
                      </span>
                    </div>
                    {idx < blocks.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rotate-45 shrink-0 ${palette.diamond}`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {showDates && (
                <div className={`mt-3 pt-2.5 border-t text-[11px] text-left space-y-1 ${palette.datesDivider}`}>
                  <p className="flex justify-between gap-2">
                    <span className="font-semibold">Giftee Reveal:</span>
                    <span className="font-mono-tabular font-bold">{gifteeDateLabel}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="font-semibold">Gift Deadline:</span>
                    <span className="font-mono-tabular font-bold">{deadlineDateLabel}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="font-semibold">Santa Reveal:</span>
                    <span className="font-mono-tabular font-bold">{santaDateLabel}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);

/** Quick action custom festive icons matching the 4 square cards in the mobile mockup */
const QuickActionIcon: React.FC<{ kind: 'mailbox' | 'delivery' | 'games' | 'trophy' }> = ({
  kind,
}) => {
  if (kind === 'mailbox') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" aria-hidden="true">
        <rect x="6" y="12" width="36" height="25" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <path d="M7 14 L24 27 L41 14" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 29 C24 29, 18.5 25.5, 18.5 22.3 C18.5 20.6, 19.9 19.5, 21.4 19.5 C22.5 19.5, 23.4 20.1, 24 21 C24.6 20.1, 25.5 19.5, 26.6 19.5 C28.1 19.5, 29.5 20.6, 29.5 22.3 C29.5 25.5, 24 29, 24 29 Z" fill="#e11d48" />
      </svg>
    );
  }
  if (kind === 'delivery') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" aria-hidden="true">
        <rect x="9" y="20" width="30" height="21" rx="4" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.8" />
        <rect x="7" y="14" width="34" height="7" rx="3" fill="#f43f5e" stroke="#b91c1c" strokeWidth="1.8" />
        <rect x="21" y="14" width="6" height="27" fill="#facc15" />
        <rect x="9" y="28" width="30" height="4.5" fill="#facc15" />
        <path d="M24 14 C19 7, 13 8, 15 13 C16 15, 20 15, 24 14 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.4" />
        <path d="M24 14 C29 7, 35 8, 33 13 C32 15, 28 15, 24 14 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'games') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" aria-hidden="true">
        <path
          d="M14 17 H34 C38 17, 42 21, 41 28 L39.5 34 C38.8 37, 35.4 37.8, 33.4 35.6 L30 32 H18 L14.6 35.6 C12.6 37.8, 9.2 37, 8.5 34 L7 28 C6 21, 10 17, 14 17 Z"
          fill="#a855f7"
          stroke="#7e22ce"
          strokeWidth="1.8"
        />
        <path d="M16 22 V28 M13 25 H19" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="31" cy="23.5" r="1.8" fill="#fde047" />
        <circle cx="34.5" cy="26.5" r="1.8" fill="#f472b6" />
        <circle cx="28" cy="26.5" r="1.8" fill="#38bdf8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" aria-hidden="true">
      <path d="M15 11 H33 V20 C33 26, 29 30, 24 30 C19 30, 15 26, 15 20 Z" fill="#facc15" stroke="#b45309" strokeWidth="1.8" />
      <path d="M15 14 H10 C10 20, 12 23, 15.5 23" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M33 14 H38 C38 20, 36 23, 32.5 23" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="21.5" y="30" width="5" height="6" fill="#eab308" />
      <rect x="15" y="36" width="18" height="4.5" rx="2" fill="#b45309" />
      <path d="M21 15 L22 21" stroke="#fef9c3" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

export const MobileHubGreeting: React.FC<{
  participant: ParticipantProfile;
}> = React.memo(({ participant }) => {
  const firstName =
    participant.name.trim().split(/\s+/)[0] || participant.name || 'Friend';
  return (
    <div className="flex items-center gap-3.5 px-1 pt-1">
      <div className="relative shrink-0">
        <div className="w-16 h-16 rounded-full ring-[3px] ring-white/95 shadow-[0_0_22px_rgba(255,255,255,0.45)] bg-white/90 overflow-hidden flex items-center justify-center">
          <AvatarGraphic
            avatarId={participant.avatarId}
            size={60}
            hasGoldenCrown={Boolean(participant.hasGoldenDetectiveCrown)}
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 text-amber-200 text-sm drop-shadow"
        >
          ✦
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-2xl font-bold leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] truncate">
          Hey {firstName}! 👋
        </h1>
        <p className="text-sm font-medium leading-snug text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
          Your Secret Santa journey is in full swing!
        </p>
      </div>
    </div>
  );
});

export const MobileHubStageOneHero: React.FC<{
  theme: ThemeId;
  event: SecretSantaEvent;
  gifteeTargetMs: number;
  gifteeDateLabel: string;
  deadlineDateLabel: string;
  santaDateLabel: string;
  gifteeExpired: boolean;
}> = React.memo(
  ({
    theme,
    event,
    gifteeTargetMs,
    gifteeDateLabel,
    deadlineDateLabel,
    santaDateLabel,
    gifteeExpired,
  }) => {
    if (gifteeExpired && !event.isMatched) {
      return <MatchingWaitingView theme={theme} variant="waiting-match" />;
    }
    return (
      <MobileRevealDayCountdown
        targetMs={gifteeTargetMs}
        theme={theme}
        gifteeDateLabel={gifteeDateLabel}
        deadlineDateLabel={deadlineDateLabel}
        santaDateLabel={santaDateLabel}
      />
    );
  },
);

export const MobileHubProgressAndActions: React.FC<{
  event: SecretSantaEvent;
  participant: ParticipantProfile;
  gifteeRevealed: boolean;
  hasActiveGiftee: boolean;
  onJumpToWorkshopFeature: (feature: WorkshopFeatureId) => void;
  onOpenWorkshopGames: () => void;
}> = React.memo(
  ({
    event,
    participant,
    gifteeRevealed,
    hasActiveGiftee,
    onJumpToWorkshopFeature,
    onOpenWorkshopGames,
  }) => {
    const steps = [
      {
        label: 'Add your details',
        done: Boolean(participant.hasJoined && participant.name.trim().length > 0),
      },
      {
        label: 'Pick your hobbies & gift clues',
        done: participant.hobbies.length >= 3,
      },
      {
        label: 'Get matched (by organizer)',
        done: Boolean(event.isMatched),
      },
      {
        label: 'Reveal your giftee (on reveal day)',
        done: Boolean(gifteeRevealed || (event.isMatched && hasActiveGiftee)),
      },
    ];
    const completedCount = steps.filter((s) => s.done).length;
    const progressPct = Math.round((completedCount / steps.length) * 100);

    const progressWidthClass =
      progressPct >= 100
        ? 'w-full'
        : progressPct >= 75
          ? 'w-3/4'
          : progressPct >= 50
            ? 'w-1/2'
            : progressPct >= 25
              ? 'w-1/4'
              : 'w-2';

    return (
      <div className="space-y-4">
        {/* "Your Progress" Cozy Snowy Checklist Card */}
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-b from-[#fffaf6] via-[#fff3ee] to-[#fdeae6] border-2 border-white shadow-[0_14px_32px_-10px_rgba(30,27,75,0.48)] px-4 pt-4 pb-4 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#3b1512]">
              Your Progress
            </h2>
            <span className="text-xs font-bold font-mono-tabular text-[#5a281d]">
              {completedCount} of {steps.length} completed
            </span>
          </div>

          {/* Rounded Emerald Progress Track */}
          <div
            role="progressbar"
            aria-valuenow={completedCount}
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-label="Secret Santa onboarding and reveal progress"
            className="h-2.5 w-full rounded-full bg-rose-200/75 overflow-hidden"
          >
            <div
              className={`h-full rounded-full bg-gradient-to-r from-[#22a048] to-[#34c759] transition-all duration-500 ${progressWidthClass}`}
            />
          </div>

          {/* 4 Live Checklist Items + Decorative Gift Stack */}
          <div className="relative flex items-end justify-between gap-2 pt-0.5">
            <ul className="space-y-2.5 flex-1 min-w-0 pr-16">
              {steps.map((step) => (
                <li key={step.label} className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      step.done
                        ? 'bg-[#22a048] text-white shadow-xs'
                        : 'border-2 border-rose-300 bg-white/80'
                    }`}
                  >
                    {step.done && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-[13px] leading-tight ${
                      step.done
                        ? 'font-semibold text-[#3b1512]'
                        : 'font-medium text-[#5a281d]/85'
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              ))}
            </ul>

            {/* Snowy Wrapped Presents Stack on Bottom-Right */}
            <svg
              viewBox="0 0 96 96"
              fill="none"
              className="pointer-events-none select-none absolute -right-1 -bottom-2 w-[84px] h-[84px]"
              aria-hidden="true"
            >
              {/* Top orange-gold gift */}
              <g transform="translate(26 10)">
                <rect x="4" y="14" width="44" height="34" rx="5" fill="#ea580c" stroke="#9a3412" strokeWidth="1.6" />
                <rect x="2" y="9" width="48" height="8" rx="3" fill="#f97316" stroke="#9a3412" strokeWidth="1.6" />
                <rect x="23" y="9" width="6" height="39" fill="#fde047" />
                <path d="M26 9 C21 2, 15 3, 17 8 C19 10, 22 10, 26 9 Z" fill="#e11d48" />
                <path d="M26 9 C31 2, 37 3, 35 8 C33 10, 30 10, 26 9 Z" fill="#e11d48" />
              </g>
              {/* Bottom-right brown-gold gift */}
              <g transform="translate(46 46)">
                <rect x="4" y="8" width="38" height="32" rx="4" fill="#c26a27" stroke="#78350f" strokeWidth="1.6" />
                <rect x="20" y="8" width="6" height="32" fill="#facc15" />
                <rect x="4" y="21" width="38" height="5" fill="#facc15" />
              </g>
              {/* Bottom-left rose-pink snowy gift */}
              <g transform="translate(6 44)">
                <rect x="4" y="12" width="44" height="32" rx="5" fill="#ec4899" stroke="#be185d" strokeWidth="1.6" />
                <rect x="2" y="7" width="48" height="8" rx="3" fill="#f472b6" stroke="#be185d" strokeWidth="1.6" />
                <rect x="23" y="7" width="6" height="37" fill="#fde047" />
                <path d="M5 10 Q14 4 24 9 Q34 4 47 10 Q42 14 26 12 Q12 14 5 10 Z" fill="#ffffff" opacity="0.92" />
                <path d="M26 7 C21 1, 15 2, 17 6 C19 8, 22 8, 26 7 Z" fill="#dc2626" />
                <path d="M26 7 C31 1, 37 2, 35 6 C33 8, 30 8, 26 7 Z" fill="#dc2626" />
              </g>
            </svg>
          </div>
        </div>

        {/* 4-Column Quick Action Rounded Square Grid */}
        <div className="grid grid-cols-4 gap-2">
          {[
            {
              id: 'mailbox',
              label: 'Santa Mailbox',
              iconKind: 'mailbox' as const,
              onClick: () => onJumpToWorkshopFeature('mailbox-incoming'),
            },
            {
              id: 'delivery',
              label: 'Delivery Tracker',
              iconKind: 'delivery' as const,
              onClick: () => onJumpToWorkshopFeature('delivery-incoming'),
            },
            {
              id: 'games',
              label: 'Games & Surprises',
              iconKind: 'games' as const,
              onClick: onOpenWorkshopGames,
            },
            {
              id: 'guess',
              label: 'Guess Santa',
              iconKind: 'trophy' as const,
              onClick: () => onJumpToWorkshopFeature('guess-santa'),
            },
          ].map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => {
                playPopSound();
                action.onClick();
              }}
              className="min-h-[92px] rounded-[20px] bg-gradient-to-b from-white via-[#fff5f2] to-[#fce5e0] border-2 border-white shadow-[0_10px_22px_-6px_rgba(25,15,45,0.42)] px-1.5 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer active:scale-95 transition-transform"
            >
              <QuickActionIcon kind={action.iconKind} />
              <span className="font-display text-[11px] font-bold leading-tight text-[#3b1512] text-balance">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  },
);

/**
 * Mobile Home screen matching the cozy snowy left-hand mockup:
 * Greeting hero + Candy-cane Reveal Day card (or live reveal / waiting view) +
 * 4-step Your Progress checklist with gift stack + 4 quick-action rounded squares.
 */
export const MobileHubHome: React.FC<MobileHubHomeProps> = React.memo(
  ({
    theme,
    event,
    participant,
    gifteeTargetMs,
    gifteeDateLabel,
    deadlineDateLabel,
    santaDateLabel,
    gifteeExpired,
    gifteeRevealed,
    hasActiveGiftee,
    isShowingRevealStage,
    revealStageNode,
    extraSectionsNode,
    onJumpToWorkshopFeature,
    onOpenWorkshopGames,
  }) => {
    return (
      <div className="md:hidden w-full flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 pb-6">
        <MobileHubGreeting participant={participant} />

        {isShowingRevealStage && revealStageNode ? (
          <div className="rounded-[26px] bg-white/95 border-2 border-white shadow-[0_16px_36px_-10px_rgba(25,15,45,0.5)] p-4">
            {revealStageNode}
          </div>
        ) : (
          <MobileHubStageOneHero
            theme={theme}
            event={event}
            gifteeTargetMs={gifteeTargetMs}
            gifteeDateLabel={gifteeDateLabel}
            deadlineDateLabel={deadlineDateLabel}
            santaDateLabel={santaDateLabel}
            gifteeExpired={gifteeExpired}
          />
        )}

        <MobileHubProgressAndActions
          event={event}
          participant={participant}
          gifteeRevealed={gifteeRevealed}
          hasActiveGiftee={hasActiveGiftee}
          onJumpToWorkshopFeature={onJumpToWorkshopFeature}
          onOpenWorkshopGames={onOpenWorkshopGames}
        />

        {extraSectionsNode}

        <p className="text-center text-[11px] font-semibold tracking-wide text-white/80 drop-shadow pt-1">
          Made by धीरज and प्रेरणा Pvt LTD
        </p>
      </div>
    );
  },
);

MobileHubHome.displayName = 'MobileHubHome';
