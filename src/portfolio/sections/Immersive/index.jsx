import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectHref, projects as allProjects } from '../../data/projects';
import { qualityTier, readEnvironment } from '../../lib/capabilities';
import { useLang } from '../../i18n';
import { clampRail, nearest } from '../../scene/exhibit/layout';
import { sound } from '../../film/sound';
import Behind from './Behind';

const VrGallery = lazy(() => import('./VrGallery'));

// The rooms, in the order a visitor walks them.
const ROOMS = ['team', 'solo', 'lab'];
const roomOf = (p) => {
  const kind = p.kind.en;
  if (kind.startsWith('Team project')) return 'team';
  return /^(Full-stack|AI|Shop site)/.test(kind) ? 'solo' : 'lab';
};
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

  // a picture of a repository page is no film: those stay on their own pages, not in the room
  const source = useMemo(() => ROOMS.flatMap((room) => allProjects.filter((p) => !p.repoShot && roomOf(p) === room)), []);
  const works = useMemo(() => source.map((p) => ({ slug: p.slug, name: p.name, year: p.year, kind: t(p.kind), cover: p.cover, video: p.video, tagline: t(p.tagline), tech: topTech(p).slice(0, 6), all: topTech(p) })), [source, t]);
  const count = works.length;
  const rooms = useMemo(
    () => ROOMS.map((id) => ({ id, name: text.exhibit.rooms[id], from: source.findIndex((p) => roomOf(p) === id), count: source.filter((p) => roomOf(p) === id).length })).filter((room) => room.count),
    [source, text]
  );
  // the tools common enough to be worth filtering by
  const tools = useMemo(() => {
    const seen = new Map();
    source.forEach((p) => new Set([...p.layers.interface, ...p.layers.service, ...p.layers.data].filter((tech) => tech !== 'Vite')).forEach((tech) => seen.set(tech, (seen.get(tech) ?? 0) + 1)));
    return [...seen].filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([tech]) => tech);
  }, [source]);
  const [tool, setTool] = useState(null);
  const [auto, setAuto] = useState(false);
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
      setAuto(false);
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
      sound.tick();
    },
    [count]
  );
  // the next screen that the filter has not switched off
  const after = useCallback(
    (from, step) => {
      for (let n = 1; n <= count; n += 1) {
        const i = (((from + step * n) % count) + count) % count;
        if (!tool || works[i].all.includes(tool)) return i;
      }
      return from;
    },
    [count, tool, works]
  );
  const turn = (step) => {
    setAuto(false);
    pick(after(shown, step));
  };
  const choose = (i) => {
    setAuto(false);
    pick(i);
  };
  const filterBy = (value) => {
    setAuto(false);
    setTool(value);
    // walk straight to a screen that stays on, so the choice is seen to do something
    if (value) pick(works[shown].all.includes(value) ? shown : works.findIndex((w) => w.all.includes(value)));
  };
  const open = (i) => {
    onClose();
    navigate(projectHref(source[i]));
  };
  const shown = focus >= 0 ? focus : near;

  // the self-running show: one screen every few seconds, longer on those with a demo to play
  useEffect(() => {
    if (!auto) return undefined;
    const timer = window.setTimeout(() => pick(after(focus, 1)), works[focus]?.video ? 7000 : 4000);
    return () => window.clearTimeout(timer);
  }, [auto, focus, after, pick, works]);
  const toggleAuto = () => {
    if (!auto) pick(focus >= 0 ? after(focus, 1) : shown);
    setAuto(!auto);
  };

  const onWheel = (e) => move((Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.0024);
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      turn(step);
    } else if (e.key === 'Enter' && e.target === box.current) {
      if (focus < 0) choose(near);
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
                  <Scene works={works} rooms={rooms} tool={tool} rail={rail} focus={focus} onPick={choose} onOpen={open} drift={!touched && !env.reducedMotion} words={words} labels={labels} quality={qualityTier(env)} onReady={() => setReady(true)} />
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

          {!vrOpen && (
            // the chips are for clicking: a drag that starts on them must not walk the hall
            <div className="pf-room-tools" onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
              <div role="group" aria-label={text.exhibit.roomsLabel}>
                {rooms.map((room) => (
                  <button key={room.id} type="button" className="pf-chip is-room" aria-current={shown >= room.from && shown < room.from + room.count ? 'true' : undefined} onClick={() => { setTool(null); choose(room.from); }}>
                    {room.name}
                  </button>
                ))}
              </div>
              <div role="group" aria-label={text.exhibit.toolsLabel}>
                {tools.map((tech) => (
                  <button key={tech} type="button" className="pf-chip" aria-pressed={tool === tech} onClick={() => filterBy(tool === tech ? null : tech)}>
                    {tech}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!vrOpen && focus >= 0 && <Behind key={source[focus].slug} project={source[focus]} />}

          <div className="pf-room-bar">
            {vrOpen ? (
              <button type="button" onClick={() => setVrOpen(false)} className="pf-btn">
                {text.exhibit.backToHall}
              </button>
            ) : (
              <>
                <button type="button" onClick={() => turn(-1)} aria-label={text.prev} className="pf-btn">
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => turn(1)} aria-label={text.next} className="pf-btn">
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <p className="pf-room-count" aria-live="polite">
                  {pad(shown + 1)} / {pad(count)}
                  <em>{works[shown]?.name}</em>
                </p>
                <button type="button" onClick={toggleAuto} aria-pressed={auto} aria-label={auto ? text.exhibit.stop : text.exhibit.auto} className="pf-btn">
                  {auto ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                  <span className="max-sm:hidden">{auto ? text.exhibit.stop : text.exhibit.auto}</span>
                </button>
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
