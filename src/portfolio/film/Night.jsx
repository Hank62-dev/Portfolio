import { Link } from 'react-router-dom';
import { byTier, projectHref } from '../data/projects';
import { useLang } from '../i18n';
import Cast from './Cast';
import OneNight from './OneNight';
import { sound } from './sound';

/** Act III: one night over the city of commits, the cast of tools on their posters, and the takes from the lab. */
export default function Night() {
  const { c, t } = useLang();
  const s = c.story;

  return (
    <section id="night" aria-labelledby="night-title">
      <OneNight />
      <Cast />

      <div className="pf-gutter py-[clamp(90px,14vh,160px)]">
        <h3 className="pf-sub text-center">{c.nav.lab}</h3>
        <ul className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {byTier('lab').map((project, i) => (
            <li key={project.slug}>
              <Link to={projectHref(project)} className="pf-take" onPointerEnter={sound.tick}>
                <i aria-hidden="true" />
                <span>
                  <small>
                    {s.take} {i + 1} · {project.year}
                  </small>
                  <b>{project.name}</b>
                  <em>{t(project.tagline)}</em>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
