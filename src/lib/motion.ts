import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { $$, clamp } from './dom';
import { prefersReduced, finePointer, lowPower, isMobile } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, Draggable, InertiaPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.config({ force3D: true });

/* Motion tokens. Every animation on the site draws from these. */
export const ease = {
  architect: CustomEase.create('architect', '0.76,0,0.24,1'),
  settle: CustomEase.create('settle', '0.16,1,0.3,1'),
  quiet: CustomEase.create('quiet', '0.45,0,0.55,1'),
};
export const dur = { micro: 0.35, small: 0.6, medium: 1.1, large: 1.6 };
export const stagger = { lines: 0.08, chars: 0.018, grid: 0.12 };

export { gsap, ScrollTrigger, SplitText, Flip, Draggable };

/** Split an element into masked lines (or chars) and keep the full string for screen readers. */
export function split(el: HTMLElement, type: 'lines' | 'chars' | 'words' = 'lines') {
  const types = type === 'chars' ? 'lines,chars' : type === 'words' ? 'words' : 'lines';
  return SplitText.create(el, { type: types, mask: type === 'words' ? undefined : 'lines', aria: 'auto', linesClass: 'sl', charsClass: 'sc-ch', wordsClass: 'sw' });
}

/** Masked line / character rises, triggered when the element enters the viewport. */
export function revealText(root: ParentNode) {
  if (prefersReduced()) return;
  $$('[data-reveal="lines"]', root).forEach((el) => {
    const s = split(el, 'lines');
    gsap.from(s.lines, {
      yPercent: 110, duration: dur.medium, ease: ease.settle, stagger: stagger.lines,
      delay: Number(el.dataset.delay ?? 0),
      scrollTrigger: el.dataset.now ? undefined : { trigger: el, start: 'top 88%' },
    });
  });
  $$('[data-reveal="chars"]', root).forEach((el) => {
    const s = split(el, 'chars');
    gsap.from(s.chars, {
      yPercent: 115, duration: dur.medium, ease: ease.settle, stagger: stagger.chars,
      delay: Number(el.dataset.delay ?? 0),
      scrollTrigger: el.dataset.now ? undefined : { trigger: el, start: 'top 90%' },
    });
  });
}

/** Each word brightens from 15% to 100% as it crosses the centre of the viewport. */
export function scrubWords(root: ParentNode) {
  $$('[data-scrub-words]', root).forEach((el) => {
    if (prefersReduced()) return;
    const s = split(el, 'words');
    gsap.fromTo(s.words, { opacity: 0.15 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 45%', scrub: true },
    });
  });
}

/** Image reveal: clip-path inset shrinks from 100% while the inner image settles from 1.25 to 1. */
export function revealImages(root: ParentNode) {
  if (prefersReduced()) return;
  $$('[data-reveal-img]', root).forEach((el) => {
    const inner = el.querySelector('.ph-in');
    const from = el.dataset.revealImg || 'bottom';
    const clip = from === 'left' ? 'inset(0% 100% 0% 0%)' : from === 'right' ? 'inset(0% 0% 0% 100%)' : from === 'center' ? 'inset(50% 50% 50% 50%)' : 'inset(100% 0% 0% 0%)';
    const tl = gsap.timeline({ scrollTrigger: el.dataset.now ? undefined : { trigger: el, start: 'top 85%' }, delay: Number(el.dataset.delay ?? 0) });
    tl.fromTo(el, { clipPath: clip }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: ease.architect }, 0);
    if (inner) tl.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: ease.settle }, 0);
    const cap = el.parentElement?.querySelector(':scope > figcaption');
    if (cap) tl.from(cap, { y: 16, opacity: 0, duration: dur.small, ease: ease.settle }, 0.3);
  });
}

/** Vertical parallax by a fraction of the element's height (data-parallax="0.08"). */
export function parallax(root: ParentNode) {
  if (prefersReduced()) return;
  $$('[data-parallax]', root).forEach((el) => {
    if (el.hasAttribute('data-parallax-lite') && (lowPower || isMobile.matches)) return;
    const amt = Number(el.dataset.parallax) * 100;
    gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/** Hairline rules draw from left to right as they come into view. */
export function hairlines(root: ParentNode) {
  if (prefersReduced()) return;
  $$('.hairline', root).forEach((el) => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: dur.medium, ease: ease.architect, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
}

/** Simple rise-and-fade for groups (data-fade, optional data-stagger on a parent). */
export function fades(root: ParentNode) {
  if (prefersReduced()) return;
  $$('[data-fade-group]', root).forEach((g) => {
    gsap.from(g.children, { y: 40, opacity: 0, duration: dur.medium, ease: ease.settle, stagger: stagger.grid, scrollTrigger: { trigger: g, start: 'top 85%' } });
  });
  $$('[data-fade]', root).forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: dur.small + 0.2, ease: ease.settle, delay: Number(el.dataset.delay ?? 0), scrollTrigger: el.dataset.now ? undefined : { trigger: el, start: 'top 90%' } });
  });
}

/** Magnetic pull inside a radius, plus a fill circle that grows from the point where the pointer entered. */
export function magnetic(root: ParentNode) {
  const cleanups: (() => void)[] = [];
  $$('[data-magnetic]', root).forEach((el) => {
    const fill = () => {
      el.addEventListener('pointerenter', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--fx', `${e.clientX - r.left}px`);
        el.style.setProperty('--fy', `${e.clientY - r.top}px`);
      });
      el.addEventListener('pointerleave', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--fx', `${e.clientX - r.left}px`);
        el.style.setProperty('--fy', `${e.clientY - r.top}px`);
      });
    };
    fill();
    if (prefersReduced() || !finePointer.matches) return;
    const radius = 120, max = 18;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: ease.settle });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: ease.settle });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const d = Math.hypot(dx, dy), reach = radius + Math.max(r.width, r.height) / 2;
      if (d < reach) { const k = 1 - d / reach; xTo(clamp(dx * 0.35, -max, max) * (0.4 + k)); yTo(clamp(dy * 0.35, -max, max) * (0.4 + k)); }
      else { xTo(0); yTo(0); }
    };
    window.addEventListener('pointermove', move, { passive: true });
    cleanups.push(() => window.removeEventListener('pointermove', move));
  });
  return () => cleanups.forEach((f) => f());
}

/**
 * Big quote blocks: each word slides in from whichever side of the screen it sits closer to,
 * in reading order. Words near the edges travel further than words near the middle.
 */
export function slideWords(root: ParentNode) {
  if (prefersReduced()) return;
  $$('[data-slide-words]', root).forEach((el) => {
    const words = split(el, 'words').words as HTMLElement[];
    words.forEach((w) => { w.style.display = 'inline-block'; });
    const offsets = () => words.map((w) => {
      const r = w.getBoundingClientRect();
      const d = (r.left + r.width / 2 - innerWidth / 2) / (innerWidth / 2);
      return (d < 0 ? -1 : 1) * (60 + Math.abs(d) * 160);
    });
    let xs = offsets();
    gsap.set(words, { x: (i: number) => xs[i], opacity: 0 });
    ScrollTrigger.create({
      trigger: el, start: 'top 78%', once: true,
      onEnter: () => {
        gsap.set(words, { x: 0 });
        xs = offsets();
        const blur = !lowPower && words.length < 40;
        gsap.fromTo(words, { x: (i: number) => xs[i], opacity: 0, filter: blur ? 'blur(6px)' : 'none' }, {
          x: 0, opacity: 1, filter: blur ? 'blur(0px)' : 'none', duration: 1.1, ease: ease.settle, stagger: 0.045, clearProps: 'filter,transform,willChange',
          onStart: () => gsap.set(words, { willChange: 'transform, opacity' }),
        });
      },
    });
  });
}

/** Runs the standard set of scroll reveals for a freshly rendered page. */
export function standardReveals(root: ParentNode) {
  revealText(root);
  scrubWords(root);
  slideWords(root);
  revealImages(root);
  parallax(root);
  hairlines(root);
  fades(root);
}
