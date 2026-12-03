import type { AvatarDefinition } from '../../../types/secretSanta';

type Props = { avatar: AvatarDefinition; paint: (name: string) => string };
const STAR = 'M60 13 Q63 11 66 19 L76 40 L100 44 Q111 46 102 55 L85 72 L89 96 Q91 107 81 102 L60 91 L38 102 Q29 106 31 96 L35 72 L17 55 Q9 47 20 44 L44 40 L55 19 Q58 12 60 13Z';

/** Mascots use their own body silhouettes; none are painted onto the human face. */
export function AvatarMascot({ avatar: a, paint: p }: Props) {
  const kind = a.mascot!;
  const animal = ['bear','fox','cat','bunny','reindeer','capybara','dragon'].includes(kind);
  const scarf = !['gingerbread','cookie','cocoa','tree','gift','star','ghost','cat'].includes(kind);
  const santa = ['penguin','cat','ghost','star','capybara'].includes(kind);
  const faceY = ['cocoa','gift','tree'].includes(kind) ? 78 : kind === 'star' ? 63 : 65;
  return <g data-mascot={kind}>
    {/* Rounded bodies and species-specific ears, paws, wings and tails. */}
    {animal && <>
      <path d="M27 118 C25 94 39 86 60 88 C81 86 96 96 94 118Z" fill={p('skin')} />
      {kind === 'bunny' ? <><path d="M32 50 C15 31 20 -4 33 3 C47 10 45 35 44 47Z M73 46 C72 18 88 -3 97 9 C103 24 88 42 86 53Z" fill={p('skin')} /><path d="M30 36 Q22 9 31 11 Q39 16 36 36 M82 37 Q85 14 93 13 Q94 25 85 40" fill="#f3a0b3" /></> : ['cat','fox'].includes(kind) ? <><path d="M24 53 Q8 3 29 19 L47 34 M74 34 Q110 2 100 52" fill={p('skin')} /><path d="M24 42 L20 23 L39 36 M84 36 L98 22 L96 44" fill="#efa7b3" /></> : <><path d="M28 48 C5 48 5 19 23 21 C36 20 40 36 38 44 M80 44 C79 23 96 18 105 27 C115 45 96 52 88 46" fill={p('skin')} /><path d="M24 40 C13 41 14 27 23 28 Q32 28 31 40 M88 39 Q87 28 98 29 Q107 40 94 42" fill="#eaa7a2" /></>}
      {kind === 'dragon' && <><path d="M26 78 Q4 64 5 49 Q20 54 31 61 M94 76 Q117 62 115 46 Q103 52 88 61 M31 97 Q4 84 5 108 Q18 102 24 115 M91 95 Q116 83 116 108 Q104 101 96 115" fill={p('red')} stroke="#c45b30" strokeWidth="2" /><path d="M35 32 Q20 15 26 9 Q40 17 45 32 M76 31 Q88 13 94 15 Q96 30 85 39" fill={p('gold')} /></>}
      <path d={kind === 'capybara' ? 'M24 60 C23 40 41 32 65 33 C93 31 106 47 104 70 L103 90 Q97 106 65 105 Q27 105 21 88 Q16 75 24 60Z' : 'M24 54 C23 34 44 29 60 30 C80 28 99 39 97 57 C112 75 103 94 88 99 Q59 111 32 97 C12 87 11 69 24 54Z'} fill={p('skin')} />
      {kind === 'fox' && <path d="M18 67 Q35 58 49 74 Q60 82 70 72 Q87 59 103 66 L97 78 L105 81 Q87 106 60 103 Q33 105 16 82 L25 78Z" fill={p('cream')} />}
      {['bear','reindeer','dragon','cat'].includes(kind) && <path d="M38 80 C36 66 50 69 60 73 C69 65 84 70 82 82 Q77 96 60 95 Q43 96 38 80Z" fill={p(kind === 'cat' ? 'skin' : 'cream')} />}
      {kind === 'reindeer' && <g stroke="#854926" strokeWidth="6" strokeLinecap="round"><path d="M39 36 Q29 25 29 5 M30 21 Q16 22 16 12 M30 15 L38 8 M82 34 Q92 22 92 5 M92 21 Q106 21 108 12 M92 14 L85 8" /></g>}
      {kind === 'cat' && <g stroke="#dda0a8" strokeWidth="1.4" strokeLinecap="round"><path d="M16 77 L32 80 M16 84 L31 84 M90 79 L106 75 M91 84 L108 84" /></g>}
    </>}
    {kind === 'gingerbread' && <>
      <path d="M34 88 C21 77 10 81 11 91 C12 101 28 105 33 104 L28 119 L48 125 L60 111 L73 125 L92 117 L86 102 C107 105 113 88 104 83 Q95 77 85 87 L78 76 L43 76Z" fill={p('skin')} />
      <path d="M22 93 Q21 99 29 98 M91 93 Q101 97 102 89 M37 113 L44 115 M78 114 L84 111" stroke="#fff4de" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 53 C19 25 39 14 61 16 C91 15 103 36 99 59 C100 84 80 95 60 95 C35 96 19 79 20 53Z" fill={p('skin')} />
      <path d="M29 37 Q35 27 42 32 Q47 38 54 29 Q62 22 69 31 Q77 38 87 32" stroke="#fff7e8" strokeWidth="4" strokeLinecap="round" />
      <path d="M55 98 Q35 86 39 104 Q42 110 56 103 M65 98 Q86 85 82 104 Q78 111 65 103" fill={p('red')} /><circle cx="60" cy="101" r="5" fill={p('red')} /><circle cx="60" cy="114" r="4" fill={p('cream')} />
    </>}
    {kind === 'penguin' && <><path d="M26 117 C18 101 14 84 19 54 C22 25 39 20 60 20 C85 19 100 36 101 63 C109 91 96 114 92 120Z" fill={p('skin')} /><path d="M27 69 C21 39 45 28 59 48 C76 26 100 42 93 70 Q102 106 60 112 Q19 107 27 69Z" fill={p('cream')} /><path d="M20 73 Q4 84 16 103 M101 72 Q118 91 104 105" stroke={p('skin')} strokeWidth="13" strokeLinecap="round" /></>}
    {kind === 'snowman' && <><ellipse cx="60" cy="109" rx="39" ry="28" fill={p('cream')} /><path d="M23 62 C18 35 38 27 59 28 C87 23 103 40 98 65 Q106 98 61 101 Q18 99 23 62Z" fill={p('cream')} /><path d="M31 36 L36 9 Q60 0 83 10 L88 35Z" fill={p('skin')} /><path d="M33 26 Q59 20 85 26 L87 35 L31 36Z" fill={p('red')} /><path d="M21 39 Q60 22 100 39" stroke={p('skin')} strokeWidth="10" strokeLinecap="round" /><circle cx="60" cy="114" r="4" fill="#493641" /><path d="M84 26 Q89 9 93 22 Q107 15 99 29Z" fill={p('green')} /><circle cx="90" cy="28" r="4" fill={p('red')} /></>}
    {kind === 'cocoa' && <><path d="M94 66 C124 55 122 100 96 99" stroke={p('skin')} strokeWidth="10" /><path d="M19 57 Q60 47 99 58 L95 98 Q92 119 60 118 Q26 118 23 100Z" fill={p('skin')} /><ellipse cx="59" cy="58" rx="40" ry="11" fill="#6e3525" /><path d="M84 51 L95 23 Q104 12 111 24" stroke="#fff6e8" strokeWidth="9" strokeLinecap="round" /><path d="M91 34 L99 38 M96 22 L104 27 M106 19 L111 24" stroke="#e33b53" strokeWidth="5" /><path d="M24 57 Q22 44 37 42 Q31 30 48 27 Q47 17 59 12 Q62 26 74 26 Q87 28 82 40 Q101 42 96 56Z" fill={p('cream')} /><path d="M38 43 Q60 51 81 41 M47 30 Q60 36 73 30" stroke="#eac8bf" strokeWidth="2" strokeLinecap="round" /><path d="M27 63 V76 M38 66 V71 M88 63 V79" stroke="#b66c43" strokeWidth="5" strokeLinecap="round" /></>}
    {kind === 'cookie' && <><path d="M15 64 C8 38 30 15 53 16 C72 8 101 25 103 43 C119 64 104 95 90 103 C68 119 37 111 24 98 Q10 85 15 64Z" fill={p('skin')} />{[[31,35],[61,25],[86,40],[26,72],[39,97],[83,94],[99,70]].map(([x,y])=><path key={x} d={`M${x-5} ${y-4} q9 -5 11 4 q-2 10 -10 6 q-5 -3 -1 -10`} fill={p('hair')} />)}<path d="M26 49 Q28 31 44 26" stroke="#ffdda3" strokeWidth="4" strokeLinecap="round" /></>}
    {kind === 'tree' && <><path d="M51 99 H70 V120 H51Z" fill={p('hair')} /><path d="M58 24 Q61 18 65 25 Q79 40 89 44 Q100 53 84 55 Q92 67 103 72 Q112 82 92 82 Q104 95 111 98 Q117 110 94 109 Q82 120 65 112 Q48 121 34 111 Q7 115 12 102 Q23 95 30 84 Q9 87 19 76 Q29 67 35 57 Q16 59 29 48 Q44 40 58 24Z" fill={p('green')} /><path d="M36 52 Q48 56 57 49 Q67 57 81 51 M28 79 Q43 85 55 77 Q68 86 88 78" stroke="#91d578" strokeWidth="4" strokeLinecap="round" /><path d={STAR} transform="translate(38 -3) scale(.37)" fill={p('gold')} />{[[39,63],[83,94],[31,99],[79,42]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill={p('gold')} />)}</>}
    {kind === 'gift' && <><path d="M18 47 Q60 37 103 47 L100 109 Q60 121 20 109Z" fill={p('gold')} /><path d="M14 43 Q60 32 107 43 L107 60 Q60 53 14 61Z" fill={p('gold')} /><path d="M52 40 H68 V115 Q60 117 52 115Z" fill={p('red')} /><path d="M54 40 C15 43 18 9 35 16 Q50 20 60 37 C68 8 94 10 95 23 Q99 40 65 42Z" fill={p('red')} /><path d="M35 21 Q27 31 50 35 M81 20 Q91 28 69 34" stroke="#ff9eb4" strokeWidth="4" strokeLinecap="round" /><ellipse cx="60" cy="38" rx="10" ry="7" fill={p('red')} /></>}
    {kind === 'robot' && <><path d="M34 101 Q60 92 86 101 L89 120 H31Z" fill={p('skin')} /><path d="M23 78 L14 91 L7 84 M96 78 L106 91 L113 82" stroke={p('skin')} strokeWidth="9" strokeLinecap="round" /><rect x="12" y="42" width="96" height="37" rx="14" fill={p('hood')} /><rect x="22" y="25" width="77" height="70" rx="25" fill={p('skin')} /><path d="M30 45 Q60 30 91 44 L90 72 Q60 86 31 73Z" fill="#202c45" /><path d="M41 62 Q39 43 49 50 L51 62 M70 61 Q69 43 79 49 L81 60" stroke="#64edff" strokeWidth="4" strokeLinecap="round" /><path d="M54 70 Q61 75 68 69" stroke="#64edff" strokeWidth="2.5" strokeLinecap="round" /><circle cx="60" cy="112" r="5" fill={p('green')} /></>}
    {kind === 'ghost' && <path d="M22 62 C20 22 44 19 64 21 C92 20 100 43 97 67 Q94 88 106 105 Q110 114 98 112 L84 107 Q77 122 65 112 Q52 121 43 111 Q29 120 22 108 Q5 114 14 99 Q24 82 22 62Z" fill={p('cream')} />}
    {kind === 'star' && <path d={STAR} fill={p('gold')} />}
    {kind === 'cloud' && <><path d="M24 51 C12 27 43 23 47 34 C53 9 83 17 85 40 C108 31 118 60 101 70 C117 90 97 109 78 102 C62 118 44 106 40 102 C14 115 1 89 17 76 C0 66 9 47 24 51Z" fill={p('cream')} /><path d="M14 66 C6 10 107 4 108 65" stroke="#b8accd" strokeWidth="4" /><rect x="5" y="53" width="18" height="32" rx="9" fill={p('scarf')} /><rect x="97" y="53" width="18" height="32" rx="9" fill={p('scarf')} /></>}
    {kind === 'dinosaur' && <><path d="M24 36 L12 32 L17 48 L7 58 L19 70 L11 86 L28 94" fill={p('gold')} /><path d="M27 120 C12 94 12 68 18 40 Q20 13 56 15 Q103 8 104 51 L98 119Z" fill={p('green')} /><path d="M25 65 C23 41 43 36 61 38 C89 37 99 54 96 78 C96 100 79 108 58 107 Q24 107 25 65Z" fill={p('skin')} /><path d="M25 58 Q59 29 97 55" stroke="#9dcb6e" strokeWidth="9" strokeLinecap="round" /><ellipse cx="39" cy="29" rx="6" ry="7" fill="white" /><ellipse cx="41" cy="30" rx="3" ry="4" fill="#293e36" /><circle cx="79" cy="28" r="2" fill="#28513b" /></>}
    {animal && <><ellipse cx="38" cy="59" rx="17" ry="15" fill={p('cheek')} /><path d="M30 53 Q31 40 44 38" stroke="white" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" /></>}
    {kind === 'gift' && <path d="M23 69 L24 99 Q24 107 36 108 M22 46 L42 43" stroke="#fff5be" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />}
    {kind === 'robot' && <path d="M28 43 Q27 29 47 29" stroke="white" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />}
    {/* Shared expression primitives placed on each mascot's actual face. */}
    {kind !== 'robot' && kind !== 'capybara' && <g transform={`translate(0 ${faceY-65})`}>
      <ellipse cx="35" cy="76" rx="11" ry="8" fill={p('blush')} /><ellipse cx="85" cy="76" rx="11" ry="8" fill={p('blush')} />
      <g stroke={kind === 'cat' ? '#f9d3c7' : '#492930'} strokeWidth="3" strokeLinecap="round"><path d="M36 67 Q41 56 47 66 M73 66 Q79 56 84 67" /></g>

      {animal && <><path d="M53 72 Q60 68 67 72 Q66 78 60 79 Q54 78 53 72Z" fill={kind === 'reindeer' ? p('red') : kind === 'cat' ? '#e1a0a1' : '#53322b'} /><path d="M60 79 Q55 86 51 81 M60 79 Q64 86 69 81" stroke={kind === 'cat' ? '#efb8b7' : '#53322b'} strokeWidth="1.7" strokeLinecap="round" /></>}
      {kind === 'penguin' ? <path d="M51 73 Q60 64 70 73 Q63 84 55 80Z" fill={p('gold')} /> : kind === 'snowman' ? <path d="M57 69 Q84 70 69 77 Q52 84 57 69Z" fill="#f6a037" /> : !animal && <><path d="M49 76 Q60 83 72 76 C75 94 49 95 49 76Z" fill="#632535" /><path d="M54 86 Q62 81 68 86 Q62 92 54 86Z" fill="#f58c9e" /><path d="M54 79 Q60 81 66 79" stroke="#fff5e4" strokeWidth="2" strokeLinecap="round" /></>}
    </g>}
    {kind === 'capybara' && <>
      <path d="M67 66 Q66 53 86 54 Q104 55 102 72 Q100 86 83 86 Q69 84 67 66Z" fill={p('skin')} />
      <path d="M37 65 Q42 57 47 64 M64 57 Q68 51 73 57" stroke="#53322b" strokeWidth="3" strokeLinecap="round" />
      <path d="M81 57 Q91 52 100 59 Q99 69 90 70 Q82 68 81 57Z" fill={p('hair')} />
      <path d="M85 60 L87 63 M95 60 L96 63 M90 70 L89 82 Q82 88 78 83" stroke="#58392d" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="43" cy="79" rx="12" ry="8" fill={p('blush')} />
    </>}
    {scarf && <><path d="M72 101 L81 118" stroke={p('scarf')} strokeWidth="13" strokeLinecap="round" /><path d="M31 99 Q60 109 89 98" stroke={p('scarf')} strokeWidth="15" strokeLinecap="round" /><path d="M34 96 Q59 104 85 96" stroke="white" strokeOpacity=".3" strokeWidth="2.5" strokeLinecap="round" />{[39,48,57,66,75,84].map(x=><path key={x} d={`M${x} 99 v7`} stroke="white" strokeOpacity=".18" strokeWidth="1.5" strokeLinecap="round" />)}</>}
    {kind === 'cat' && <><path d="M37 103 Q60 110 83 102" stroke="#875b37" strokeWidth="6" /><circle cx="60" cy="110" r="7" fill={p('gold')} /><path d="M58 112 h5" stroke="#6d432a" strokeWidth="2" /></>}
    {santa && <><path d="M27 34 C32 8 62 5 80 12 Q101 17 98 40 L88 31 Q70 23 27 34Z" fill={p('red')} /><path d="M29 34 Q58 18 88 31" stroke={p('cream')} strokeWidth="12" strokeLinecap="round" /><path d="M35 20 Q49 10 64 12" stroke="#ff9ba8" strokeWidth="3" strokeLinecap="round" /><circle cx="98" cy="40" r="9" fill={p('cream')} /></>}
    {/* A broad material highlight makes the upper-left light readable at 40px. */}
    {['cookie','gingerbread','bear','ghost','capybara'].includes(kind) && <path d="M28 56 Q25 38 40 32" stroke="white" strokeOpacity=".25" strokeWidth="4" strokeLinecap="round" />}
  </g>;
}
