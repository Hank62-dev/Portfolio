import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { byTier } from '../data/projects';
import { useLang } from '../i18n';
import { useCinema } from './useCinema';

/** The smaller builds, as frames on a strip of film that runs sideways as the page is scrolled. */
export default function Strip() {
  const { c, t } = useLang();
  const s = c.story;
  const cinema = useCinema();
  const list = byTier('archive').filter((p) => !p.offReel);
  const box = useRef(null);
  const strip = useRef(null);
  const [run, setRun] = useState(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (v) => -v * run);

  useLayoutEffect(() => {
    const el = strip.current;
    if (!el || !cinema) return undefined;
    const measure = () => setRun(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      watch.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [cinema]);

  const frames = list.map((project, i) => {
    const link = project.links.find((l) => l.label === 'Live') ?? project.links[0];
    const Tag = link ? 'a' : 'div';
    return (
      <li key={project.slug}>
        <Tag {...(link ? { href: link.url, target: '_blank', rel: 'noopener noreferrer' } : {})} className="pf-still">
          <span className="pf-still-picture">{project.cover ? <img src={project.cover} alt="" loading="lazy" /> : <b aria-hidden="true">{project.name}</b>}</span>
          <span className="pf-kicker mt-4 block">
            {String(i + 1).padStart(2, '0')}A · {project.year}
          </span>
          <strong>{project.name}</strong>
          <span className="pf-still-note">{t(project.tagline)}</span>
        </Tag>
      </li>
    );
  });

  return (
    <div ref={box} style={cinema ? { height: `calc(100svh + ${run}px)` } : undefined}>
      <div className={cinema ? 'pf-stage flex flex-col justify-center' : 'py-20'}>
        <div className="pf-gutter mb-8">
          <h3 className="pf-sub">{s.cuts}</h3>
          <p className="mt-2 text-bone-faint">{s.cutsLede}</p>
        </div>
        <div className={cinema ? '' : 'snap-x overflow-x-auto'}>
          <motion.ul ref={strip} className="pf-film" style={cinema ? { x } : undefined}>
            {frames}
          </motion.ul>
        </div>
      </div>
    </div>
  );
}
