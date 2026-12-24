import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLang } from '../i18n';
import { sound } from './sound';

const BEAT = 1500;

/** The few seconds before the film: its lines one at a time on black. `onEnd` runs when they are over, or skipped. */
export default function Trailer({ onEnd }) {
  const { c } = useLang();
  const s = c.story;
  const [at, setAt] = useState(0);
  const lines = s.trailer;

  useEffect(() => {
    sound.tick();
    const timer = window.setTimeout(() => (at + 1 < lines.length ? setAt(at + 1) : onEnd()), BEAT);
    return () => window.clearTimeout(timer);
  }, [at, lines.length, onEnd]);

  useEffect(() => {
    const skip = (e) => e.key === 'Escape' && onEnd();
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [onEnd]);

  return (
    <div className="pf-trailer">
      <AnimatePresence mode="wait">
        <motion.p key={at} initial={{ opacity: 0, letterSpacing: '0.18em' }} animate={{ opacity: 1, letterSpacing: '0.04em' }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          {lines[at]}
        </motion.p>
      </AnimatePresence>
      <button type="button" onClick={onEnd} className="pf-btn">
        {s.skip}
      </button>
    </div>
  );
}
