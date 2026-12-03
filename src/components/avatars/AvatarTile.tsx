import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import type { AvatarDefinition } from '../../types/secretSanta';
import { AvatarGraphic } from './AvatarGraphic';

export const AvatarTile = React.memo(function AvatarTile({ avatar, selected, tabIndex, onSelect, hasGoldenCrown = false, disabled = false }: {
  avatar: AvatarDefinition; selected: boolean; tabIndex: number; onSelect: (id: string) => void; hasGoldenCrown?: boolean; disabled?: boolean;
}) {
  const reduced = useReducedMotion();
  return <motion.button disabled={disabled} type="button" role="radio" aria-checked={selected} aria-label={avatar.name} tabIndex={tabIndex}
    data-avatar-id={avatar.id} onClick={() => onSelect(avatar.id)}
    animate={{ scale: selected && !reduced ? 1.025 : 1 }}
    whileHover={reduced ? undefined : { scale: 1.04, y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}
    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
    className={`avatar-option ${selected ? 'avatar-option-selected' : ''}`}>
    <AvatarGraphic avatarId={avatar.id} size={120} className="block w-full h-auto" hasGoldenCrown={hasGoldenCrown} />
    {selected && <>
      <span aria-hidden="true" className="avatar-option-sparkles"><span>✦</span><span>✦</span><span>✦</span></span>
      <motion.span aria-hidden="true" initial={reduced ? false : { scale: .3 }} animate={{ scale: 1 }} className="avatar-option-check"><Check size={20} strokeWidth={3.5} /></motion.span>
    </>}
    <span className="avatar-option-name">{avatar.name}</span>
  </motion.button>;
});
