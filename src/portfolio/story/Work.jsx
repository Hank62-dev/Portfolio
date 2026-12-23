import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Layers, Minus, Plus } from 'lucide-react';
import { LAYERS, byTier, projectHref } from '../data/projects';
import { useLang } from '../i18n';
import { goWithTransition } from '../lib/transition';
import ProjectMark from '../components/ProjectMark';
import Chapter from './Chapter';

const liveOf = (project) => project.links.find((l) => l.label === 'Live') ?? project.links[0];

/** A project: the product on the face, its layers underneath. */
function Card({ project, index }) {
  const { c, t } = useLang();
  const navigate = useNavigate();
  const [under, setUnder] = useState(false);
  const live = liveOf(project);
  const href = projectHref(project);
  const open = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    goWithTransition(navigate, href);
  };

  return (
    <li className="pf-card" style={{ '--i': index }}>
      <div className="flex flex-col gap-4 p-6 sm:p-9">
        <p className="text-fine text-bone-faint">
          {t(project.kind)}, {project.year}
        </p>
        <h3 className="font-display text-[clamp(2rem,1.4rem+2vw,3.2rem)] leading-none">{project.name}</h3>
        <p className="text-bone-dim">{t(project.tagline)}</p>
        <div className="mt-auto flex flex-wrap gap-2.5 pt-3">
          <Link to={href} onClick={open} className="pf-btn is-solid">
            {c.work.readCase}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          {live && (
            <a href={live.url} target="_blank" rel="noopener noreferrer" className="pf-btn">
              {live.label === 'Live' ? c.work.live : live.label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
        <button type="button" onClick={() => setUnder((v) => !v)} aria-pressed={under} className="flex items-center gap-2 self-start py-1 font-semibold text-signal">
          <Layers size={17} aria-hidden="true" />
          {under ? c.story.surface : c.story.xray}
        </button>
      </div>

      <div className="pf-face">
        <Link to={href} onClick={open} tabIndex={-1} aria-hidden="true" className="block size-full">
          {project.cover ? (
            <img src={project.cover} alt="" loading="lazy" className="size-full object-cover object-top" style={{ viewTransitionName: `cover-${project.slug}` }} />
          ) : (
            <ProjectMark project={project} label="" />
          )}
        </Link>
        <dl className={under ? 'pf-under is-open' : 'pf-under'} aria-hidden={!under}>
          {LAYERS.map((layer) => (
            <div key={layer} data-layer={layer}>
              <dt>{c.story.layers[layer]}</dt>
              <dd>{project.layers[layer].join(', ') || c.project.nolayer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </li>
  );
}

export default function Work() {
  const { c, t } = useLang();
  const [all, setAll] = useState(false);
  const featured = byTier('featured');
  const rest = byTier('archive');

  return (
    <Chapter id="work" tone="iris" title={c.story.workTitle} lede={c.story.workLede}>
      <ol className="grid gap-6">
        {featured.map((project, i) => (
          <Card key={project.slug} project={project} index={i} />
        ))}
      </ol>

      <div className="mt-12">
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="pf-btn">
          {all ? <Minus size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {all ? c.story.less : c.story.more(rest.length)}
        </button>
        <AnimatePresence initial={false}>
          {all && (
            <motion.ul className="overflow-hidden" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
              {rest.map((project) => {
                const link = liveOf(project);
                return (
                  <li key={project.slug} className="border-b border-line first:mt-6 first:border-t">
                    <a href={link?.url} target="_blank" rel="noopener noreferrer" className="group grid items-baseline gap-x-6 py-4 sm:grid-cols-[1fr_2fr_auto]">
                      <b className="font-display text-xl">{project.name}</b>
                      <span className="text-bone-dim">{t(project.tagline)}</span>
                      <span className="flex items-center gap-2 text-fine text-bone-faint">
                        {project.year}
                        {link && <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />}
                      </span>
                    </a>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </Chapter>
  );
}
