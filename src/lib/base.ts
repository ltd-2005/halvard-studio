/** The folder the site is served from: "/" locally and on Netlify, "/halvard-studio/" on GitHub Pages. */
export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Prefix a root-relative asset path ("/photos/a.webp") with the base. */
export const asset = (p: string) => BASE + p.replace(/^\//, '');

/** Browser pathname to the app's own route ("/halvard-studio/studio" to "/studio"). */
export const appPath = (pathname: string) =>
  pathname.startsWith(BASE) ? '/' + pathname.slice(BASE.length) : pathname;

/** App route to the URL the browser should show. */
export const publicPath = (p: string) => (p.startsWith(BASE) && BASE !== '/' ? p : asset(p));
