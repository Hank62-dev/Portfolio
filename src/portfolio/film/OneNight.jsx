import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { computeStreaks, heatmapCells, lastDays, sumCounts } from '../../shared/lib/contributions';
import { GITHUB_USERNAME } from '../../shared/profile';
import { useGithub } from '../hooks/useGithub';
import { useLang } from '../i18n';
import { sound } from './sound';
import { useCinema } from './useCinema';

const W = 22; // one building per week
const H = 420;
const LIGHT = [0.09, 0.34, 0.55, 0.78, 1];
// stars scattered the same way on every visit
const STARS = Array.from({ length: 90 }, (_, i) => [(i * 73.7) % 100, (i * 41.3) % 62, (i % 4) * 0.5 + 0.8]);

/**
 * A year of commits as a city: a building per week, taller the busier it was, a lit window per day committed. Each building
 * waits for the night (`--n`) to reach its turn (`--i`) before its windows come on; without `--n` they are all on.
 */
function Skyline({ days, label }) {
  const { cells, weeks } = heatmapCells(days);
  const byWeek = Array.from({ length: weeks }, () => []);
  cells.forEach((cell) => byWeek[cell.col].push(cell));
  const most = Math.max(1, ...byWeek.map(sumCounts));

  return (
    <svg viewBox={`0 0 ${weeks * W} ${H}`} preserveAspectRatio="xMidYMax slice" className="pf-city" role="img" aria-label={label}>
      {byWeek.map((week, i) => {
        const height = 80 + Math.sqrt(sumCounts(week) / most) * (H - 150);
        return (
          <g key={week[0]?.date ?? i} transform={`translate(${i * W} ${H - height})`} style={{ '--i': (i * 23) % weeks }}>
            <g className="pf-tower" style={{ transformOrigin: `0px ${height}px` }}>
            <rect width={W - 2} height={height} fill="#080808" />
            <rect width={W - 2} height="1.5" fill="#3a3a3a" />
            {week.map((cell) => (
              <rect key={cell.date} className={(i * 7 + cell.row) % 19 === 0 ? 'pf-window is-restless' : 'pf-window'} x="6" y={10 + cell.row * 11} width="8" height="6" style={{ '--l': LIGHT[cell.level], animationDelay: `${(i % 11) * 0.7}s` }}>
                <title>{`${cell.date}: ${cell.count}`}</title>
              </rect>
            ))}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** A number that runs up to itself once `run` is true. */
function Count({ value, run }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!run || still || typeof value !== 'number') return undefined;
    const controls = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [run, still, value]);
  if (typeof value !== 'number') return '—';
  return (still ? value : shown).toLocaleString('en-US');
}

/** The year in four numbers, and the way to the profile they come from. */
function Figures({ days, repos, status, retry, run }) {
  const { c } = useLang();
  const a = c.activity;
  const numbers = [
    [days && sumCounts(days), a.contributions],
    [days && lastDays(days, 28).filter((d) => d.count).length, a.active],
    [days && computeStreaks(days).longest, a.longest],
    [repos, a.repos],
  ];

  return (
    <>
      <dl className="pf-gutter grid grid-cols-2 gap-y-8 text-center lg:grid-cols-4">
        {numbers.map(([value, label]) => (
          <div key={label}>
            <dd className="pf-figure">
              <Count value={value} run={run} />
            </dd>
            <dt className="pf-kicker mt-3">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 px-5">
        <p className="pf-kicker">{c.story.lights}</p>
        {!days && (
          <p className="text-bone-faint" role="status">
            {status === 'error' ? a.error : a.loading}
          </p>
        )}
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
    </>
  );
}

const Title = () => {
  const { c } = useLang();
  const s = c.story;
  return (
    <>
      <p className="pf-kicker">{s.scenes.night}</p>
      <h2 id="night-title" className="pf-title mt-6 !max-w-none">
        {s.nightTitle}
      </h2>
      <p className="mx-auto mt-6 max-w-[52ch] text-lead font-light text-bone-dim">{s.nightLede}</p>
    </>
  );
};

/** A principle, spoken over the night like a line in a film. */
function Beat({ name, body, progress, from }) {
  const opacity = useTransform(progress, [from, from + 0.04, from + 0.14, from + 0.18], [0, 1, 1, 0]);
  const y = useTransform(progress, [from, from + 0.18], [40, -40]);
  return (
    <motion.li className="pf-beat" style={{ opacity, y }}>
      <h3 className="pf-title !max-w-none">{name}</h3>
      <p>{body}</p>
    </motion.li>
  );
}

/** The held screen: one night from ten to six, run by the scroll. */
function Held({ github }) {
  const { c } = useLang();
  const { days } = github;
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });

  const [hour, setHour] = useState('22:00');
  const lastHour = useRef(22);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const minutes = 22 * 60 + Math.round((v * 8 * 60) / 10) * 10;
    const h = Math.floor(minutes / 60) % 24;
    setHour(`${String(h).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`);
    if (h !== lastHour.current) sound.tick();
    lastHour.current = h;
  });

  const lights = useTransform(scrollYProgress, [0.04, 0.72], [4, 62]);
  const moonX = useTransform(scrollYProgress, [0, 1], ['-38vw', '38vw']);
  const moonY = useTransform(scrollYProgress, [0, 0.5, 1], ['16svh', '0svh', '22svh']);
  const dawn = useTransform(scrollYProgress, [0.74, 0.92], [0, 1]);
  const stars = useTransform(scrollYProgress, [0.7, 0.9], [1, 0]);
  const title = useTransform(scrollYProgress, [0, 0.12, 0.18], [1, 1, 0]);
  const morning = useTransform(scrollYProgress, [0.8, 0.9], [0, 1]);
  const push = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const [isMorning, setIsMorning] = useState(false);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setIsMorning(v > 0.8));

  return (
    <div ref={box} className="h-[620svh]">
      <div className="pf-stage">
        <motion.div className="pf-dawn" style={{ opacity: dawn }} aria-hidden="true" />
        <motion.svg className="absolute inset-0 size-full" style={{ opacity: stars }} aria-hidden="true">
          {STARS.map(([x, y, r], i) => (
            <circle key={i} className="pf-star" cx={`${x}%`} cy={`${y}%`} r={r} fill="#fff" style={{ animationDelay: `${(i % 9) * 0.4}s` }} />
          ))}
        </motion.svg>
        <motion.i className="pf-moon" style={{ x: moonX, y: moonY, opacity: stars }} aria-hidden="true" />
        {/* two searchlights sweeping behind the city */}
        <i className="pf-beam" aria-hidden="true" />
        <i className="pf-beam is-right" aria-hidden="true" />
        <i className="pf-comet" aria-hidden="true" />
        <motion.div className="pf-skyline" style={{ '--n': lights, scale: push }}>
          {days && <Skyline days={days} label={c.activity.heatmapAlt(sumCounts(days))} />}
        </motion.div>

        {/* headlights going home along the street */}
        <i className="pf-traffic" aria-hidden="true" />
        <i className="pf-traffic is-back" aria-hidden="true" />

        <p className="pf-clock" aria-hidden="true">
          {hour}
        </p>
        <motion.div className="pf-nightcopy" style={{ opacity: title }}>
          <Title />
        </motion.div>
        <ul className="contents">
          {c.about.principles.map(([name, body], i) => (
            <Beat key={name} name={name} body={body} progress={scrollYProgress} from={0.2 + i * 0.19} />
          ))}
        </ul>
        <motion.div className="pf-morning" style={{ opacity: morning, pointerEvents: isMorning ? 'auto' : 'none' }}>
          <Figures {...github} run={isMorning} />
        </motion.div>
      </div>
    </div>
  );
}

export default function OneNight() {
  const { c } = useLang();
  const cinema = useCinema();
  const { status, data, retry } = useGithub();
  const github = { status, retry, days: data?.contributions, repos: data?.user?.publicRepos };
  const tally = useRef(null);
  const seen = useInView(tally, { once: true, amount: 0.4 });

  return (
    <div data-github-status={status}>
      {cinema ? (
        <Held github={github} />
      ) : (
        <div className="py-24">
          <div className="pf-gutter text-center">
            <Title />
          </div>
          <ul className="pf-gutter mt-16 grid gap-12 text-center">
            {c.about.principles.map(([name, body]) => (
              <li key={name}>
                <h3 className="pf-sub">{name}</h3>
                <p className="mx-auto mt-3 max-w-[44ch] font-light text-bone-dim">{body}</p>
              </li>
            ))}
          </ul>
          <div className="pf-skyline is-still my-12">{github.days && <Skyline days={github.days} label={c.activity.heatmapAlt(sumCounts(github.days))} />}</div>
          <div ref={tally}>
            <Figures {...github} run={seen} />
          </div>
        </div>
      )}
    </div>
  );
}
