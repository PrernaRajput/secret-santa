import React from 'react';
import { ThemeId } from '../../types/secretSanta';
import { useAnimationQuality } from '../../utils/performanceQuality';

export type MatchingWaitingVariant =
  | 'waiting-match'
  | 'giftee-syncing'
  | 'not-in-match'
  | 'santa-waiting';

interface MatchingWaitingViewProps {
  theme: ThemeId;
  variant: MatchingWaitingVariant;
}

interface VariantCopy {
  heading: string;
  body: Record<ThemeId, string>;
}

const VARIANT_COPY: Record<MatchingWaitingVariant, VariantCopy> = {
  'waiting-match': {
    heading: 'Waiting for the organizer to run matching...',
    body: {
      santa: 'Your Secret Santa match will appear automatically once matching is complete.',
      chocolate: 'Your Secret Santa match will appear here once matching is complete.',
      funny: 'Your match will appear automatically once matching is complete!',
    },
  },
  'giftee-syncing': {
    heading: 'Waiting for your match to unlock...',
    body: {
      santa: 'Your giftee reveal is syncing with the official reveal clock and will appear here automatically.',
      chocolate: 'Your sweet giftee match is syncing with the official reveal clock and will appear here shortly.',
      funny: 'Hold tight — your giftee match is syncing with the reveal clock and will pop up automatically!',
    },
  },
  'not-in-match': {
    heading: 'Waiting for the organizer to update matching...',
    body: {
      santa: 'Your profile was not included in the current matching round yet. Please check with the organizer to verify your registration.',
      chocolate: 'Your profile was not included in this matching batch yet. Please check with the organizer to verify your registration.',
      funny: 'Looks like your profile missed this matching round! Give the organizer a quick nudge to verify your registration.',
    },
  },
  'santa-waiting': {
    heading: 'Waiting for the organizer to run matching...',
    body: {
      santa: 'Your Secret Santa identity is syncing and will appear here automatically once matching is complete.',
      chocolate: 'Your Secret Santa identity will appear right here once matching is complete.',
      funny: 'Your Secret Santa identity will appear here automatically once matching is complete!',
    },
  },
};

const SANTA_RING_DOTS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
  const cx = 44 + Math.cos(angle) * 35;
  const cy = 44 + Math.sin(angle) * 35;
  const ratio = i / 11;
  return {
    cx: Number(cx.toFixed(2)),
    cy: Number(cy.toFixed(2)),
    r: Number((2.3 + ratio * 1.9).toFixed(2)),
    opacity: Number((0.22 + ratio * 0.78).toFixed(2)),
  };
});

/** Red velvet ribbon bow + twin golden jingle bells + holly crest (Santa & Funny themes) */
const RibbonBellsCrest: React.FC<{ withHolly?: boolean }> = ({ withHolly = true }) => (
  <svg
    viewBox="0 0 180 76"
    fill="none"
    className="w-36 sm:w-44 h-auto drop-shadow-[0_6px_10px_rgba(30,10,10,0.35)]"
    aria-hidden="true"
  >
    {/* Holly leaves behind bow */}
    {withHolly && (
      <g>
        <path
          d="M66 44 C50 38, 34 46, 26 56 C40 58, 52 57, 66 50 Z"
          fill="#15803d"
          stroke="#14532d"
          strokeWidth="1.5"
        />
        <path
          d="M114 44 C130 38, 146 46, 154 56 C140 58, 128 57, 114 50 Z"
          fill="#15803d"
          stroke="#14532d"
          strokeWidth="1.5"
        />
        <path
          d="M58 52 C44 54, 34 62, 30 70 C44 68, 56 64, 65 56 Z"
          fill="#166534"
        />
        <path
          d="M122 52 C136 54, 146 62, 150 70 C136 68, 124 64, 115 56 Z"
          fill="#166534"
        />
      </g>
    )}
    {/* Ribbon tails */}
    <path d="M78 38 L52 67 L66 64 L74 72 L86 42 Z" fill="#991b1b" />
    <path d="M102 38 L128 67 L114 64 L106 72 L94 42 Z" fill="#991b1b" />
    {/* Left & right bow loops */}
    <path
      d="M88 30 C74 10, 44 10, 42 28 C40 44, 66 48, 86 35 Z"
      fill="#dc2626"
      stroke="#991b1b"
      strokeWidth="2"
    />
    <path
      d="M92 30 C106 10, 136 10, 138 28 C140 44, 114 48, 94 35 Z"
      fill="#dc2626"
      stroke="#991b1b"
      strokeWidth="2"
    />
    <path
      d="M78 27 C66 19, 52 21, 51 29"
      stroke="#fca5a5"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.65"
    />
    <path
      d="M102 27 C114 19, 128 21, 129 29"
      stroke="#fca5a5"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.65"
    />
    {/* Center ribbon knot */}
    <rect x="81" y="23" width="18" height="17" rx="6" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
    {/* Twin golden bells */}
    <g transform="translate(65 36) rotate(14)">
      <path
        d="M12 2 C6 4, 4 14, 2 22 C8 25, 20 25, 26 22 C24 14, 22 4, 16 2 Z"
        fill="#facc15"
        stroke="#b45309"
        strokeWidth="1.8"
      />
      <ellipse cx="14" cy="23" rx="11" ry="3.2" fill="#ca8a04" />
      <circle cx="14" cy="24.5" r="3" fill="#92400e" />
      <path d="M9 7 C8 12, 8 16, 7 19" stroke="#fef9c3" strokeWidth="2" strokeLinecap="round" />
    </g>
    <g transform="translate(88 38) rotate(-14)">
      <path
        d="M12 2 C6 4, 4 14, 2 22 C8 25, 20 25, 26 22 C24 14, 22 4, 16 2 Z"
        fill="#facc15"
        stroke="#b45309"
        strokeWidth="1.8"
      />
      <ellipse cx="14" cy="23" rx="11" ry="3.2" fill="#ca8a04" />
      <circle cx="14" cy="24.5" r="3" fill="#92400e" />
      <path d="M9 7 C8 12, 8 16, 7 19" stroke="#fef9c3" strokeWidth="2" strokeLinecap="round" />
    </g>
  </svg>
);

/** Glossy pink confectioner's ribbon bow (Chocolate theme) */
const PinkCandyBowCrest: React.FC = () => (
  <svg
    viewBox="0 0 160 66"
    fill="none"
    className="w-32 sm:w-40 h-auto drop-shadow-[0_6px_10px_rgba(74,35,17,0.35)]"
    aria-hidden="true"
  >
    <path d="M70 36 L44 62 L58 59 L66 65 L78 40 Z" fill="#ec4899" />
    <path d="M90 36 L116 62 L102 59 L94 65 L82 40 Z" fill="#ec4899" />
    <path
      d="M78 28 C62 8, 30 8, 28 28 C26 45, 56 48, 76 34 Z"
      fill="#f472b6"
      stroke="#db2777"
      strokeWidth="2"
    />
    <path
      d="M82 28 C98 8, 130 8, 132 28 C134 45, 104 48, 84 34 Z"
      fill="#f472b6"
      stroke="#db2777"
      strokeWidth="2"
    />
    <path
      d="M66 24 C54 17, 40 19, 39 27"
      stroke="#fbcfe8"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M94 24 C106 17, 120 19, 121 27"
      stroke="#fbcfe8"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect x="70" y="21" width="20" height="19" rx="7" fill="#f9a8d4" stroke="#db2777" strokeWidth="2" />
  </svg>
);

/** Wrapped crimson gift box centerpiece (Santa & Funny themes) */
const GiftBoxIcon: React.FC<{ animate: boolean }> = ({ animate }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    className={`w-10 h-10 drop-shadow-[0_4px_6px_rgba(127,29,29,0.28)] ${animate ? 'waiting-center-bob' : ''}`}
    aria-hidden="true"
  >
    <rect x="9" y="21" width="30" height="21" rx="4" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
    <rect x="6" y="14" width="36" height="8" rx="3" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
    <rect x="21" y="14" width="6" height="28" fill="#facc15" />
    <rect x="9" y="29" width="30" height="4.5" fill="#facc15" opacity="0.92" />
    <path
      d="M24 14 C19 6, 12 7, 14 12 C15 15, 20 15, 24 14 Z"
      fill="#fde047"
      stroke="#ca8a04"
      strokeWidth="1.4"
    />
    <path
      d="M24 14 C29 6, 36 7, 34 12 C33 15, 28 15, 24 14 Z"
      fill="#fde047"
      stroke="#ca8a04"
      strokeWidth="1.4"
    />
    <circle cx="24" cy="14" r="2.6" fill="#eab308" />
  </svg>
);

/** Glossy dark-chocolate heart centerpiece (Chocolate theme) */
const ChocolateHeartIcon: React.FC<{ animate: boolean }> = ({ animate }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    className={`w-9 h-9 drop-shadow-[0_4px_6px_rgba(61,28,6,0.3)] ${animate ? 'waiting-center-bob' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M24 41 C24 41, 7 30.2, 7 18.2 C7 12.2, 11.7 8, 17 8 C20.4 8, 22.8 9.8, 24 12.2 C25.2 9.8, 27.6 8, 31 8 C36.3 8, 41 12.2, 41 18.2 C41 30.2, 24 41, 24 41 Z"
      fill="#5c240c"
      stroke="#3b1506"
      strokeWidth="1.8"
    />
    <path
      d="M13 18 C13 14.2, 15.8 12.2, 18.4 12.2"
      stroke="#d6a076"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.72"
    />
  </svg>
);

/** Santa theme bottom character vignette: Santa with clipboard, gifts & reindeer */
const SantaSceneFooter: React.FC = () => (
  <svg
    viewBox="0 0 360 118"
    fill="none"
    className="w-full max-w-[340px] mx-auto h-auto -mt-3 relative z-10 pointer-events-none select-none"
    aria-hidden="true"
  >
    {/* Soft snowy ground */}
    <ellipse cx="180" cy="112" rx="172" ry="20" fill="#eef6ff" />
    <ellipse cx="180" cy="116" rx="156" ry="14" fill="#ffffff" />

    {/* Left: Rosy Santa with gold glasses & gift checklist clipboard */}
    <g transform="translate(26 8)">
      {/* Red coat */}
      <path d="M18 104 C20 74, 34 66, 54 66 C74 66, 86 74, 88 104 Z" fill="#dc2626" />
      {/* Green scarf */}
      <path d="M30 68 Q54 78 76 68 L74 79 Q54 88 32 79 Z" fill="#15803d" />
      {/* Belt & gold buckle */}
      <rect x="23" y="88" width="60" height="8" rx="3" fill="#1e293b" />
      <rect x="46" y="85" width="14" height="13" rx="2.5" fill="#facc15" stroke="#b45309" strokeWidth="1.6" />
      {/* Face */}
      <ellipse cx="54" cy="44" rx="22" ry="20" fill="#fed7aa" />
      <ellipse cx="38" cy="47" rx="5" ry="3.2" fill="#fb7185" opacity="0.55" />
      <ellipse cx="70" cy="47" rx="5" ry="3.2" fill="#fb7185" opacity="0.55" />
      {/* Fluffy beard */}
      <path d="M30 48 C30 70, 42 78, 54 78 C66 78, 78 70, 78 48 C70 55, 62 57, 54 57 C46 57, 38 55, 30 48 Z" fill="#ffffff" />
      {/* Happy eyes + round gold glasses */}
      <circle cx="44" cy="41" r="6.5" stroke="#d97706" strokeWidth="1.7" fill="#ffffff" fillOpacity="0.22" />
      <circle cx="64" cy="41" r="6.5" stroke="#d97706" strokeWidth="1.7" fill="#ffffff" fillOpacity="0.22" />
      <line x1="50.5" y1="41" x2="57.5" y2="41" stroke="#d97706" strokeWidth="1.7" />
      <path d="M40.5 41.5 Q44 37.5 47.5 41.5" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M60.5 41.5 Q64 37.5 67.5 41.5" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="54" cy="47" r="4" fill="#f87171" />
      {/* Santa hat */}
      <path d="M29 31 C34 8, 76 6, 86 27 L78 33 L29 31 Z" fill="#dc2626" />
      <rect x="27" y="25" width="54" height="10" rx="5" fill="#ffffff" />
      <circle cx="88" cy="28" r="6.5" fill="#ffffff" />
      {/* Clipboard with gift icon */}
      <g transform="translate(68 58) rotate(-10)">
        <rect width="34" height="42" rx="5" fill="#c28b52" stroke="#7c4a1d" strokeWidth="2" />
        <rect x="4" y="6" width="26" height="32" rx="3" fill="#fef3c7" />
        <rect x="11" y="2" width="12" height="6" rx="2" fill="#94a3b8" />
        {/* Tiny gift icon on clipboard */}
        <rect x="11" y="18" width="12" height="10" rx="1.5" fill="#dc2626" />
        <rect x="16" y="18" width="2" height="10" fill="#facc15" />
        <rect x="11" y="22" width="12" height="2" fill="#facc15" />
      </g>
      {/* Red mitten holding pen */}
      <circle cx="67" cy="79" r="7" fill="#dc2626" />
      <line x1="69" y1="77" x2="82" y2="66" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
    </g>

    {/* Center: Wrapped red & green gifts in snow */}
    <g transform="translate(152 62)">
      <rect x="0" y="10" width="44" height="34" rx="5" fill="#dc2626" stroke="#991b1b" strokeWidth="1.6" />
      <rect x="19" y="10" width="6" height="34" fill="#facc15" />
      <rect x="0" y="23" width="44" height="5" fill="#facc15" />
      <path d="M22 10 C16 2, 10 4, 13 9 C15 11, 19 11, 22 10 Z" fill="#fde047" />
      <path d="M22 10 C28 2, 34 4, 31 9 C29 11, 25 11, 22 10 Z" fill="#fde047" />
    </g>
    <g transform="translate(204 76)">
      <rect x="0" y="6" width="32" height="24" rx="4" fill="#15803d" stroke="#14532d" strokeWidth="1.5" />
      <rect x="13.5" y="6" width="5" height="24" fill="#facc15" />
      <rect x="0" y="15" width="32" height="4" fill="#facc15" />
    </g>

    {/* Right: Smiling reindeer with striped red scarf */}
    <g transform="translate(254 24)">
      {/* Antlers */}
      <path d="M24 24 L16 8 M19 16 L11 14 M22 15 L27 9" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M56 24 L64 8 M61 16 L69 14 M58 15 L53 9" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
      {/* Ears */}
      <ellipse cx="14" cy="34" rx="9" ry="5" transform="rotate(-22 14 34)" fill="#b45309" />
      <ellipse cx="66" cy="34" rx="9" ry="5" transform="rotate(22 66 34)" fill="#b45309" />
      {/* Head & snout */}
      <ellipse cx="40" cy="44" rx="22" ry="20" fill="#d97706" />
      <ellipse cx="40" cy="52" rx="16" ry="11" fill="#fde68a" />
      <path d="M29 40 Q33 35 37 40" stroke="#291711" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M43 40 Q47 35 51 40" stroke="#291711" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="48" r="5" fill="#dc2626" />
      <circle cx="38.5" cy="46.5" r="1.4" fill="#fecaca" />
      <path d="M34 55 Q40 60 46 55" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
      {/* Striped red scarf */}
      <rect x="20" y="62" width="40" height="12" rx="6" fill="#dc2626" />
      <line x1="28" y1="62" x2="28" y2="74" stroke="#fef3c7" strokeWidth="2" />
      <line x1="40" y1="62" x2="40" y2="74" stroke="#fef3c7" strokeWidth="2" />
      <line x1="52" y1="62" x2="52" y2="74" stroke="#fef3c7" strokeWidth="2" />
    </g>
  </svg>
);

/** Chocolate theme bottom character vignette: Gingerbread, Chocolatier baker, hot cocoa & truffles */
const ChocolateSceneFooter: React.FC = () => (
  <svg
    viewBox="0 0 360 120"
    fill="none"
    className="w-full max-w-[340px] mx-auto h-auto -mt-3 relative z-10 pointer-events-none select-none"
    aria-hidden="true"
  >
    {/* Creamy pink-cocoa base swirl */}
    <path d="M0 104 Q90 84 180 102 T360 98 L360 120 L0 120 Z" fill="#5a240e" />
    <path d="M0 112 Q100 98 200 110 T360 108 L360 120 L0 120 Z" fill="#7c3818" opacity="0.85" />

    {/* Left: Cute Gingerbread Cookie with pink bow tie */}
    <g transform="translate(22 44) rotate(-8)">
      <circle cx="26" cy="20" r="16" fill="#c27a40" stroke="#7c4218" strokeWidth="2" />
      <rect x="13" y="34" width="26" height="28" rx="11" fill="#c27a40" stroke="#7c4218" strokeWidth="2" />
      <circle cx="20" cy="18" r="2.2" fill="#3d1c06" />
      <circle cx="32" cy="18" r="2.2" fill="#3d1c06" />
      <path d="M20 25 Q26 30 32 25" stroke="#fff7ed" strokeWidth="2.2" strokeLinecap="round" />
      {/* Pink icing bow tie */}
      <path d="M26 36 L17 32 L17 40 Z M26 36 L35 32 L35 40 Z" fill="#f472b6" />
      <circle cx="26" cy="36" r="2.5" fill="#ec4899" />
      <circle cx="26" cy="48" r="2.3" fill="#fff7ed" />
    </g>

    {/* Center-left: Smiling Chocolatier Chef Girl with clipboard */}
    <g transform="translate(88 4)">
      {/* Hair back */}
      <ellipse cx="48" cy="54" rx="28" ry="26" fill="#5c240c" />
      {/* Chef hat with tiny cocoa heart */}
      <path d="M26 28 C20 14, 34 6, 46 12 C56 4, 72 10, 68 26 L64 36 L30 36 Z" fill="#fff7ed" stroke="#e2c8ad" strokeWidth="1.8" />
      <path d="M47 20 C45 17, 41 18, 41 21 C41 24, 47 27, 47 27 C47 27, 53 24, 53 21 C53 18, 49 17, 47 20 Z" fill="#5c240c" />
      {/* Pink ribbon in hair */}
      <path d="M28 38 L18 33 L20 43 Z M28 38 L36 33 L35 43 Z" fill="#f472b6" />
      {/* Face */}
      <ellipse cx="48" cy="54" rx="21" ry="18" fill="#fed7aa" />
      {/* Bangs */}
      <path d="M28 48 C34 36, 48 34, 68 48 C58 43, 46 42, 28 48 Z" fill="#5c240c" />
      {/* Smiling eyes & blush */}
      <path d="M36 53 Q40 48 44 53" stroke="#3d1c06" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M52 53 Q56 48 60 53" stroke="#3d1c06" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="34" cy="58" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.55" />
      <ellipse cx="62" cy="58" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.55" />
      <path d="M43 60 Q48 65 53 60" stroke="#7c2d12" strokeWidth="2.1" strokeLinecap="round" />
      {/* Dress & melted chocolate apron */}
      <path d="M26 106 C28 80, 38 74, 48 74 C58 74, 68 80, 70 106 Z" fill="#f472b6" />
      <path d="M32 78 L64 78 L66 104 Q56 96 48 104 Q40 96 30 104 Z" fill="#5c240c" />
      {/* Chocolate clipboard with gift outline */}
      <g transform="translate(66 56) rotate(8)">
        <rect width="32" height="40" rx="5" fill="#6b3410" stroke="#3d1c06" strokeWidth="2" />
        <rect x="10" y="1" width="12" height="6" rx="2" fill="#f59e0b" />
        <rect x="9" y="16" width="14" height="12" rx="2" stroke="#fde68a" strokeWidth="1.8" />
        <line x1="16" y1="16" x2="16" y2="28" stroke="#fde68a" strokeWidth="1.8" />
        <line x1="9" y1="21" x2="23" y2="21" stroke="#fde68a" strokeWidth="1.8" />
      </g>
    </g>

    {/* Right: Candy cane, Hot cocoa mug with marshmallows & chocolate bar */}
    <g transform="translate(228 38)">
      {/* Candy cane behind mug */}
      <path d="M74 62 L74 20 C74 8, 94 8, 94 20" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
      <path d="M74 56 L74 20 C74 8, 94 8, 94 20" stroke="#ef4444" strokeWidth="9" strokeDasharray="7 8" strokeLinecap="round" />
      {/* Hot cocoa mug */}
      <rect x="14" y="26" width="44" height="38" rx="10" fill="#fde3c4" stroke="#b07549" strokeWidth="2" />
      <path d="M58 34 C68 34, 68 54, 58 54" stroke="#fde3c4" strokeWidth="5.5" strokeLinecap="round" />
      {/* Melted cocoa rim + marshmallows */}
      <path d="M14 31 Q22 39 28 32 Q36 42 44 33 Q52 38 58 31 L58 26 L14 26 Z" fill="#5c240c" />
      <circle cx="27" cy="24" r="5" fill="#ffffff" />
      <circle cx="37" cy="22" r="5.5" fill="#fff7ed" />
      <circle cx="47" cy="24" r="4.8" fill="#ffffff" />
      {/* Little cocoa heart on mug */}
      <path d="M36 45 C34 42, 30 43, 30 46 C30 49, 36 53, 36 53 C36 53, 42 49, 42 46 C42 43, 38 42, 36 45 Z" fill="#6b3410" />
      {/* Chocolate bar + truffle */}
      <rect x="-12" y="48" width="32" height="22" rx="4" fill="#4a1d08" stroke="#7c3818" strokeWidth="1.6" />
      <line x1="4" y1="48" x2="4" y2="70" stroke="#7c3818" strokeWidth="1.5" />
      <line x1="-12" y1="59" x2="20" y2="59" stroke="#7c3818" strokeWidth="1.5" />
      <circle cx="64" cy="62" r="10" fill="#5c240c" stroke="#3d1c06" strokeWidth="1.5" />
      <path d="M56 59 Q64 55 72 59" stroke="#d6a076" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  </svg>
);

/** Funny / Desi Santa bottom vignette: Winking Desi Santa in embroidered kurta with quill & scroll, lantern & snow globe */
const FunnyDesiSceneFooter: React.FC = () => (
  <svg
    viewBox="0 0 360 124"
    fill="none"
    className="w-full max-w-[350px] mx-auto h-auto -mt-2 relative z-10 pointer-events-none select-none"
    aria-hidden="true"
  >
    {/* Wooden workshop desk */}
    <rect x="8" y="96" width="344" height="24" rx="10" fill="#92400e" stroke="#451a03" strokeWidth="2" />
    <line x1="20" y1="104" x2="340" y2="104" stroke="#b45309" strokeWidth="2" opacity="0.65" />

    {/* Left: Warm glowing lantern & mini snow globe */}
    <g transform="translate(22 44)">
      <rect x="6" y="14" width="28" height="36" rx="4" fill="#fef08a" stroke="#451a03" strokeWidth="2.5" />
      <rect x="12" y="20" width="16" height="24" rx="2" fill="#facc15" />
      <path d="M4 14 L20 4 L36 14 Z" fill="#451a03" />
      <rect x="4" y="48" width="32" height="6" rx="2" fill="#451a03" />
    </g>
    <g transform="translate(64 58)">
      <circle cx="20" cy="18" r="17" fill="#e0f2fe" stroke="#bae6fd" strokeWidth="2" />
      <polygon points="15,24 20,10 25,24" fill="#15803d" />
      <circle cx="13" cy="13" r="1.4" fill="#ffffff" />
      <circle cx="27" cy="11" r="1.4" fill="#ffffff" />
      <rect x="8" y="32" width="24" height="8" rx="3" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
    </g>

    {/* Center: Winking Desi Santa in embroidered red kurta & jeweled Santa turban-hat with quill & scroll */}
    <g transform="translate(116 6)">
      {/* Embroidered red kurta shoulders */}
      <path d="M18 92 C22 66, 40 60, 64 60 C88 60, 106 66, 110 92 Z" fill="#b91c1c" />
      {/* Gold embroidery trim */}
      <path d="M36 66 Q44 76 34 86 M92 66 Q84 76 94 86" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="3 4" />
      {/* Face */}
      <ellipse cx="64" cy="44" rx="24" ry="21" fill="#e0a97c" />
      {/* Fluffy beard & curved mustache */}
      <path d="M38 48 C38 72, 50 82, 64 82 C78 82, 90 72, 90 48 C81 55, 72 58, 64 58 C56 58, 47 55, 38 48 Z" fill="#ffffff" />
      <path d="M44 52 Q54 45 64 52 Q74 45 84 52 Q74 59 64 55 Q54 59 44 52 Z" fill="#f8fafc" />
      {/* Red tilak bindi */}
      <circle cx="64" cy="30" r="2.2" fill="#dc2626" />
      {/* Round glasses + winking left eye + bright right eye */}
      <circle cx="53" cy="41" r="6.5" stroke="#451a03" strokeWidth="1.7" fill="#ffffff" fillOpacity="0.2" />
      <circle cx="75" cy="41" r="6.5" stroke="#451a03" strokeWidth="1.7" fill="#ffffff" fillOpacity="0.2" />
      <line x1="59.5" y1="41" x2="68.5" y2="41" stroke="#451a03" strokeWidth="1.7" />
      {/* Winking eye */}
      <path d="M49 41 Q53 37 57 41" stroke="#291711" strokeWidth="2.4" strokeLinecap="round" />
      {/* Open cheerful eye */}
      <circle cx="75" cy="41" r="2.6" fill="#291711" />
      <circle cx="76" cy="40" r="0.9" fill="#ffffff" />
      {/* Cheeky sticking-out tongue */}
      <path d="M58 56 Q64 62 70 56 Z" fill="#7f1d1d" />
      <path d="M62 57 C62 66, 72 67, 72 58 Z" fill="#fb7185" stroke="#be123c" strokeWidth="1.2" />
      {/* Jeweled royal Desi Santa turban-hat */}
      <path d="M36 31 C40 6, 86 4, 96 27 L88 34 L36 31 Z" fill="#b91c1c" />
      <path d="M38 26 Q64 14 92 26" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="5 4" />
      {/* Golden kalgi jewel crest */}
      <circle cx="64" cy="17" r="6" fill="#facc15" stroke="#92400e" strokeWidth="1.5" />
      <circle cx="64" cy="17" r="2.6" fill="#ef4444" />
      <circle cx="98" cy="29" r="7" fill="#ffffff" />

      {/* Checklist parchment scroll on desk */}
      <g transform="translate(36 74)">
        <path d="M4 2 L54 0 L62 36 L10 38 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
        {/* Checked boxes */}
        <path d="M16 11 L20 15 L27 8" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="32" y1="12" x2="48" y2="11" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
        <path d="M18 22 L22 26 L29 19" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="34" y1="23" x2="50" y2="22" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
        <rect x="20" y="29" width="6" height="5" rx="1" stroke="#92400e" strokeWidth="1.4" />
        <line x1="34" y1="32" x2="49" y2="31" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Golden quill feather */}
      <g transform="translate(96 42) rotate(18)">
        <path d="M12 0 C22 12, 20 30, 8 42 C2 32, 4 14, 12 0 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.4" />
        <line x1="12" y1="4" x2="6" y2="48" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>

    {/* Right: Red Santa mug with whipped cream */}
    <g transform="translate(274 58)">
      <rect x="6" y="14" width="38" height="28" rx="8" fill="#dc2626" stroke="#991b1b" strokeWidth="1.8" />
      <path d="M44 20 C52 20, 52 36, 44 36" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" />
      {/* Whipped cream */}
      <path d="M10 15 C12 5, 22 2, 25 8 C30 2, 40 6, 40 15 Z" fill="#fffbeb" />
      {/* Mini Santa face on mug */}
      <circle cx="25" cy="28" r="6" fill="#fed7aa" />
      <path d="M19 29 C19 35, 31 35, 31 29 Z" fill="#ffffff" />
      <circle cx="23" cy="27" r="1" fill="#291711" />
      <circle cx="27" cy="27" r="1" fill="#291711" />
    </g>
  </svg>
);

/**
 * Festive themed waiting view inspired by the Santa, Chocolate Wonderland, and
 * Funny Desi Santa sign artwork. Replaces manual refresh / "Check Again" buttons
 * with a calm, self-updating status plaque.
 */
export const MatchingWaitingView: React.FC<MatchingWaitingViewProps> = React.memo(
  ({ theme, variant }) => {
    const { resolved, reducedMotion, pageVisible } = useAnimationQuality();
    const shouldAnimate = pageVisible && !reducedMotion && resolved !== 'low';
    const copy = VARIANT_COPY[variant];
    const message = copy.body[theme];

    if (theme === 'chocolate') {
      return (
        <div
          role="status"
          aria-live="polite"
          className="relative overflow-hidden rounded-[26px] bg-gradient-to-b from-[#d89fa0] via-[#c78082] to-[#6e341c] pt-7 px-4 sm:px-6 pb-2 shadow-[0_18px_40px_-14px_rgba(61,28,6,0.55)] border-2 border-[#7c3b19]/60"
        >
          {/* Top glossy chocolate drips & colorful sprinkles */}
          <svg
            viewBox="0 0 400 44"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 w-full h-11 pointer-events-none select-none"
            aria-hidden="true"
          >
            <path
              d="M0 0 L400 0 L400 18 C382 20, 378 36, 364 36 C350 36, 348 16, 328 16 C310 16, 304 32, 290 32 C276 32, 272 14, 250 14 C230 14, 224 28, 204 28 C184 28, 178 14, 154 14 C132 14, 126 34, 110 34 C94 34, 90 16, 68 16 C48 16, 42 36, 26 36 C12 36, 8 20, 0 18 Z"
              fill="#5a240e"
            />
            <rect x="24" y="8" width="8" height="3" rx="1.5" transform="rotate(-18 24 8)" fill="#f9a8d4" />
            <rect x="64" y="6" width="8" height="3" rx="1.5" transform="rotate(20 64 6)" fill="#fde68a" />
            <rect x="116" y="10" width="8" height="3" rx="1.5" transform="rotate(-12 116 10)" fill="#ffffff" />
            <rect x="284" y="9" width="8" height="3" rx="1.5" transform="rotate(15 284 9)" fill="#f9a8d4" />
            <rect x="336" y="7" width="8" height="3" rx="1.5" transform="rotate(-22 336 7)" fill="#fde68a" />
            <rect x="372" y="11" width="7" height="3" rx="1.5" transform="rotate(24 372 11)" fill="#ffffff" />
          </svg>

          {/* Pink Bow Crest sitting over the plaque */}
          <div className="relative z-20 flex justify-center -mb-5">
            <PinkCandyBowCrest />
          </div>

          {/* Scalloped Creamy Confectionery Plaque with melted chocolate rim */}
          <div className="relative z-10 mx-auto max-w-md rounded-[30px] border-[4px] border-[#6b3410] bg-gradient-to-b from-[#fff9ee] via-[#ffefd8] to-[#fde3c4] px-5 sm:px-7 pt-8 pb-7 text-center shadow-[0_14px_30px_-10px_rgba(61,28,6,0.45),inset_0_2px_10px_rgba(255,255,255,0.85)]">
            <h2 className="font-display text-2xl sm:text-[27px] font-bold leading-tight text-[#5a240e] text-balance">
              {copy.heading}
            </h2>

            {/* Circular dotted berry/pink ring + chocolate heart + cocoa filigree swirls */}
            <div className="my-5 flex items-center justify-center gap-3 sm:gap-5">
              {/* Left cocoa flourish */}
              <svg viewBox="0 0 64 20" fill="none" className="w-12 sm:w-16 h-5 shrink-0" aria-hidden="true">
                <path
                  d="M60 10 C46 10, 42 4, 30 6 C18 8, 16 16, 8 14 C3 12.5, 4 7, 9 7.5 C12 8, 12 11, 9.5 11.5"
                  stroke="#7c3b19"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 88 88"
                  fill="none"
                  className={`absolute inset-0 w-full h-full ${shouldAnimate ? 'waiting-ring-spin' : ''}`}
                  aria-hidden="true"
                >
                  {SANTA_RING_DOTS.map((dot, idx) => (
                    <circle
                      key={idx}
                      cx={dot.cx}
                      cy={dot.cy}
                      r={dot.r}
                      fill={idx % 2 === 0 ? '#be185d' : '#f472b6'}
                      opacity={dot.opacity}
                    />
                  ))}
                </svg>
                <ChocolateHeartIcon animate={shouldAnimate} />
              </div>

              {/* Right cocoa flourish */}
              <svg viewBox="0 0 64 20" fill="none" className="w-12 sm:w-16 h-5 shrink-0 -scale-x-100" aria-hidden="true">
                <path
                  d="M60 10 C46 10, 42 4, 30 6 C18 8, 16 16, 8 14 C3 12.5, 4 7, 9 7.5 C12 8, 12 11, 9.5 11.5"
                  stroke="#7c3b19"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="text-sm sm:text-[15px] font-semibold leading-relaxed text-[#4e210e] max-w-xs mx-auto text-balance">
              {message}
            </p>
          </div>

          <ChocolateSceneFooter />
        </div>
      );
    }

    if (theme === 'funny') {
      return (
        <div
          role="status"
          aria-live="polite"
          className="relative overflow-hidden rounded-[26px] bg-gradient-to-b from-[#5a1d14] via-[#7f2b14] to-[#3b150c] pt-5 px-4 sm:px-6 pb-2 shadow-[0_18px_40px_-14px_rgba(59,21,12,0.6)] border-2 border-amber-500/70"
        >
          {/* Warm overhead workshop fairy lights */}
          <svg
            viewBox="0 0 400 32"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 w-full h-8 pointer-events-none select-none"
            aria-hidden="true"
          >
            <path d="M0 6 Q100 22 200 10 T400 8" stroke="#451a03" strokeWidth="1.8" fill="none" />
            <circle cx="48" cy="13" r="4" fill="#fde047" />
            <circle cx="112" cy="17" r="4" fill="#fb923c" />
            <circle cx="180" cy="12" r="4" fill="#fef08a" />
            <circle cx="256" cy="16" r="4" fill="#fde047" />
            <circle cx="332" cy="13" r="4" fill="#fb923c" />
          </svg>

          {/* Top Ribbon & Twin Golden Bells Crest */}
          <div className="relative z-20 flex justify-center -mb-6">
            <RibbonBellsCrest withHolly={false} />
          </div>

          {/* Carved Snow-Dusted Wooden Plaque */}
          <div className="relative z-10 mx-auto max-w-md rounded-[28px] border-[5px] border-[#9a4b1f] bg-gradient-to-b from-[#fff7e0] via-[#fdeac2] to-[#f8d79c] px-5 sm:px-7 pt-9 pb-6 text-center shadow-[0_14px_30px_-10px_rgba(45,12,6,0.55),inset_0_2px_10px_rgba(255,255,255,0.8)]">
            {/* Fluffy corner snow tufts */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-5 w-16 h-4 rounded-full bg-gradient-to-b from-white to-sky-100 shadow-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 right-5 w-16 h-4 rounded-full bg-gradient-to-b from-white to-sky-100 shadow-sm"
            />

            {/* Heading with yellow comic burst rays */}
            <div className="flex items-center justify-center gap-2">
              <svg viewBox="0 0 24 28" fill="none" className="w-5 h-6 shrink-0" aria-hidden="true">
                <line x1="20" y1="6" x2="6" y2="2" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="20" y1="14" x2="4" y2="14" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="20" y1="22" x2="7" y2="26" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
              </svg>
              <h2 className="font-display text-2xl sm:text-[27px] font-bold leading-tight text-[#7f1019] text-balance">
                {copy.heading}
              </h2>
              <svg viewBox="0 0 24 28" fill="none" className="w-5 h-6 shrink-0 -scale-x-100" aria-hidden="true">
                <line x1="20" y1="6" x2="6" y2="2" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="20" y1="14" x2="4" y2="14" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="20" y1="22" x2="7" y2="26" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Glowing Golden Halo Progress Ring + Bouncing Red Gift Box */}
            <div className="my-4 flex items-center justify-center">
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-b from-[#fffbeb] to-[#fef08a]/70 shadow-[0_0_24px_rgba(250,204,21,0.55)] flex items-center justify-center">
                <svg
                  viewBox="0 0 96 96"
                  fill="none"
                  className={`absolute inset-0 w-full h-full ${shouldAnimate ? 'waiting-ring-spin' : ''}`}
                  aria-hidden="true"
                >
                  <circle cx="48" cy="48" r="40" stroke="#fcd34d" strokeWidth="6" opacity="0.55" />
                  <path
                    d="M48 8 A40 40 0 0 1 86 36"
                    stroke="#dc2626"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <circle cx="48" cy="8" r="2.2" fill="#fef08a" />
                </svg>
                <GiftBoxIcon animate={shouldAnimate} />
              </div>
            </div>

            {/* Warm Glowing Twin-Star Ribbon Banner */}
            <div className="mx-auto max-w-sm rounded-2xl border-2 border-[#f8a98e] bg-gradient-to-r from-[#ffd8ca] via-[#fff2e8] to-[#ffd8ca] px-4 py-2.5 shadow-[0_6px_16px_-6px_rgba(127,16,25,0.28)] flex items-center justify-center gap-2">
              <span aria-hidden="true" className="text-amber-500 text-base leading-none shrink-0">★</span>
              <p className="text-sm sm:text-[15px] font-bold leading-snug text-[#5c1218] text-balance">
                {message}
              </p>
              <span aria-hidden="true" className="text-amber-500 text-base leading-none shrink-0">★</span>
            </div>
          </div>

          <FunnyDesiSceneFooter />
        </div>
      );
    }

    // Default: Santa's Snowy Christmas theme
    return (
      <div
        role="status"
        aria-live="polite"
        className="relative overflow-hidden rounded-[26px] bg-gradient-to-b from-[#132048] via-[#1d346b] to-[#2e5296] pt-5 px-4 sm:px-6 pb-2 shadow-[0_18px_40px_-14px_rgba(19,32,72,0.55)] border-2 border-sky-200/40"
      >
        {/* Subtle snowy night stars & bokeh */}
        <svg
          viewBox="0 0 400 180"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-65"
          aria-hidden="true"
        >
          <circle cx="34" cy="28" r="2.2" fill="#ffffff" opacity="0.8" />
          <circle cx="84" cy="18" r="1.6" fill="#bae6fd" opacity="0.7" />
          <circle cx="320" cy="24" r="2.2" fill="#ffffff" opacity="0.8" />
          <circle cx="368" cy="42" r="1.8" fill="#fde68a" opacity="0.8" />
          <circle cx="24" cy="96" r="2" fill="#e0f2fe" opacity="0.55" />
          <circle cx="378" cy="108" r="2.4" fill="#e0f2fe" opacity="0.55" />
        </svg>

        {/* Red Ribbon Bow + Twin Golden Bells + Holly Crest */}
        <div className="relative z-20 flex justify-center -mb-6">
          <RibbonBellsCrest withHolly />
        </div>

        {/* Snow-Capped Crimson-Framed Cream Parchment Sign */}
        <div className="relative z-10 mx-auto max-w-md rounded-[30px] border-[5px] border-[#b91c1c] bg-gradient-to-b from-[#fff9ed] via-[#fdf0d7] to-[#f8e1be] px-5 sm:px-7 pt-9 pb-7 text-center shadow-[0_16px_34px_-10px_rgba(15,23,42,0.55),inset_0_0_0_2px_rgba(253,230,138,0.65)]">
          {/* Fluffy top snow caps */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-5 w-16 h-4 rounded-full bg-gradient-to-b from-white to-sky-100 shadow-sm"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 right-5 w-16 h-4 rounded-full bg-gradient-to-b from-white to-sky-100 shadow-sm"
          />
          {/* Warm fairy light bulbs along the wooden sign rim */}
          <span aria-hidden="true" className="pointer-events-none absolute top-10 -left-1.5 w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_3px_rgba(253,224,71,0.9)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-12 -left-1.5 w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_3px_rgba(253,224,71,0.9)]" />
          <span aria-hidden="true" className="pointer-events-none absolute top-10 -right-1.5 w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_3px_rgba(253,224,71,0.9)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-12 -right-1.5 w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_3px_rgba(253,224,71,0.9)]" />

          <h2 className="font-display text-2xl sm:text-[27px] font-bold leading-tight text-[#b91c1c] text-balance drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
            {copy.heading}
          </h2>

          {/* Animated Circular Dotted Ring + Red Gift Box */}
          <div className="my-5 flex items-center justify-center">
            <div className="relative w-22 h-22 flex items-center justify-center">
              <svg
                viewBox="0 0 88 88"
                fill="none"
                className={`absolute inset-0 w-full h-full ${shouldAnimate ? 'waiting-ring-spin' : ''}`}
                aria-hidden="true"
              >
                {SANTA_RING_DOTS.map((dot, idx) => (
                  <circle
                    key={idx}
                    cx={dot.cx}
                    cy={dot.cy}
                    r={dot.r}
                    fill={idx > 7 ? '#dc2626' : '#f43f5e'}
                    opacity={dot.opacity}
                  />
                ))}
              </svg>
              <GiftBoxIcon animate={shouldAnimate} />
            </div>
          </div>

          {/* Hairline Divider with Centered Crimson Heart */}
          <div className="my-3 flex items-center justify-center gap-3 max-w-[200px] mx-auto" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#b91c1c]/45 to-[#b91c1c]/70" />
            <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5 shrink-0">
              <path
                d="M10 17 C10 17, 2.5 12.2, 2.5 7.2 C2.5 4.7, 4.5 3, 6.8 3 C8.2 3, 9.4 3.8, 10 4.9 C10.6 3.8, 11.8 3, 13.2 3 C15.5 3, 17.5 4.7, 17.5 7.2 C17.5 12.2, 10 17, 10 17 Z"
                fill="#dc2626"
              />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#b91c1c]/45 to-[#b91c1c]/70" />
          </div>

          <p className="text-sm sm:text-[15px] font-semibold leading-relaxed text-[#451a12] max-w-xs mx-auto text-balance">
            {message}
          </p>

          {/* Small holly sprig tucked on bottom-right corner */}
          <svg
            viewBox="0 0 44 28"
            fill="none"
            className="pointer-events-none absolute -bottom-2 right-3 w-11 h-7"
            aria-hidden="true"
          >
            <path d="M22 14 C12 8, 4 12, 2 20 C10 22, 18 20, 22 14 Z" fill="#15803d" />
            <path d="M22 14 C32 6, 40 10, 42 18 C34 20, 26 19, 22 14 Z" fill="#166534" />
            <circle cx="20" cy="16" r="3" fill="#dc2626" />
            <circle cx="25" cy="17" r="3" fill="#ef4444" />
            <circle cx="22.5" cy="13" r="2.7" fill="#dc2626" />
          </svg>
        </div>

        <SantaSceneFooter />
      </div>
    );
  },
);

MatchingWaitingView.displayName = 'MatchingWaitingView';
