import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'motion/react';
import { ArrowUpRight, Check, Copy, Flame } from 'lucide-react';
import { profile, socials } from '../../shared/profile';
import { pushToast } from '../../shared/ui/Toast';
import { doorsFrom, useStoreData } from '../hooks/useStoreDoors';
import { useLang } from '../i18n';
import Chapter from './Chapter';

const Guestbook = lazy(() => import('../sections/Whispers'));

const arrivedAt = Date.now();
const clock = (ms) => {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
};

/** The end of the request: the answer, and how long it took. */
export default function Contact() {
  const { c } = useLang();
  const s = c.story;
  const box = useRef(null);
  const inView = useInView(box, { once: true, amount: 0.3 });
  const took = useRef(null);
  if (inView && took.current === null) took.current = clock(Date.now() - arrivedAt);
  const [copied, setCopied] = useState(false);
  const [guestbook, setGuestbook] = useState(false);
  const doors = doorsFrom(useStoreData(), c);

  const copy = () =>
    navigator.clipboard?.writeText(profile.email).then(
      () => {
        setCopied(true);
        pushToast(s.copied, { tone: 'success' });
        setTimeout(() => setCopied(false), 2000);
      },
      () => {}
    );

  return (
    <Chapter id="contact" tone="coral" title={s.contactTitle} lede={c.contact.lede}>
      <div ref={box}>
        <p className="font-mono text-fine">{s.response(took.current ?? '…')}</p>
        <a href={`mailto:${profile.email}`} className="mt-4 block font-display text-[clamp(1.7rem,0.4rem+5.2vw,5rem)] leading-tight font-bold break-all underline decoration-4 underline-offset-8 hover:no-underline">
          {profile.email}
        </a>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="pf-btn is-solid">
            {c.contact.write}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <button type="button" onClick={copy} className="pf-btn">
            {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            {copied ? c.contact.copied : c.contact.copy}
          </button>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-card bg-line-strong sm:grid-cols-2 lg:grid-cols-4">
          {socials.map((link) => (
            <li key={link.id}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="group flex h-full items-center justify-between gap-3 bg-ink-0 p-5 hover:bg-ink-1">
                <span>
                  <b className="block font-display text-xl">{link.label}</b>
                  <small className="text-bone-dim">{link.handle}</small>
                </span>
                <ArrowUpRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        {doors.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2.5" id="studio">
            <h3 className="mr-2 font-display text-xl">{s.shop}</h3>
            {doors.map((door) => (
              <Link key={door.id} to={door.to} className="pf-chip hover:bg-bone hover:text-ink-0" title={door.note}>
                {door.label}
              </Link>
            ))}
          </div>
        )}

        <button type="button" onClick={() => setGuestbook((v) => !v)} aria-expanded={guestbook} className="mt-10 flex items-center gap-2 py-1 font-semibold underline underline-offset-4">
          <Flame size={17} aria-hidden="true" />
          {guestbook ? s.closeGuestbook : s.guestbook}
        </button>
        {guestbook && (
          <div className="dark-island mt-5 rounded-card bg-[#14123b] p-4 sm:p-7">
            <Suspense fallback={<p role="status">{c.whispers.loading}</p>}>
              <Guestbook />
            </Suspense>
          </div>
        )}
      </div>
    </Chapter>
  );
}
