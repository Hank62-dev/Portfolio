import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { computeStreaks, heatmapCells, lastDays, sumCounts } from '../../shared/lib/contributions';
import { GITHUB_USERNAME } from '../../shared/profile';
import { LAYERS, byTier, deriveStack, projectHref } from '../data/projects';
import { useGithub } from '../hooks/useGithub';
import { useLang } from '../i18n';
import { rise } from './rise';

const LIGHT = [0.07, 0.24, 0.44, 0.7, 1];

/** The year of commits as windows of a building at night. */
function Lights() {
  const { c } = useLang();
  const a = c.activity;
  const { status, data, retry } = useGithub();
  const days = data?.contributions;
  const heat = days ? heatmapCells(days) : null;
  const numbers = [
    [days && sumCounts(days), a.contributions],
    [days && lastDays(days, 28).filter((d) => d.count).length, a.active],
    [days && computeStreaks(days).longest, a.longest],
    [data?.user?.publicRepos, a.repos],
  ];

  if (status === 'error')
    return (
      <div className="mt-20 border-y border-line-strong py-8" data-github-status={status}>
        <p>{a.error}</p>
        <button type="button" onClick={retry} className="pf-btn mt-5">
          {a.retry}
        </button>
      </div>
    );

  return (
    <div className="mt-24" data-github-status={status}>
      {heat ? (
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${heat.weeks * 14} 96`} className="w-full min-w-[640px] fill-bone" role="img" aria-label={a.heatmapAlt(sumCounts(days))}>
            {heat.cells.map((cell) => (
              <rect key={cell.date} x={cell.col * 14} y={cell.row * 14} width="8" height="11" opacity={LIGHT[cell.level]}>
                <title>{`${cell.date}: ${cell.count}`}</title>
              </rect>
            ))}
          </svg>
        </div>
      ) : (
        <p className="text-bone-faint" role="status">
          {a.loading}
        </p>
      )}
      <p className="pf-kicker mt-4">{c.story.lights}</p>
      <dl className="mt-12 grid grid-cols-2 border-t border-line-strong lg:grid-cols-4">
        {numbers.map(([value, label]) => (
          <div key={label} className="border-b border-line py-7 pr-4">
            <dd className="pf-figure">{typeof value === 'number' ? value.toLocaleString('en-US') : '—'}</dd>
            <dt className="mt-2 text-fine text-bone-faint">{label}</dt>
          </div>
        ))}
      </dl>
      <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer" className="pf-btn mt-9">
        {a.openProfile}
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}

/** Act III: the principles, the tools, the experiments and the nights that left a commit. */
export default function Night() {
  const { c, t } = useLang();
  const s = c.story;
  const still = useReducedMotion();
  const stack = useMemo(deriveStack, []);

  return (
    <section id="night" className="pf-gutter pf-block" aria-labelledby="night-title">
      <motion.h2 id="night-title" className="pf-title" {...rise(still)}>
        {s.nightTitle}
      </motion.h2>
      <motion.p className="mt-5 max-w-[52ch] text-lead font-light text-bone-dim" {...rise(still)}>
        {s.nightLede}
      </motion.p>

      <ul className="mt-20 grid gap-px bg-line md:grid-cols-3">
        {c.about.principles.map(([name, body]) => (
          <motion.li key={name} className="bg-ink-0 py-8 md:px-8 md:first:pl-0" {...rise(still)}>
            <h3 className="pf-sub">{name}</h3>
            <p className="mt-4 font-light leading-[1.7] text-bone-dim">{body}</p>
          </motion.li>
        ))}
      </ul>

      <h3 className="pf-sub mt-28">{s.tools}</h3>
      <dl className="mt-8 border-t border-line-strong">
        {LAYERS.map((layer) => (
          <div key={layer} className="grid gap-3 border-b border-line py-7 md:grid-cols-[240px_1fr]">
            <dt className="pf-kicker pt-1">{c.stack.layers[layer]}</dt>
            <dd className="flex flex-wrap gap-x-7 gap-y-2">
              {stack[layer].map((item) => (
                <span key={item.tech} className="pf-tool" title={c.stack.used(item.slugs.length)}>
                  {item.tech}
                  <sup>{item.slugs.length}</sup>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>

      <h3 className="pf-sub mt-28">{c.nav.lab}</h3>
      <ul className="mt-8 border-t border-line-strong">
        {byTier('lab').map((project) => (
          <li key={project.slug} className="border-b border-line">
            <Link to={projectHref(project)} className="pf-row">
              <b>{project.name}</b>
              <span>{t(project.tagline)}</span>
              <em>{project.year}</em>
            </Link>
          </li>
        ))}
      </ul>

      <Lights />
    </section>
  );
}
