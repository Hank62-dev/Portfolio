import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { ArrowUpRight, Copy, CornerDownRight, FolderOpen, Languages, SunMoon } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { projects, projectHref } from '../data/projects';
import { profile, socials } from '../../shared/profile';
import { useTheme } from '../../shared/lib/theme';
import { pushToast } from '../../shared/ui/Toast';
import { useLang } from '../i18n';

const OPEN_EVENT = 'pf:palette';

// Plain words, not fuzzy letters: what is typed has to appear, with or without Vietnamese accents.
const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
const match = (value, search) => (plain(search).split(/\s+/).every((word) => plain(value).includes(word)) ? 1 : 0);
export const openPalette = () => window.dispatchEvent(new Event(OPEN_EVENT));

/** ⌘K / Ctrl K: every chapter, project and action from the keyboard. On a phone it is the menu. */
export default function Palette() {
  const [open, setOpen] = useState(false);
  const { c, t, lang, setLang } = useLang();
  const { toggle } = useTheme();
  const navigate = useNavigate();
  const s = c.story;

  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const run = (action) => () => {
    setOpen(false);
    action();
  };
  const copyEmail = () => navigator.clipboard?.writeText(profile.email).then(() => pushToast(s.copied, { tone: 'success' }), () => {});

  return (
    <Command.Dialog open={open} onOpenChange={setOpen} label={s.search} filter={match} data-lenis-prevent>
      <Command.Input placeholder={s.searchHint} />
      <Command.List>
        <Command.Empty>{s.noResult}</Command.Empty>
        <Command.Group heading={s.groups.go}>
          {CHAPTERS.map(({ id }) => (
            <Command.Item key={id} value={`go ${id} ${s.chapters[id]}`} onSelect={run(() => navigate(id === 'top' ? '/' : `/#${id}`))}>
              <CornerDownRight size={16} aria-hidden="true" />
              {s.chapters[id]}
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading={s.groups.actions}>
          <Command.Item value="copy email chép" onSelect={run(copyEmail)}>
            <Copy size={16} aria-hidden="true" />
            {s.copyEmail}
          </Command.Item>
          <Command.Item value="theme dark light sáng tối" onSelect={run(toggle)}>
            <SunMoon size={16} aria-hidden="true" />
            {s.toggleTheme}
          </Command.Item>
          <Command.Item value="language ngôn ngữ english tiếng việt" onSelect={run(() => setLang(lang === 'vi' ? 'en' : 'vi'))}>
            <Languages size={16} aria-hidden="true" />
            {s.toggleLang}
          </Command.Item>
        </Command.Group>
        <Command.Group heading={s.groups.projects}>
          {projects
            .filter((p) => p.tier !== 'archive')
            .map((p) => (
              <Command.Item key={p.slug} value={`${p.name} ${t(p.kind)}`} onSelect={run(() => navigate(projectHref(p)))}>
                <FolderOpen size={16} aria-hidden="true" />
                {p.name}
                <small>{p.year}</small>
              </Command.Item>
            ))}
        </Command.Group>
        <Command.Group heading={s.groups.links}>
          {socials.map((link) => (
            <Command.Item key={link.id} value={link.label} onSelect={run(() => window.open(link.url, '_blank', 'noopener,noreferrer'))}>
              <ArrowUpRight size={16} aria-hidden="true" />
              {link.label}
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
