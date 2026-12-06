import React, { useEffect, useState } from 'react';
import { ThemeId } from '../../types/secretSanta';
import { THEME_CONFIGS } from '../../components/themes/ThemeConfig';

export interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  daysNum: number;
  hoursNum: number;
  minutesNum: number;
  secondsNum: number;
  expired: boolean;
}

export function getCountdownParts(targetMs: number, nowMs: number): TimeParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      daysNum: 0,
      hoursNum: 0,
      minutesNum: 0,
      secondsNum: 0,
      expired: true,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const daysNum = Math.floor(totalSec / 86400);
  const hoursNum = Math.floor((totalSec % 86400) / 3600);
  const minutesNum = Math.floor((totalSec % 3600) / 60);
  const secondsNum = totalSec % 60;
  return {
    days: String(daysNum).padStart(2, '0'),
    hours: String(hoursNum).padStart(2, '0'),
    minutes: String(minutesNum).padStart(2, '0'),
    seconds: String(secondsNum).padStart(2, '0'),
    daysNum,
    hoursNum,
    minutesNum,
    secondsNum,
    expired: false,
  };
}

function formatRemainingSummary(parts: TimeParts, targetLabel: string): string {
  if (parts.expired) {
    return `${targetLabel} has arrived!`;
  }
  const dayUnit = parts.daysNum === 1 ? 'day' : 'days';
  const hourUnit = parts.hoursNum === 1 ? 'hour' : 'hours';
  const minUnit = parts.minutesNum === 1 ? 'minute' : 'minutes';
  return `${parts.daysNum} ${dayUnit}, ${parts.hoursNum} ${hourUnit}, and ${parts.minutesNum} ${minUnit} remaining until ${targetLabel}`;
}

export function formatCompactCountdown(targetMs: number, nowMs: number): string {
  const parts = getCountdownParts(targetMs, nowMs);
  if (parts.expired) return '0d 0h 0m';
  return `${parts.days}d ${parts.hours}h ${parts.minutes}m`;
}

interface LiveCountdownBlocksProps {
  targetMs: number;
  targetLabel?: string;
  theme: ThemeId;
}

const RING_CIRCUMFERENCE = 2 * Math.PI * 30;

/**
 * Isolated 1-second live countdown widget with SVG progress rings.
 * Keeps the 1s interval strictly inside these 4 blocks so CountdownAndRevealHub,
 * Workshop, Characters, and Delivery cards NEVER re-render every second.
 * Automatically pauses when the browser tab is hidden.
 */
export const LiveCountdownBlocks: React.FC<LiveCountdownBlocksProps> = React.memo(
  ({ targetMs, targetLabel = 'Reveal Time', theme }) => {
    const cfg = THEME_CONFIGS[theme];
    const [nowMs, setNowMs] = useState(() => Date.now());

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
          if (current >= targetMs) {
            window.clearInterval(timer);
          }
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
    const ringStroke =
      theme === 'chocolate' ? '#b45309' : theme === 'funny' ? '#db2777' : '#e11d48';
    const ringTrack =
      theme === 'chocolate' ? '#ecd3ad' : theme === 'funny' ? '#fde68a' : '#e0e7ff';
    const cardSurface =
      theme === 'chocolate'
        ? 'bg-[#fffaf2] border-[#cfa375]'
        : theme === 'funny'
          ? 'bg-[#fffdf5] border-amber-400'
          : 'bg-white border-indigo-200';

    const units = [
      { label: 'Days', value: parts.days, progress: Math.min(1, parts.daysNum / 30) },
      { label: 'Hours', value: parts.hours, progress: parts.hoursNum / 24 },
      { label: 'Minutes', value: parts.minutes, progress: parts.minutesNum / 60 },
      { label: 'Seconds', value: parts.seconds, progress: parts.secondsNum / 60 },
    ];

    return (
      <div className="space-y-3">
        <div
          role="timer"
          aria-live="off"
          aria-label={formatRemainingSummary(parts, targetLabel)}
          className="grid grid-cols-4 gap-2 sm:gap-3.5 max-w-lg mx-auto"
        >
          {units.map((block) => {
            const dashOffset = RING_CIRCUMFERENCE * (1 - Math.max(0.04, block.progress));
            return (
              <div
                key={block.label}
                className={`relative rounded-2xl py-3 px-1.5 sm:px-2.5 border shadow-sm flex flex-col items-center justify-center transition-colors ${cardSurface}`}
              >
                <div className="relative w-16 h-16 sm:w-[74px] sm:h-[74px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 72 72"
                    className="w-full h-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="36"
                      cy="36"
                      r="30"
                      fill="none"
                      stroke={ringTrack}
                      strokeWidth="5"
                    />
                    <circle
                      cx="36"
                      cy="36"
                      r="30"
                      fill="none"
                      stroke={ringStroke}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={dashOffset}
                      className="transition-[stroke-dashoffset] duration-700 ease-out"
                    />
                  </svg>
                  <span
                    className={`absolute font-mono-tabular text-xl sm:text-2xl font-extrabold ${cfg.cardText}`}
                  >
                    {block.value}
                  </span>
                </div>
                <p className={`text-[11px] font-bold uppercase tracking-wider mt-1 ${cfg.mutedText}`}>
                  {block.label}
                </p>
              </div>
            );
          })}
        </div>

        <p className={`text-xs sm:text-sm font-semibold ${cfg.mutedText}`}>
          {formatRemainingSummary(parts, targetLabel)}
        </p>
      </div>
    );
  }
);
