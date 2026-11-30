import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './motion';
import { prefersReduced } from './env';

export let lenis: Lenis | null = null;

export function initScroll() {
  if (prefersReduced()) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true });
  else window.scrollTo(0, 0);
}

export function scrollTo(target: number | HTMLElement, duration = 2.2) {
  if (lenis) lenis.scrollTo(target, { duration, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'auto' });
  else target.scrollIntoView();
}

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
