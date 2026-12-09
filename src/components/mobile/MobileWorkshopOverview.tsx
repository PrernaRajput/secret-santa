import React, { useMemo, useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { ThemeId, WorkshopFeatureId } from '../../types/secretSanta';
import { THEME_CONFIGS } from '../themes/ThemeConfig';
import { playPopSound } from '../../utils/sound';
import { WorkshopFeatureIcon } from '../workshop/WorkshopFeatureIcon';

export interface MobileWorkshopTileItem {
  id: WorkshopFeatureId;
  lane: 'mission' | 'incoming' | 'toys';
  title: string;
  subtitle: string;
  emoji?: string;
  enabled: boolean;
  lockedReason?: string;
}

interface MobileWorkshopOverviewProps {
  theme: ThemeId;
  tiles: MobileWorkshopTileItem[];
  onOpenTile: (id: WorkshopFeatureId) => void;
}

const MOBILE_SHORT_TITLES: Partial<Record<WorkshopFeatureId, string>> = {
  gingerbread: 'Gingerbread Studio',
  'snow-globe': 'Magical Snow Globe',
  wheel: "Santa's Wheel",
  advent: 'Daily Advent',
  'hidden-elf': 'Find the Hidden Elf',
  'guess-santa': 'Guess Your Santa',
  'mailbox-incoming': 'Santa Mailbox',
  'mailbox-outgoing': 'Message Giftee',
  'delivery-incoming': 'Delivery Tracker',
  'delivery-outgoing': 'Sleigh Tracker',
  'thank-you': 'Thank-You Card',
  'thank-you-received': 'Giftee Thanks',
  dislikes: 'Gift Avoid List',
  'naughty-nice': 'Naughty or Nice',
};

const MOBILE_SHORT_DESC: Partial<Record<WorkshopFeatureId, string>> = {
  gingerbread: 'Decorate your own gingerbread creation!',
  'snow-globe': 'Build your festive winter world!',
  wheel: 'Spin for daily surprises!',
  advent: 'Unwrap a new surprise every day!',
  'hidden-elf': 'Can you spot the sneaky elf?',
  'guess-santa': 'Think you know who your Santa is?',
};

/**
 * Mobile Workshop Overview matching the cozy snowy mockup:
 * Illuminated snow-capped wooden hanging sign + 3 Workshop section tabs
 * (Incoming Magic, Secret Mission, Daily Games) + 2-column illustrated cards.
 */
export const MobileWorkshopOverview: React.FC<MobileWorkshopOverviewProps> = React.memo(
  ({ theme, tiles, onOpenTile }) => {
    const cfg = THEME_CONFIGS[theme];
    const [activeLane, setActiveLane] = useState<'incoming' | 'mission' | 'toys'>('incoming');

    const visibleTiles = useMemo(
      () => tiles.filter((t) => t.enabled && t.lane === activeLane),
      [activeLane, tiles],
    );

    const signWoodClass =
      theme === 'chocolate'
        ? 'border-[#5a240e] bg-gradient-to-b from-[#6e2f14] via-[#59230d] to-[#3f1606]'
        : theme === 'funny'
          ? 'border-[#b45309] bg-gradient-to-b from-[#991b1b] via-[#7f1d1d] to-[#581c87]'
          : 'border-[#8b4513] bg-gradient-to-b from-[#7c3714] via-[#662a0d] to-[#4a1c07]';

    return (
      <div className="md:hidden w-full space-y-4 pb-6">
        {/* Illuminated Hanging Wooden Snow-Capped Sign with Twin Lanterns */}
        <div className="relative pt-5 px-2">
          {/* Left & Right Glowing Lanterns */}
          <svg
            viewBox="0 0 36 60"
            fill="none"
            className="pointer-events-none select-none absolute left-0 top-1 w-8 h-auto drop-shadow-[0_0_12px_rgba(250,204,21,0.75)]"
            aria-hidden="true"
          >
            <line x1="18" y1="0" x2="18" y2="16" stroke="#451a03" strokeWidth="2.5" />
            <path d="M8 22 L18 14 L28 22 Z" fill="#451a03" />
            <rect x="9" y="22" width="18" height="24" rx="4" fill="#fef08a" stroke="#78350f" strokeWidth="2.2" />
            <rect x="13" y="26" width="10" height="16" rx="2" fill="#facc15" />
            <rect x="8" y="45" width="20" height="5" rx="2" fill="#451a03" />
          </svg>
          <svg
            viewBox="0 0 36 60"
            fill="none"
            className="pointer-events-none select-none absolute right-0 top-1 w-8 h-auto drop-shadow-[0_0_12px_rgba(250,204,21,0.75)]"
            aria-hidden="true"
          >
            <line x1="18" y1="0" x2="18" y2="16" stroke="#451a03" strokeWidth="2.5" />
            <path d="M8 22 L18 14 L28 22 Z" fill="#451a03" />
            <rect x="9" y="22" width="18" height="24" rx="4" fill="#fef08a" stroke="#78350f" strokeWidth="2.2" />
            <rect x="13" y="26" width="10" height="16" rx="2" fill="#facc15" />
            <rect x="8" y="45" width="20" height="5" rx="2" fill="#451a03" />
          </svg>

          {/* Top Red Ribbon Bow & Twin Golden Bells */}
          <svg
            viewBox="0 0 140 60"
            fill="none"
            className="pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 z-20 w-24 h-auto drop-shadow-[0_4px_8px_rgba(30,10,10,0.45)]"
            aria-hidden="true"
          >
            <path d="M58 30 L38 52 L50 50 L56 56 L66 34 Z" fill="#991b1b" />
            <path d="M82 30 L102 52 L90 50 L84 56 L74 34 Z" fill="#991b1b" />
            <path d="M68 24 C56 8, 32 8, 30 22 C28 36, 50 38, 66 28 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            <path d="M72 24 C84 8, 108 8, 110 22 C112 36, 90 38, 74 28 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            <rect x="62" y="18" width="16" height="14" rx="5" fill="#ef4444" stroke="#991b1b" strokeWidth="1.8" />
            <g transform="translate(50 30) rotate(12)">
              <path d="M10 2 C5 4, 3 12, 2 18 C7 21, 17 21, 22 18 C21 12, 19 4, 14 2 Z" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="12" cy="20" r="2.6" fill="#92400e" />
            </g>
            <g transform="translate(70 31) rotate(-12)">
              <path d="M10 2 C5 4, 3 12, 2 18 C7 21, 17 21, 22 18 C21 12, 19 4, 14 2 Z" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="12" cy="20" r="2.6" fill="#92400e" />
            </g>
          </svg>

          {/* Carved Wooden Plaque with Snow Caps & Fairy Lights */}
          <div
            className={`relative mx-4 rounded-[22px] border-[4px] px-4 pt-7 pb-4 text-center shadow-[0_14px_30px_-8px_rgba(20,8,4,0.65),inset_0_0_0_1.5px_rgba(253,224,71,0.4)] ${signWoodClass}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-4 w-16 h-4 rounded-full bg-gradient-to-b from-white to-sky-100 shadow-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 right-4 w-16 h-4 rounded-full bg-gradient-to-b from-white to-sky-100 shadow-sm"
            />
            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(253,224,71,0.95)]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(253,224,71,0.95)]" />
            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(253,224,71,0.95)]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(253,224,71,0.95)]" />

            <h1 className="font-display text-2xl font-bold leading-tight text-[#fff6df] drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]">
              {cfg.workshopTabLabel} 🎄
            </h1>
            <p className="text-xs font-semibold text-amber-100/90 mt-1">
              Play, create &amp; collect surprises!
            </p>
          </div>
        </div>

        {/* 3 Workshop Section Tabs matching Desktop exactly */}
        <div
          role="tablist"
          aria-label="Workshop sections"
          className="grid grid-cols-3 gap-1.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/20 p-1.5"
        >
          {[
            {
              id: 'incoming' as const,
              label: 'Incoming Magic',
              shortDesc: 'For You',
              emoji: '🔮',
            },
            {
              id: 'mission' as const,
              label: 'Secret Mission',
              shortDesc: 'As Santa',
              emoji: '🎅',
            },
            {
              id: 'toys' as const,
              label: 'Daily Games',
              shortDesc: 'Fun & Prizes',
              emoji: '🎄',
            },
          ].map((lane) => {
            const selected = activeLane === lane.id;
            return (
              <button
                key={lane.id}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => {
                  playPopSound();
                  setActiveLane(lane.id);
                }}
                className={`min-h-[48px] rounded-xl px-1.5 py-2 text-center transition-all cursor-pointer ${
                  selected
                    ? 'bg-white shadow-sm text-slate-900'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <span className="block text-[11px] font-display font-bold leading-tight">
                  {lane.emoji} {lane.label}
                </span>
                <span
                  className={`block text-[10px] font-semibold mt-0.5 ${
                    selected ? 'text-slate-600' : 'text-white/70'
                  }`}
                >
                  {lane.shortDesc}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Cozy Cream Illustrated Cards Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {visibleTiles.map((tile) => {
            const isLocked = Boolean(tile.lockedReason);
            const title = MOBILE_SHORT_TITLES[tile.id] || tile.title;
            const desc = isLocked
              ? tile.lockedReason
              : MOBILE_SHORT_DESC[tile.id] || tile.subtitle;

            return (
              <button
                key={tile.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (isLocked) return;
                  playPopSound();
                  onOpenTile(tile.id);
                }}
                className={`relative min-h-[140px] rounded-[22px] border-2 p-3 text-left flex flex-col justify-between transition-all ${
                  isLocked
                    ? 'bg-white/65 border-white/60 opacity-75 cursor-not-allowed'
                    : 'bg-gradient-to-b from-[#fffbf5] via-[#fff2e6] to-[#fde5d4] border-white/95 shadow-[0_12px_22px_-8px_rgba(25,12,8,0.48)] active:scale-[0.97] cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-2">
                  <WorkshopFeatureIcon
                    id={tile.id}
                    emoji={tile.emoji}
                    sizeClass="w-14 h-14"
                  />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="font-display text-[14px] font-bold leading-tight text-[#3d1709] text-balance">
                      {title}
                    </p>
                    <p className="text-[11px] leading-snug text-[#6b3410]/85 mt-1 line-clamp-3">
                      {desc}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end mt-2">
                  {isLocked ? (
                    <span className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-gradient-to-b from-[#e11d48] to-[#be123c] text-white shadow-[0_3px_8px_rgba(190,18,60,0.4)] flex items-center justify-center">
                      <ArrowRight className="w-4 h-4 stroke-[2.6]" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-[11px] font-semibold tracking-wide text-white/80 drop-shadow pt-1">
          Made by धीरज and प्रेरणा Pvt LTD
        </p>
      </div>
    );
  },
);

MobileWorkshopOverview.displayName = 'MobileWorkshopOverview';
