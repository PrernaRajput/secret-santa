import React, {useMemo, useRef, useState} from "react";
import {motion} from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Crown,
  Gift,
  HelpCircle,
  Home,
  Info,
  KeyRound,
  Lightbulb,
  Lock,
  Palette,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import {ThemeId} from "../../types/secretSanta";
import {THEME_CONFIGS} from "../../components/themes/ThemeConfig";
import {ThemeCardTrim} from "../../components/themes/FestiveCharacters";
import {playPopSound} from "../../utils/sound";
import {
  HANDBOOK_INTRO_NOTE,
  HANDBOOK_SECTIONS,
  HANDBOOK_THEME_META,
  HandbookBlock,
  HandbookSection,
  HandbookSectionId,
  HandbookSubsection,
} from "../../data/handbookContent";

interface HandbookViewProps {
  theme: ThemeId;
  onGoHome: () => void;
  onGoWorkshop: () => void;
  onEditDetails: () => void;
}

const SECTION_ICONS: Record<HandbookSectionId, React.ComponentType<{className?: string}>> = {
  "quick-start": Rocket,
  "invitations-groups": KeyRound,
  "themes-avatars-sound": Palette,
  "details-preferences": ClipboardList,
  "home-reveals": CalendarClock,
  workshop: Sparkles,
  organiser: Crown,
  administrator: Settings2,
  privacy: Lock,
  troubleshooting: Wrench,
  glossary: BookOpen,
};

interface ThemeSurfaceStyles {
  headerBg: string;
  chapterActive: string;
  chapterIdle: string;
  subsectionCard: string;
  subsectionHeaderHover: string;
  tableHeader: string;
  tableRowAlt: string;
  tableBorder: string;
  stepBadge: string;
  tipCallout: string;
  infoCallout: string;
  warningCallout: string;
  tagClass: string;
  subtleDivider: string;
}

function getThemeSurfaceStyles(theme: ThemeId): ThemeSurfaceStyles {
  if (theme === "chocolate") {
    return {
      headerBg:
        "bg-gradient-to-br from-[#5c2d0c] via-[#4a2311] to-[#2e1509] text-[#fff7ed] border-[#8c4a1c]/60",
      chapterActive:
        "bg-[#5c2d0c] text-[#fef3c7] border-[#3d1c06] shadow-sm",
      chapterIdle:
        "bg-[#fff8ec] hover:bg-[#f7e5c8] text-[#4a2311] border-[#d8b48a]",
      subsectionCard:
        "bg-[#fffaf2] border-[#dfc19a]",
      subsectionHeaderHover: "hover:bg-[#f7ead3]/70",
      tableHeader: "bg-[#f3dfc1] text-[#3d1c06]",
      tableRowAlt: "even:bg-[#faf0df]/65",
      tableBorder: "border-[#dfc19a]",
      stepBadge: "bg-[#6b3410] text-[#fef3c7]",
      tipCallout:
        "bg-amber-50/90 border-amber-400 text-[#4a2311]",
      infoCallout:
        "bg-[#f7ebd6] border-[#a16207] text-[#3d1c06]",
      warningCallout:
        "bg-rose-50/95 border-rose-400 text-rose-950",
      tagClass: "bg-[#f3dfc1] text-[#6b3410] border-[#d8b48a]",
      subtleDivider: "border-[#dfc19a]/80",
    };
  }

  if (theme === "funny") {
    return {
      headerBg:
        "bg-gradient-to-br from-fuchsia-700 via-pink-600 to-amber-500 text-white border-amber-300/70",
      chapterActive:
        "bg-pink-600 text-white border-pink-700 shadow-sm",
      chapterIdle:
        "bg-[#fffdf7] hover:bg-amber-50 text-[#431407] border-amber-300",
      subsectionCard:
        "bg-white/95 border-amber-300/90",
      subsectionHeaderHover: "hover:bg-amber-50/80",
      tableHeader: "bg-amber-100/90 text-[#431407]",
      tableRowAlt: "even:bg-amber-50/45",
      tableBorder: "border-amber-200",
      stepBadge: "bg-pink-600 text-white",
      tipCallout:
        "bg-amber-50 border-amber-500 text-[#431407]",
      infoCallout:
        "bg-fuchsia-50/85 border-fuchsia-400 text-fuchsia-950",
      warningCallout:
        "bg-rose-50 border-rose-500 text-rose-950",
      tagClass: "bg-pink-100 text-pink-800 border-pink-200",
      subtleDivider: "border-amber-200/90",
    };
  }

  return {
    headerBg:
      "bg-gradient-to-br from-indigo-950 via-indigo-900 to-rose-900 text-white border-indigo-400/30",
    chapterActive:
      "bg-rose-600 text-white border-rose-700 shadow-sm",
    chapterIdle:
      "bg-indigo-50/90 hover:bg-indigo-100/80 text-indigo-950 border-indigo-200",
    subsectionCard:
      "bg-white/95 border-indigo-100",
    subsectionHeaderHover: "hover:bg-indigo-50/60",
    tableHeader: "bg-indigo-50 text-indigo-950",
    tableRowAlt: "even:bg-slate-50/70",
    tableBorder: "border-indigo-100",
    stepBadge: "bg-indigo-900 text-white",
    tipCallout:
      "bg-emerald-50/85 border-emerald-400 text-emerald-950",
    infoCallout:
      "bg-indigo-50/85 border-indigo-400 text-indigo-950",
    warningCallout:
      "bg-amber-50/95 border-amber-400 text-amber-950",
    tagClass: "bg-indigo-100/90 text-indigo-800 border-indigo-200",
    subtleDivider: "border-indigo-100",
  };
}

function blockMatchesQuery(block: HandbookBlock, q: string): boolean {
  if (block.type === "paragraph") return block.text.toLowerCase().includes(q);
  if (block.type === "callout") {
    return (
      block.text.toLowerCase().includes(q) ||
      Boolean(block.title?.toLowerCase().includes(q))
    );
  }
  if (block.type === "steps") {
    return block.items.some((item) => item.toLowerCase().includes(q));
  }
  if (block.type === "bullets") {
    return block.items.some(
      (item) =>
        item.text.toLowerCase().includes(q) ||
        Boolean(item.lead?.toLowerCase().includes(q)),
    );
  }
  if (block.type === "table") {
    return (
      block.headers.some((h) => h.toLowerCase().includes(q)) ||
      block.rows.some((row) => row.some((cell) => cell.toLowerCase().includes(q)))
    );
  }
  return false;
}

function filterBlockForQuery(block: HandbookBlock, q: string): HandbookBlock {
  if (!q || block.type !== "table") return block;
  const matchingRows = block.rows.filter((row) =>
    row.some((cell) => cell.toLowerCase().includes(q)),
  );
  if (matchingRows.length === 0) return block;
  return {...block, rows: matchingRows};
}

function subsectionMatchesQuery(sub: HandbookSubsection, q: string): boolean {
  if (sub.title.toLowerCase().includes(q)) return true;
  if (sub.tag?.toLowerCase().includes(q)) return true;
  return sub.blocks.some((b) => blockMatchesQuery(b, q));
}

function filterSectionForQuery(
  section: HandbookSection,
  q: string,
): HandbookSection | null {
  const sectionHeaderMatches =
    section.title.toLowerCase().includes(q) ||
    section.shortTitle.toLowerCase().includes(q) ||
    section.summary.toLowerCase().includes(q);

  const introMatches = (section.introBlocks || []).some((b) =>
    blockMatchesQuery(b, q),
  );
  const matchingSubsections = section.subsections.filter((sub) =>
    subsectionMatchesQuery(sub, q),
  );

  if (!sectionHeaderMatches && !introMatches && matchingSubsections.length === 0) {
    return null;
  }

  return {
    ...section,
    introBlocks: section.introBlocks?.map((b) =>
      sectionHeaderMatches && !introMatches ? b : filterBlockForQuery(b, q),
    ),
    subsections:
      matchingSubsections.length > 0
        ? matchingSubsections.map((sub) => ({
            ...sub,
            blocks: sub.blocks.map((b) => filterBlockForQuery(b, q)),
          }))
        : section.subsections,
  };
}

export const HandbookView: React.FC<HandbookViewProps> = ({
  theme,
  onGoHome,
  onGoWorkshop,
  onEditDetails,
}) => {
  const cfg = THEME_CONFIGS[theme];
  const meta = HANDBOOK_THEME_META[theme];
  const styles = getThemeSurfaceStyles(theme);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [activeSectionId, setActiveSectionId] =
    useState<HandbookSectionId>("quick-start");
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedSubsections, setCollapsedSubsections] = useState<
    Record<string, boolean>
  >({});

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const activeSectionIndex = useMemo(
    () => HANDBOOK_SECTIONS.findIndex((s) => s.id === activeSectionId),
    [activeSectionId],
  );

  const visibleSections = useMemo(() => {
    if (!isSearching) {
      const current =
        HANDBOOK_SECTIONS.find((s) => s.id === activeSectionId) ||
        HANDBOOK_SECTIONS[0];
      return [current];
    }
    return HANDBOOK_SECTIONS.map((section) =>
      filterSectionForQuery(section, normalizedQuery),
    ).filter((s): s is HandbookSection => s !== null);
  }, [activeSectionId, isSearching, normalizedQuery]);

  const selectChapter = (id: HandbookSectionId) => {
    playPopSound();
    setActiveSectionId(id);
    setSearchQuery("");
    scrollRef.current?.scrollTo({top: 0, behavior: "smooth"});
  };

  const toggleSubsection = (subId: string) => {
    setCollapsedSubsections((prev) => ({
      ...prev,
      [subId]: !prev[subId],
    }));
  };

  const setAllSubsectionsInSection = (
    section: HandbookSection,
    collapsed: boolean,
  ) => {
    setCollapsedSubsections((prev) => {
      const next = {...prev};
      for (const sub of section.subsections) {
        next[sub.id] = collapsed;
      }
      return next;
    });
  };

  const renderBlock = (block: HandbookBlock, key: string) => {
    if (block.type === "paragraph") {
      return (
        <p key={key} className={`text-sm leading-relaxed ${cfg.cardText}`}>
          {block.text}
        </p>
      );
    }

    if (block.type === "callout") {
      const calloutStyle =
        block.tone === "warning"
          ? styles.warningCallout
          : block.tone === "tip"
            ? styles.tipCallout
            : styles.infoCallout;
      const Icon =
        block.tone === "warning"
          ? AlertTriangle
          : block.tone === "tip"
            ? Lightbulb
            : Info;
      return (
        <div
          key={key}
          className={`rounded-2xl border-l-4 border p-3.5 sm:p-4 flex items-start gap-3 ${calloutStyle}`}
        >
          <Icon className='w-4 h-4 shrink-0 mt-0.5' />
          <div className='space-y-1 text-xs sm:text-sm leading-relaxed'>
            {block.title && <p className='font-bold'>{block.title}</p>}
            <p>{block.text}</p>
          </div>
        </div>
      );
    }

    if (block.type === "steps") {
      return (
        <ol key={key} className='space-y-2.5'>
          {block.items.map((stepText, idx) => (
            <li key={`${key}-s-${idx}`} className='flex items-start gap-3'>
              <span
                className={`w-6 h-6 rounded-full shrink-0 text-xs font-bold flex items-center justify-center mt-0.5 ${styles.stepBadge}`}
              >
                {idx + 1}
              </span>
              <span className={`text-sm leading-relaxed ${cfg.cardText}`}>
                {stepText}
              </span>
            </li>
          ))}
        </ol>
      );
    }

    if (block.type === "bullets") {
      return (
        <ul key={key} className='space-y-2'>
          {block.items.map((item, idx) => (
            <li
              key={`${key}-b-${idx}`}
              className={`flex items-start gap-2.5 text-sm leading-relaxed ${cfg.cardText}`}
            >
              <span className='mt-2 w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0' />
              <span>
                {item.lead ? (
                  <>
                    <strong className='font-bold'>{item.lead}: </strong>
                    {item.text}
                  </>
                ) : (
                  item.text
                )}
              </span>
            </li>
          ))}
        </ul>
      );
    }

    if (block.type === "table") {
      return (
        <div
          key={key}
          className={`rounded-2xl border overflow-hidden ${styles.tableBorder}`}
        >
          {/* Desktop / Tablet Table */}
          <div className='hidden sm:block overflow-x-auto'>
            <table className='w-full text-left border-collapse text-xs sm:text-sm'>
              <thead>
                <tr className={styles.tableHeader}>
                  {block.headers.map((header, idx) => (
                    <th
                      key={`${key}-h-${idx}`}
                      className={`px-3.5 py-2.5 font-bold border-b ${styles.tableBorder}`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr
                    key={`${key}-r-${rIdx}`}
                    className={`${styles.tableRowAlt} border-b last:border-b-0 ${styles.tableBorder}`}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={`${key}-r-${rIdx}-c-${cIdx}`}
                        className={`px-3.5 py-2.5 align-top leading-relaxed ${cfg.cardText} ${
                          cIdx === 0 ? "font-semibold whitespace-nowrap sm:whitespace-normal sm:w-[30%]" : ""
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className={`sm:hidden divide-y ${styles.tableBorder}`}>
            {block.rows.map((row, rIdx) => (
              <div
                key={`${key}-mr-${rIdx}`}
                className={`p-3.5 space-y-1.5 ${rIdx % 2 === 1 ? "bg-black/[0.02]" : ""}`}
              >
                <div className='flex items-start justify-between gap-2'>
                  <p className={`font-bold text-sm ${cfg.cardText}`}>{row[0]}</p>
                  {block.headers.length === 3 && row[2] && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${styles.tagClass}`}
                    >
                      {block.headers[2]}: {row[2]}
                    </span>
                  )}
                </div>
                {row[1] && (
                  <p className={`text-xs leading-relaxed ${cfg.mutedText}`}>
                    {row[1]}
                  </p>
                )}
                {block.headers.length === 3 &&
                  block.headers[2] !== "Required?" &&
                  row[2] && (
                    <p className={`text-xs leading-relaxed ${cfg.cardText}`}>
                      <span className='font-semibold'>{block.headers[2]}: </span>
                      {row[2]}
                    </p>
                  )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  const prevSection =
    activeSectionIndex > 0 ? HANDBOOK_SECTIONS[activeSectionIndex - 1] : null;
  const nextSection =
    activeSectionIndex >= 0 && activeSectionIndex < HANDBOOK_SECTIONS.length - 1
      ? HANDBOOK_SECTIONS[activeSectionIndex + 1]
      : null;

  return (
    <div
      ref={scrollRef}
      className={`w-full flex-1 min-h-0 rounded-[28px] overflow-y-auto overscroll-contain ${cfg.cardClass}`}
    >
      <ThemeCardTrim theme={theme} />

      <div className='p-4 sm:p-7 space-y-5'>
        {/* Hero Header */}
        <div
          className={`rounded-3xl border p-5 sm:p-6 space-y-4 shadow-md ${styles.headerBg}`}
        >
          <div className='flex flex-wrap items-start justify-between gap-3'>
            <div className='space-y-1.5 max-w-xl'>
              <div className='inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-85'>
                <BookOpen className='w-3.5 h-3.5' />
                Complete Feature & User Guide
              </div>
              <h1 className='font-display text-2xl sm:text-3xl font-bold leading-tight'>
                {meta.heroTitle}
              </h1>
              <p className='text-xs sm:text-sm opacity-90 leading-relaxed'>
                {meta.heroSubtitle}
              </p>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <button
                type='button'
                onClick={() => {
                  playPopSound();
                  onGoHome();
                }}
                className='min-h-[36px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
              >
                <Home className='w-3.5 h-3.5' />
                {cfg.homeTabLabel}
              </button>
              <button
                type='button'
                onClick={() => {
                  playPopSound();
                  onGoWorkshop();
                }}
                className='min-h-[36px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
              >
                <Sparkles className='w-3.5 h-3.5' />
                {cfg.workshopTabLabel}
              </button>
              <button
                type='button'
                onClick={() => {
                  playPopSound();
                  onEditDetails();
                }}
                className='min-h-[36px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
              >
                <Gift className='w-3.5 h-3.5' />
                Your Details
              </button>
            </div>
          </div>

          {/* Search Input */}
          <div className='relative'>
            <Search className='w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-70 pointer-events-none' />
            <input
              type='search'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={meta.searchPlaceholder}
              aria-label='Search guide topics'
              className='w-full min-h-[42px] pl-10 pr-10 py-2 rounded-2xl bg-white/95 text-slate-900 placeholder:text-slate-500 text-xs sm:text-sm font-medium border border-white/60 focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm'
            />
            {searchQuery && (
              <button
                type='button'
                onClick={() => setSearchQuery("")}
                aria-label='Clear search'
                className='absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-slate-200/80 text-slate-600 flex items-center justify-center cursor-pointer'
              >
                <X className='w-4 h-4' />
              </button>
            )}
          </div>
        </div>

        {/* Always-relevant Portal Note */}
        {!isSearching && activeSectionId === "quick-start" && (
          <div
            className={`rounded-2xl border-l-4 border p-3.5 flex items-start gap-2.5 ${styles.infoCallout}`}
          >
            <ShieldCheck className='w-4 h-4 shrink-0 mt-0.5' />
            <p className='text-xs sm:text-sm leading-relaxed'>
              {HANDBOOK_INTRO_NOTE}
            </p>
          </div>
        )}

        {/* Chapter Navigator */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between gap-2'>
            <span
              className={`text-xs font-bold uppercase tracking-wider ${cfg.mutedText}`}
            >
              {isSearching
                ? `Search results (${visibleSections.length} ${
                    visibleSections.length === 1 ? "chapter" : "chapters"
                  })`
                : "Browse Chapters"}
            </span>
            {isSearching && (
              <button
                type='button'
                onClick={() => setSearchQuery("")}
                className={`text-xs font-bold underline underline-offset-2 cursor-pointer ${cfg.cardText}`}
              >
                Back to chapters
              </button>
            )}
          </div>

          <div
            role='tablist'
            aria-label='Guide chapters'
            className='flex flex-wrap gap-1.5 sm:gap-2'
          >
            {HANDBOOK_SECTIONS.map((section) => {
              const Icon = SECTION_ICONS[section.id];
              const isActive = !isSearching && activeSectionId === section.id;
              return (
                <button
                  key={section.id}
                  type='button'
                  role='tab'
                  aria-selected={isActive}
                  onClick={() => selectChapter(section.id)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive ? styles.chapterActive : styles.chapterIdle
                  }`}
                >
                  <Icon className='w-3.5 h-3.5 shrink-0' />
                  <span>{section.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Chapter or Search Results */}
        {visibleSections.length === 0 ? (
          <div
            className={`rounded-2xl border p-8 text-center space-y-2 ${styles.subsectionCard}`}
          >
            <HelpCircle className={`w-8 h-8 mx-auto opacity-50 ${cfg.cardText}`} />
            <p className={`font-bold text-base ${cfg.cardText}`}>
              No matching guide entries for “{searchQuery}”
            </p>
            <p className={`text-xs sm:text-sm ${cfg.mutedText}`}>
              Try searching for wishlist, Advent, sleigh, recovery, matching,
              allergy, snow globe, or locked.
            </p>
          </div>
        ) : (
          <div className='space-y-6'>
            {visibleSections.map((section) => {
              const SectionIcon = SECTION_ICONS[section.id];
              const allCollapsed =
                section.subsections.length > 0 &&
                section.subsections.every((sub) => collapsedSubsections[sub.id]);

              return (
                <motion.article
                  key={section.id}
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.2}}
                  className='space-y-4'
                >
                  {/* Section Title Bar */}
                  <div
                    className={`flex flex-wrap items-start justify-between gap-3 pb-3 border-b ${styles.subtleDivider}`}
                  >
                    <div className='flex items-start gap-3'>
                      <div
                        className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center ${styles.stepBadge}`}
                      >
                        <SectionIcon className='w-5 h-5' />
                      </div>
                      <div className='space-y-0.5'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <h2
                            className={`font-display text-xl sm:text-2xl font-bold ${cfg.cardText}`}
                          >
                            {section.title}
                          </h2>
                          {section.audience !== "everyone" && (
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${styles.tagClass}`}
                            >
                              {section.audience === "organiser"
                                ? "Head Elf / Organiser"
                                : "Admin Access"}
                            </span>
                          )}
                        </div>
                        <p className={`text-xs sm:text-sm ${cfg.mutedText}`}>
                          {section.summary}
                        </p>
                      </div>
                    </div>

                    {section.subsections.length > 1 && !isSearching && (
                      <button
                        type='button'
                        onClick={() =>
                          setAllSubsectionsInSection(section, !allCollapsed)
                        }
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${styles.chapterIdle}`}
                      >
                        {allCollapsed ? "Expand all" : "Collapse all"}
                      </button>
                    )}
                  </div>

                  {/* Intro Blocks */}
                  {section.introBlocks && section.introBlocks.length > 0 && (
                    <div className='space-y-3.5'>
                      {section.introBlocks.map((block, idx) =>
                        renderBlock(block, `${section.id}-intro-${idx}`),
                      )}
                    </div>
                  )}

                  {/* Subsections */}
                  {section.subsections.length > 0 && (
                    <div className='space-y-3'>
                      {section.subsections.map((sub) => {
                        const isCollapsed =
                          !isSearching && Boolean(collapsedSubsections[sub.id]);
                        return (
                          <section
                            key={sub.id}
                            className={`rounded-2xl border overflow-hidden transition-colors ${styles.subsectionCard}`}
                          >
                            <button
                              type='button'
                              onClick={() => toggleSubsection(sub.id)}
                              aria-expanded={!isCollapsed}
                              className={`w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${styles.subsectionHeaderHover}`}
                            >
                              <div className='flex flex-wrap items-center gap-2'>
                                <h3
                                  className={`font-display text-base sm:text-lg font-bold ${cfg.cardText}`}
                                >
                                  {sub.title}
                                </h3>
                                {sub.tag && (
                                  <span
                                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${styles.tagClass}`}
                                  >
                                    {sub.tag}
                                  </span>
                                )}
                              </div>
                              {isCollapsed ? (
                                <ChevronDown
                                  className={`w-4 h-4 shrink-0 ${cfg.mutedText}`}
                                />
                              ) : (
                                <ChevronUp
                                  className={`w-4 h-4 shrink-0 ${cfg.mutedText}`}
                                />
                              )}
                            </button>

                            {!isCollapsed && (
                              <div
                                className={`px-4 sm:px-5 pb-4 sm:pb-5 pt-2 space-y-3.5 border-t ${styles.subtleDivider}`}
                              >
                                {sub.blocks.map((block, bIdx) =>
                                  renderBlock(block, `${sub.id}-b-${bIdx}`),
                                )}
                              </div>
                            )}
                          </section>
                        );
                      })}
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Chapter Pagination & Signoff */}
        {!isSearching && (
          <div
            className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${styles.subtleDivider}`}
          >
            {prevSection ? (
              <button
                type='button'
                onClick={() => selectChapter(prevSection.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${styles.chapterIdle}`}
              >
                <ArrowLeft className='w-4 h-4' />
                <span>{prevSection.shortTitle}</span>
              </button>
            ) : (
              <span />
            )}

            {nextSection && (
              <button
                type='button'
                onClick={() => selectChapter(nextSection.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${styles.chapterActive}`}
              >
                <span>Next: {nextSection.shortTitle}</span>
                <ArrowRight className='w-4 h-4' />
              </button>
            )}
          </div>
        )}

        <p className={`text-center text-xs sm:text-sm pt-1 ${cfg.mutedText}`}>
          {meta.footerSignoff}
        </p>
      </div>
    </div>
  );
};
