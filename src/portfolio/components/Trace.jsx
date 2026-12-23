import { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/chapters';
import { useLang } from '../i18n';
import { useActiveSection } from '../hooks/useActiveSection';
import { jumpTo } from '../lib/scroll';

const IDS = CHAPTERS.map((chapter) => chapter.id);

/** The reader's position as a trace: one span per chapter, filling as it is read; press one to jump there. */
export default function Trace() {
  const { c } = useLang();
  const active = useActiveSection(IDS) || 'top';
  const bars = useRef({});

  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      CHAPTERS.forEach(({ id }) => {
        const section = document.getElementById(id);
        const bar = bars.current[id];
        if (!section || !bar) return;
        const { top, height } = section.getBoundingClientRect();
        bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (line - top) / height))})`;
      });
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
    <nav className="pf-trace pf-pill" aria-label="Trace">
      {CHAPTERS.map(({ id, color }) => (
        <button key={id} type="button" onClick={jumpTo(id)} aria-current={active === id ? 'true' : undefined} aria-label={c.story.chapters[id]}>
          <i style={{ '--span': color }}>
            <b ref={(el) => (bars.current[id] = el)} style={{ transform: 'scaleX(0)' }} />
          </i>
          <span aria-hidden="true">{c.story.chapters[id]}</span>
        </button>
      ))}
    </nav>
  );
}
