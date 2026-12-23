/** The one way text arrives: a short lift out of the dark, once. */
export const rise = (still) => (still ? {} : { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } });
