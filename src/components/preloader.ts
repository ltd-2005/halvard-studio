import { gsap, ease } from '../lib/motion';
import { prefersReduced } from '../lib/env';

const KEY = 'halvard-loaded';

/** First-visit preloader. Resolves when the panel starts lifting, so the hero can animate underneath it. */
export function runPreloader(): Promise<void> {
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
  if (seen || prefersReduced()) return Promise.resolve();
  try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked */ }

  const el = document.createElement('div');
  el.className = 'preloader';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="pl-line"><i></i><i></i></div><div class="pl-count"><span>0</span></div><p class="pl-name">Halvard Studio</p>';
  document.body.appendChild(el);
  const num = el.querySelector('.pl-count span') as HTMLElement;
  const lines = el.querySelectorAll('.pl-line i');

  return new Promise((resolve) => {
    const state = { p: 0 };
    let real = 0;
    document.fonts.ready.then(() => { real = 1; });
    const start = performance.now();
    const minTime = 2200;
    gsap.fromTo(lines, { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: ease.architect });
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / minTime);
      const target = Math.min(t, real ? 1 : 0.9);
      state.p += (target - state.p) * 0.2;
      if (target === 1 && state.p > 0.995) state.p = 1;
      num.textContent = String(Math.round(state.p * 100));
      if (state.p < 1) return;
      gsap.ticker.remove(tick);
      gsap.timeline({ onComplete: () => el.remove() })
        .to(num, { yPercent: -110, duration: 0.8, ease: ease.architect })
        .to('.pl-name', { opacity: 0, duration: 0.4 }, 0)
        .to(lines[0], { yPercent: -600, duration: 0.8, ease: ease.architect }, 0.2)
        .to(lines[1], { yPercent: 600, duration: 0.8, ease: ease.architect }, 0.2)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2, ease: ease.architect }, 0.45)
        .add(() => resolve(), 0.6);
    };
    gsap.ticker.add(tick);
  });
}
