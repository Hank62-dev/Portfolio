import { lenisRef } from '../motion/SmoothScroll';

/** Scrolls to a height on the page, smoothly when Lenis is running. */
export const runTo = (top) => (lenisRef.current ? lenisRef.current.scrollTo(top, { duration: 1.4 }) : window.scrollTo({ top, behavior: 'smooth' }));
