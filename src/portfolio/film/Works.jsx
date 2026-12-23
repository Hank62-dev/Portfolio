import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { byTier, projectHref } from '../data/projects';
import { useLang } from '../i18n';
import { goWithTransition } from '../lib/transition';
import { rise } from './rise';

const liveOf = (project) => project.links.find((l) => l.label === 'Live') ?? project.links[0];

/** One project, one scene: its screen comes up out of black and white as it takes the frame; the next scene slides over it. */
function Scene({ project, index, total }) {
  const { c, t } = useLang();
  const navigate = useNavigate();
  const still = useReducedMotion();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'start start'] });
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [1.18, 1]);
  const grey = useTransform(scrollYProgress, [0.55, 1], still ? [0, 0] : [1, 0]);
  const filter = useMotionTemplate`grayscale(${grey}) contrast(1.04)`;
  const href = projectHref(project);
  const live = liveOf(project);
  const open = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    goWithTransition(navigate, href);
  };

  return (
    <li ref={box} className="pf-scene">
      <Link to={href} onClick={open} className="pf-frame" tabIndex={-1} aria-hidden="true">
        <motion.img src={project.cover} alt="" loading="lazy" style={{ scale, filter, viewTransitionName: `cover-${project.slug}` }} />
      </Link>
      <div className="pf-slate">
        <div className="min-w-0">
          <p className="pf-kicker">
            {index + 1} / {total} &nbsp; {t(project.kind)}, {project.year}
          </p>
          <h3 className="pf-work">{project.name}</h3>
        </div>
        <div>
          <p className="font-light leading-[1.65] text-bone-dim">{t(project.tagline)}</p>
          {project.role && (
            <p className="mt-2 text-fine leading-relaxed text-bone-faint max-lg:hidden">
              <span className="text-bone">{c.story.myPart}:</span> {t(project.role)}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={href} onClick={open} className="pf-btn is-solid">
              {c.work.readCase}
            </Link>
            {live && (
              <a href={live.url} target="_blank" rel="noopener noreferrer" className="pf-btn">
                {live.label === 'Live' ? c.work.live : live.label}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/** The smaller builds: a plain list; the one pointed at shows its picture beside the list, if it has one. */
function DeletedScenes() {
  const { c, t } = useLang();
  const list = byTier('archive');
  const [seen, setSeen] = useState(list.find((p) => p.cover));

  return (
    <div className="pf-gutter pf-block grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
      <div>
        <h3 className="pf-sub">{c.story.cuts}</h3>
        <p className="mt-3 text-bone-faint">{c.story.cutsLede}</p>
        <ul className="mt-9 border-t border-line-strong">
          {list.map((project) => {
            const link = liveOf(project);
            const Row = link ? 'a' : 'div';
            return (
              <li key={project.slug} className="border-b border-line" onPointerEnter={() => project.cover && setSeen(project)} onFocus={() => project.cover && setSeen(project)}>
                <Row {...(link ? { href: link.url, target: '_blank', rel: 'noopener noreferrer' } : {})} className="pf-row">
                  <b>{project.name}</b>
                  <span>{t(project.tagline)}</span>
                  <em>{project.year}</em>
                </Row>
              </li>
            );
          })}
        </ul>
      </div>
      {seen && (
        <figure className="sticky top-28 self-start max-lg:hidden" aria-hidden="true">
          <img key={seen.slug} src={seen.cover} alt="" loading="lazy" className="pf-peek" />
          <figcaption className="pf-kicker mt-3">{seen.name}</figcaption>
        </figure>
      )}
    </div>
  );
}

export default function Works() {
  const { c } = useLang();
  const still = useReducedMotion();
  const featured = byTier('featured');

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="pf-gutter pt-[clamp(120px,18vh,220px)] pb-20">
        <motion.h2 id="work-title" className="pf-title" {...rise(still)}>
          {c.story.worksTitle}
        </motion.h2>
        <motion.p className="mt-5 max-w-[44ch] text-lead font-light text-bone-dim" {...rise(still)}>
          {c.story.worksLede}
        </motion.p>
      </div>
      <ol>
        {featured.map((project, i) => (
          <Scene key={project.slug} project={project} index={i} total={featured.length} />
        ))}
      </ol>
      <DeletedScenes />
    </section>
  );
}
