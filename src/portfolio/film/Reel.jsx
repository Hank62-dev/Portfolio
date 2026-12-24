import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { byTier, projectHref } from '../data/projects';
import { useLang } from '../i18n';
import { goWithTransition } from '../lib/transition';
import { runTo } from './scroll';
import { sound } from './sound';
import { useCinema } from './useCinema';

const liveOf = (project) => project.links.find((l) => l.label === 'Live') ?? project.links[0];

/** The words under the screen: which project, what it is, and the ways in. */
function Slate({ project }) {
  const { c, t } = useLang();
  const navigate = useNavigate();
  const href = projectHref(project);
  const live = liveOf(project);
  const open = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    goWithTransition(navigate, href);
  };

  return (
    <div className="pf-slate">
      <div className="min-w-0">
        <p className="pf-kicker">
          {t(project.kind)}, {project.year}
        </p>
        <h3 className="pf-work">{project.name}</h3>
      </div>
      <div>
        <p className="font-light leading-[1.6] text-bone-dim">{t(project.tagline)}</p>
        {project.role && (
          <p className="pf-subtitle">
            {c.story.myPart}: {t(project.role)}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3 lg:justify-end">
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
  );
}

/**
 * One shot on the pinned screen. `p` runs over the reel in scene units, so `p - index` is this scene's own time: the aperture
 * opens from a slit, the name stands over the dark picture, then the picture comes up into colour and pushes in.
 */
function Shot({ project, index, p, playing }) {
  const film = useRef(null);
  useEffect(() => {
    const video = film.current;
    if (!video) return;
    if (playing) video.play()?.catch(() => {});
    else video.pause();
  }, [playing]);
  // the screen takes the picture's own shape, so none of it is cut off
  const [ratio, setRatio] = useState(1.6);
  const at = useTransform(p, (v) => v - index);
  const slit = useTransform(at, [0, 0.2], [50, 0], { clamp: true });
  const clipPath = useMotionTemplate`inset(${slit}% 0 ${slit}% 0)`;
  const opacity = useTransform(at, (v) => (v <= 0 && index > 0 ? 0 : 1));
  // settled by 0.6: from there the whole picture is on screen, nothing cut off
  const scale = useTransform(at, [0, 0.6], [1.14, 1]);
  const grey = useTransform(at, [0.34, 0.6], [1, 0]);
  const light = useTransform(at, [0.3, 0.52], [0.26, 1]);
  const filter = useMotionTemplate`grayscale(${grey}) brightness(${light})`;
  const name = useTransform(at, [0.04, 0.16, 0.36, 0.48], [0, 1, 1, 0]);
  const zoom = useTransform(at, [0, 0.55], [1.16, 0.94]);
  const spread = useTransform(at, [0, 0.55], ['0.06em', '0em']);

  return (
    <motion.div className="pf-shot" style={{ opacity, clipPath, zIndex: index, '--ratio': ratio }}>
      <img src={project.cover} alt="" className="pf-glow" />
      <div className="pf-screen">
        {project.video ? (
          <motion.video ref={film} src={project.video} poster={project.cover} muted loop playsInline preload="metadata" style={{ scale, filter }} />
        ) : (
          <motion.img src={project.cover} alt="" style={{ scale, filter }} onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} />
        )}
      </div>
      <motion.p className="pf-bigname" style={{ opacity: name, scale: zoom, letterSpacing: spread }}>
        {project.name}
      </motion.p>
    </motion.div>
  );
}

function PinnedReel({ projects }) {
  const box = useRef(null);
  const count = projects.length;
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const p = useTransform(scrollYProgress, (v) => v * count);
  const [now, setNow] = useState(0);
  useMotionValueEvent(p, 'change', (v) => setNow(Math.min(count - 1, Math.max(0, Math.floor(v)))));
  useEffect(() => sound.tick(), [now]);
  // the words arrive once the name has left the screen
  const [spoken, setSpoken] = useState(false);
  useMotionValueEvent(p, 'change', (v) => setSpoken(v - Math.floor(Math.min(v, count - 0.001)) > 0.42 || v >= count));
  const jump = (i) => {
    const el = box.current;
    const step = (el.offsetHeight - window.innerHeight) / count;
    runTo(el.getBoundingClientRect().top + window.scrollY + step * (i + 0.7));
  };

  return (
    <div ref={box} style={{ height: `${count * 150 + 100}svh` }}>
      <div className="pf-stage pf-reel">
        <div className="relative min-h-0">
          {projects.map((project, i) => (
            <Shot key={project.slug} project={project} index={i} p={p} playing={i === now} />
          ))}
        </div>
        <div className="pf-gutter relative z-10">
          <AnimatePresence mode="wait">
            <motion.div key={projects[now].slug} initial={{ opacity: 0, y: 26 }} animate={{ opacity: spoken ? 1 : 0, y: spoken ? 0 : 26 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.4 }} style={{ pointerEvents: spoken ? 'auto' : 'none' }}>
              <Slate project={projects[now]} />
            </motion.div>
          </AnimatePresence>
          <ol className="pf-reelmarks">
            {projects.map((project, i) => (
              <li key={project.slug}>
                <button type="button" onClick={() => jump(i)} aria-label={project.name} aria-current={i === now ? 'true' : undefined} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function Reel() {
  const cinema = useCinema();
  const projects = byTier('featured').filter((p) => !p.offReel);

  if (cinema) return <PinnedReel projects={projects} />;
  return (
    <ol className="pf-gutter grid gap-20 pb-10">
      {projects.map((project) => (
        <li key={project.slug}>
          <img src={project.cover} alt="" loading="lazy" className="mb-6 h-auto w-full" />
          <Slate project={project} />
        </li>
      ))}
    </ol>
  );
}
