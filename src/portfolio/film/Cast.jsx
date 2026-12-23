import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LAYERS, deriveStack, getProject } from '../data/projects';
import { useLang } from '../i18n';
import { rise } from './rise';

/** The tools as a cast list: two leads from each layer, named with the projects they appear in; the rest are the ensemble. */
export default function Cast() {
  const { c } = useLang();
  const s = c.story;
  const still = useReducedMotion();
  const { leads, others } = useMemo(() => {
    const stack = deriveStack();
    const seen = new Set();
    const leads = [];
    const others = [];
    LAYERS.forEach((layer) => {
      let taken = 0;
      stack[layer].forEach((item) => {
        if (seen.has(item.tech)) return;
        seen.add(item.tech);
        if (taken < 2) {
          leads.push({ ...item, layer });
          taken += 1;
        } else others.push(item.tech);
      });
    });
    return { leads, others };
  }, []);
  const [lit, setLit] = useState(null);
  // the picture behind the name being read: a project that tool appears in
  const poster = lit && lit.slugs.map(getProject).find((p) => p?.cover)?.cover;

  return (
    <div className="pf-casting">
      {poster && <img key={poster} src={poster} alt="" className="pf-poster" aria-hidden="true" />}
      <div className="pf-gutter relative py-[clamp(90px,14vh,170px)]">
        <h3 className="pf-sub text-center">{s.cast}</h3>
        <ul className="mt-16 grid gap-2" onPointerLeave={() => setLit(null)}>
          {leads.map((item) => (
            <motion.li key={item.tech} className="pf-role" tabIndex={0} onPointerEnter={() => setLit(item)} onFocus={() => setLit(item)} {...rise(still)}>
              <span>{c.stack.layers[item.layer]}</span>
              <b>{item.tech}</b>
              <span>
                {item.slugs
                  .slice(0, 3)
                  .map((slug) => getProject(slug)?.name)
                  .join(', ')}
                {item.slugs.length > 3 && ` +${item.slugs.length - 3}`}
              </span>
            </motion.li>
          ))}
        </ul>
        <div className="mx-auto mt-20 max-w-4xl text-center">
          <p className="pf-kicker">{s.ensemble}</p>
          <p className="mt-5 text-fine font-light leading-[2.1] text-bone-faint">{others.join('  ·  ')}</p>
        </div>
      </div>
    </div>
  );
}
