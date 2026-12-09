import React from 'react';
import {
  BookOpen,
  ChevronRight,
  Edit3,
  Palette,
  ShieldAlert,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ParticipantProfile,
  SecretSantaEvent,
  ThemeId,
} from '../../types/secretSanta';
import { THEME_CONFIGS, THEME_ORDER } from '../themes/ThemeConfig';
import { AvatarGraphic } from '../avatars/AvatarGraphic';
import { formatBudgetGuide } from '../../utils/workshopLogic';
import { playPopSound } from '../../utils/sound';
import santaThemeImage from '../../assets/images/theme-buttons/santa.webp';
import chocolateThemeImage from '../../assets/images/theme-buttons/chocolate.webp';
import funnyThemeImage from '../../assets/images/theme-buttons/funny.webp';

const THEME_IMAGES: Record<ThemeId, string> = {
  santa: santaThemeImage,
  chocolate: chocolateThemeImage,
  funny: funnyThemeImage,
};

const THEME_SHORT_NAMES: Record<ThemeId, string> = {
  santa: 'Snowy Santa',
  chocolate: 'Chocolate',
  funny: 'Desi Funny',
};

interface MobileProfileTabProps {
  theme: ThemeId;
  event: SecretSantaEvent;
  participant: ParticipantProfile;
  onSelectTheme: (theme: ThemeId) => void;
  onEditDetails: () => void;
  onOpenHandbook: () => void;
  onOpenDislikes: () => void;
  onOpenGroups: () => void;
}

/**
 * Mobile "Me" view surfacing profile details, Edit Details, Theme Picker,
 * Budget & Dislikes, My Groups, and Santa's Handbook in one clean thumb-friendly scroll.
 */
export const MobileProfileTab: React.FC<MobileProfileTabProps> = React.memo(
  ({
    theme,
    event,
    participant,
    onSelectTheme,
    onEditDetails,
    onOpenHandbook,
    onOpenDislikes,
    onOpenGroups,
  }) => {
    const cfg = THEME_CONFIGS[theme];

    return (
      <div className="w-full flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 pb-6">
        {/* Profile Hero Card */}
        <div className="rounded-[24px] bg-gradient-to-b from-[#fffaf6] to-[#fff0eb] border-2 border-white shadow-[0_14px_34px_-10px_rgba(30,27,75,0.45)] p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-full ring-[3px] ring-rose-200 bg-white overflow-hidden shrink-0 shadow-md flex items-center justify-center">
              <AvatarGraphic
                avatarId={participant.avatarId}
                size={60}
                hasGoldenCrown={Boolean(participant.hasGoldenDetectiveCrown)}
              />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl font-bold text-[#3b1512] truncate">
                {participant.name}
              </h1>
              <p className="text-xs font-medium text-[#6b3428]/80 truncate">
                {participant.address.city || 'North Pole'} ·{' '}
                {participant.hobbies.length} gift clues saved
              </p>
              {participant.hasGoldenDetectiveCrown && (
                <p className="text-xs font-bold text-amber-700 mt-0.5">
                  Golden Detective Crown
                </p>
              )}
            </div>
          </div>

          {participant.hobbies.length > 0 && (
            <p className="text-xs text-[#5a281d]/85 leading-relaxed">
              <span className="font-bold text-[#3b1512]">Gift clues:</span>{' '}
              {participant.hobbies.join(' · ')}
            </p>
          )}

          {!event.isMatched && (
            <button
              type="button"
              onClick={() => {
                playPopSound();
                onEditDetails();
              }}
              className={`w-full min-h-[44px] rounded-2xl px-4 py-2.5 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${cfg.secondaryBtnClass}`}
            >
              <Edit3 className="w-4 h-4" />
              Edit My Details &amp; Clues
            </button>
          )}
        </div>

        {/* Theme Switcher Card (keeps all 3 themes 1-tap away on mobile) */}
        <div className="rounded-[24px] bg-gradient-to-b from-[#fffaf6] to-[#fff0eb] border-2 border-white shadow-[0_12px_28px_-10px_rgba(30,27,75,0.4)] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-rose-600" />
            <h2 className="font-display text-base font-bold text-[#3b1512]">
              Festive Theme
            </h2>
          </div>

          <div
            role="radiogroup"
            aria-label="Choose festive theme"
            className="grid grid-cols-3 gap-2.5"
          >
            {THEME_ORDER.map((id) => {
              const selected = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    playPopSound();
                    onSelectTheme(id);
                  }}
                  className={`min-h-[82px] rounded-2xl p-2 border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                    selected
                      ? 'bg-rose-50 border-rose-500 shadow-sm'
                      : 'bg-white/80 border-black/10 hover:border-rose-300'
                  }`}
                >
                  <img
                    src={THEME_IMAGES[id]}
                    alt=""
                    aria-hidden="true"
                    width={42}
                    height={42}
                    decoding="async"
                    className="w-10 h-10 rounded-full object-cover shadow-sm"
                  />
                  <span className="text-[11px] font-bold text-[#3b1512] whitespace-nowrap">
                    {THEME_SHORT_NAMES[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Helpful Shortcuts List */}
        <div className="rounded-[24px] bg-gradient-to-b from-[#fffaf6] to-[#fff0eb] border-2 border-white shadow-[0_12px_28px_-10px_rgba(30,27,75,0.4)] overflow-hidden divide-y divide-rose-950/10">
          <button
            type="button"
            onClick={() => {
              playPopSound();
              onOpenDislikes();
            }}
            className="w-full min-h-[58px] px-4 py-3 flex items-center gap-3 text-left hover:bg-white/70 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm font-bold text-[#3b1512]">
                Things Santa Should Avoid
              </span>
              <span className="block text-xs text-[#6b3428]/75 truncate">
                Set dislikes, allergies &amp; already-owned items
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#6b3428]/50 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playPopSound();
              onOpenHandbook();
            }}
            className="w-full min-h-[58px] px-4 py-3 flex items-center gap-3 text-left hover:bg-white/70 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm font-bold text-[#3b1512]">
                {cfg.handbookTabLabel}
              </span>
              <span className="block text-xs text-[#6b3428]/75 truncate">
                How matching, privacy, delivery &amp; reveals work
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#6b3428]/50 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playPopSound();
              onOpenGroups();
            }}
            className="w-full min-h-[58px] px-4 py-3 flex items-center gap-3 text-left hover:bg-white/70 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm font-bold text-[#3b1512]">
                My Christmas Groups
              </span>
              <span className="block text-xs text-[#6b3428]/75 truncate">
                Switch groups or create a new exchange
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#6b3428]/50 shrink-0" />
          </button>

          <div className="px-4 py-3 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-[#3b1512]">
                Gift Budget: {formatBudgetGuide(event.budget)}
              </p>
              {event.budget.announcement && (
                <p className="text-xs text-[#6b3428]/75 line-clamp-2">
                  {event.budget.announcement}
                </p>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] font-semibold tracking-wide text-white/80 drop-shadow pt-1">
          Made by धीरज and प्रेरणा Pvt LTD
        </p>
      </div>
    );
  },
);

MobileProfileTab.displayName = 'MobileProfileTab';
