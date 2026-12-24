import { history } from '../../data/history';
import { useLang } from '../../i18n';

/** Behind the scenes of one work: what the repository itself says about it, and the part played in it. */
export default function Behind({ project }) {
  const { c, t, lang } = useLang();
  const text = c.immersive.exhibit.facts;
  const past = history[project.slug];
  const note = project.role ? [text.part, t(project.role)] : project.decisions[0] ? [text.decision, t(project.decisions[0])] : null;
  if (!past && !note) return null;
  const date = (value) => new Date(`${value}T00:00:00`).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <aside className="pf-behind" aria-label={text.title}>
      {past && (
        <dl>
          <div>
            <dt>{text.first}</dt>
            <dd>{date(past.first)}</dd>
          </div>
          <div>
            <dt>{text.last}</dt>
            <dd>{date(past.last)}</dd>
          </div>
          <div>
            <dt>{text.mine}</dt>
            <dd>
              {past.mine} / {past.commits}
            </dd>
          </div>
        </dl>
      )}
      {note && (
        <p>
          <b>{note[0]}.</b> {note[1]}
        </p>
      )}
    </aside>
  );
}
