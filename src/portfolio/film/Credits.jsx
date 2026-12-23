import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { profile, socials } from '../../shared/profile';
import { pushToast } from '../../shared/ui/Toast';
import { LAYERS, deriveStack } from '../data/projects';
import { doorsFrom, useStoreData } from '../hooks/useStoreDoors';
import { useLang } from '../i18n';
import { rise } from './rise';

const Gallery = lazy(() => import('../sections/Immersive'));
const Guestbook = lazy(() => import('../sections/Whispers'));

const arrivedAt = Date.now();
const clock = (ms) => {
  const seconds = Math.round(ms / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
};

/** The end credits: who made it, with what, and the address for the next part. */
export default function Credits() {
  const { c, t } = useLang();
  const s = c.story;
  const still = useReducedMotion();
  const roll = useRef(null);
  const inView = useInView(roll, { once: true, amount: 0.4 });
  const watched = useRef(null);
  if (inView && watched.current === null) watched.current = clock(Date.now() - arrivedAt);
  const [open, setOpen] = useState(null); // 'gallery' | 'guestbook'
  const doors = doorsFrom(useStoreData(), c);
  // the lead of each layer: the tool most of the projects use
  const cast = useMemo(() => {
    const stack = deriveStack();
    return LAYERS.map((layer) => stack[layer][0]?.tech).filter(Boolean);
  }, []);

  const lines = [
    [s.credits.written, profile.name],
    [s.credits.cast, cast.join(', ')],
    [s.credits.crew, s.credits.crewNames],
    [s.credits.location, t(profile.location)],
    [s.credits.runtime, watched.current ?? '00:00'],
  ];
  const copy = () => navigator.clipboard?.writeText(profile.email).then(() => pushToast(s.copied, { tone: 'success' }), () => {});

  return (
    <section id="contact" className="pf-gutter pf-block text-center" aria-labelledby="contact-title">
      <dl ref={roll} className="mx-auto grid max-w-3xl gap-8">
        {lines.map(([role, name]) => (
          <motion.div key={role} className="pf-credit" {...rise(still)}>
            <dt>{role}</dt>
            <dd>{name}</dd>
          </motion.div>
        ))}
      </dl>

      <motion.h2 id="contact-title" className="pf-title mx-auto mt-40" {...rise(still)}>
        {s.next}
      </motion.h2>
      <p className="mt-6 text-lead font-light text-bone-dim">{s.nextAsk}</p>
      <a href={`mailto:${profile.email}`} className="pf-mail">
        {profile.email}
      </a>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={`mailto:${profile.email}`} className="pf-btn is-solid">
          {c.contact.write}
        </a>
        <button type="button" onClick={copy} className="pf-btn">
          {c.contact.copy}
        </button>
      </div>

      <ul className="mt-16 flex flex-wrap justify-center gap-x-10 gap-y-4">
        {socials.map((link) => (
          <li key={link.id}>
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="pf-link">
              {link.label}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-24 flex flex-wrap justify-center gap-x-10 gap-y-4 border-t border-line pt-10">
        {[
          ['gallery', s.behind, s.closeBehind],
          ['guestbook', s.guestbook, s.closeGuestbook],
        ].map(([id, label, close]) => (
          <button key={id} type="button" onClick={() => setOpen((v) => (v === id ? null : id))} aria-expanded={open === id} className="pf-link">
            {open === id ? close : label}
          </button>
        ))}
        {doors.map((door) => (
          <Link key={door.id} to={door.to} className="pf-link" title={door.note}>
            {door.label}
          </Link>
        ))}
      </div>
      <p className="pf-fin">{s.fin}</p>
      {open === 'guestbook' && (
        <div className="mt-10 text-left">
          <Suspense fallback={<p role="status">…</p>}>
            <Guestbook />
          </Suspense>
        </div>
      )}
      {open === 'gallery' && (
        <Suspense fallback={null}>
          <Gallery onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </section>
  );
}
