import { useState } from 'react';
import { useLang } from '../i18n';
import { profile } from '../../shared/profile';
import { sound } from './sound';

/** The scene after the credits: a clapperboard for whoever stayed. */
export default function AfterCredits({ onReplay }) {
  const { c } = useLang();
  const s = c.story.after;
  const [rolled, setRolled] = useState(false);

  const clap = () => {
    setRolled(true);
    sound.clap();
  };

  return (
    <section className="pf-gutter grid min-h-[100svh] place-content-center justify-items-center gap-8 py-24 text-center" aria-labelledby="after-title">
      <h2 id="after-title" className="pf-title !max-w-none">
        {s.title}
      </h2>
      <p className="max-w-[46ch] text-lead font-light text-bone-dim">{s.body}</p>
      <button type="button" onClick={clap} className={`pf-clapper${rolled ? ' is-shut' : ''}`} aria-label={s.clap}>
        <i aria-hidden="true" />
        <span aria-hidden="true">
          <small>{s.production}</small>
          <b>{profile.name}</b>
          <small>{s.take}</small>
        </span>
      </button>
      <p className="min-h-[3.2em] max-w-[46ch] italic text-bone-dim" role="status">
        {rolled ? s.line : s.clap}
      </p>
      {rolled && (
        <button type="button" onClick={onReplay} className="pf-btn">
          {s.replay}
        </button>
      )}
    </section>
  );
}
