import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LAYERS, deriveStack, getProject } from '../data/projects';
import { useLang } from '../i18n';
import { rise } from './rise';
import { sound } from './sound';

/**
 * Two leads from each layer, each with its filmography: the projects it appears in that have a picture of the running product.
 * Each lead opens on a film nobody before it has opened on, so the wall of posters does not show one picture eight times.
 */
const useCast = () =>
  useMemo(() => {
    const stack = deriveStack();
    const seen = new Set();
    const used = new Set();
    const leads = [];
    const others = [];
    LAYERS.forEach((layer) => {
      let taken = 0;
      stack[layer].forEach((item) => {
        if (seen.has(item.tech)) return;
        seen.add(item.tech);
        const films = item.slugs.map(getProject).filter((p) => p?.cover && !p.repoShot);
        if (taken < 2 && films.length) {
          const fresh = films.findIndex((p) => !used.has(p.slug));
          const start = Math.max(0, fresh);
          used.add(films[start].slug);
          leads.push({ tech: item.tech, layer, count: item.slugs.length, films: [...films.slice(start), ...films.slice(0, start)] });
          taken += 1;
        } else others.push(item.tech);
      });
    });
    return { leads, others };
  }, []);

/** A character poster. Pointed at (or focused), it runs through the films one after another. */
function Poster({ lead, layer, credit, still }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const film = lead.films[at % lead.films.length];

  useEffect(() => {
    if (!playing || still || lead.films.length < 2) return undefined;
    const step = () => {
      setAt((n) => n + 1);
      sound.tick();
    };
    step();
    const timer = window.setInterval(step, 900);
    return () => window.clearInterval(timer);
  }, [playing, still, lead.films.length]);

  return (
    <button type="button" className="pf-star-poster" onPointerEnter={() => setPlaying(true)} onPointerLeave={() => setPlaying(false)} onFocus={() => setPlaying(true)} onBlur={() => setPlaying(false)} onClick={() => setAt((n) => n + 1)}>
      {/* the whole picture in the middle; a blurred copy of it fills the rest of the tall poster */}
      <img key={`${film.slug}-glow`} src={film.cover} alt="" loading="lazy" className="pf-star-glow" />
      <img key={film.slug} src={film.cover} alt="" loading="lazy" className="pf-star-still" />
      <span className="pf-kicker">{layer}</span>
      <span className="pf-star-name">
        <b>{lead.tech}</b>
        <em>{film.name}</em>
        <small>{credit(lead.count)}</small>
      </span>
    </button>
  );
}

export default function Cast() {
  const { c } = useLang();
  const s = c.story;
  const still = useReducedMotion();
  const { leads, others } = useCast();

  return (
    <div className="pf-gutter py-[clamp(90px,14vh,160px)]">
      <h3 className="pf-title mx-auto text-center">{s.cast}</h3>
      <p className="mt-5 text-center text-bone-faint">{s.castHint}</p>
      <ul className="mt-14 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {leads.map((lead, i) => (
          <motion.li key={lead.tech} {...rise(still)} transition={{ duration: 0.8, delay: (i % 4) * 0.08 }}>
            <Poster lead={lead} layer={c.stack.layers[lead.layer]} credit={s.credit} still={still} />
          </motion.li>
        ))}
      </ul>
      <div className="mx-auto mt-20 max-w-4xl text-center">
        <p className="pf-kicker">{s.ensemble}</p>
        <p className="mt-5 text-fine font-light leading-[2.1] text-bone-faint">{others.join('  ·  ')}</p>
      </div>
    </div>
  );
}
