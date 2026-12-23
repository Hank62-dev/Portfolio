import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { profile } from '../../shared/profile';
import { useLang } from '../i18n';
import { jumpTo } from '../lib/scroll';

// Bottom first, so the layer people touch is painted on top.
const PLANES = [
  { layer: 'delivery', to: 'lab', level: 3 },
  { layer: 'data', to: 'activity', level: 2 },
  { layer: 'service', to: 'stack', level: 1 },
  { layer: 'interface', to: 'work', level: 0 },
];

/** What is drawn on each plane: a small picture of that layer. */
const FACE = {
  interface: () => (
    <div className="grid grid-cols-3 gap-2">
      <i className="col-span-3 h-7 rounded-lg bg-white/90" />
      <i className="col-span-2 h-20 rounded-lg bg-white/35" />
      <i className="h-20 rounded-lg bg-white/60" />
      <i className="h-9 rounded-full bg-[#ffd166]" />
    </div>
  ),
  service: () => (
    <ul className="grid gap-2 font-mono text-[0.82rem]">
      {['GET  /api/work', 'POST /api/hello', 'GET  /api/huy  200'].map((line) => (
        <li key={line} className="rounded-md bg-black/12 px-2.5 py-1.5 whitespace-pre">
          {line}
        </li>
      ))}
    </ul>
  ),
  data: () => (
    <div className="grid grid-cols-4 gap-1.5">
      {Array.from({ length: 20 }, (_, i) => (
        <i key={i} className={i < 4 ? 'h-4 rounded bg-black/40' : 'h-4 rounded bg-black/15'} />
      ))}
    </div>
  ),
  delivery: () => (
    <div className="flex items-center">
      {['build', 'test', 'ship'].map((step, i) => (
        <span key={step} className="flex flex-1 items-center font-mono text-[0.8rem]">
          {i > 0 && <i className="h-0.5 flex-1 bg-white/60" />}
          <b className="rounded-full border-2 border-white/80 px-2.5 py-1 font-medium">{step}</b>
        </span>
      ))}
    </div>
  ),
};

const LOOK = {
  interface: 'bg-[#4535e8] text-white',
  service: 'bg-[#ff6b74] text-[#14123b]',
  data: 'bg-[#ffb31a] text-[#14123b]',
  delivery: 'bg-[#0a6b4e] text-white',
};

function Plane({ layer, to, level, progress, label, still }) {
  const gap = useTransform(progress, [0, 1], still ? [84, 84] : [76, 132]);
  const y = useTransform(gap, (value) => (level - 1.5) * value);
  const Face = FACE[layer];

  return (
    <motion.a
      href={`/#${to}`}
      onClick={jumpTo(to)}
      className={`pf-plane ${LOOK[layer]}`}
      style={{ y, rotateX: 57, rotateZ: -40 }}
      whileHover={{ x: 16 }}
      whileFocus={{ x: 16 }}
    >
      <span className="font-display text-2xl font-bold">{label}</span>
      <span aria-hidden="true">
        <Face />
      </span>
    </motion.a>
  );
}

const word = {
  hidden: { y: '105%' },
  shown: (i) => ({ y: 0, transition: { delay: 0.1 + i * 0.09, duration: 0.8, ease: [0.16, 1, 0.3, 1] } }),
};

export default function Hero() {
  const { c, t } = useLang();
  const s = c.story;
  const still = useReducedMotion();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end start'] });

  return (
    <section id="top" ref={box} className="relative bg-ink-0 pt-24 pb-24 lg:min-h-[100svh]" aria-labelledby="hero-name">
      <div className="wrap grid items-center gap-6 lg:min-h-[calc(100svh-13rem)] lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="text-lead text-bone-dim">{s.hello}</p>
          <h1 id="hero-name" className="mt-2 font-display text-[clamp(3.6rem,min(1rem+11vw,17svh),10.5rem)] leading-[0.9]" aria-label={profile.name}>
            {profile.name.split(' ').map((part, i) => (
              <span key={part} className="inline-block overflow-hidden -mt-[0.1em] pt-[0.16em] pr-[0.2em] pb-[0.02em] align-top" aria-hidden="true">
                <motion.span className="inline-block" variants={word} custom={i} initial={still ? false : 'hidden'} animate="shown">
                  {part}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-[46ch] text-lead leading-[1.6]">{s.lede}</p>
          <p className="mt-3 text-bone-faint">{s.where}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/#work" onClick={jumpTo('work')} className="pf-btn is-solid">
              {s.ctaWork}
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a href={`mailto:${profile.email}`} className="pf-btn">
              {s.ctaTalk}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <p className="sr-only">{t(profile.location)}</p>
        </div>

        <div>
          <div className="pf-stack">
            {PLANES.map((plane) => (
              <Plane key={plane.layer} {...plane} progress={scrollYProgress} label={s.layers[plane.layer]} still={still} />
            ))}
          </div>
          <p className="text-center text-fine text-bone-faint max-lg:hidden">{s.peel}</p>
        </div>
      </div>
    </section>
  );
}
