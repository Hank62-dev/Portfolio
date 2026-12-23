import { useReducedMotion } from 'motion/react';
import { useMediaQuery } from '../../shared/hooks/useMediaQuery';

/** Whether to pin the screen and let the scroll run the film: a wide, tall enough window and no wish for less motion. */
export const useCinema = () => {
  const roomy = useMediaQuery('(min-width: 900px) and (min-height: 540px)');
  return !useReducedMotion() && roomy;
};
