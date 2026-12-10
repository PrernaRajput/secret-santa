import React, {useEffect, useMemo, useState} from "react";
import {motion} from "motion/react";
import {ArrowLeft, ArrowRight, Check} from "lucide-react";
import type {GenderCategory, ThemeId} from "../../types/secretSanta";
import {AVATARS, getAvatarById, isAvatarId} from "../../data/avatars";
import {AvatarGraphic} from "../../components/avatars/AvatarGraphic";
import {THEME_CONFIGS} from "../../components/themes/ThemeConfig";
import {
  FestiveCharacters,
  ThemeCardTrim,
} from "../../components/themes/FestiveCharacters";
import {playPopSound} from "../../utils/sound";
import {useAnimationQuality} from "../../utils/performanceQuality";

interface AvatarScreenProps {
  theme: ThemeId;
  selectedAvatarId: string;
  genderFilter: GenderCategory;
  hasGoldenCrown?: boolean;
  backLabel?: string;
  onBack?: () => void;
  onSelectAvatar: (avatarId: string) => void;
  onChangeGenderFilter: (filter: GenderCategory) => void;
  onSave?: () => Promise<void>;
  onContinue: () => void;
}

const TABS = [
  {id: "female", label: `Female`},
  {id: "male", label: `Male`},
  {id: "neutral", label: `Mystical`},
] as const;

export const AvatarScreen: React.FC<AvatarScreenProps> = React.memo(
  ({
    theme,
    selectedAvatarId,
    genderFilter,
    hasGoldenCrown = false,
    backLabel = "",
    onBack,
    onSelectAvatar,
    onChangeGenderFilter,
    onSave,
    onContinue,
  }) => {
    const cfg = THEME_CONFIGS[theme];
    const {reducedMotion, resolved: quality} = useAnimationQuality();
    const skipMotion = reducedMotion || quality === "low";
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState("");

    const active = useMemo(
      () => getAvatarById(selectedAvatarId),
      [selectedAvatarId],
    );
    // Mount only the selected category (20 SVGs max instead of all 60 simultaneously)
    const category: "female" | "male" | "neutral" =
      genderFilter === "all" ? active.category : genderFilter;

    const visible = useMemo(
      () => AVATARS.filter((a) => a.category === category),
      [category],
    );

    useEffect(() => {
      if (!saved) return;
      const timer = window.setTimeout(onContinue, skipMotion ? 150 : 550);
      return () => window.clearTimeout(timer);
    }, [saved, skipMotion, onContinue]);

    const select = (id: string) => {
      playPopSound();
      onSelectAvatar(id);
      setError("");
    };

    const save = async () => {
      if (saving || saved) return;
      if (!isAvatarId(selectedAvatarId)) {
        setError("Choose an avatar before saving.");
        return;
      }
      setSaving(true);
      setError("");
      try {
        await onSave?.();
        playPopSound();
        setSaved(true);
      } catch {
        setError("Your avatar could not be saved. Please try again.");
      } finally {
        setSaving(false);
      }
    };

    const headerBgClass =
      theme === "chocolate"
        ? "bg-[#fdf3e3]"
        : theme === "funny"
          ? "bg-[#fffaf0]"
          : "bg-white";

    return (
      <motion.section
        aria-label='Choose your avatar'
        initial={skipMotion ? false : {opacity: 0, y: 12}}
        animate={{opacity: 1, y: 0}}
        className='w-full max-w-3xl flex-1 min-h-0 h-full mx-auto flex flex-col items-center overflow-hidden'
      >
        <div className='shrink-0'>
          <FestiveCharacters theme={theme} mood='happy' compact />
        </div>
        <div
          className={`w-full flex-1 min-h-0 flex flex-col rounded-[24px] sm:rounded-[28px] overflow-hidden -mt-3 ${cfg.cardClass}`}
        >
          <div className='shrink-0'>
            <ThemeCardTrim theme={theme} />
          </div>

          {/* Header matching DetailsScreen */}
          <header
            className={`relative flex gap-2 shrink-0 sm:px-8 py-3 sm:py-4 items-center text-center border-b border-black/10 ${headerBgClass}`}
          >
            {onBack && (
              <div className='flex justify-start mb-1 sm:mb-0 sm:absolute sm:left-6 sm:top-1/2 sm:-translate-y-1/2'>
                <button
                  type='button'
                  onClick={() => {
                    playPopSound();
                    onBack();
                  }}
                  className={`h-fit px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${cfg.secondaryBtnClass}`}
                >
                  <ArrowLeft className='w-3.5 h-3.5' />
                </button>
              </div>
            )}
            <div style={{margin: 'auto'}}>
              <h1
                className={`font-display text-2xl sm:text-4xl font-bold leading-tight ${cfg.cardText}`}
              >
                Choose your avatar
              </h1>
              <p className={`text-xs sm:text-sm leading-snug ${cfg.mutedText}`}>
                Pick your look! Switch categories to explore ✨
              </p>
            </div>
          </header>

          {/* Category Switcher + Scrollable Avatar Grid */}
          <div className='flex-1 min-h-0 flex flex-col px-4 pt-3 pb-2 sm:px-8 sm:pt-5 sm:pb-3 gap-3 sm:gap-4 overflow-hidden'>
            <div
              className='shrink-0 grid grid-cols-3 sm:flex sm:flex-wrap sm:justify-center gap-2'
              role='radiogroup'
              aria-label='Avatar style'
              onKeyDown={(e) => {
                if (saving || saved) return;
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
                  return;
                e.preventDefault();
                const index = TABS.findIndex((t) => t.id === category);
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? TABS.length - 1
                      : (index +
                          (e.key === "ArrowLeft" ? -1 : 1) +
                          TABS.length) %
                        TABS.length;
                onChangeGenderFilter(TABS[next].id);
                (
                  e.currentTarget.querySelectorAll("button")[
                    next
                  ] as HTMLButtonElement
                ).focus();
              }}
            >
              {TABS.map(({id, label}) => (
                <button
                  key={id}
                  disabled={saving || saved}
                  type='button'
                  role='radio'
                  aria-checked={category === id}
                  tabIndex={category === id ? 0 : -1}
                  className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-5 py-1.5 rounded-full text-[13px] sm:text-sm font-semibold border cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    category === id ? cfg.chipSelectedClass : cfg.chipIdleClass
                  }`}
                  onClick={() => {
                    playPopSound();
                    onChangeGenderFilter(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className='sr-only' id='avatar-keyboard-help'>
              Choose any style. Use arrow keys to explore avatars, or Home and
              End. Your choice does not specify your gender.
            </p>

            <div
              key={category}
              className='avatar-grid-scroll flex-1 min-h-0 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 sm:gap-3.5'
              role='radiogroup'
              aria-label={`${TABS.find((t) => t.id === category)?.label} avatars`}
              aria-describedby='avatar-keyboard-help'
              onKeyDown={(e) => {
                if (saving || saved) return;
                if (
                  ![
                    "ArrowLeft",
                    "ArrowRight",
                    "ArrowUp",
                    "ArrowDown",
                    "Home",
                    "End",
                  ].includes(e.key)
                )
                  return;
                e.preventDefault();
                const buttons = [
                  ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
                    'button[role="radio"]',
                  ),
                ];
                const index = buttons.indexOf(
                  document.activeElement as HTMLButtonElement,
                );
                const columns = getComputedStyle(
                  e.currentTarget,
                ).gridTemplateColumns.split(" ").length;
                const delta =
                  e.key === "ArrowLeft"
                    ? -1
                    : e.key === "ArrowRight"
                      ? 1
                      : e.key === "ArrowUp"
                        ? -columns
                        : columns;
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? buttons.length - 1
                      : (index + delta + buttons.length) % buttons.length;
                select(visible[next].id);
                buttons[next].focus();
              }}
            >
              {visible.map((avatar, index) => {
                const selected = avatar.id === selectedAvatarId;
                return (
                  <button
                    key={avatar.id}
                    type='button'
                    disabled={saving || saved}
                    role='radio'
                    aria-label={avatar.name}
                    aria-checked={selected}
                    tabIndex={
                      selected ||
                      (!visible.some((a) => a.id === selectedAvatarId) &&
                        index === 0)
                        ? 0
                        : -1
                    }
                    onClick={() => select(avatar.id)}
                    style={{
                      contentVisibility: "auto",
                      containIntrinsicSize: "96px 112px",
                    }}
                    className={`relative rounded-2xl p-2 flex flex-col items-center border-2 cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                      selected
                        ? "border-rose-500 bg-rose-50/90 shadow-lg shadow-rose-500/20 ring-2 ring-amber-300"
                        : "border-black/5 bg-white/75 hover:bg-white hover:border-black/15"
                    }`}
                  >
                    <AvatarGraphic
                      avatarId={avatar.id}
                      size={74}
                      className='w-16 h-16 sm:w-[74px] sm:h-[74px]'
                      hasGoldenCrown={hasGoldenCrown}
                    />
                    <span className='text-[11px] font-semibold text-slate-800 leading-tight text-center line-clamp-1'>
                      {avatar.name}
                    </span>
                    {selected && (
                      <span
                        aria-hidden='true'
                        className='absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md border-2 border-white'
                      >
                        <Check className='w-3.5 h-3.5 stroke-[3]' />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pinned Footer with Selected Character + Save Button */}
          <div
            className={`shrink-0 px-4 py-3 sm:px-8 sm:py-4 border-t border-black/10 ${headerBgClass}`}
          >
            <div className='flex items-center justify-between gap-3'>
              <div className='flex items-center gap-2.5 sm:gap-3 min-w-0'>
                <AvatarGraphic
                  avatarId={active.id}
                  size={48}
                  className='w-11 h-11 sm:w-12 sm:h-12 shrink-0'
                  hasGoldenCrown={hasGoldenCrown}
                />
                <div className='text-left min-w-0'>
                  <p
                    className={`text-[10px] sm:text-xs font-medium ${cfg.mutedText}`}
                  >
                    Selected Character
                  </p>
                  <p
                    className={`font-display font-bold text-sm sm:text-base truncate ${cfg.cardText}`}
                  >
                    {active.name}
                  </p>
                </div>
              </div>
              <button
                type='button'
                className={`shrink-0 sm:min-w-[210px] min-h-[48px] sm:min-h-[52px] px-5 sm:px-7 py-2.5 sm:py-3 rounded-full font-display text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 ${cfg.primaryBtnClass}`}
                disabled={saving || saved}
                onClick={() => void save()}
              >
                {saved ? (
                  <>
                    <Check
                      className='w-4 h-4 sm:w-5 sm:h-5'
                      aria-hidden='true'
                    />
                    Saved!
                  </>
                ) : saving ? (
                  "Saving…"
                ) : (
                  <>
                    Save avatar
                    <ArrowRight
                      className='w-4 h-4 sm:w-5 sm:h-5'
                      aria-hidden='true'
                    />
                  </>
                )}
              </button>
              <div role='status' className='sr-only'>
                {saved
                  ? "Avatar saved. Continuing."
                  : saving
                    ? "Saving avatar."
                    : ""}
              </div>
            </div>
            {error && (
              <p
                role='alert'
                className='text-xs sm:text-sm font-medium text-red-800 text-center mt-2'
              >
                {error}
              </p>
            )}
          </div>
        </div>
      </motion.section>
    );
  },
);
