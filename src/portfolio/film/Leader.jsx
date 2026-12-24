import { useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { useLang } from '../i18n';
import { sound } from './sound';
import { useCinema } from './useCinema';

/** The film leader before Act II: the scroll winds 3, 2, 1, and the act's title comes up. */
export default function Leader() {
  const { c } = useLang();
  const s = c.story;
  const cinema = useCinema();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const [count, setCount] = useState(3);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setCount(v < 0.2 ? 3 : v < 0.4 ? 2 : 1));
  useEffect(() => sound.tick(), [count]);
  const sweep = useTransform(scrollYProgress, (v) => `${((Math.min(v, 0.6) / 0.2) % 1) * 360}deg`);
  const wedge = useMotionTemplate`conic-gradient(rgb(255 255 255 / 0.16) ${sweep}, transparent 0)`;
  const dial = useTransform(scrollYProgress, [0.56, 0.66], [1, 0]);
  const title = useTransform(scrollYProgress, [0.62, 0.8], [0, 1]);
  const size = useTransform(scrollYProgress, [0.62, 1], [1.35, 1]);

  if (!cinema)
    return (
      <div className="pf-gutter pt-[clamp(110px,18vh,200px)] pb-16">
        <h2 id="work-title" className="pf-title">
          {s.worksTitle}
        </h2>
        <p className="mt-5 max-w-[44ch] text-lead font-light text-bone-dim">{s.worksLede}</p>
      </div>
    );

  return (
    <div ref={box} className="h-[260svh]">
      <div className="pf-stage grid place-items-center">
        <motion.div className="pf-dial" style={{ opacity: dial }} aria-hidden="true">
          <motion.i style={{ background: wedge }} />
          <b>{count}</b>
        </motion.div>
        <motion.div className="absolute inset-0 grid place-content-center justify-items-center px-8 text-center" style={{ opacity: title }}>
          <p className="pf-kicker">{s.scenes.work}</p>
          <motion.h2 id="work-title" className="pf-title mt-6 !max-w-none" style={{ scale: size }}>
            {s.worksTitle}
          </motion.h2>
          <p className="mt-6 max-w-[44ch] text-lead font-light text-bone-dim">{s.worksLede}</p>
        </motion.div>
      </div>
    </div>
  );
}
