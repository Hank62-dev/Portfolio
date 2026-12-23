import { Link } from 'react-router-dom';
import { SCENES } from '../data/scenes';
import { useLang } from '../i18n';
import Palette, { openPalette } from './Palette';

export default function Nav() {
  const { c, lang, setLang } = useLang();
  const s = c.story;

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
        <button type="button" onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')} aria-label={s.toggleLang}>
          {lang === 'vi' ? 'EN' : 'VI'}
        </button>
      </nav>
      <Palette />
    </header>
  );
}
