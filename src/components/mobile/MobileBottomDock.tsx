import React from 'react';
import { Gift, Home, User, Users } from 'lucide-react';
import { ThemeId } from '../../types/secretSanta';
import { playPopSound } from '../../utils/sound';

export type MobileDockTab = 'home' | 'workshop' | 'group' | 'me';

interface MobileBottomDockProps {
  theme: ThemeId;
  activeTab: MobileDockTab;
  groupCount?: number;
  onSelectHome: () => void;
  onSelectWorkshop: () => void;
  onOpenGroups: () => void;
  onSelectMe: () => void;
}

/**
 * Festive snow-capped bottom navigation dock for mobile screens (< md).
 * Matches the cozy warm cocoa/wood dock with glowing snow trim and glossy rose active pill.
 */
export const MobileBottomDock: React.FC<MobileBottomDockProps> = React.memo(
  ({
    theme,
    activeTab,
    groupCount = 0,
    onSelectHome,
    onSelectWorkshop,
    onOpenGroups,
    onSelectMe,
  }) => {
    const dockSurface =
      theme === 'chocolate'
        ? 'bg-gradient-to-b from-[#4a200d] via-[#361508] to-[#230c04] border-[#c69563]/60 shadow-[0_-10px_30px_rgba(15,10,25,0.5)]'
        : theme === 'funny'
          ? 'bg-gradient-to-b from-[#6b1d45] via-[#4a1230] to-[#2d0a1e] border-amber-400/70 shadow-[0_-10px_30px_rgba(15,10,25,0.5)]'
          : 'bg-gradient-to-b from-[#1e2761] via-[#171c4a] to-[#0f1336] border-sky-200/55 shadow-[0_-10px_30px_rgba(15,23,66,0.65)]';

    const idleTabClass =
      theme === 'santa'
        ? 'text-sky-100/85 hover:text-white hover:bg-white/10'
        : 'text-amber-100/85 hover:text-white hover:bg-white/10';

    const activePillClass =
      theme === 'chocolate'
        ? 'bg-gradient-to-b from-[#f43f5e] to-[#be123c] text-white shadow-[0_6px_16px_-2px_rgba(244,63,94,0.55),inset_0_1px_2px_rgba(255,255,255,0.45)]'
        : theme === 'funny'
          ? 'bg-gradient-to-b from-[#ec4899] to-[#be185d] text-white shadow-[0_6px_16px_-2px_rgba(236,72,153,0.6),inset_0_1px_2px_rgba(255,255,255,0.45)]'
          : 'bg-gradient-to-b from-[#f43f5e] to-[#be123c] ring-1 ring-white/35 text-white shadow-[0_6px_18px_-2px_rgba(244,63,94,0.65),inset_0_1px_2px_rgba(255,255,255,0.45)]';

    const items: Array<{
      id: MobileDockTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      onClick: () => void;
      badge?: number;
    }> = [
      { id: 'home', label: 'Home', icon: Home, onClick: onSelectHome },
      { id: 'workshop', label: 'Workshop', icon: Gift, onClick: onSelectWorkshop },
      {
        id: 'group',
        label: 'Group',
        icon: Users,
        onClick: onOpenGroups,
        badge: groupCount > 1 ? groupCount : undefined,
      },
      { id: 'me', label: 'Me', icon: User, onClick: onSelectMe },
    ];

    return (
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-auto"
      >
        {/* Soft melting snow rim & subtle starlight/fairy-light glow atop the dock */}
        <svg
          viewBox="0 0 390 18"
          preserveAspectRatio="none"
          className={`block w-full h-3.5 -mb-1 pointer-events-none select-none ${
            theme === 'santa'
              ? 'drop-shadow-[0_-2px_8px_rgba(186,230,253,0.55)]'
              : 'drop-shadow-[0_-2px_6px_rgba(253,224,71,0.35)]'
          }`}
          aria-hidden="true"
        >
          <path
            d="M0 18 L0 7 C22 2, 48 11, 76 6 C108 1, 136 12, 170 6 C204 0, 232 11, 266 6 C300 1, 330 12, 360 6 C374 3, 384 5, 390 8 L390 18 Z"
            fill={theme === 'chocolate' ? '#fff4e0' : '#f0f9ff'}
          />
          <circle cx="44" cy="11" r="2" fill={theme === 'santa' ? '#7dd3fc' : '#fde047'} />
          <circle cx="132" cy="12" r="2" fill={theme === 'santa' ? '#fde047' : '#fde047'} />
          <circle cx="222" cy="11" r="2" fill={theme === 'santa' ? '#7dd3fc' : '#fde047'} />
          <circle cx="316" cy="12" r="2" fill={theme === 'santa' ? '#fde047' : '#fde047'} />
        </svg>

        <div
          className={`w-full border-t px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] ${dockSurface}`}
        >
          <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto items-center">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    playPopSound();
                    item.onClick();
                  }}
                  className={`relative min-h-[50px] py-1.5 px-2 rounded-[18px] flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer active:scale-95 ${
                    isActive ? activePillClass : idleTabClass
                  }`}
                >
                  <span className="relative inline-flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                    {item.badge !== undefined && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-500 text-white text-[9px] font-bold font-mono-tabular flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-bold leading-none tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    );
  },
);

MobileBottomDock.displayName = 'MobileBottomDock';
