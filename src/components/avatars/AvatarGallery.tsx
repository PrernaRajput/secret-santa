import { useState } from 'react';
import { AVATARS } from '../../data/avatars';
import { AvatarGraphic } from './AvatarGraphic';
import { AvatarTile } from './AvatarTile';
import { AvatarScreen } from '../../features/avatars/AvatarScreen';
import type { GenderCategory } from '../../types/secretSanta';

/** Only imported by the development route; never bundled into production. */
export default function AvatarGallery() {
  const [selected, setSelected] = useState(AVATARS[0].id);
  const [filter, setFilter] = useState<GenderCategory>('female');
  const [continued, setContinued] = useState(false);
  return <main style={{ background: '#e9ddf6', minHeight: '100dvh', padding: 24, color: '#492756' }}>
    <h1>60-avatar comparison gallery</h1>
    {(['female','male','neutral'] as const).map(category => {
      const avatars = AVATARS.filter(a => a.category === category);
      return <section key={category} id={`gallery-${category}`} style={{ maxWidth: 680, margin: '30px auto 50px' }}>
        <h2 style={{fontSize: 24, marginBottom: 20}}>{category === 'neutral' ? 'Mystical' : category} · {avatars.length}</h2>
        <div className="avatar-grid" role="radiogroup" aria-label={`${category} comparison`}>
          {avatars.map((a,i)=><AvatarTile key={a.id} avatar={a} selected={i===0} tabIndex={0} onSelect={setSelected} />)}
        </div>
        <div style={{ display:'flex', gap:20, alignItems:'end', marginTop:35 }}>
          {[40,76,120].map(size=><AvatarGraphic key={size} avatarId={avatars[0].id} size={size} hasGoldenCrown />)}
        </div>
        <details><summary>Crown placement on every character</summary><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{avatars.map(a=><AvatarGraphic key={a.id} avatarId={a.id} size={76} hasGoldenCrown />)}</div></details>
      </section>;
    })}
    <div id="interactive-selector"><AvatarScreen theme="santa" selectedAvatarId={selected} genderFilter={filter} onSelectAvatar={setSelected} onChangeGenderFilter={setFilter} onSave={async () => { sessionStorage.setItem('avatar-gallery-choice', selected); }} onContinue={() => setContinued(true)} /></div>
    {continued && <p role="status">Gallery save completed: {sessionStorage.getItem('avatar-gallery-choice')}</p>}
  </main>;
}
