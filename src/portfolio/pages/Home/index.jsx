import { useLang } from '../../i18n';
import { usePageMeta } from '../../hooks/usePageMeta';
import Opening from '../../film/Opening';
import Works from '../../film/Works';
import Night from '../../film/Night';
import Credits from '../../film/Credits';
import Timecode from '../../components/Timecode';

// The home page is a film in three acts and its end credits (see data/scenes.js).
const Home = () => {
  const { c } = useLang();
  usePageMeta({ title: c.meta.home, description: c.meta.homeDesc });

  return (
    <>
      <Opening />
      <Works />
      <Night />
      <Credits />
      <Timecode />
    </>
  );
};

export default Home;
