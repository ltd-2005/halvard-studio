import { gsap, ease } from '../lib/motion';
import { lenis } from '../lib/scroll';
import { $, $$, esc } from '../lib/dom';
import { prefersReduced } from '../lib/env';
import { play } from '../lib/sound';
import { studio } from '../data';

const links = [
  { href: '/projects', label: 'Index', match: /^\/projects/ },
  { href: '/studio', label: 'Studio', match: /^\/studio/ },
  { href: '/journal', label: 'Journal', match: /^\/journal/ },
  { href: '/contact', label: 'Contact', match: /^\/contact/ },
];

const swap = (t: string) => `<span class="swap" aria-hidden="true"><span>${esc(t)}</span><span>${esc(t)}</span></span><span class="sr">${esc(t)}</span>`;

export function headerHTML() {
  return `
  <header class="site-header" id="header">
    <a class="wordmark" href="/" aria-label="Halvard Studio, home"><span>Halvard</span><small>Studio</small></a>
    <nav class="nav" aria-label="Main">${links.map((l) => `<a href="${l.href}" data-nav="${l.href}">${swap(l.label)}</a>`).join('')}</nav>
    <button class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="menu"><span class="sr">Menu</span><i></i><i></i></button>
  </header>
  <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
    <nav class="menu-links" aria-label="Menu">${[{ href: '/', label: 'Home' }, ...links].map((l) => `<a href="${l.href}"><span class="ml">${esc(l.label)}</span></a>`).join('')}</nav>
    <div class="menu-foot"><p>${esc(studio.street)}<br>${esc(studio.city)}</p><p><a href="mailto:${studio.email}">${studio.email}</a><br>${esc(studio.phone)}</p></div>
  </div>`;
}

export function setCurrent(path: string) {
  $$('[data-nav]').forEach((a) => {
    const l = links.find((x) => x.href === a.dataset.nav);
    const on = !!l && l.match.test(path);
    a.classList.toggle('is-current', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

export function initHeader() {
  const header = $('#header')!;
  let hidden = false;
  const show = (v: boolean) => {
    if (hidden === !v) return;
    hidden = !v;
    gsap.to(header, { yPercent: v ? 0 : -110, duration: 0.6, ease: ease.architect, overwrite: true });
  };
  lenis?.on('scroll', (l: { scroll: number; velocity: number; direction: number }) => {
    if (l.scroll < 80) return show(true);
    if (Math.abs(l.velocity) < 1.2) return;
    show(l.direction < 0);
  });
  header.addEventListener('focusin', () => show(true));

  const menu = $('#menu')!;
  const toggle = $('#menu-toggle')!;
  let open = false;
  let tl: gsap.core.Timeline | null = null;
  const items = $$('.menu-links .ml', menu);
  const foot = $('.menu-foot', menu)!;
  const firstLink = () => menu.querySelector('a') as HTMLElement;

  const close = (focus = true) => {
    if (!open) return;
    open = false;
    play('close');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('is-open');
    lenis?.start();
    if (prefersReduced()) { menu.hidden = true; return; }
    tl?.kill();
    tl = gsap.timeline({ onComplete: () => { menu.hidden = true; } })
      .to([...items].reverse(), { yPercent: 110, duration: 0.35, stagger: 0.04, ease: ease.architect }, 0)
      .to(foot, { opacity: 0, duration: 0.25 }, 0)
      .to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: ease.architect }, 0.15);
    if (focus) toggle.focus();
  };
  const openMenu = () => {
    open = true;
    play('open');
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('is-open');
    lenis?.stop();
    if (!prefersReduced()) {
      tl?.kill();
      tl = gsap.timeline()
        .fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: ease.architect })
        .fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 1.0, stagger: 0.08, ease: ease.settle }, 0.35)
        .fromTo(foot, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: ease.quiet }, 0.9);
    }
    firstLink().focus();
  };
  toggle.addEventListener('click', () => (open ? close() : openMenu()));
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) close(false); });
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [toggle, ...$$<HTMLElement>('a', menu)];
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); }
      else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
    }
  });
  return { close: () => close(false), show };
}
