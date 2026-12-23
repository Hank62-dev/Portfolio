import { useLang } from '../../i18n';
import { usePageMeta } from '../../hooks/usePageMeta';
import Hero from '../../story/Hero';
import About from '../../story/About';
import Work from '../../story/Work';
import Service from '../../story/Service';
import Activity from '../../story/Activity';
import Delivery from '../../story/Delivery';
import Contact from '../../story/Contact';
import Trace from '../../components/Trace';

// The home page is one request going down the system, chapter by chapter (see data/chapters.js).
const Home = () => {
  const { c } = useLang();
  usePageMeta({ title: c.meta.home, description: c.meta.homeDesc });

  return (
    <>
      <Hero />
      <About />
      <Work />
      <Service />
      <Activity />
      <Delivery />
      <Contact />
      <Trace />
    </>
  );
};

export default Home;
