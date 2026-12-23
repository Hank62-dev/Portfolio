import { motion } from 'motion/react';
import { facts, profile } from '../../shared/profile';
import { useLang } from '../i18n';
import Chapter from './Chapter';

export default function About() {
  const { c, t } = useLang();

  return (
    <Chapter id="about" title={c.story.aboutTitle}>
      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <motion.figure
          className="overflow-hidden rounded-card"
          initial={{ rotate: -5, y: 40 }}
          whileInView={{ rotate: -2, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
        >
          <img src={profile.portrait} alt={c.about.portraitAlt} width="800" height="1000" loading="lazy" className="aspect-[4/5] w-full object-cover" />
        </motion.figure>
        <div>
          <div className="grid gap-5 text-lead leading-[1.65]">
            {c.about.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <dl className="mt-10 grid gap-px overflow-hidden rounded-card bg-line sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.id} className="bg-ink-1 p-5">
                <dt className="text-fine text-bone-faint">{t(fact.label)}</dt>
                <dd className="mt-1.5 font-display text-lg font-bold leading-snug">{t(fact.value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Chapter>
  );
}
