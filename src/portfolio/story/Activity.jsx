import { useRef } from 'react';
import NumberFlow from '@number-flow/react';
import { useInView } from 'motion/react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { computeStreaks, heatmapCells, lastDays, sumCounts } from '../../shared/lib/contributions';
import { timeAgo } from '../../shared/lib/format';
import { GITHUB_USERNAME } from '../../shared/profile';
import { useGithub } from '../hooks/useGithub';
import { useLang } from '../i18n';
import Chapter from './Chapter';

const LEVEL = ['rgb(255 255 255 / 0.08)', 'rgb(255 179 26 / 0.3)', 'rgb(255 179 26 / 0.52)', 'rgb(255 179 26 / 0.76)', '#ffb31a'];

const Stat = ({ value, label, seen }) => (
  <div className="border-t-2 border-signal pt-4">
    <dd className="font-display text-[clamp(2.6rem,1.6rem+3.4vw,4.6rem)] leading-none font-bold">
      {value == null ? '—' : <NumberFlow value={seen ? value : 0} />}
    </dd>
    <dt className="mt-2 text-fine text-bone-dim">{label}</dt>
  </div>
);

export default function Activity() {
  const { c, lang } = useLang();
  const a = c.activity;
  const { status, data, retry } = useGithub();
  const box = useRef(null);
  const seen = useInView(box, { once: true, amount: 0.2 });
  const days = data?.contributions;
  const heat = days ? heatmapCells(days) : null;
  const total = days ? sumCounts(days) : null;
  const recent = data?.repos?.slice(0, 5) ?? [];

  return (
    <Chapter id="activity" tone="night" title={c.story.dataTitle} lede={a.lede}>
      <div ref={box} data-github-status={status}>
        {status === 'error' ? (
          <div className="rounded-card bg-ink-1 p-8">
            <p className="font-display text-2xl">{a.error}</p>
            <p className="mt-2 text-bone-dim">{a.errorHelp}</p>
            <button type="button" onClick={retry} className="pf-btn mt-5">
              <RotateCcw size={16} aria-hidden="true" />
              {a.retry}
            </button>
          </div>
        ) : (
          <>
            {status === 'loading' && (
              <p className="mb-6 text-bone-dim" role="status">
                {a.loading}
              </p>
            )}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4">
              <Stat seen={seen} value={total} label={a.contributions} />
              <Stat seen={seen} value={days ? lastDays(days, 28).filter((d) => d.count).length : null} label={a.active} />
              <Stat seen={seen} value={days ? computeStreaks(days).longest : null} label={a.longest} />
              <Stat seen={seen} value={data?.user?.publicRepos ?? null} label={a.repos} />
            </dl>

            {heat && (
              <figure className="mt-14">
                <figcaption className="mb-3 text-fine text-bone-dim">{a.heatmap}</figcaption>
                <div className="overflow-x-auto pb-2">
                  <svg viewBox={`0 0 ${heat.weeks * 15} 103`} className="w-full min-w-[640px]" role="img" aria-label={a.heatmapAlt(total)}>
                    {heat.cells.map((cell) => (
                      <rect key={cell.date} x={cell.col * 15} y={cell.row * 15} width="12" height="12" rx="3" fill={LEVEL[cell.level]}>
                        <title>{`${cell.date}: ${cell.count}`}</title>
                      </rect>
                    ))}
                  </svg>
                </div>
              </figure>
            )}

            {recent.length > 0 && (
              <div className="mt-12">
                <h3 className="mb-4 font-display text-2xl">{a.recent}</h3>
                <ul className="flex flex-wrap gap-2.5">
                  {recent.map((repo) => (
                    <li key={repo.name}>
                      <a href={repo.url} target="_blank" rel="noopener noreferrer" className="pf-chip hover:bg-bone hover:text-ink-0">
                        {repo.name}
                        {repo.pushedAt && <span className="opacity-65">{timeAgo(repo.pushedAt, lang)}</span>}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer" className="pf-btn mt-10">
          {a.openProfile}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </Chapter>
  );
}
