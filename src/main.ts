import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/schibsted-grotesk';
import '@fontsource/ibm-plex-mono/400.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';

import { gsap, ease, ScrollTrigger } from './lib/motion';
import { initScroll, scrollTop, stopScroll, startScroll } from './lib/scroll';
import { prefersReduced } from './lib/env';
import { $, primePhotos } from './lib/dom';
import type { Page } from './lib/types';
import { setNavigator } from './lib/nav';
import { BASE, appPath, publicPath } from './lib/base';
import { headerHTML, initHeader, setCurrent } from './components/header';
import { footerHTML, initFooter } from './components/footer';
import { initCursor } from './components/cursor';
import { initSound, play, watchSections } from './lib/sound';
import { initSoundToggle } from './components/sound-toggle';
import { runPreloader } from './components/preloader';
import { resetTone } from './lib/tone';
import { homePage } from './pages/home';
import { indexPage } from './pages/projects';
import { projectPage } from './pages/project';
import { studioPage } from './pages/studio';
import { journalPage } from './pages/journal';
import { articlePage } from './pages/article';
import { contactPage } from './pages/contact';
import { notFoundPage } from './pages/notfound';

document.documentElement.classList.add('js');

const app = $('#app')!;
app.innerHTML = `
  ${headerHTML()}
  <div class="tpanel" id="tpanel" aria-hidden="true"><p class="tpanel-title"><span></span></p></div>
  <div class="page-wrap" id="page-wrap">
    <div id="tone" aria-hidden="true"></div>
    <main id="main" tabindex="-1"></main>
    ${footerHTML()}
  </div>
  <p class="sr" aria-live="polite" id="route-announcer"></p>`;

function resolve(path: string): Page {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/') return homePage();
  if (p === '/projects') return indexPage();
  let m = p.match(/^\/projects\/([a-z0-9-]+)$/);
  if (m) return projectPage(m[1]) ?? notFoundPage();
  if (p === '/studio') return studioPage();
  if (p === '/journal') return journalPage();
  m = p.match(/^\/journal\/([a-z0-9-]+)$/);
  if (m) return articlePage(m[1]) ?? notFoundPage();
  if (p === '/contact') return contactPage();
  return notFoundPage();
}

const main = $('#main')!;
const wrap = $('#page-wrap')!;
const panel = $('#tpanel')!;
const panelTitle = $('.tpanel-title span', panel)!;
const announcer = $('#route-announcer')!;
let ctx: gsap.Context | null = null;
let extraCleanup: (() => void) | void;
let stopSections: (() => void) | null = null;
let current: Page | null = null;
let busy = false;
let navCount = 0;

function mount(page: Page, path: string) {
  ctx?.revert();
  if (typeof extraCleanup === 'function') extraCleanup();
  stopSections?.();
  resetTone();
  current = page;
  main.innerHTML = page.render();
  document.title = page.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && page.description) meta.setAttribute('content', page.description);
  setCurrent(path);
  scrollTop(true);
  ctx = gsap.context(() => { extraCleanup = page.mount?.(main); }, main);
  stopSections = watchSections(main);
  ScrollTrigger.refresh();
  primePhotos(main);
  announcer.textContent = page.label;
}

function playIntro() {
  if (!current?.intro || prefersReduced()) return;
  ctx?.add(() => current!.intro!(main));
}

/** Generic room-to-room transition: an ink panel rises, holds the destination's name, then lifts away. */
async function panelTransition(page: Page, path: string) {
  const speed = navCount > 1 ? 0.75 : 1;
  navCount++;
  play('page');
  if (prefersReduced()) {
    await gsap.to(wrap, { opacity: 0, duration: 0.15 });
    mount(page, path);
    playIntro();
    await gsap.to(wrap, { opacity: 1, duration: 0.15, clearProps: 'opacity' });
    return;
  }
  stopScroll();
  panelTitle.textContent = page.label;
  gsap.set(panel, { visibility: 'visible' });
  const cover = gsap.timeline({ defaults: { ease: ease.architect } })
    .fromTo(panel, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 * speed })
    .to(wrap, { y: '-8vh', opacity: 0.6, duration: 0.9 * speed }, 0)
    .fromTo(panelTitle, { yPercent: 110 }, { yPercent: 0, duration: 0.8 * speed, ease: ease.settle }, 0.45 * speed);
  await cover;
  await new Promise((r) => setTimeout(r, 300 * speed));
  mount(page, path);
  gsap.set(wrap, { clearProps: 'transform,opacity' });
  const lift = gsap.timeline({ defaults: { ease: ease.architect } })
    .to(panelTitle, { yPercent: -110, duration: 0.5 * speed })
    .to(panel, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9 * speed }, 0.1)
    .add(playIntro, 0.1 + 0.36 * speed);
  await lift;
  gsap.set(panel, { visibility: 'hidden' });
  startScroll();
}

/** Shared-element transition: the clicked image grows to the project page's full-bleed hero. */
async function sharedTransition(page: Page, path: string, source: HTMLElement) {
  navCount++;
  play('page');
  stopScroll();
  const r = source.getBoundingClientRect();
  const clone = source.cloneNode(true) as HTMLElement;
  clone.classList.add('shared-clone');
  clone.removeAttribute('data-reveal-img');
  Object.assign(clone.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0', zIndex: '60', clipPath: 'none', transform: 'none' });
  document.body.appendChild(clone);
  gsap.set(source, { opacity: 0 });
  const inner = clone.querySelector('.ph-in');
  await gsap.timeline()
    .to(wrap, { opacity: 0, duration: 0.4, ease: ease.quiet })
    .to(clone, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: 1.2, ease: ease.architect }, 0.1)
    .to(inner, { scale: 1, duration: 1.2, ease: ease.architect }, 0.1)
    .to(clone.querySelector('.ph-label'), { opacity: 0, duration: 0.3 }, 0.1);
  mount(page, path);
  gsap.set(wrap, { clearProps: 'opacity' });
  main.classList.add('from-shared');
  playIntro();
  gsap.to(clone, { opacity: 0, duration: 0.5, delay: 0.15, ease: ease.quiet, onComplete: () => { clone.remove(); main.classList.remove('from-shared'); } });
  startScroll();
}

async function navigate(path: string, opts: { push?: boolean; shared?: HTMLElement | null } = {}) {
  if (busy) return;
  const url = new URL(path, location.origin);
  if (url.pathname === appPath(location.pathname) && opts.push !== false && url.search === location.search) {
    if (url.hash) document.querySelector(url.hash)?.scrollIntoView();
    return;
  }
  busy = true;
  menuApi.close();
  const page = resolve(url.pathname);
  if (opts.push !== false) history.pushState({}, '', publicPath(url.pathname) + url.search + url.hash);
  try {
    if (opts.shared && !prefersReduced()) await sharedTransition(page, url.pathname, opts.shared);
    else await panelTransition(page, url.pathname);
  } finally {
    busy = false;
    main.focus({ preventScroll: true });
  }
}

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a') as HTMLAnchorElement | null;
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target || a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//')) return;
  e.preventDefault();
  const shared = a.dataset.shared !== undefined ? (a.querySelector('.ph') as HTMLElement | null) : null;
  navigate(appPath(href), { shared });
});
window.addEventListener('popstate', () => navigate(appPath(location.pathname) + location.search, { push: false }));
setNavigator((p) => navigate(p));

/* Under a sub-folder (GitHub Pages) every internal link needs the folder in front so it also works in a new tab. */
if (BASE !== '/') {
  const fixLinks = (root: ParentNode) => root.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach((a) => {
    const h = a.getAttribute('href')!;
    if (!h.startsWith('//') && !h.startsWith(BASE)) a.setAttribute('href', BASE + h.slice(1));
  });
  fixLinks(document);
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => {
    if (n instanceof HTMLElement) { if (n.matches('a[href^="/"]')) fixLinks(n.parentElement!); else fixLinks(n); }
  }))).observe(document.body, { childList: true, subtree: true });
}

/* Boot */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
initScroll();
const menuApi = initHeader();
initCursor();
initSound();
initSoundToggle();
initFooter();
const preloading = runPreloader();
const fontsIn = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
fontsIn.then(() => {
  mount(resolve(appPath(location.pathname)), appPath(location.pathname));
  preloading.then(playIntro);
});
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());

/* Photo cache for hosts that cannot set cache headers (GitHub Pages). Only at the top level, over https or localhost, and only in a build. */
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { try { navigator.serviceWorker.register(`${BASE}sw.js`, { scope: BASE }).catch(() => {}); } catch { /* blocked */ } }, { once: true });
}
