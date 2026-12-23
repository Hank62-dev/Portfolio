import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import '../portfolio/portfolio.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource-variable/jetbrains-mono';
import { useLang } from '../portfolio/i18n';
import { useReveal } from '../portfolio/hooks/useReveal';
import Nav from '../portfolio/components/Nav';
import Footer from '../portfolio/components/Footer';
import { scrollToTarget } from '../portfolio/lib/scroll';
import { routeDrawn } from '../portfolio/lib/transition';
import { ScrollTrigger } from '../portfolio/motion/gsap';
import { Toast } from '../shared/ui/Toast';

/** Route changes should land at the top, or at the #hash target if there is one. */
const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const land = () => {
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      scrollToTarget(target ?? 0, { immediate: true });
      routeDrawn();
    };
    land();
    // once more when the new page has been laid out
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (hash) land();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, hash, key]);

  return null;
};

const MainLayout = ({ children }) => {
  const { c } = useLang();
  const { pathname } = useLocation();
  useReveal();

  // the workspace, the link-in-bio page and short links stand on their own, without the site around them
  const bare = pathname === '/spacehank' || pathname === '/me' || pathname.startsWith('/go/');

  // the site's own colours and fonts apply to the whole document (dialogs included), and leave with it
  useLayoutEffect(() => {
    if (pathname === '/spacehank') return undefined;
    document.documentElement.dataset.site = 'portfolio';
    return () => delete document.documentElement.dataset.site;
  }, [pathname]);

  // no opening curtain any more: entrance animations may run at once
  useEffect(() => {
    document.documentElement.classList.add('intro-done');
  }, []);

  if (bare) return <>{children}</>;

  return (
    <>
      <ScrollManager />
      <a
        href="#main"
        className="fixed top-2 left-2 z-[100] -translate-y-[200%] rounded-full bg-bone px-4 py-2.5 text-fine text-ink-0 focus:translate-y-0"
      >
        {c.skip}
      </a>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <Toast />
    </>
  );
};

export default MainLayout;
