import { gsap, ease } from '../lib/motion';
import { prefersReduced } from '../lib/env';

const KEY = 'halvard-loaded';

/* A window, six panes. The frame draws itself, the panes light up from the sill like a sunrise,
   then we fly through the window into the site. */
const COLS = 2, ROWS = 3, W = 120, H = 168, B = 4;
function windowSvg() {
  const pw = (W - B * (COLS + 1)) / COLS, phh = (H - B * (ROWS + 1)) / ROWS;
  let panes = '';
  for (let r = ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < COLS; c++) {
      panes += `<rect class="pl-pane" x="${B + c * (pw + B)}" y="${B + r * (phh + B)}" width="${pw}" height="${phh}" />`;
    }
  }
  const lines = [
    `M0 0H${W}V${H}H0Z`,
    ...Array.from({ length: COLS - 1 }, (_, i) => `M${B + (i + 1) * (pw + B) - B / 2} 0V${H}`),
    ...Array.from({ length: ROWS - 1 }, (_, i) => `M0 ${B + (i + 1) * (phh + B) - B / 2}H${W}`),
  ];
  return `<svg class="pl-window" viewBox="-2 -2 ${W + 4} ${H + 4}" aria-hidden="true">${panes}${lines.map((d) => `<path class="pl-frame" d="${d}" pathLength="1" />`).join('')}</svg>`;
}

/** First-visit intro. Resolves when the panel starts lifting, so the hero can animate underneath it. */
export function runPreloader(): Promise<void> {
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
  if (seen || prefersReduced()) return Promise.resolve();
  try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked */ }

  const el = document.createElement('div');
  el.className = 'preloader';
  el.setAttribute('aria-hidden', 'true');
  const name = 'Halvard Studio'.split('').map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  el.innerHTML = `
    <div class="pl-stage">${windowSvg()}</div>
    <p class="pl-word">${name}</p>
    <p class="pl-meta"><span>Strandgade 27B</span><span>Copenhagen</span></p>`;
  document.body.appendChild(el);

  const frames = el.querySelectorAll('.pl-frame'), panes = el.querySelectorAll('.pl-pane');
  const chars = el.querySelectorAll('.pl-word span'), meta = el.querySelectorAll('.pl-meta span');
  const stage = el.querySelector('.pl-stage') as HTMLElement;

  return new Promise((resolve) => {
    const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
    const intro = gsap.timeline()
      .fromTo(frames, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: ease.architect, stagger: 0.08 })
      .fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: ease.settle, stagger: 0.03 }, 0.3)
      .fromTo(meta, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: ease.settle, stagger: 0.1 }, 0.7)
      .fromTo(panes, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: ease.quiet, stagger: 0.16 }, 0.9);

    Promise.all([fonts, new Promise((r) => intro.eventCallback('onComplete', r))]).then(() => {
      gsap.timeline({ onComplete: () => el.remove() })
        .to(chars, { yPercent: -110, duration: 0.7, ease: ease.architect, stagger: 0.015 })
        .to(meta, { opacity: 0, duration: 0.3 }, 0)
        .to(stage, { scale: 18, duration: 1.4, ease: 'power3.in' }, 0.15)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: ease.architect }, 1.3)
        .add(() => resolve(), 1.45);
    });
  });
}
