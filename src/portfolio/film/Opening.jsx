import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { facts, profile } from '../../shared/profile';
import { useLang } from '../i18n';
import { rise } from './rise';

/** Act I: the title card over the portrait, then the person in a few plain lines. */
export default function Opening() {
  const { c, t } = useLang();
  const s = c.story;
  const still = useReducedMotion();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '18%']);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, still ? 1 : 0.15]);
  // the pointer tips the poster: the name slides one way, the person the other
  const lean = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const behind = useTransform(lean, (v) => v * -26);
  const front = useTransform(lean, (v) => v * 16);
  const tip = (e) => {
    if (!still && e.pointerType === 'mouse') lean.set((e.clientX / window.innerWidth - 0.5) * 2);
  };
  const words = profile.name.split(' ');

  return (
    <section id="top" aria-labelledby="title-name">
      <div ref={box} onPointerMove={tip} className="relative h-[100svh] min-h-[560px] overflow-hidden">
        {/* the two bars of the frame open once, like a curtain */}
        {!still && (
          <>
            <motion.i className="absolute inset-x-0 top-0 z-20 h-1/2 bg-black" initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.25, duration: 1.2, ease: [0.76, 0, 0.24, 1] }} style={{ transformOrigin: 'top' }} aria-hidden="true" />
            <motion.i className="absolute inset-x-0 bottom-0 z-20 h-1/2 bg-black" initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.25, duration: 1.2, ease: [0.76, 0, 0.24, 1] }} style={{ transformOrigin: 'bottom' }} aria-hidden="true" />
          </>
        )}
        {/* a poster in three layers: the light, the name, and the person standing in front of it */}
        <div className="pf-light" aria-hidden="true" />
        <motion.h1 id="title-name" className="pf-name pf-poster-name" aria-label={profile.name} style={{ x: behind, opacity: fade }}>
          {words.map((word, i) => (
            <span key={word} className="pf-mask" aria-hidden="true">
              <motion.span className="block" initial={still ? false : { y: '108%' }} animate={{ y: 0 }} transition={{ delay: 0.9 + i * 0.12, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}>
                {word}
              </motion.span>
            </span>
          ))}
        </motion.h1>
        <motion.div className="pf-cutout" style={{ x: front, y: drift, opacity: fade }}>
          <motion.img src={profile.cutout} alt={c.about.portraitAlt} width="1705" height="2560" initial={still ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }} />
        </motion.div>

        <motion.div className="pf-gutter absolute bottom-0 left-0 z-10 max-w-[36rem] pb-20" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7, duration: 1.2 }}>
          <p className="pf-kicker">{s.role}</p>
          <p className="mt-3 text-lead font-light leading-[1.6] text-bone-dim">{s.lede}</p>
        </motion.div>
        <p className="pf-kicker pf-cue">{s.scroll}</p>
      </div>

      <div className="pf-gutter pf-block">
        <motion.h2 className="pf-title" {...rise(still)}>
          {s.personTitle}
        </motion.h2>
        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-24">
          <div className="grid gap-6 text-[clamp(1.15rem,0.9rem+0.8vw,1.6rem)] font-light leading-[1.65]">
            {c.about.body.map((paragraph) => (
              <motion.p key={paragraph} {...rise(still)}>
                {paragraph}
              </motion.p>
            ))}
          </div>
          <dl className="self-end border-t border-line-strong">
            {facts.map((fact) => (
              <div key={fact.id} className="border-b border-line py-5">
                <dt className="pf-kicker">{t(fact.label)}</dt>
                <dd className="mt-2">{t(fact.value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
