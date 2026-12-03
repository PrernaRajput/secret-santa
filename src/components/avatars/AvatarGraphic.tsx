import React, {useId} from 'react';
import {AvatarMascot} from './parts/AvatarMascot';
import {getAvatarById} from '../../data/avatars';

interface AvatarGraphicProps {
  avatarId: string;
  size?: number;
  className?: string;
  hasGoldenCrown?: boolean;
}

// Mix the existing identity colors into a consistent, softly lit material palette.
const tint = (hex: string, amount: number) => {
  const value = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const mix = (shift: number) => Math.round(((value >> shift) & 255) * (1 - Math.abs(amount)) + target * Math.abs(amount));
  return `rgb(${mix(16)}, ${mix(8)}, ${mix(0)})`;
};
const FACE = 'M25 57 C23 37 39 26 59 27 C80 25 97 38 95 58 C102 65 104 76 96 85 C88 96 73 101 58 100 C42 101 26 94 21 83 C16 73 19 65 25 57Z';
const LOCK = 'M25 47 C18 38 22 26 32 24 C27 15 39 9 46 16 C49 6 63 8 66 17 C78 7 90 17 88 25 C102 25 103 39 94 47 C84 49 78 43 77 35 C71 45 58 48 48 43 C43 51 32 53 25 47Z';

/** Sculpted SVG portraits: no raster assets, filters, or continuous animation. */
export const AvatarGraphic: React.FC<AvatarGraphicProps> = React.memo(({
  avatarId, size = 76, className = '', hasGoldenCrown = false,
}) => {
  const av = getAvatarById(avatarId);
  const uid = `portrait-${useId()}`;
  const paint = (name: string) => `url(#${uid}-${name})`;
  const ginger = av.hatStyle === 'gingerbread';
  const hijab = av.hatStyle === 'hijab-santa';
  const hood = av.hatStyle === 'penguin' || av.hatStyle === 'reindeer' || ['cat-hood','bear-hood','snow-hood'].includes(av.hatStyle) || hijab;
  const longHair = av.hairStyle === 'long' || (av.hairStyle === 'curly' && av.category === 'female') || av.hairStyle === 'braids';
  const scarf = av.scarfColor || (av.hatStyle === 'bow' ? '#eadac5' : av.sweaterColor);
  const materials = {skin: av.skin, hair: av.hairColor, coat: av.sweaterColor, scarf, red: '#df2343', cream: '#fff5e5', green: '#21934a', gold: '#f7bf32', hat: av.hatColor || '#f3e1c6', beard: av.beardColor || av.hairColor, hood: av.hatStyle === 'penguin' ? '#30354e' : av.hatStyle === 'headphones' ? '#7162b2' : ['cat-hood','bear-hood','snow-hood'].includes(av.hatStyle) ? '#f5e5d2' : '#d9ad7e'};

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label={av.name}>
      <defs>
        <clipPath id={`${uid}-tile`}><rect x="1" y="1" width="118" height="118" rx="27" /></clipPath>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={tint(av.bgFrom, .65)} /><stop offset="1" stopColor={tint(av.bgTo, .4)} />
        </linearGradient>
        {Object.entries(materials).map(([name, color]) => (
          <radialGradient key={name} id={`${uid}-${name}`} cx="32%" cy="24%" r="74%">
            <stop stopColor={tint(color, name === 'skin' ? .25 : .48)} /><stop offset=".56" stopColor={color} /><stop offset="1" stopColor={tint(color, name === 'skin' ? -.18 : name === 'cream' ? -.13 : -.34)} />
          </radialGradient>
        ))}
        <radialGradient id={`${uid}-blush`}><stop stopColor="#ed6b78" stopOpacity=".8" /><stop offset="1" stopColor="#ed6b78" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${uid}-cheek`}><stop stopColor="#fff2dd" stopOpacity=".36" /><stop offset="1" stopColor="#fff2dd" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${uid}-light`} cx="32%" cy="10%" r="90%"><stop stopColor="white" stopOpacity=".6" /><stop offset="1" stopColor="white" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath={paint('tile')}>
        <rect width="120" height="120" fill={paint('bg')} />
        <path d="M5 37 C7 9 29 5 60 7 C86 6 108 11 115 29 C92 15 29 15 5 37Z" fill="white" opacity=".38" />
        <ellipse cx="61" cy="114" rx="41" ry="8" fill="#665077" opacity=".13" />

        {av.mascot ? <AvatarMascot avatar={av} paint={paint} /> : <>
        {/* Thick back hair, separate from the forelock for a rounded silhouette. */}
        {longHair && !hood && <>
          <path d="M22 53 C9 38 22 15 43 15 C59 7 89 12 98 31 C107 43 96 53 102 66 C114 76 103 84 108 94 C113 108 91 119 78 110 L37 114 C17 121 7 105 16 94 C5 84 18 76 13 67 C9 61 17 56 22 53Z" fill={paint('hair')} />
          <path d="M27 37 C17 58 29 62 22 77 C16 88 29 91 22 103 M94 45 C85 61 103 67 95 81 C88 94 100 96 91 106" stroke={tint(av.hairColor,.23)} strokeWidth="5" strokeLinecap="round" />
        </>}
        {av.hairStyle === 'curly' && av.category === 'female' && <g fill={paint('hair')}>
          <path d="M23 39 C5 37 2 56 16 61 C1 67 4 82 17 85 C3 91 8 109 25 108 Q34 94 25 85 Q35 72 23 64 Q34 50 23 39Z M97 40 C113 40 117 56 105 63 C120 69 114 82 103 85 C119 94 111 111 95 107 Q87 94 97 85 Q86 73 98 63 Q88 52 97 40Z" />
          <path d="M15 48 Q9 54 20 58 M13 70 Q9 77 20 81 M16 94 Q11 101 23 103 M103 47 Q111 56 103 59 M105 72 Q112 79 102 82" stroke={tint(av.hairColor,.26)} strokeWidth="3" strokeLinecap="round" />
        </g>}
        {av.hairStyle === 'bun'  && <><path d="M32 38 C14 31 20 8 38 10 C49 0 65 12 59 27 C56 39 42 43 32 38Z" fill={paint('hair')} /><path d="M29 27 C22 17 35 11 41 17 C35 20 36 27 43 30" stroke={tint(av.hairColor,.3)} strokeWidth="3" strokeLinecap="round" /></>}
        {av.hairStyle === 'twin-buns' && <g fill={paint('hair')}><path d="M27 19 C8 11 2 29 10 42 C16 52 34 46 34 33Z" /><path d="M91 18 C112 9 120 29 109 43 C101 53 85 44 85 31Z" /><path d="M14 25 Q27 19 28 35 M95 23 Q108 24 106 36" stroke={tint(av.hairColor,.48)} strokeWidth="4" strokeLinecap="round" /></g>}

        {/* Compact shoulders with pillowy seams and a small rounded collar. */}
        <path d="M18 126 C18 106 31 96 46 95 L75 95 C93 97 103 107 104 126Z" fill={paint('coat')} />
        <path d="M24 117 Q27 104 42 102 M84 105 Q95 109 96 120" stroke="white" strokeOpacity=".2" strokeWidth="4" strokeLinecap="round" />
        <path d="M47 92 Q60 88 73 92 L74 103 Q60 111 46 102Z" fill={paint('skin')} />
        {!av.scarfColor && <path d="M40 103 Q60 115 80 103" stroke={tint(av.sweaterColor,.45)} strokeWidth="7" strokeLinecap="round" />}
        <path d="M56 114 H65 M60 110 V119 M56 111 L65 118 M65 111 L56 118" stroke="white" strokeOpacity=".8" strokeWidth="1.5" strokeLinecap="round" />

        {/* Plush hoods have a generous outer shell, not just a flat hat. */}
        {hood && <>
          <path d="M20 72 C11 53 17 24 38 18 C57 7 84 12 98 30 C110 48 104 74 98 90 L101 110 Q60 126 18 109 L23 90Z" fill={paint(hijab ? 'cream' : 'hood')} />
          <path d="M27 60 C24 39 37 26 60 25 C83 24 98 40 94 63" stroke={paint('cream')} strokeWidth="12" strokeLinecap="round" />
        </>}
        {av.hatStyle === 'reindeer' && <g fill={paint('hood')}><path d="M26 32 C5 34 7 14 15 15 Q29 15 34 28Z" /><path d="M87 27 Q97 10 108 15 C116 27 100 35 91 33Z" /><path d="M16 20 Q25 20 28 29 M98 20 Q103 17 105 23" stroke="#f4a1a3" strokeWidth="5" strokeLinecap="round" /></g>}
        {av.hatStyle === 'elf' && <g fill={paint('skin')}><path d="M31 62 Q13 57 10 49 Q7 68 30 77Z" /><path d="M88 62 Q106 56 111 49 Q112 69 89 77Z" /></g>}
        <ellipse cx="25" cy="68" rx="8" ry="10" fill={paint('skin')} /><ellipse cx="95" cy="68" rx="8" ry="10" fill={paint('skin')} />
        <path d="M23 64 Q18 69 25 73 M97 64 Q102 70 95 73" stroke={tint(av.skin,-.15)} strokeWidth="2" strokeLinecap="round" />
        <path d={FACE} fill={paint('skin')} />
        <ellipse cx="41" cy="72" rx="20" ry="18" fill={paint('cheek')} />
        <ellipse cx="82" cy="74" rx="15" ry="16" fill={paint('cheek')} />
        <path d="M34 91 Q59 108 86 91 Q73 98 58 97 Q43 98 34 91Z" fill="#e59472" opacity=".18" />
        <path d="M31 58 C31 42 46 33 62 34" stroke="white" strokeOpacity=".2" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="34" cy="78" rx="12" ry="9" fill={paint('blush')} /><ellipse cx="85" cy="78" rx="12" ry="9" fill={paint('blush')} />

        {/* Large sculpted curls and swept locks replace the old circular fringe. */}
        {av.hairStyle !== 'none' && <g fill={paint('hair')}>
          {av.hairStyle === 'curly' ? <>
            <path d={LOCK} />
            <path d="M25 40 C16 29 26 18 38 22 C26 24 29 37 36 39 Q39 48 30 49Z M49 19 C45 7 62 3 69 15 C73 27 60 38 48 36 Q64 25 57 18Z M75 29 C75 13 94 17 94 28 Q94 39 84 41 Q91 30 84 26Z" fill={paint('hair')} />
            <path d="M29 26 Q23 34 31 39 M54 13 Q65 15 60 25 M83 22 Q91 22 88 30" stroke={tint(av.hairColor,.26)} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M28 35 C19 26 33 19 37 27 C44 35 34 42 31 34 M46 24 C40 13 56 11 58 22 C59 31 49 35 47 29 M71 22 C78 13 89 23 81 31" stroke={tint(av.hairColor,.35)} strokeWidth="3.2" strokeLinecap="round" />
          </> : <>
            <path d="M24 60 C15 42 25 22 40 21 C48 13 64 11 70 19 C91 16 102 34 96 57 C85 55 78 43 76 33 C68 46 52 51 38 45 Q36 59 24 60Z" />
            <path d="M30 38 C34 23 52 31 63 19 C71 37 48 45 36 41" fill={tint(av.hairColor,.16)} />
            <path d="M34 32 Q48 32 60 24 M82 29 Q91 35 91 45" stroke={tint(av.hairColor,.4)} strokeWidth="3" strokeLinecap="round" />
          </>}
          {av.hairStyle === 'braids' && <><path d="M26 80 Q14 91 24 99 Q14 105 27 114 Q40 106 31 100 Q39 88 26 80Z" /><path d="M92 80 Q105 90 96 99 Q108 107 94 115 Q80 108 88 100 Q80 90 92 80Z" /><path d="M20 98 L32 101 M88 101 L100 98" stroke="#d64650" strokeWidth="4" strokeLinecap="round" /></>}
        </g>}
        {ginger && <><path d="M30 45 Q36 35 41 42 T55 38 T69 40 T86 43" stroke="#fff8e9" strokeWidth="4" strokeLinecap="round" /><path d="M31 53 Q33 47 38 49" stroke="white" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" /></>}
        {av.hasBeard && <path d="M27 76 Q34 84 42 80 Q60 88 77 80 Q86 84 93 75 C95 97 78 107 60 107 C42 107 28 96 27 76Z" fill={paint('beard')} />}

        {av.outfit === 'jacket' && <><path d="M21 120 L29 104 L44 99 L48 120 M99 120 L91 104 L77 99 L73 120" fill={paint('coat')} /><path d="M29 105 Q36 96 47 103 M74 103 Q86 97 93 106" stroke={paint('cream')} strokeWidth="10" strokeLinecap="round" /><path d="M60 110 V120" stroke="#c0a899" strokeWidth="2" /></>}
        {av.outfit === 'hoodie' && <><path d="M39 105 Q60 116 80 104" stroke={paint('coat')} strokeWidth="10" strokeLinecap="round" /><path d="M49 110 L47 119 M72 110 L74 119" stroke="#fff6df" strokeWidth="2" strokeLinecap="round" /></>}
        {/* Tiny brows, glossy eyes, blush and a rounded berry smile. */}
        <g stroke={av.hairColor} strokeWidth="2" strokeLinecap="round"><path d="M38 57 Q43 54 48 57" /><path d="M72 56 Q77 53 81 56" /></g>
        {av.expression === 'cozy' || av.hasGlasses || av.expression === 'wink' ? <>
          <ellipse cx="43" cy="67" rx="4.5" ry="6" fill="#34212b" /><ellipse cx="42" cy="65" rx="1.7" ry="2.1" fill="white" />
          {av.expression === 'wink' ? <path d="M73 69 Q77 62 82 68" stroke="#34212b" strokeWidth="3" strokeLinecap="round" /> : <><ellipse cx="78" cy="67" rx="4.5" ry="6" fill="#34212b" /><ellipse cx="77" cy="65" rx="1.7" ry="2.1" fill="white" /></>}
        </> : <g stroke="#39202a" strokeWidth="3" strokeLinecap="round"><path d="M38 69 Q43 59 49 68" /><path d="M72 68 Q78 59 83 69" /></g>}
        <ellipse cx="60" cy="74" rx={av.hasRedNose ? 5 : 3} ry={av.hasRedNose ? 4 : 2.3} fill={av.hasRedNose ? paint('red') : tint(av.skin,-.14)} /><ellipse cx="59" cy="73" rx="1.4" ry=".8" fill="white" opacity=".65" />
        <path d={av.expression === 'excited' ? 'M49 81 Q60 86 72 80 C74 97 49 99 49 81Z' : 'M49 80 Q60 85 72 79 C75 96 49 98 49 80Z'} fill="#632735" />
        <path d="M55 90 Q61 85 67 90 Q62 95 55 90Z" fill="#f78898" />
        <path d="M54 83 Q60 85 66 83" stroke="#fff4e7" strokeWidth="2" strokeLinecap="round" />
        {av.hasGlasses && <g stroke="#49302d" strokeWidth="2.4"><rect x="31" y="57" width="24" height="22" rx="10" fill="white" fillOpacity=".1" /><rect x="66" y="57" width="24" height="22" rx="10" fill="white" fillOpacity=".1" /><path d="M55 65 Q60 61 66 65 M25 62 L31 64 M90 64 L96 61" /><path d="M36 63 Q39 59 44 60 M71 63 Q74 59 79 60" stroke="white" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round" /></g>}
        {av.category === 'female' && !hijab && <g stroke="#f9c54c" strokeWidth="2.3"><ellipse cx="24" cy="80" rx="3" ry="4" /><ellipse cx="96" cy="80" rx="3" ry="4" /></g>}

        {/* Accessories are curved and layered to read as stuffed fabric. */}
        {(av.hatStyle === 'santa' || hijab) && <>
          <path d="M27 36 C31 10 58 2 81 10 C96 13 103 27 100 41 Q91 36 88 25 C78 35 48 35 27 36Z" fill={paint('red')} />
          <path d="M37 25 Q49 10 70 12" stroke="#ff8b99" strokeWidth="4" strokeLinecap="round" />
          <path d="M29 36 Q60 18 87 32" stroke={paint('cream')} strokeWidth="13" strokeLinecap="round" />
          <path d="M29 33 Q55 19 81 28" stroke="white" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
          <path d="M94 34 C105 28 112 37 108 47 C101 55 88 49 90 41Z" fill={paint('cream')} />
        </>}
        {(av.hatStyle === 'beanie' || av.hatStyle === 'goggles') && <>
          <path d="M24 37 C20 9 51 4 75 10 C89 11 99 23 96 39Z" fill={paint(av.hatStyle === 'goggles' ? 'gold' : 'hat')} />
          <path d="M27 36 Q60 24 94 37" stroke={paint('cream')} strokeWidth="12" strokeLinecap="round" />
          {[33,42,51,60,69,78,87].map(x=><path key={x} d={`M${x} 31 v9`} stroke="#b7987c" strokeOpacity=".38" strokeWidth="1.5" strokeLinecap="round" />)}
          <path d="M48 14 C36 9 44 -1 53 3 C61 -2 68 6 62 12Z" fill={paint('cream')} />
        </>}
        {(av.hatStyle === 'antlers' || av.hatStyle === 'reindeer') && <g stroke="#86492c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M37 28 Q30 19 30 7 M31 18 Q22 19 20 12 M31 15 Q39 14 39 8" /><path d="M83 28 Q91 18 91 6 M90 17 Q100 18 102 11 M90 14 Q83 12 83 6" /></g>}
        {av.hatStyle === 'reindeer' && <><path d="M23 72 C13 49 24 23 43 21 Q61 13 81 24 C99 34 104 54 97 72" stroke={paint('cream')} strokeWidth="9" strokeLinecap="round" /><ellipse cx="50" cy="29" rx="2" ry="3" fill="#3a282b" /><ellipse cx="72" cy="29" rx="2" ry="3" fill="#3a282b" /><ellipse cx="61" cy="33" rx="5" ry="3.5" fill={paint('red')} /></>}
        {av.hatStyle === 'penguin' && <><path d="M35 34 Q34 18 48 20 Q59 17 60 30 Q63 17 76 20 Q90 22 85 35Z" fill={paint('cream')} /><circle cx="47" cy="28" r="2.6" fill="#251d2b" /><circle cx="74" cy="28" r="2.6" fill="#251d2b" /><path d="M52 34 Q61 25 69 34 Q71 39 60 40 Q49 40 52 34Z" fill={paint('gold')} /></>}
        {av.hatStyle === 'elf' && <><path d="M26 35 C28 15 51 3 74 8 Q95 7 102 25 Q87 21 83 29Z" fill={paint('green')} /><path d="M26 35 Q31 26 37 33 Q42 22 49 29 Q58 19 64 27 Q73 20 80 30 L86 36" fill={paint('red')} /><circle cx="103" cy="26" r="5" fill={paint('gold')} /><circle cx="104" cy="28" r="1" fill="#835321" /></>}
        {(av.hatStyle === 'earmuffs' || av.hatStyle === 'headphones') && <>
          <path d="M20 64 C12 15 98 7 101 60" stroke={av.hatStyle === 'headphones' ? '#414267' : '#fff2f0'} strokeWidth="6" strokeLinecap="round" />
          {[21,100].map(x=><g key={x}><rect x={x-8} y="53" width="16" height="28" rx="8" fill={paint(av.hatStyle === 'headphones' ? 'hood' : 'cream')} /><path d={`M${x-3} 59 v15`} stroke="white" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" /></g>)}
        </>}
        {av.hatStyle === 'goggles' && <g stroke="#5b4c76" strokeWidth="3"><rect x="30" y="18" width="25" height="16" rx="7" fill="#b3d6ff" /><rect x="65" y="18" width="25" height="16" rx="7" fill="#b3d6ff" /><path d="M55 25 H65 M35 22 L44 20 M70 22 L79 20" strokeLinecap="round" /></g>}
        {['cat-hood','bear-hood','snow-hood'].includes(av.hatStyle) && <>
          {av.hatStyle === 'cat-hood' ? <><path d="M26 35 Q9 1 23 9 L43 23 M79 24 Q110 -1 102 24 L96 41" fill={paint('cream')} /><path d="M25 26 L22 15 L35 25 M87 26 L99 14 L96 31" fill="#f5b6bd" /></> : av.hatStyle === 'bear-hood' ? <><circle cx="25" cy="26" r="13" fill={paint('cream')} /><circle cx="94" cy="25" r="13" fill={paint('cream')} /><circle cx="25" cy="26" r="7" fill="#f1b4a1" /><circle cx="94" cy="25" r="7" fill="#f1b4a1" /></> : null}
          <path d="M23 77 C9 38 27 18 60 18 C94 17 108 43 97 78" stroke={paint('cream')} strokeWidth="12" strokeLinecap="round" />
          <path d="M23 55 Q21 28 48 23" stroke="white" strokeWidth="3" strokeOpacity=".7" strokeLinecap="round" />
          {av.hatStyle !== 'snow-hood' && <><path d="M54 27 Q60 22 66 27 Q62 33 57 30Z" fill="#b97968" /><circle cx="47" cy="27" r="2" fill="#5b4240" /><circle cx="74" cy="27" r="2" fill="#5b4240" /></>}
        </>}
        {['beret','plaid-beret'].includes(av.hatStyle) && <>
          <path d="M20 35 C10 24 25 10 43 9 C62 -2 97 7 98 24 Q101 34 86 36 Q51 25 25 44Z" fill={paint('hat')} />
          <path d="M26 39 Q51 24 89 33" stroke={paint('hat')} strokeWidth="9" strokeLinecap="round" />
          <path d="M29 24 Q42 12 63 12" stroke="white" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" />
          {av.hatStyle === 'plaid-beret' ? <g stroke="#562d46" strokeWidth="4" opacity=".45"><path d="M30 17 L45 31 M50 10 L66 29 M72 10 L85 29 M23 28 L82 13 M43 35 L94 22" /></g> : <path d="M79 19 C72 9 86 8 86 16 C94 8 99 19 87 25Z" fill={paint('red')} />}
        </>}
        {av.hatStyle === 'star-glasses' && <g fill="#69537e" stroke="#fbd46b" strokeWidth="2.5" strokeLinejoin="round"><path d="M36 14 L41 23 L52 23 L44 31 L46 42 L36 37 L26 42 L28 31 L20 23 L31 23Z M82 14 L87 23 L98 23 L90 31 L92 42 L82 37 L72 42 L74 31 L66 23 L77 23Z" /><path d="M50 27 H68" /></g>}
        {av.ribbon && <g fill={paint('red')}><path d="M34 27 Q18 12 17 27 Q19 37 34 31 M38 27 Q51 13 52 27 Q50 36 38 32" /><circle cx="36" cy="29" r="5" /></g>}
        {(av.hatStyle === 'bow') && <g fill={paint('red')}><path d="M47 22 C32 6 29 23 38 29 L51 28Z" /><path d="M55 22 C69 7 75 23 65 29 L53 28Z" /><rect x="47" y="20" width="10" height="10" rx="4" /></g>}
        {av.hatStyle === 'buns' && <path d="M24 23 Q26 16 29 24 L36 25 L31 31 L32 38 L25 35 L19 39 L20 31 L15 26Z" fill={paint('gold')} stroke="#ffef97" strokeWidth="1" />}
        {av.id === 'male-17' && <><circle cx="60" cy="113" r="6" fill={paint('gold')} /><path d="M58 115 h5" stroke="#926122" strokeWidth="1.5" /></>}
        {av.hatStyle === 'holly'   && <><path d="M31 27 Q20 13 18 26 Q10 34 28 37 Q35 44 40 30 Q44 19 31 27Z" fill={paint('green')} /><circle cx="30" cy="32" r="4" fill={paint('red')} /><circle cx="36" cy="35" r="3" fill={paint('red')} /></>}
        {(av.scarfColor || hijab || av.hatStyle === 'bow') && <>
          <path d="M67 105 Q81 101 80 113 L77 126 H64Z" fill={paint(hijab ? 'cream' : 'scarf')} />
          <path d="M35 100 Q60 109 85 99 L86 108 Q61 119 34 108Z" fill="#452533" opacity=".14" />
          <path d="M35 99 Q60 108 85 99" stroke={paint(hijab ? 'cream' : 'scarf')} strokeWidth="13" strokeLinecap="round" />
          <path d="M37 96 Q60 104 83 96" stroke="white" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
          {[43,51,59,67,75].map(x=><path key={x} d={`M${x} 101 v6`} stroke="white" strokeOpacity=".2" strokeWidth="1.5" strokeLinecap="round" />)}
        </>}
        {ginger && <g fill={paint('red')}><path d="M55 104 Q38 92 40 110 Q46 115 56 108Z" /><path d="M64 104 Q81 92 80 110 Q72 115 63 108Z" /><circle cx="60" cy="106" r="5" /></g>}
        </>}
      </g>
      <rect x="1.5" y="1.5" width="117" height="117" rx="26" stroke="white" strokeOpacity=".85" strokeWidth="2" />
      {hasGoldenCrown && <g className="avatar-crown" aria-label="Golden Detective Crown">
        <rect x="2" y="2" width="116" height="116" rx="26" stroke={paint('gold')} strokeWidth="3" />
        <g transform={av.crownPlacement ? `translate(${av.crownPlacement.x} ${av.crownPlacement.y}) scale(${av.crownPlacement.scale}) rotate(${av.crownPlacement.rotation || 0} 60 16)` : undefined}>
        <path d="M39 24 Q35 19 34 10 Q35 6 39 9 L49 15 L57 5 Q60 1 63 5 L71 15 L81 9 Q86 6 86 11 L81 24Z" fill="#81451f" opacity=".2" transform="translate(0 2)" />
        <path d="M39 24 Q35 19 34 10 Q35 6 39 9 L49 15 L57 5 Q60 1 63 5 L71 15 L81 9 Q86 6 86 11 L81 24Z" fill={paint('gold')} />
        <path d="M40 23 Q60 27 80 23" stroke="#fff0ab" strokeWidth="6" strokeLinecap="round" />
        <path d="M39 11 L49 18 L60 7" stroke="#fff5bd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="60" cy="22" rx="4" ry="5" fill={paint('red')} /><circle cx="47" cy="23" r="2.2" fill="#27ae77" /><circle cx="73" cy="23" r="2.2" fill="#27ae77" />
        <path d="M20 14 L22 19 L27 21 L22 23 L20 28 L18 23 L13 21 L18 19Z M99 8 L101 12 L105 14 L101 16 L99 20 L97 16 L93 14 L97 12Z" fill="#ffe591" />
        </g>
      </g>}
    </svg>
  );
});
