import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box, X } from 'lucide-react';
import { byTier, projectHref } from '../data/projects';
import { useLang } from '../i18n';
import Chapter from './Chapter';

const Gallery = lazy(() => import('../sections/Immersive'));

export default function Delivery() {
  const { c, t } = useLang();
  const s = c.story;
  const [gallery, setGallery] = useState(false);

  return (
    <Chapter id="lab" tone="jade" title={s.labTitle} lede={s.labLede}>
      <ul className="grid gap-4 md:grid-cols-2">
        {byTier('lab').map((project) => (
          <li key={project.slug}>
            <Link to={projectHref(project)} className="group flex h-full flex-col gap-3 rounded-card bg-ink-1 p-7 transition-colors hover:bg-ink-2">
              <span className="flex items-start justify-between gap-4">
                <b className="font-display text-3xl leading-tight">{project.name}</b>
                <ArrowUpRight className="shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              </span>
              <span className="text-bone-dim">{t(project.tagline)}</span>
              <span className="mt-auto pt-2 text-fine text-bone-faint">{t(project.kind)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => setGallery((v) => !v)} aria-expanded={gallery} className="pf-btn is-solid">
          {gallery ? <X size={17} aria-hidden="true" /> : <Box size={17} aria-hidden="true" />}
          {gallery ? s.closeGallery : s.gallery}
        </button>
        {!gallery && <span className="text-fine text-bone-faint">{s.galleryNote}</span>}
      </div>
      {gallery && (
        <div className="mt-6">
          <Suspense fallback={<p role="status">{c.immersive.loading}</p>}>
            <Gallery />
          </Suspense>
        </div>
      )}
    </Chapter>
  );
}
