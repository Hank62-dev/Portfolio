import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { byTier, projectHref } from '../data/projects';
import { useLang } from '../i18n';
import Cast from './Cast';
import City from './City';
import Intertitles from './Intertitles';
import { rise } from './rise';

/** Act III: the title, the principles as title cards, the cast of tools, the experiments, and the city of commits. */
export default function Night() {
  const { c, t } = useLang();
  const s = c.story;
  const still = useReducedMotion();

  return (
    <section id="night" aria-labelledby="night-title">
      <div className="pf-gutter grid min-h-[80svh] place-content-center justify-items-center text-center">
        <p className="pf-kicker">{s.scenes.night}</p>
        <motion.h2 id="night-title" className="pf-title mt-6 !max-w-none" {...rise(still)}>
          {s.nightTitle}
        </motion.h2>
        <motion.p className="mt-6 max-w-[52ch] text-lead font-light text-bone-dim" {...rise(still)}>
          {s.nightLede}
        </motion.p>
      </div>

      <Intertitles />
      <Cast />

      <div className="pf-gutter pt-20">
        <h3 className="pf-sub">{c.nav.lab}</h3>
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
      </div>

      <City />
    </section>
  );
}
