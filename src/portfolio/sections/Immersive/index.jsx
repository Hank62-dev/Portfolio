import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectHref, projects as allProjects } from '../../data/projects';
import { qualityTier, readEnvironment } from '../../lib/capabilities';
import { useLang } from '../../i18n';
import { clampRail, nearest } from '../../scene/exhibit/layout';

const VrGallery = lazy(() => import('./VrGallery'));

// The order works are hung in: team projects first, then personal ones, then studies (as in the walkable gallery).
const RANK = (p) => (p.kind.en.startsWith('Team project') ? 0 : p.kind.en.startsWith('Full-stack ·') || p.kind.en.startsWith('AI ·') ? 1 : 2);
const topTech = (p) => [...p.layers.interface, ...p.layers.service, ...p.layers.data, ...p.layers.delivery];
const pad = (n) => String(n).padStart(2, '0');

/**
 * The screening room, over the whole window: a black hall that curves away, every project playing on its own screen. The
 * camera drifts until the visitor takes over; then the wheel, a drag or the arrow keys walk the curve, and choosing a screen
 * brings the camera square in front of it and its words, which lead on to the case study. Three.js loads only once the room is
 * opened. A headset can still walk the older gallery in VR.
 */
export default function Immersive({ onClose }) {
  const { c, t } = useLang();
  const navigate = useNavigate();
  const text = c.immersive;
  const box = useRef(null);
  const rail = useRef({ t: 0 });
  const drag = useRef(null);
  const [env] = useState(readEnvironment);
  const [Scene, setScene] = useState(null);
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const [focus, setFocus] = useState(-1);
  const [near, setNear] = useState(0);
  const [vr, setVr] = useState(false);
  const [vrOpen, setVrOpen] = useState(false);

  const source = useMemo(() => [...allProjects].sort((a, b) => RANK(a) - RANK(b)), []);
  const works = useMemo(() => source.map((p) => ({ slug: p.slug, name: p.name, year: p.year, kind: t(p.kind), cover: p.cover, tagline: t(p.tagline), tech: topTech(p).slice(0, 6) })), [source, t]);
  const count = works.length;
  const words = useMemo(() => ({ kicker: text.exhibit.kicker(count), title: text.exhibit.wallTitle, line: text.exhibit.wallLine }), [text, count]);
  const labels = useMemo(() => ({ no: text.exhibit.no, open: text.open }), [text]);

  useEffect(() => {
    navigator.xr?.isSessionSupported?.('immersive-vr').then((ok) => setVr(Boolean(ok))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!env.webgl) return undefined;
    let live = true;
    import('../../scene/exhibit/ExhibitScene').then((loaded) => live && setScene(() => loaded.default));
    return () => {
      live = false;
    };
  }, [env]);

  // walking the curve: the rail moves, and the work nearest to it is the one the bar names
  const move = useCallback(
    (delta) => {
      setTouched(true);
      setFocus(-1);
      rail.current.t = clampRail(rail.current.t + delta, count);
      setNear(nearest(rail.current.t, count));
    },
    [count]
  );
  const pick = useCallback(
    (i) => {
      const index = (i + count) % count;
      setTouched(true);
      rail.current.t = index;
      setNear(index);
      setFocus(index);
    },
    [count]
  );
  const open = (i) => {
    onClose();
    navigate(projectHref(source[i]));
  };
  const shown = focus >= 0 ? focus : near;

  const onWheel = (e) => move((Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.0024);
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      pick(shown + step);
    } else if (e.key === 'Enter' && e.target === box.current) {
      if (focus < 0) pick(near);
      else open(focus);
    }
  };
  const onPointerDown = (e) => {
    if (e.button > 0) return;
    drag.current = { x: e.clientX, moved: 0 };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    d.x = e.clientX;
    d.moved += Math.abs(dx);
    if (d.moved > 6) move(-dx * 0.0065);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  return (
    <Dialog.Root open onOpenChange={(value) => !value && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          ref={box}
          className="pf-room"
          aria-describedby={undefined}
          data-lenis-prevent=""
          data-exhibit
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            box.current?.focus();
          }}
          // Escape first steps back from a chosen screen, and only then leaves the room
          onEscapeKeyDown={(e) => {
            if (focus < 0) return;
            e.preventDefault();
            setFocus(-1);
          }}
          onWheel={onWheel}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <Dialog.Title className="sr-only">{text.hall}</Dialog.Title>
          {vrOpen ? (
            <div className="absolute inset-0 overflow-y-auto p-5 pt-20">
              <Suspense fallback={<p role="status">{text.loading}</p>}>
                <VrGallery />
              </Suspense>
            </div>
          ) : (
            <>
              {Scene && (
                <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: ready ? 1 : 0 }}>
                  <Scene works={works} rail={rail} focus={focus} onPick={pick} onOpen={open} drift={!touched && !env.reducedMotion} words={words} labels={labels} quality={qualityTier(env)} onReady={() => setReady(true)} />
                </div>
              )}
              {!ready && (
                <p className="absolute inset-0 grid place-items-center px-8 text-center text-bone-faint" role="status">
                  {env.webgl ? text.loading : text.noWebgl}
                </p>
              )}
            </>
          )}

          <div className="pf-room-top">
            <p className="pf-room-hint pf-kicker">{vrOpen ? '' : text.exhibit.hint}</p>
            <Dialog.Close asChild>
              <button type="button" className="pf-btn ml-auto" aria-label={text.exit}>
                <X size={16} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="pf-room-bar">
            {vrOpen ? (
              <button type="button" onClick={() => setVrOpen(false)} className="pf-btn">
                {text.exhibit.backToHall}
              </button>
            ) : (
              <>
                <button type="button" onClick={() => pick(shown - 1)} aria-label={text.prev} className="pf-btn">
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => pick(shown + 1)} aria-label={text.next} className="pf-btn">
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <p className="pf-room-count" aria-live="polite">
                  {pad(shown + 1)} / {pad(count)}
                  <em>{works[shown]?.name}</em>
                </p>
                <span className="flex-1" />
                {vr && (
                  <button type="button" onClick={() => setVrOpen(true)} className="pf-btn">
                    {text.enterVr}
                  </button>
                )}
                <button type="button" onClick={() => open(shown)} className="pf-btn is-solid">
                  {text.open}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
