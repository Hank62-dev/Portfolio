import { useEffect, useRef } from 'react';
import { SCENES } from '../data/scenes';
import { useLang } from '../i18n';
import { useActiveSection } from '../hooks/useActiveSection';
import { openPalette } from './Palette';

const RUNTIME = 180; // seconds: the "length" of the film the page is read as
const FPS = 24;
const pad = (n) => String(n).padStart(2, '0');

/** Where the reader is, as a film's timecode and a hairline; pressing it opens the list of scenes. */
export default function Timecode() {
  const { c } = useLang();
  const active = useActiveSection(SCENES) || 'top';
  const code = useRef(null);
  const line = useRef(null);

  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const at = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const seconds = at * RUNTIME;
      if (code.current) code.current.textContent = `${pad(Math.floor(seconds / 60))}:${pad(Math.floor(seconds % 60))}:${pad(Math.floor((seconds % 1) * FPS))}`;
      if (line.current) line.current.style.transform = `scaleX(${at})`;
    };
    const ask = () => (frame ||= requestAnimationFrame(paint));
    paint();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);

  return (
    <button type="button" onClick={openPalette} className="pf-timecode" aria-label={c.story.index}>
      <i ref={line} aria-hidden="true" />
      <span>{c.story.scenes[active]}</span>
      <time ref={code} aria-hidden="true">
        00:00:00
      </time>
    </button>
  );
}
