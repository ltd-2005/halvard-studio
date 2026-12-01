import { gsap, ease } from '../lib/motion';
import { finePointer, prefersReduced } from '../lib/env';

const labels: Record<string, string> = { view: 'View', drag: 'Drag', open: 'Open', next: 'Next' };
const sizes: Record<string, number> = { view: 88, drag: 88, open: 88, next: 88, link: 8, hold: 72, default: 14 };

/** Desktop-only cursor. Replaces the native pointer with a dot (text fields keep their caret) and carries labels on top. */
export function initCursor() {
  if (!finePointer.matches || prefersReduced()) return;
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="cursor-ring"><span class="cursor-label"></span></div><svg class="cursor-hold" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>';
  document.body.appendChild(el);
  document.documentElement.classList.add('has-cursor');
  const ring = el.querySelector('.cursor-ring') as HTMLElement;
  const label = el.querySelector('.cursor-label') as HTMLElement;
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, state = '';

  window.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; el.classList.add('is-on'); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  gsap.ticker.add(() => {
    const dx = x - cx, dy = y - cy;
    if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) return;
    cx += dx * 0.32;
    cy += dy * 0.32;
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
  });

  const set = (s: string, text: string) => {
    if (s === state && label.textContent === text) return;
    state = s;
    el.dataset.state = s;
    label.textContent = text;
    gsap.to(ring, { width: sizes[s] ?? 10, height: sizes[s] ?? 10, duration: 0.5, ease: ease.settle, overwrite: 'auto' });
    gsap.fromTo(label, { opacity: 0 }, { opacity: text ? 1 : 0, duration: 0.3, delay: text ? 0.2 : 0, overwrite: true });
  };
  document.addEventListener('pointerover', (e) => {
    const t = e.target as HTMLElement;
    const c = t.closest('[data-cursor]') as HTMLElement | null;
    if (c) return set(c.dataset.cursor!, c.dataset.cursorLabel ?? labels[c.dataset.cursor!] ?? '');
    if (t.closest('a,button,input,select,textarea,label,[role=button],[tabindex]')) return set('link', '');
    set('default', '');
  });
  window.addEventListener('pointerdown', () => gsap.to(ring, { scale: 0.8, duration: 0.15 }));
  window.addEventListener('pointerup', () => gsap.to(ring, { scale: 1, duration: 0.6, ease: ease.settle }));
}

/** Fills the ring around the cursor (0 to 1). Used by the hold-to-continue block on project pages. */
export function cursorHold(progress: number) {
  const c = document.querySelector('.cursor') as HTMLElement | null;
  if (!c) return;
  c.style.setProperty('--hold', String(progress));
  c.classList.toggle('is-holding', progress > 0);
}
