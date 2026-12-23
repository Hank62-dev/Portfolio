import { clsx } from '../../shared/lib/format';

/** One chapter of the story: a sheet of its layer's colour, laid over the chapter before it. */
export default function Chapter({ id, tone, title, lede, children }) {
  return (
    <section id={id} className={clsx('pf-sheet', tone && `tone-${tone}`)} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <header className="mb-[clamp(44px,6vw,80px)]">
          <h2 id={`${id}-title`} className="pf-title">
            {title}
          </h2>
          {lede && <p className="pf-lede">{lede}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
