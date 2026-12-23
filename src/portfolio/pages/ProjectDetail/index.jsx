import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { LAYERS, byTier, getProject, projectHref } from '../../data/projects';
import { useLang } from '../../i18n';
import { usePageMeta } from '../../hooks/usePageMeta';
import { goWithTransition } from '../../lib/transition';
import ProjectMark from '../../components/ProjectMark';
import NotFound from '../NotFound';

const BAND = {
  interface: 'bg-[#4535e8] text-white',
  service: 'bg-[#ff6b74] text-[#14123b]',
  data: 'bg-[#ffb31a] text-[#14123b]',
  delivery: 'bg-[#0a6b4e] text-white',
};

const ProjectDetail = () => {
  const { key } = useParams();
  const navigate = useNavigate();
  const { c, t } = useLang();
  const project = getProject(key);

  usePageMeta({
    title: project ? `${project.name} — Võ Gia Huy` : c.project.notFoundTitle,
    description: project ? t(project.summary) : c.project.notFoundBody,
  });

  if (!project) return <NotFound variant="project" />;

  const sequence = [...byTier('featured'), ...byTier('lab')];
  const index = sequence.findIndex((p) => p.slug === project.slug);
  const next = index >= 0 ? sequence[(index + 1) % sequence.length] : null;
  const openNext = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    goWithTransition(navigate, projectHref(next));
  };

  return (
    <article className="pt-28 pb-28">
      <div className="wrap">
        <Link to="/#work" className="inline-flex items-center gap-2 py-2 text-fine text-bone-dim hover:text-signal">
          <ArrowLeft size={15} aria-hidden="true" />
          {c.project.back}
        </Link>

        <header className="grid gap-7 py-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="text-fine text-bone-faint">
              {t(project.kind)}, {project.year}
            </p>
            <h1 className="mt-3 font-display text-[clamp(3rem,1.6rem+6vw,7rem)] leading-[0.98]">{project.name}</h1>
          </div>
          <div>
            <p className="text-lead leading-[1.55] text-bone-dim">{t(project.tagline)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {project.links.map((l, i) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={i === 0 ? 'pf-btn is-solid' : 'pf-btn'}>
                  {l.label === 'Live' ? c.work.live : l.label}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </header>

        <div className="aspect-[16/10] overflow-hidden rounded-card border border-line-strong bg-ink-2">
          {project.cover ? (
            <img src={project.cover} alt="" width="1440" height="900" className="size-full object-cover object-top" style={{ viewTransitionName: `cover-${project.slug}` }} />
          ) : (
            <ProjectMark project={project} label="" />
          )}
        </div>

        <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
          <div className="grid max-w-[68ch] content-start gap-12">
            <section aria-labelledby="ov">
              <h2 id="ov" className="mb-4 font-display text-h3">
                {c.project.overview}
              </h2>
              <p className="text-lead leading-[1.65]">{t(project.summary)}</p>
            </section>

            {project.role && (
              <section aria-labelledby="role">
                <h2 id="role" className="mb-4 font-display text-h3">
                  {c.project.role}
                </h2>
                <p className="text-bone-dim">{t(project.role)}</p>
              </section>
            )}

            {project.decisions.length > 0 && (
              <section aria-labelledby="notes">
                <h2 id="notes" className="mb-2 font-display text-h3">
                  {c.project.decisions}
                </h2>
                <ul>
                  {project.decisions.map((d) => (
                    <li key={d.en} className="border-b border-line py-5 text-bone-dim">
                      {t(d)}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside aria-labelledby="stk" className="lg:sticky lg:top-24 lg:self-start">
            <h2 id="stk" className="mb-4 font-display text-h3">
              {c.project.stack}
            </h2>
            <dl className="overflow-hidden rounded-card">
              {LAYERS.map((layer) => (
                <div key={layer} className={`px-6 py-5 ${BAND[layer]}`}>
                  <dt className="font-display text-lg font-bold">{c.story.layers[layer]}</dt>
                  <dd className="mt-1 text-fine leading-relaxed">{project.layers[layer].join(', ') || c.project.nolayer}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        {next && (
          <Link to={projectHref(next)} onClick={openNext} className="group mt-24 flex items-center justify-between gap-6 rounded-card bg-ink-1 p-7 transition-colors hover:bg-ink-2 sm:p-10">
            <span>
              <span className="block text-fine text-bone-faint">{c.project.next}</span>
              <span className="mt-1 block font-display text-h2 leading-none font-bold">{next.name}</span>
            </span>
            <ArrowRight size={34} className="shrink-0 transition-transform group-hover:translate-x-2" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
};

export default ProjectDetail;
