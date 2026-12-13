import React from 'react';
import { WorkshopFeatureId } from '../../types/secretSanta';

interface WorkshopFeatureIconProps {
  id: WorkshopFeatureId;
  emoji?: string;
  sizeClass?: string;
}

/**
 * Rich festive vector illustrations for all 14 Santa's Workshop tiles,
 * shared across both Mobile 2-column cards and Desktop Workshop cards.
 */
export const WorkshopFeatureIcon: React.FC<WorkshopFeatureIconProps> = React.memo(
  ({ id, emoji, sizeClass = 'w-14 h-14' }) => {
    const instanceId = React.useId();
    const svgId = (name: string) => `${instanceId}-${name}`;
    const cls = `${sizeClass} shrink-0 drop-shadow-[0_4px_6px_rgba(45,18,12,0.18)]`;

    switch (id) {
      case 'guess-santa':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-gs-hat")}  x1="14" y1="8" x2="46" y2="28" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f43f5e" />
                <stop offset="1" stopColor="#b91c1c" />
              </linearGradient>
              <linearGradient id={svgId("wfi-gs-beard")}  x1="30" y1="36" x2="30" y2="62" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffffff" />
                <stop offset="1" stopColor="#e2e8f0" />
              </linearGradient>
            </defs>
            {/* Fluffy beard */}
            <path
              d="M11 39 C11 55, 20 63, 30 63 C40 63, 49 55, 49 39 C43 44, 37 47, 30 47 C23 47, 17 44, 11 39 Z"
              fill={`url(#${svgId("wfi-gs-beard")})`}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            {/* Face */}
            <ellipse cx="30" cy="36" rx="16.5" ry="14.5" fill="#fed7aa" />
            <ellipse cx="18.5" cy="40" rx="3.4" ry="2.1" fill="#fb7185" opacity="0.5" />
            <ellipse cx="41.5" cy="40" rx="3.4" ry="2.1" fill="#fb7185" opacity="0.5" />
            {/* Mustache */}
            <path d="M16 44 C19 39, 27 40, 30 43 C33 40, 41 39, 44 44 C41 48, 34 48, 30 45 C26 48, 19 48, 16 44 Z" fill="#ffffff" />
            <circle cx="30" cy="41.5" r="3.4" fill="#f87171" />
            {/* Cool black sunglasses */}
            <rect x="15.5" y="30" width="13" height="9" rx="3.5" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
            <rect x="31.5" y="30" width="13" height="9" rx="3.5" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
            <line x1="28.5" y1="33.5" x2="31.5" y2="33.5" stroke="#0f172a" strokeWidth="2.4" />
            <path d="M18 32.5 L21.5 36.5" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M34 32.5 L37.5 36.5" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
            {/* Santa hat & pom-pom */}
            <path d="M12 27 C17 10, 42 10, 48 26 Z" fill={`url(#${svgId("wfi-gs-hat")})`} />
            <path d="M11 26 C8 30, 8 36, 11 38" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="10" cy="39" r="4.2" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
            <rect x="11" y="22.5" width="38" height="7.5" rx="3.8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
            {/* Glossy Red Question Mark */}
            <path
              d="M52 14.5 C52 11, 55 9, 58.5 9 C62 9, 64.5 11.2, 64.5 14.3 C64.5 17.1, 62.4 18.4, 60.4 19.6 C59 20.5, 58.5 21.5, 58.5 23.2"
              stroke="#dc2626"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="58.5" cy="28.5" r="2.5" fill="#dc2626" />
          </svg>
        );

      case 'mailbox-outgoing':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-mo-box")}  x1="12" y1="20" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ef4444" />
                <stop offset="1" stopColor="#991b1b" />
              </linearGradient>
              <linearGradient id={svgId("wfi-mo-env")}  x1="34" y1="27" x2="56" y2="44" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fef08a" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Snow mound & wooden post */}
            <ellipse cx="32" cy="59" rx="18" ry="5" fill="#e0f2fe" />
            <ellipse cx="32" cy="58" rx="14" ry="3.5" fill="#ffffff" />
            <rect x="28" y="45" width="8" height="14" rx="2" fill="#92400e" stroke="#78350f" strokeWidth="1.4" />
            {/* Red mailbox body */}
            <path d="M12 31 C12 20, 21 16, 33 16 L43 16 C49 16, 52 21, 52 28 L52 46 L12 46 Z" fill={`url(#${svgId("wfi-mo-box")})`} stroke="#7f1d1d" strokeWidth="1.6" />
            {/* Open front slot */}
            <path d="M35 24 C35 20, 48 20, 48 25 L48 45 L35 45 Z" fill="#450a0a" />
            {/* Snow cap on roof */}
            <path d="M10 26 C12 16, 23 13, 35 14 C44 14, 51 17, 53 23 C48 24, 43 21, 36 23 C28 25, 22 21, 16 25 C13 27, 10 27, 10 26 Z" fill="#ffffff" stroke="#dbeafe" strokeWidth="1.2" />
            {/* Glowing golden envelope popping out */}
            <g transform="rotate(-7 46 35)">
              <rect x="34" y="28" width="23" height="15.5" rx="2.5" fill={`url(#${svgId("wfi-mo-env")})`} stroke="#b45309" strokeWidth="1.5" />
              <path d="M35 29.5 L45.5 37.5 L56 29.5" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {/* 3 golden outgoing sparkle rays */}
            <path d="M54 14 L58 9" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M58 20 L64 17" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M59 26 L64 26" stroke="#facc15" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        );

      case 'mailbox-incoming':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-mi-box")}  x1="14" y1="18" x2="50" y2="47" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ef4444" />
                <stop offset="1" stopColor="#991b1b" />
              </linearGradient>
            </defs>
            {/* Snow mound & wooden post */}
            <ellipse cx="33" cy="59" rx="20" ry="5.5" fill="#e0f2fe" />
            <ellipse cx="33" cy="58" rx="16" ry="3.8" fill="#ffffff" />
            <rect x="29" y="45" width="8" height="14" rx="2" fill="#92400e" stroke="#78350f" strokeWidth="1.4" />
            {/* Mailbox body */}
            <path d="M14 30 C14 19, 23 16, 35 16 L44 16 C50 16, 53 21, 53 28 L53 46 L14 46 Z" fill={`url(#${svgId("wfi-mi-box")})`} stroke="#7f1d1d" strokeWidth="1.6" />
            {/* Front panel with white letter slot */}
            <rect x="24" y="29" width="18" height="12" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.3" />
            <path d="M25 30 L33 36.5 L41 30" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Snow cap */}
            <path d="M12 25 C15 15, 26 12, 37 13 C45 14, 52 17, 54 23 C49 24, 44 21, 38 23 C30 25, 23 21, 18 25 C15 27, 12 26, 12 25 Z" fill="#ffffff" stroke="#dbeafe" strokeWidth="1.2" />
            {/* Raised golden flag on the right */}
            <path d="M51 34 L51 13 L61 13 L61 20 L54 20 L54 34 Z" fill="#facc15" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="52.5" cy="34" r="2.2" fill="#b45309" />
            {/* Holly leaves & berries on snow base */}
            <path d="M12 52 C15 47, 21 48, 23 53 C18 55, 14 54, 12 52 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1" />
            <path d="M17 57 C19 52, 26 52, 28 56 C23 59, 19 59, 17 57 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
            <circle cx="22.5" cy="53.5" r="2.2" fill="#dc2626" />
            <circle cx="25.5" cy="55.5" r="2" fill="#ef4444" />
          </svg>
        );

      case 'delivery-outgoing':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-sl-body")}  x1="12" y1="36" x2="52" y2="54" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ef4444" />
                <stop offset="1" stopColor="#991b1b" />
              </linearGradient>
              <linearGradient id={svgId("wfi-sl-gift")}  x1="18" y1="22" x2="36" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a855f7" />
                <stop offset="1" stopColor="#6b21a8" />
              </linearGradient>
            </defs>
            {/* Snow drift */}
            <ellipse cx="34" cy="59" rx="23" ry="5" fill="#e0f2fe" />
            <ellipse cx="34" cy="58" rx="19" ry="3.5" fill="#ffffff" />
            {/* Dashed GPS route + red location pin */}
            <path d="M44 33 C52 34, 58 29, 55 24" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
            <path d="M51 9 C46.5 9, 43 12.5, 43 17 C43 22.2, 51 28, 51 28 C51 28, 59 22.2, 59 17 C59 12.5, 55.5 9, 51 9 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
            <circle cx="51" cy="16.5" r="3" fill="#ffffff" />
            {/* Purple gift & small red gift inside sleigh */}
            <rect x="17" y="24" width="20" height="17" rx="3" fill={`url(#${svgId("wfi-sl-gift")})`} stroke="#581c87" strokeWidth="1.4" />
            <rect x="25" y="24" width="4" height="17" fill="#facc15" />
            <rect x="17" y="30.5" width="20" height="3.5" fill="#facc15" />
            <path d="M27 24 C23 19, 19 20, 21 23 C22 24.5, 24.5 24.5, 27 24 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.1" />
            <path d="M27 24 C31 19, 35 20, 33 23 C32 24.5, 29.5 24.5, 27 24 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.1" />
            <rect x="35" y="31" width="11" height="10" rx="2" fill="#f97316" stroke="#9a3412" strokeWidth="1.2" />
            {/* Curved Santa sleigh body */}
            <path d="M10 34 C12 45, 20 50, 34 50 L49 50 C54 50, 56 44, 53 40 C50 38, 46 41, 41 41 L23 41 C18 41, 15 35, 10 34 Z" fill={`url(#${svgId("wfi-sl-body")})`} stroke="#7f1d1d" strokeWidth="1.6" />
            {/* Gold runners */}
            <path d="M13 55 L52 55 C57 55, 59 51, 56 48" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="21" y1="50" x2="21" y2="55" stroke="#d97706" strokeWidth="2.4" />
            <line x1="43" y1="50" x2="43" y2="55" stroke="#d97706" strokeWidth="2.4" />
          </svg>
        );

      case 'delivery-incoming':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-dt-gift")}  x1="22" y1="12" x2="46" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fde047" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id={svgId("wfi-dt-truck")}  x1="16" y1="30" x2="58" y2="52" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ef4444" />
                <stop offset="1" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            {/* Snow road */}
            <ellipse cx="38" cy="58" rx="22" ry="4.5" fill="#e0f2fe" />
            <ellipse cx="38" cy="57" rx="18" ry="3" fill="#ffffff" />
            {/* Speed lines */}
            <line x1="6" y1="36" x2="14" y2="36" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="4" y1="42" x2="12" y2="42" stroke="#facc15" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="8" y1="48" x2="14" y2="48" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
            {/* Big golden gift box on roof */}
            <rect x="21" y="16" width="24" height="17" rx="3" fill={`url(#${svgId("wfi-dt-gift")})`} stroke="#b45309" strokeWidth="1.5" />
            <rect x="30.5" y="16" width="5" height="17" fill="#dc2626" />
            <rect x="21" y="22.5" width="24" height="4" fill="#dc2626" />
            <path d="M33 16 C28 10, 22 11, 24 15 C25.5 16.8, 29 16.8, 33 16 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
            <path d="M33 16 C38 10, 44 11, 42 15 C40.5 16.8, 37 16.8, 33 16 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
            {/* Red delivery van body + cab */}
            <rect x="17" y="32" width="29" height="20" rx="4" fill={`url(#${svgId("wfi-dt-truck")})`} stroke="#7f1d1d" strokeWidth="1.6" />
            <path d="M45 36 L55 36 C58 36, 60 39, 60 43 L60 52 L45 52 Z" fill={`url(#${svgId("wfi-dt-truck")})`} stroke="#7f1d1d" strokeWidth="1.6" />
            {/* Cab windshield */}
            <path d="M47 38.5 L54 38.5 C56 38.5, 57.5 40.5, 57.5 43 L47 43 Z" fill="#bae6fd" stroke="#7f1d1d" strokeWidth="1.2" />
            {/* Mini Santa face decal on side door */}
            <circle cx="31.5" cy="42" r="5.5" fill="#fed7aa" />
            <path d="M26 42 C26 46.5, 28.5 48.5, 31.5 48.5 C34.5 48.5, 37 46.5, 37 42 Z" fill="#ffffff" />
            <path d="M26.5 40 C28 35.5, 35 35.5, 36.5 40 Z" fill="#dc2626" />
            <circle cx="30" cy="41.5" r="0.9" fill="#1e293b" />
            <circle cx="33" cy="41.5" r="0.9" fill="#1e293b" />
            {/* Wheels */}
            <circle cx="26" cy="53" r="5" fill="#1e293b" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="26" cy="53" r="2" fill="#cbd5e1" />
            <circle cx="52" cy="53" r="5" fill="#1e293b" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="52" cy="53" r="2" fill="#cbd5e1" />
          </svg>
        );

      case 'thank-you-received':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-tyr-env")}  x1="12" y1="18" x2="58" y2="50" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fffbeb" />
                <stop offset="1" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            {/* Tilted warm cream envelope */}
            <g transform="rotate(-7 34 34)">
              <rect x="10" y="19" width="48" height="32" rx="5" fill={`url(#${svgId("wfi-tyr-env")})`} stroke="#d97706" strokeWidth="1.8" />
              <path d="M11 21 L34 38 L57 21" stroke="#d97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 49 L27 36 M56 49 L41 36" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
              {/* Glossy Red Heart Seal */}
              <path
                d="M34 44 C34 44, 25 38.2, 25 32.8 C25 29.8, 27.3 27.6, 30 27.6 C31.9 27.6, 33.2 28.6, 34 30 C34.8 28.6, 36.1 27.6, 38 27.6 C40.7 27.6, 43 29.8, 43 32.8 C43 38.2, 34 44, 34 44 Z"
                fill="#e11d48"
                stroke="#9f1239"
                strokeWidth="1.4"
              />
              <circle cx="29.5" cy="31.5" r="1.4" fill="#fecdd3" />
            </g>
            {/* Holly sprig & red berries on bottom-left */}
            <path d="M8 46 C12 41, 19 42, 21 48 C16 50, 11 49, 8 46 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
            <path d="M15 54 C18 48, 26 48, 29 53 C24 57, 18 57, 15 54 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.2" />
            <circle cx="19.5" cy="49.5" r="2.8" fill="#dc2626" stroke="#991b1b" strokeWidth="0.9" />
            <circle cx="23.5" cy="51.5" r="2.5" fill="#ef4444" stroke="#991b1b" strokeWidth="0.9" />
            <circle cx="16.5" cy="52" r="2.2" fill="#b91c1c" />
          </svg>
        );

      case 'thank-you':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-ty-card")}  x1="18" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fffbeb" />
                <stop offset="1" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            {/* Snow base */}
            <ellipse cx="34" cy="58" rx="22" ry="4.5" fill="#e0f2fe" />
            <ellipse cx="34" cy="57" rx="18" ry="3" fill="#ffffff" />
            {/* Back fold of standing card */}
            <path d="M17 15 L10 53 L23 53 L24 16 Z" fill="#d97706" stroke="#92400e" strokeWidth="1.4" strokeLinejoin="round" />
            {/* Front standing greeting card */}
            <path d="M17 14 L50 11 L57 52 L22 55 Z" fill={`url(#${svgId("wfi-ty-card")})`} stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round" />
            <text x="36" y="27" textAnchor="middle" fill="#78350f" fontSize="9.5" fontWeight="800" fontFamily="serif" fontStyle="italic">
              Thank
            </text>
            <text x="37.5" y="37" textAnchor="middle" fill="#78350f" fontSize="9.5" fontWeight="800" fontFamily="serif" fontStyle="italic">
              You
            </text>
            {/* Red heart on card */}
            <path
              d="M38 48.5 C38 48.5, 32.5 45, 32.5 41.8 C32.5 40, 33.9 38.8, 35.5 38.8 C36.6 38.8, 37.5 39.4, 38 40.3 C38.5 39.4, 39.4 38.8, 40.5 38.8 C42.1 38.8, 43.5 40, 43.5 41.8 C43.5 45, 38 48.5, 38 48.5 Z"
              fill="#e11d48"
            />
            {/* Bottom holly decorations */}
            <path d="M17 53 C20 48, 26 48, 28 53 C24 56, 20 56, 17 53 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1" />
            <circle cx="25.5" cy="53.5" r="2.2" fill="#dc2626" />
            <circle cx="28.5" cy="55" r="2" fill="#ef4444" />
            <path d="M48 47 C51 42, 57 42, 59 47 C55 50, 51 50, 48 47 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
            <circle cx="52.5" cy="48.5" r="2" fill="#dc2626" />
          </svg>
        );

      case 'dislikes':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-dl-gift")}  x1="20" y1="22" x2="48" y2="50" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fde047" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id={svgId("wfi-dl-ring")}  x1="12" y1="12" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f43f5e" />
                <stop offset="1" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            {/* Golden gift box inside */}
            <rect x="20" y="29" width="28" height="22" rx="3.5" fill={`url(#${svgId("wfi-dl-gift")})`} stroke="#b45309" strokeWidth="1.5" />
            <rect x="18" y="23" width="32" height="7" rx="2.5" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
            <rect x="31" y="23" width="6" height="28" fill="#dc2626" />
            <rect x="20" y="38" width="28" height="4.5" fill="#dc2626" />
            <path d="M34 23 C29 17, 23 18, 25 22 C26.5 23.5, 30 23.5, 34 23 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
            <path d="M34 23 C39 17, 45 18, 43 22 C41.5 23.5, 38 23.5, 34 23 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
            {/* Glossy red prohibition circle & diagonal slash */}
            <circle cx="34" cy="35" r="24" stroke={`url(#${svgId("wfi-dl-ring")})`} strokeWidth="6" />
            <line x1="18" y1="51" x2="50" y2="19" stroke={`url(#${svgId("wfi-dl-ring")})`} strokeWidth="6" strokeLinecap="round" />
            <circle cx="34" cy="35" r="24" stroke="#fecdd3" strokeOpacity="0.45" strokeWidth="1.2" />
          </svg>
        );

      case 'naughty-nice':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-nn-board")}  x1="16" y1="14" x2="54" y2="60" gradientUnits="userSpaceOnUse">
                <stop stopColor="#c26a27" />
                <stop offset="1" stopColor="#78350f" />
              </linearGradient>
            </defs>
            {/* Wooden clipboard tilted slightly */}
            <g transform="rotate(6 36 38)">
              <rect x="17" y="15" width="38" height="46" rx="6" fill={`url(#${svgId("wfi-nn-board")})`} stroke="#451a03" strokeWidth="1.8" />
              <rect x="22" y="21" width="28" height="35" rx="3" fill="#fffbeb" stroke="#e2e8f0" strokeWidth="1.2" />
              {/* Gold clip */}
              <rect x="29" y="12" width="14" height="7" rx="3" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
              {/* Row 1: Green check box */}
              <rect x="25.5" y="26.5" width="9.5" height="9.5" rx="2.2" fill="#22c55e" stroke="#15803d" strokeWidth="1.2" />
              <path d="M27.8 31.3 L29.7 33.2 L33.2 29.2" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="38" y1="29.5" x2="46.5" y2="29.5" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="38" y1="33.8" x2="44.5" y2="33.8" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
              {/* Row 2: Red X box */}
              <rect x="25.5" y="40.5" width="9.5" height="9.5" rx="2.2" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.2" />
              <path d="M28 43 L32.5 47.5 M32.5 43 L28 47.5" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
              <line x1="38" y1="43.5" x2="46.5" y2="43.5" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="38" y1="47.8" x2="43.5" y2="47.8" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            {/* Santa hat draped on top-left corner */}
            <path d="M11 26 C11 12, 27 7, 36 16 L24 26 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1.4" />
            <rect x="10" y="21" width="24" height="6.5" rx="3.2" transform="rotate(-24 22 24)" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.1" />
            <circle cx="10.5" cy="27.5" r="4.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.1" />
          </svg>
        );

      case 'gingerbread':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <circle cx="34" cy="19" r="12.5" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <path d="M17 34 C12 33, 10 39, 15 41 L23 41 L21 57 C20 61, 27 62, 29 57 L34 47 L39 57 C41 62, 48 61, 47 57 L45 41 L53 41 C58 39, 56 33, 51 34 L43 34 C43 30, 25 30, 25 34 Z" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <circle cx="29.5" cy="17.5" r="2.1" fill="#fff7ed" />
            <circle cx="38.5" cy="17.5" r="2.1" fill="#fff7ed" />
            <path d="M29 23.5 Q34 27.5 39 23.5" stroke="#fff7ed" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M34 32 L28 29 L28 35 Z M34 32 L40 29 L40 35 Z" fill="#dc2626" />
            <circle cx="34" cy="40" r="2.4" fill="#facc15" />
            <circle cx="34" cy="46.5" r="2.4" fill="#22c55e" />
          </svg>
        );

      case 'snow-globe':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <defs>
              <linearGradient id={svgId("wfi-sg-sky")}  x1="34" y1="6" x2="34" y2="52" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#c084fc" />
              </linearGradient>
            </defs>
            <circle cx="34" cy="30" r="23" fill={`url(#${svgId("wfi-sg-sky")})`} stroke="#e0f2fe" strokeWidth="2.5" />
            <path d="M15 42 Q34 36 53 42 C49 49, 19 49, 15 42 Z" fill="#ffffff" />
            <rect x="26" y="29" width="16" height="12" rx="2" fill="#92400e" />
            <path d="M23 31 L34 20 L45 31 Z" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
            <rect x="31.5" y="33" width="5" height="6" rx="1" fill="#fde047" />
            <circle cx="22" cy="19" r="1.7" fill="#ffffff" />
            <circle cx="46" cy="17" r="1.7" fill="#ffffff" />
            <circle cx="38" cy="14" r="1.5" fill="#fde047" />
            <rect x="17" y="49" width="34" height="11" rx="4.5" fill="#dc2626" stroke="#991b1b" strokeWidth="1.8" />
            <rect x="20" y="53" width="28" height="2.8" rx="1" fill="#facc15" />
          </svg>
        );

      case 'wheel':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <circle cx="34" cy="32" r="23" fill="#fef08a" stroke="#b45309" strokeWidth="3.5" />
            <path d="M34 32 L34 9 A23 23 0 0 1 54 20.5 Z" fill="#ef4444" />
            <path d="M34 32 L54 20.5 A23 23 0 0 1 54 43.5 Z" fill="#a855f7" />
            <path d="M34 32 L54 43.5 A23 23 0 0 1 34 55 Z" fill="#3b82f6" />
            <path d="M34 32 L34 55 A23 23 0 0 1 14 43.5 Z" fill="#22c55e" />
            <path d="M34 32 L14 43.5 A23 23 0 0 1 14 20.5 Z" fill="#f97316" />
            <path d="M34 32 L14 20.5 A23 23 0 0 1 34 9 Z" fill="#ec4899" />
            <circle cx="34" cy="32" r="7.5" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <path d="M23 58 H45 L41 51 H27 Z" fill="#92400e" />
            <polygon points="34,4 30,12 38,12" fill="#dc2626" stroke="#ffffff" strokeWidth="1.3" />
          </svg>
        );

      case 'advent':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <rect x="12" y="27" width="44" height="32" rx="6" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            <rect x="9" y="18" width="50" height="10.5" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <rect x="30" y="18" width="8" height="41" fill="#facc15" />
            <rect x="12" y="38" width="44" height="6.5" fill="#facc15" />
            <path d="M34 18 C27 8, 18 10, 21 16 C23 19, 28 19, 34 18 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
            <path d="M34 18 C41 8, 50 10, 47 16 C45 19, 40 19, 34 18 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
            <circle cx="34" cy="18" r="3.2" fill="#eab308" />
          </svg>
        );

      case 'hidden-elf':
        return (
          <svg viewBox="0 0 68 68" fill="none" className={cls} aria-hidden="true">
            <path d="M17 61 C19 46, 25 42, 34 42 C43 42, 49 46, 51 61 Z" fill="#16a34a" />
            <ellipse cx="34" cy="34" rx="14.5" ry="13.5" fill="#fed7aa" />
            <path d="M18 32 L13 29 L17 37 Z M50 32 L55 29 L51 37 Z" fill="#fed7aa" />
            <circle cx="29" cy="33" r="2.1" fill="#291711" />
            <circle cx="39" cy="33" r="2.1" fill="#291711" />
            <path d="M30 39 Q34 43 38 39" stroke="#9a3412" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M19 25 C23 9, 44 9, 49 24 L19 25 Z" fill="#16a34a" stroke="#15803d" strokeWidth="1.6" />
            <path d="M19 25 L49 24" stroke="#dc2626" strokeWidth="5.2" strokeLinecap="round" />
            <circle cx="50" cy="13" r="3.6" fill="#facc15" />
            {/* Magnifying glass */}
            <circle cx="52" cy="42" r="8.5" fill="#e0f2fe" stroke="#b45309" strokeWidth="2.6" />
            <line x1="46.5" y1="48.5" x2="41" y2="56" stroke="#78350f" strokeWidth="3.4" strokeLinecap="round" />
          </svg>
        );

      default:
        return (
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-100 to-amber-100 border border-amber-200/80 flex items-center justify-center text-2xl shrink-0">
            {emoji || '🎁'}
          </div>
        );
    }
  },
);

WorkshopFeatureIcon.displayName = 'WorkshopFeatureIcon';
