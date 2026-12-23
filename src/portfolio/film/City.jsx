import { ArrowUpRight } from 'lucide-react';
import { computeStreaks, heatmapCells, lastDays, sumCounts } from '../../shared/lib/contributions';
import { GITHUB_USERNAME } from '../../shared/profile';
import { useGithub } from '../hooks/useGithub';
import { useLang } from '../i18n';

const W = 22; // one building per week
const H = 420;
const LIGHT = [0.09, 0.32, 0.52, 0.76, 1];

/** A year of commits as a city at night: a building per week, taller the busier it was, a lit window per day committed. */
function Skyline({ days, label }) {
  const { cells, weeks } = heatmapCells(days);
  const byWeek = Array.from({ length: weeks }, () => []);
  cells.forEach((cell) => byWeek[cell.col].push(cell));
  const most = Math.max(1, ...byWeek.map(sumCounts));

  return (
    <svg viewBox={`0 0 ${weeks * W} ${H}`} preserveAspectRatio="xMidYMax slice" className="pf-city" role="img" aria-label={label}>
      {byWeek.map((week, i) => {
        const height = 96 + Math.sqrt(sumCounts(week) / most) * (H - 120);
        return (
          <g key={week[0]?.date ?? i} transform={`translate(${i * W} ${H - height})`}>
            <rect width={W - 2} height={height} fill="#0d0d0d" />
            <rect width={W - 2} height="1.5" fill="#333" />
            {week.map((cell) => (
              <rect key={cell.date} x="6" y={10 + cell.row * 11} width="8" height="6" fill="#ece9e3" opacity={LIGHT[cell.level]}>
                <title>{`${cell.date}: ${cell.count}`}</title>
              </rect>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function City() {
  const { c } = useLang();
  const a = c.activity;
  const { status, data, retry } = useGithub();
  const days = data?.contributions;
  const numbers = [
    [days && sumCounts(days), a.contributions],
    [days && lastDays(days, 28).filter((d) => d.count).length, a.active],
    [days && computeStreaks(days).longest, a.longest],
    [data?.user?.publicRepos, a.repos],
  ];

  return (
    <div data-github-status={status}>
      <dl className="pf-gutter grid grid-cols-2 gap-y-10 pt-24 text-center lg:grid-cols-4">
        {numbers.map(([value, label]) => (
          <div key={label}>
            <dd className="pf-figure">{typeof value === 'number' ? value.toLocaleString('en-US') : '—'}</dd>
            <dt className="pf-kicker mt-3">{label}</dt>
          </div>
        ))}
      </dl>
      {days ? (
        <Skyline days={days} label={a.heatmapAlt(sumCounts(days))} />
      ) : (
        <p className="pf-gutter py-20 text-center text-bone-faint" role="status">
          {status === 'error' ? a.error : a.loading}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-4 px-5 pt-8">
        <p className="pf-kicker">{c.story.lights}</p>
        {status === 'error' && (
          <button type="button" onClick={retry} className="pf-btn">
            {a.retry}
          </button>
        )}
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer" className="pf-link">
          {a.openProfile}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
