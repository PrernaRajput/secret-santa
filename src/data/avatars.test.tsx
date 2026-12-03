import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AVATARS, getAvatarById, isAvatarId } from './avatars';
import { AvatarGraphic } from '../components/avatars/AvatarGraphic';

const legacy = ['santa-hat-girl','winter-scarf-girl','earmuffs-bookworm','beanie-queen','reindeer-hoodie-girl','star-buns-girl','holly-princess','festive-hijab-girl','holiday-nerd-boy','santa-scarf-boy','green-beanie-boy','bearded-cozy-boy','santa-glasses-boy','ugly-sweater-boy','rudolph-antlers-boy','penguin-hoodie','elf-mischief','winter-gamer','snow-explorer-goggles','gingerbread-joy'];
describe('avatar collection compatibility', () => {
  it('has 60 unique IDs and 20 choices per appearance category', () => {
    expect(AVATARS).toHaveLength(60);
    expect(new Set(AVATARS.map(a=>a.id)).size).toBe(60);
    for (const category of ['female','male','neutral']) expect(AVATARS.filter(a=>a.category===category)).toHaveLength(20);
  });
  it('resolves every persisted legacy ID and rejects invalid save values', () => {
    for (const id of legacy) { expect(isAvatarId(id)).toBe(true); expect(getAvatarById(id).id).toBe(id); }
    expect(isAvatarId('missing')).toBe(false);
    expect(getAvatarById('missing').id).toBe(AVATARS[0].id);
  });
  it('gives every mascot dedicated artwork rather than a human face', () => {
    const mascots = AVATARS.filter(a=>a.category==='neutral' && a.mascot);
    expect(mascots).toHaveLength(19);
    expect(new Set(mascots.map(a=>a.mascot)).size).toBe(19);
    for (const a of mascots) expect(renderToStaticMarkup(<AvatarGraphic avatarId={a.id} />)).toContain(`data-mascot="${a.mascot}"`);
  });
  it('renders every crowned portrait with unique and resolved SVG references', () => {
    const markup = renderToStaticMarkup(<>{AVATARS.flatMap(a=>[40,76,120].map(size=><AvatarGraphic key={`${a.id}-${size}`} avatarId={a.id} size={size} hasGoldenCrown />))}</>);
    const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const match of markup.matchAll(/url\(#([^)]*)\)/g)) expect(ids).toContain(match[1]);
    expect(markup.match(/aria-label="Golden Detective Crown"/g)).toHaveLength(180);
    expect(markup).not.toMatch(/<image|<filter|<canvas/);
  });
});
