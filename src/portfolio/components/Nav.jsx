import { Link } from 'react-router-dom';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../../shared/lib/theme';
import { useLang } from '../i18n';
import Palette, { openPalette } from './Palette';

const LINKS = ['work', 'stack', 'lab', 'contact'];

export default function Nav() {
  const { c, lang, setLang } = useLang();
  const { theme, toggle } = useTheme();
  const s = c.story;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[80] flex items-start justify-between gap-2 p-3 sm:p-4">
      <div className="pf-pill pointer-events-auto">
        <Link to="/" aria-label={c.nav.home}>
          <b className="font-display text-base">Võ Gia Huy</b>
        </Link>
      </div>
      <nav className="pf-pill pointer-events-auto" aria-label={c.nav.menu}>
        {LINKS.map((id) => (
          <Link key={id} to={`/#${id}`} className="max-nav:!hidden">
            {s.chapters[id]}
          </Link>
        ))}
        <button type="button" onClick={openPalette} aria-label={s.search} aria-keyshortcuts="Control+K Meta+K">
          <Search size={16} aria-hidden="true" />
          <kbd className="font-mono text-[0.7rem] opacity-70 max-nav:hidden">Ctrl K</kbd>
        </button>
        <button type="button" onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')} aria-label={s.toggleLang}>
          {lang === 'vi' ? 'EN' : 'VI'}
        </button>
        <button type="button" onClick={toggle} aria-label={c.nav.theme}>
          {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
        </button>
      </nav>
      <Palette />
    </header>
  );
}
