// The View Transitions API round a route change: the browser keeps a picture of the old page, the router draws the new one,
// and elements that share a view-transition-name travel between them. Without the API (or with reduced motion) it just navigates.
let finish = null;

/** Called by the layout once the new route is on screen. */
export const routeDrawn = () => {
  finish?.();
  finish = null;
};

export const goWithTransition = (navigate, to) => {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    navigate(to);
    return;
  }
  document.startViewTransition(
    () =>
      new Promise((resolve) => {
        finish = resolve;
        navigate(to);
        setTimeout(routeDrawn, 600); // never hold the old picture if nothing reports in
      })
  );
};
