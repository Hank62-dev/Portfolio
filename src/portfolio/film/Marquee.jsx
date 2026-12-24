import { projects } from '../data/projects';
import { useLang } from '../i18n';
import { sound } from './sound';

const stills = projects.filter((p) => p.cover && !p.repoShot);

/** The way into the 3D screening room, as a cinema front: lit bulbs round a board, the films drifting past behind the title. */
export default function Marquee({ onOpen }) {
  const { c } = useLang();
  const s = c.story;
  const open = () => {
    sound.clap();
    onOpen();
  };

  return (
    <button type="button" onClick={open} onPointerEnter={sound.tick} className="pf-marquee" aria-haspopup="dialog">
      <span className="pf-marquee-wall" aria-hidden="true">
        {/* twice over, so the drift never runs out */}
        <span>
          {[...stills, ...stills].map((p, i) => (
            <img key={`${p.slug}-${i}`} src={p.cover} alt="" loading="lazy" />
          ))}
        </span>
      </span>
      <span className="pf-marquee-words">
        <span className="pf-kicker">{s.behind}</span>
        <b>{s.roomTitle}</b>
        <span>{s.roomLede(projects.length)}</span>
        <em className="pf-btn is-solid">{s.roomEnter}</em>
      </span>
    </button>
  );
}
