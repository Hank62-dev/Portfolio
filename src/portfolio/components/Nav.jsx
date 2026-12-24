import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { sound } from '../film/sound';
import { SCENES } from '../data/scenes';
import { useLang } from '../i18n';
import Palette, { openPalette } from './Palette';

export default function Nav() {
  const { c, lang, setLang } = useLang();
  const s = c.story;
  const [loud, setLoud] = useState(sound.isOn);
  useEffect(() => {
    const stop = sound.watch(setLoud);
    return () => {
      stop();
      sound.set(false); // leaving the portfolio leaves the cinema
    };
  }, []);

  return (
    <header className="pf-nav">
      <Link to="/" aria-label={c.nav.home}>
        Võ Gia Huy
      </Link>
      <nav aria-label={c.nav.menu}>
        {SCENES.map((id) => (
          <Link key={id} to={id === 'top' ? '/' : `/#${id}`} className="max-md:hidden">
            {s.nav[id]}
          </Link>
        ))}
        <button type="button" onClick={openPalette} aria-keyshortcuts="Control+K Meta+K">
          {s.index}
        </button>
        <button type="button" onClick={() => sound.set(!loud)} aria-pressed={loud} aria-label={loud ? s.soundOff : s.soundOn}>
          {loud ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')} aria-label={s.toggleLang}>
          {lang === 'vi' ? 'EN' : 'VI'}
        </button>
      </nav>
      <Palette />
    </header>
  );
}
