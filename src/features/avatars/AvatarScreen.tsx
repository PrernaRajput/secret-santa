import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import type { GenderCategory, ThemeId } from '../../types/secretSanta';
import { AVATARS, getAvatarById, isAvatarId } from '../../data/avatars';
import { AvatarGraphic } from '../../components/avatars/AvatarGraphic';
import { THEME_CONFIGS } from '../../components/themes/ThemeConfig';
import { FestiveCharacters, ThemeCardTrim } from '../../components/themes/FestiveCharacters';
import { playPopSound } from '../../utils/sound';

interface AvatarScreenProps {
  theme: ThemeId; selectedAvatarId: string; genderFilter: GenderCategory; hasGoldenCrown?: boolean;
  onSelectAvatar: (avatarId: string) => void; onChangeGenderFilter: (filter: GenderCategory) => void;
  onSave?: () => Promise<void>; onContinue: () => void;
}
const TABS = [
  { id: 'all', label: `All (${AVATARS.length})` },
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'neutral', label: 'Mystical' },
] as const;

export const AvatarScreen: React.FC<AvatarScreenProps> = ({ theme, selectedAvatarId, genderFilter, hasGoldenCrown = false, onSelectAvatar, onChangeGenderFilter, onSave, onContinue }) => {
  const cfg = THEME_CONFIGS[theme];
  const reduced = useReducedMotion();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const category = genderFilter;
  const visible = useMemo(() => category === 'all' ? AVATARS : AVATARS.filter(a => a.category === category), [category]);
  const active = getAvatarById(selectedAvatarId);
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(onContinue, reduced ? 150 : 550);
    return () => window.clearTimeout(timer);
  }, [saved, reduced, onContinue]);
  const select = (id: string) => { playPopSound(); onSelectAvatar(id); setError(''); };
  const save = async () => {
    if (saving || saved) return;
    if (!isAvatarId(selectedAvatarId)) { setError('Choose an avatar before saving.'); return; }
    setSaving(true); setError('');
    try { await onSave?.(); playPopSound(); setSaved(true); }
    catch { setError('Your avatar could not be saved. Please try again.'); }
    finally { setSaving(false); }
  };
  return <motion.section aria-label="Choose your avatar" initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="avatar-layout w-full max-w-3xl min-h-0 mx-auto flex flex-col items-center">
    <div className="shrink-0"><FestiveCharacters theme={theme} mood="happy" compact /></div>
    <div className={`avatar-layout-card w-full min-h-0 rounded-[28px] overflow-hidden -mt-3 ${cfg.cardClass}`}>
      <ThemeCardTrim theme={theme} />
      <div className="avatar-scroll-content p-5 sm:p-8 gap-5">
    <header className="text-center space-y-1.5">
      <h1 className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}>Choose your avatar</h1>
      <p className={`text-sm ${cfg.mutedText}`}>Pick the character that looks most like you · Optional filter below</p>
    </header>
    <div className="flex flex-wrap items-center justify-center gap-2" role="radiogroup" aria-label="Avatar style" onKeyDown={e => {
      if (saving || saved) return;
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault(); const index = TABS.findIndex(t => t.id === category);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (index + (e.key === 'ArrowLeft' ? -1 : 1) + TABS.length) % TABS.length;
      onChangeGenderFilter(TABS[next].id);
      (e.currentTarget.querySelectorAll('button')[next] as HTMLButtonElement).focus();
    }}>
      {TABS.map(({id,label}) => <button key={id} disabled={saving || saved} type="button" role="radio" aria-checked={category === id} tabIndex={category === id ? 0 : -1} className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold border cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${category === id ? cfg.chipSelectedClass : cfg.chipIdleClass}`} onClick={() => onChangeGenderFilter(id)}>{label}</button>)}
    </div>
    <p className="sr-only" id="avatar-keyboard-help">Choose any style. Use arrow keys to explore avatars, or Home and End. Your choice does not specify your gender.</p>
    <motion.div key={category} initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2 }} className="avatar-grid-scroll grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-3.5" role="radiogroup" aria-label={`${TABS.find(t=>t.id===category)?.label} avatars`} aria-describedby="avatar-keyboard-help" onKeyDown={e => {
      if (saving || saved) return;
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
      e.preventDefault(); const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="radio"]')];
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const columns = getComputedStyle(e.currentTarget).gridTemplateColumns.split(' ').length;
      const delta = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' ? -columns : columns;
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length-1 : (index+delta+buttons.length)%buttons.length;
      select(visible[next].id); buttons[next].focus();
    }}>
      {visible.map((avatar,index) => {
        const selected = avatar.id === selectedAvatarId;
        return <motion.button key={avatar.id} type="button" disabled={saving || saved} role="radio" aria-label={avatar.name} aria-checked={selected}
          tabIndex={selected || (!visible.some(a=>a.id===selectedAvatarId) && index===0) ? 0 : -1}
          whileHover={reduced ? undefined : { scale: 1.04 }} whileTap={reduced ? undefined : { scale: .97 }}
          onClick={() => select(avatar.id)}
          className={`relative rounded-2xl p-2 flex flex-col items-center gap-1.5 border-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${selected ? 'border-rose-500 bg-rose-50/90 shadow-lg shadow-rose-500/20 ring-2 ring-amber-300' : 'border-black/5 bg-white/75 hover:bg-white hover:border-black/15'}`}>
          <AvatarGraphic avatarId={avatar.id} size={74} className="w-16 h-16 sm:w-[74px] sm:h-[74px]" hasGoldenCrown={hasGoldenCrown} />
          <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center line-clamp-1">{avatar.name}</span>
          {selected && <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md border-2 border-white"><Check className="w-3.5 h-3.5 stroke-[3]" /></span>}
        </motion.button>;
      })}
    </motion.div>
    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-black/10">
      <div className="flex items-center gap-3">
        <AvatarGraphic avatarId={active.id} size={48} className="w-12 h-12 shrink-0" hasGoldenCrown={hasGoldenCrown} />
        <div className="text-left"><p className={`text-xs font-medium ${cfg.mutedText}`}>Selected Character</p><p className={`font-display font-bold text-base ${cfg.cardText}`}>{active.name}</p></div>
      </div>
      <motion.button type="button" className={`w-full sm:w-auto min-w-[210px] min-h-[52px] px-7 py-3 rounded-full font-display text-lg font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 ${cfg.primaryBtnClass}`} disabled={saving || saved} whileHover={reduced ? undefined : {scale: 1.02}} whileTap={reduced ? undefined : { scale: .98 }} onClick={() => void save()}>
        {saved ? <><Check aria-hidden="true" /> Avatar saved!</> : saving ? 'Saving…' : <>Save avatar<ArrowRight className="w-5 h-5" aria-hidden="true" /></>}
      </motion.button>
      <div role="status" className="sr-only">{saved ? 'Avatar saved. Continuing.' : saving ? 'Saving avatar.' : ''}</div>
    </div>
    {error && <p role="alert" className="text-red-800 text-center mt-3">{error}</p>}
    </div>
    </div>
  </motion.section>;
};
