import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useLang } from '../i18n';
import { useCinema } from './useCinema';

function Card({ name, body, index, count, progress }) {
  const step = 1 / count;
  const from = index * step;
  const opacity = useTransform(progress, [from, from + step * 0.25, from + step * 0.75, from + step], [index === 0 ? 1 : 0, 1, 1, index === count - 1 ? 1 : 0]);
  const scale = useTransform(progress, [from, from + step], [0.94, 1.05]);

  return (
    <motion.li className="pf-intertitle" style={{ opacity, scale }}>
      <h3 className="pf-title !max-w-none">{name}</h3>
      <p>{body}</p>
    </motion.li>
  );
}

/** The principles as a silent film's title cards, one after another on a held screen. */
export default function Intertitles() {
  const { c } = useLang();
  const cinema = useCinema();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const cards = c.about.principles;

  if (!cinema)
    return (
      <ul className="pf-gutter grid gap-6 py-16">
        {cards.map(([name, body]) => (
          <li key={name} className="pf-intertitle is-flat">
            <h3 className="pf-sub">{name}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ul>
    );

  return (
    <div ref={box} style={{ height: `${cards.length * 90 + 100}svh` }}>
      <div className="pf-stage grid">
        <ul className="grid place-items-center">
          {cards.map(([name, body], i) => (
            <Card key={name} name={name} body={body} index={i} count={cards.length} progress={scrollYProgress} />
          ))}
        </ul>
      </div>
    </div>
  );
}
