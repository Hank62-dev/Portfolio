import { useMemo, useState } from 'react';
import { clsx } from '../../shared/lib/format';
import { LAYERS, deriveStack, getProject } from '../data/projects';
import { useLang } from '../i18n';
import Chapter from './Chapter';

const DOT = { interface: '#4b3df5', service: '#ff6b74', data: '#ffb31a', delivery: '#0b9a70' };

export default function Service() {
  const { c } = useLang();
  const stack = useMemo(deriveStack, []);
  const [picked, setPicked] = useState(null);
  const names = picked?.slugs.map((slug) => getProject(slug)?.name).join(', ');

  return (
    <Chapter id="stack" title={c.story.stackTitle} lede={c.story.stackLede}>
      <ol className="mb-16 grid gap-4 md:grid-cols-3">
        {c.about.principles.map(([name, body]) => (
          <li key={name} className="rounded-card bg-ink-1 p-6">
            <h3 className="font-display text-2xl">{name}</h3>
            <p className="mt-2 text-bone-dim">{body}</p>
          </li>
        ))}
      </ol>

      <p className="sticky top-[76px] z-10 mb-4 min-h-[2.6em] w-fit max-w-full rounded-full bg-ink-2 px-5 py-2.5 text-fine" role="status">
        {picked ? (
          <>
            <b>{picked.tech}</b>. {c.story.usedIn(names)}
          </>
        ) : (
          c.story.pickTool
        )}
      </p>
      <div onPointerLeave={() => setPicked(null)}>
        {LAYERS.map((layer) => (
          <div key={layer} className="grid gap-4 border-t border-line-strong py-7 md:grid-cols-[220px_1fr]">
            <h3 className="flex items-center gap-3 font-display text-2xl">
              <i className="size-3.5 rounded-full" style={{ background: DOT[layer] }} aria-hidden="true" />
              {c.story.layers[layer]}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {stack[layer].map((item) => (
                <li key={item.tech}>
                  <button
                    type="button"
                    onPointerEnter={() => setPicked(item)}
                    onFocus={() => setPicked(item)}
                    onClick={() => setPicked(item)}
                    className={clsx('pf-chip transition-colors', picked?.tech === item.tech ? 'bg-bone text-ink-0' : picked && !item.slugs.some((slug) => picked.slugs.includes(slug)) && 'opacity-45')}
                  >
                    {item.tech}
                    <span className="font-mono text-[0.72rem] opacity-70">{item.slugs.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Chapter>
  );
}
