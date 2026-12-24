import { useCallback, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLang } from '../../i18n';
import { usePageMeta } from '../../hooks/usePageMeta';
import Opening from '../../film/Opening';
import Works from '../../film/Works';
import Night from '../../film/Night';
import Credits from '../../film/Credits';
import AfterCredits from '../../film/AfterCredits';
import Trailer from '../../film/Trailer';
import Timecode from '../../components/Timecode';

const SEEN = 'pf-trailer';
// the trailer is for a first arrival at the top of the page, not for a link into the middle of it
const firstVisit = () => {
  try {
    return !window.location.hash && !localStorage.getItem(SEEN);
  } catch {
    return false;
  }
};

// The home page is a film in three acts and its end credits (see data/scenes.js).
const Home = () => {
  const { c } = useLang();
  usePageMeta({ title: c.meta.home, description: c.meta.homeDesc });
  const still = useReducedMotion();
  const [trailer, setTrailer] = useState(() => !still && firstVisit());
  const endTrailer = useCallback(() => {
    try {
      localStorage.setItem(SEEN, 'seen');
    } catch {
      /* private browsing: it simply plays again next time */
    }
    setTrailer(false);
  }, []);
  const replay = () => {
    window.scrollTo(0, 0);
    setTrailer(true);
  };

  return (
    <>
      {trailer && <Trailer onEnd={endTrailer} />}
      {/* remounted when the trailer ends, so the curtain opens then and not behind it */}
      <Opening key={trailer ? 'held' : 'rolling'} />
      <Works />
      <Night />
      <Credits />
      <AfterCredits onReplay={replay} />
      <div className="pf-grain" aria-hidden="true" />
      <Timecode />
    </>
  );
};

export default Home;
