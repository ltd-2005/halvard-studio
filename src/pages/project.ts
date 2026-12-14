import type { Page } from '../lib/types';
import { gsap, ScrollTrigger, Draggable, ease, split, standardReveals } from '../lib/motion';
import { $, $$, esc, rich, pad, ph, clamp } from '../lib/dom';
import { icon } from '../lib/icons';
import { asset } from '../lib/base';
import { prefersReduced } from '../lib/env';
import { go } from '../lib/nav';
import { edge } from '../lib/layouts';
import { cursorHold } from '../components/cursor';
import { stopScroll, startScroll } from '../lib/scroll';
import { projects, type Project } from '../data';

const MATS: Record<string, { tex: string; note: string }> = {
  'oak': { tex: 'oak', note: 'Oiled, never lacquered. It goes from pale to honey in about two summers.' },
  'linen': { tex: 'linen', note: 'Undyed and washed twice before sewing, so it creases the right way.' },
  'zinc': { tex: 'zinc', note: 'Left bare. It dulls from bright metal to a soft blue-grey within a year.' },
  'lime plaster': { tex: 'lime', note: 'Three coats by hand. The wall can breathe, so damp dries out instead of blistering.' },
  'board-marked concrete': { tex: 'concrete', note: 'Cast against rough spruce boards and left as it came out of the formwork.' },
  'larch': { tex: 'larch', note: 'Untreated. It silvers on the weather side first and the rest follows.' },
  'reclaimed brick': { tex: 'brick', note: 'Salvaged from the collapsed drying sheds and relaid in lime mortar.' },
  'granite': { tex: 'granite', note: 'Split from the rock the house stands on, so the floor and the view match.' },
  'bornholm granite': { tex: 'granite', note: 'Grey stone from Rønne, flamed for grip and laid in large uneven slabs.' },
  'blackened steel': { tex: 'steel', note: 'Heat-blackened and waxed. Fingerprints fade into it within a day.' },
  'ash': { tex: 'ash', note: 'Pale and hard. We use it for the joinery people touch every day.' },
  'galvanised steel': { tex: 'zinc', note: 'Dipped once and left alone. Salt air only makes it duller.' },
  'glass': { tex: 'glass', note: 'Low-iron, so the view stays the colour it is instead of turning green.' },
  'lime render': { tex: 'lime', note: 'A coarse outer coat over the old brick. It lets the wall dry towards the street.' },
  'linoleum': { tex: 'lino', note: 'Made from linseed oil and cork. It hardens with age and smells faintly of both.' },
  'old brick': { tex: 'brick-old', note: 'The depot’s own yellow brick, cleaned by hand and left with its soot marks.' },
  'painted steel': { tex: 'steel', note: 'The original trusses, sandblasted and painted the same dark grey they always were.' },
  'polished concrete': { tex: 'concrete-polished', note: 'Ground in three passes and sealed. Sawdust sweeps straight off it.' },
  'reclaimed pine': { tex: 'pine', note: 'Floorboards lifted from the top floor, planed and laid again downstairs.' },
  'wool felt': { tex: 'felt', note: 'Thick undyed felt on the walls. It takes the edge off every voice in the room.' },
};
const matInfo = (name: string) => MATS[name.toLowerCase()] ?? { tex: 'lime', note: '' };

/** Ground-floor plan drawn as an architect would: solid outer walls, windows, the entrance, numbered rooms and a scale bar. */
function planSVG(p: Project) {
  const win = (x: number, y: number, w: number, h: number) => `<g class="plan-win"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><line x1="${w > h ? x : x + w / 2}" y1="${w > h ? y + h / 2 : y}" x2="${w > h ? x + w : x + w / 2}" y2="${w > h ? y + h / 2 : y + h}"/></g>`;
  const rooms = p.rooms.map((r, i) => {
    const small = r.w < 120 || r.h < 90;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    return `<g class="room" data-i="${i}" tabindex="-1">
      <rect class="room-fill" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>
      <rect class="room-line" pathLength="1" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>
      <text class="rl" x="${cx}" y="${cy - (small ? 4 : 6)}" text-anchor="middle"><tspan class="rl-i">${pad(i + 1)}</tspan></text>
      <text class="rl rl-n${small ? ' is-s' : ''}" x="${cx}" y="${cy + (small ? 8 : 10)}" text-anchor="middle">${esc(r.name)}</text>
      <text class="rl rl-a" x="${cx}" y="${cy + (small ? 19 : 24)}" text-anchor="middle">${r.area} m²</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 600 412" class="plan-svg" role="img" aria-label="Ground floor plan of ${esc(p.title)}">
    ${rooms}
    <path class="plan-wall" fill-rule="evenodd" d="M12 12H588V368H12Z M20 20H580V360H20Z"/>
    ${win(70, 12, 90, 8)}${win(220, 12, 70, 8)}${win(400, 12, 110, 8)}${win(40, 360, 80, 8)}${win(240, 360, 60, 8)}${win(12, 90, 8, 80)}${win(580, 60, 8, 90)}${win(580, 250, 8, 60)}
    <rect class="plan-gap" x="520" y="359" width="44" height="10"/>
    <path class="plan-door" pathLength="1" d="M520 360 V318 A42 42 0 0 1 562 360"/>
    <g class="plan-meta">
      <g transform="translate(12 392)"><rect x="0" y="0" width="20" height="5" class="sb-k"/><rect x="20" y="0" width="20" height="5"/><rect x="40" y="0" width="40" height="5" class="sb-k"/><text x="0" y="16">0</text><text x="20" y="16">1</text><text x="40" y="16">2</text><text x="80" y="16">4 m</text></g>
      <g transform="translate(574 398)"><circle r="10"/><path d="M0 -7 L4 5 L0 2 L-4 5Z"/><text x="0" y="-13" text-anchor="middle">N</text></g>
    </g>
  </svg>`;
}

function render(p: Project, i: number) {
  const next = projects[(i + 1) % projects.length];
  const t = p.tones;
  return `
  <section class="p-hero">
    <button class="p-open p-hero-open" data-k="0" data-cursor="open" aria-label="Open photograph: ${esc(p.shots.full)}">${ph(p.shots.full, t, 'auto', 'p-hero-img')}</button>
  </section>
  <section class="p-head wrap">
    <p class="mono p-kicker" data-p-meta>${pad(i + 1)} / 08 &nbsp; ${esc(p.type)}</p>
    <h1 class="display d-xl p-title" id="p-title">${esc(p.title)}</h1>
    <dl class="p-meta">
      ${[['Location', p.location], ['Year', String(p.year)], ['Size', p.size], ['Client', p.client], ['Collaborators', p.collaborators], ['Photography', p.photographer]]
        .map(([k, v]) => `<div data-p-meta><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
    </dl>
  </section>

  <section class="p-intro section wrap">
    <p class="lede p-lead" data-fade>${esc(p.lead)}</p>
    <p class="wide-st display" data-scrub-words>${rich(p.intro)}</p>
  </section>

  <figure class="p-full"><button class="p-open" data-k="1" data-cursor="open" aria-label="Open photograph: ${esc(p.shots.pairA)}">${ph(p.shots.pairA, t, '16/9', '', 'data-reveal-img')}</button></figure>

  ${p.body.map((b, k) => edge(k % 2 ? 'l' : 'r', [rich(b)], k % 2
    ? [{ html: ph(p.shots.pairA, t, '4/5', 'ox-22', 'data-reveal-img'), speed: -0.16 }, { html: ph(p.shots.full, t, '1/1', 'ox-80', 'data-reveal-img'), speed: 0.12 }]
    : [{ html: ph(p.shots.full, t, '4/5', 'ox-30', 'data-reveal-img'), speed: -0.14 }, { html: ph(p.shots.pairA, t, '1/1', 'ox-75', 'data-reveal-img'), speed: 0.2 }])).join('')}

  <section class="p-tall section wrap">
    <figure><button class="p-open" data-k="2" data-cursor="open" aria-label="Open photograph: ${esc(p.shots.tall)}">${ph(p.shots.tall, t, '4/5', '', 'data-reveal-img')}</button><figcaption class="lede">${esc(p.shots.tallCaption)}</figcaption></figure>
  </section>

  ${p.before && p.after ? `
  <section class="p-ba section wrap" aria-labelledby="ba-h">
    <div class="p-sub"><h2 class="display d-m" id="ba-h" data-reveal="lines">Before and after</h2><p class="lede" data-fade>Drag the handle to compare the salon before work began and after restoration.</p></div>
    <div class="ba" id="ba" data-cursor="drag">
      ${ph(p.before, ['#B9B4AA', '#8C877D'], '16/9', 'ba-before light')}
      ${ph(p.shots.pairA, t, '16/9', 'ba-after')}
      <div class="ba-handle" id="ba-handle"><span>${icon.arrows}</span></div>
      <input class="ba-range" id="ba-range" type="range" min="0" max="100" value="50" aria-label="Before and after comparison, percentage of the restored image shown">
      <span class="ba-tag mono ba-l">Before</span><span class="ba-tag mono ba-r">After</span>
    </div>
  </section>` : ''}

  <section class="p-plan section wrap" aria-labelledby="plan-h">
    <div class="p-sub"><h2 class="display d-m" id="plan-h" data-reveal="lines">Plan</h2><p class="lede" data-fade>Ground floor, ${p.rooms.reduce((n, r) => n + r.area, 0)} m². Point at a room, or at a line in the list, to find it on the drawing.</p></div>
    <div class="plan-wrap" id="plan-box">
      ${planSVG(p)}
      <ol class="plan-legend" aria-label="Rooms">
        ${p.rooms.map((r, i) => `<li tabindex="0" data-i="${i}"><span class="mono">${pad(i + 1)}</span><span class="pl-n">${esc(r.name)}</span><span class="mono pl-a">${r.area} m²</span></li>`).join('')}
        <li class="pl-total" aria-hidden="true"><span class="mono"></span><span class="pl-n">Total</span><span class="mono pl-a">${p.rooms.reduce((n, r) => n + r.area, 0)} m²</span></li>
      </ol>
    </div>
  </section>

  <section class="p-mat section wrap" aria-labelledby="mat-h">
    <div class="p-sub"><h2 class="display d-m" id="mat-h" data-reveal="lines">Materials</h2><p class="lede" data-fade>${p.materials.length} materials, chosen to age rather than wear out.</p></div>
    <div class="mats" data-fade-group>
      ${p.materials.map((m, i) => { const info = matInfo(m.name); return `<div class="mat" tabindex="0" style="--t:${m.tone};background-image:url(${asset('/materials/')}${info.tex}.webp);background-image:image-set(url(${asset('/materials/')}${info.tex}.avif) type('image/avif'), url(${asset('/materials/')}${info.tex}.webp) type('image/webp'))"><div class="mat-txt"><span class="mono mat-i">${pad(i + 1)}</span><strong>${esc(m.name)}</strong><div class="mat-more"><div><span class="mono">${esc(m.supplier)}</span><p>${esc(info.note)}</p></div></div></div></div>`; }).join('')}
    </div>
  </section>

  <section class="p-next" id="p-next">
    <div class="p-next-sticky">
      <a class="p-next-link" href="/projects/${next.slug}" data-shared data-cursor="next" data-cursor-label="Next">
        ${ph(next.shots.full, next.tones, 'auto', 'p-next-img')}
        <div class="p-next-txt wrap">
          <p class="mono">Next project</p>
          <h2 class="display d-xl">${esc(next.title)}</h2>
          <p class="p-next-hint">Keep scrolling to continue</p>
        </div>
      </a>
      <div class="p-next-bar" aria-hidden="true"><i id="p-next-bar"></i></div>
    </div>
  </section>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Photograph" hidden>
    <div class="lb-stage" id="lb-stage"></div>
    <p class="lb-cap mono" id="lb-cap"></p>
    <button class="lb-btn lb-close" id="lb-close" aria-label="Close">${icon.close}</button>
    <button class="lb-btn lb-prev" id="lb-prev" aria-label="Previous photograph">${icon.arrowLeft}</button>
    <button class="lb-btn lb-next" id="lb-next" aria-label="Next photograph">${icon.arrowRight}</button>
  </div>`;
}

function beforeAfter(root: HTMLElement) {
  const ba = $('#ba', root);
  if (!ba) return;
  const after = $('.ba-after', ba)!, handle = $('#ba-handle', ba)!, range = $<HTMLInputElement>('#ba-range', ba)!;
  const set = (pct: number) => {
    pct = clamp(pct, 0, 100);
    after.style.clipPath = `inset(0 0 0 ${pct}%)`;
    handle.style.left = `${pct}%`;
    range.value = String(Math.round(pct));
  };
  set(50);
  range.addEventListener('input', () => set(Number(range.value)));
  const proxy = document.createElement('div');
  const d = Draggable.create(proxy, {
    trigger: ba, type: 'x', inertia: true,
    onPress(e: PointerEvent) { const r = ba.getBoundingClientRect(); gsap.set(proxy, { x: e.clientX - r.left }); this.update(); set(((e.clientX - r.left) / r.width) * 100); },
    onDrag() { set((this.x / ba.offsetWidth) * 100); },
    onThrowUpdate() { set((this.x / ba.offsetWidth) * 100); },
    bounds: { minX: 0, maxX: ba.offsetWidth },
  })[0];
  return () => d.kill();
}

function plan(root: HTMLElement) {
  const box = $('#plan-box', root)!;
  const rooms = $$('.room', box), items = $$('.plan-legend li[data-i]', box);
  const set = (i: number | null) => {
    rooms.forEach((r, k) => r.classList.toggle('is-on', k === i));
    items.forEach((li, k) => li.classList.toggle('is-on', k === i));
    box.classList.toggle('has-on', i !== null);
  };
  const bind = (el: Element) => {
    const i = Number((el as HTMLElement).dataset.i);
    el.addEventListener('pointerenter', () => set(i));
    el.addEventListener('pointerleave', () => set(null));
    el.addEventListener('focus', () => set(i));
    el.addEventListener('blur', () => set(null));
    el.addEventListener('click', () => set(i));
  };
  rooms.forEach(bind); items.forEach(bind);
  if (prefersReduced()) return;
  const lines = $$('.room-line, .plan-door', box);
  gsap.timeline({ scrollTrigger: { trigger: box, start: 'top 75%' } })
    .from('.plan-wall', { opacity: 0, duration: 0.8, ease: ease.quiet }, 0)
    .fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.12, ease: ease.quiet, clearProps: 'strokeDasharray,strokeDashoffset' }, 0.2)
    .from($$('.plan-win, .plan-meta', box), { opacity: 0, duration: 0.6, stagger: 0.04 }, 0.6)
    .from($$('.room .rl', box), { opacity: 0, y: 6, duration: 0.6, stagger: 0.03, ease: ease.settle }, 0.9)
    .from(items, { opacity: 0, x: 16, duration: 0.7, stagger: 0.06, ease: ease.settle }, 0.5);
}

function lightbox(root: HTMLElement, p: Project) {
  const lb = $('#lightbox', root)!, stage = $('#lb-stage', lb)!, cap = $('#lb-cap', lb)!;
  const items = $$('.p-open', root);
  const shots = [p.shots.full, p.shots.pairA, p.shots.tall];
  let k = 0, opener: HTMLElement | null = null;
  const draw = (dir = 0) => {
    const old = stage.firstElementChild;
    stage.insertAdjacentHTML('beforeend', ph(shots[k], p.tones, k === 2 ? '4/5' : '3/2', 'lb-img'));
    const fresh = stage.lastElementChild!;
    cap.textContent = `${pad(k + 1)} / ${pad(shots.length)}   ${shots[k]}`;
    if (prefersReduced()) { old?.remove(); return; }
    gsap.fromTo(fresh, { clipPath: dir >= 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: ease.architect, onComplete: () => old?.remove() });
    gsap.fromTo(fresh.querySelector('.ph-in'), { scale: 1.2, xPercent: dir * 8 }, { scale: 1, xPercent: 0, duration: 1.1, ease: ease.settle });
  };
  const open = (i: number, from: HTMLElement) => {
    k = i; opener = from; lb.hidden = false; stage.innerHTML = ''; stopScroll(); draw();
    if (!prefersReduced()) gsap.fromTo(lb, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: ease.architect });
    ($('#lb-close', lb) as HTMLElement).focus();
  };
  const close = () => {
    const done = () => { lb.hidden = true; startScroll(); opener?.focus(); };
    if (prefersReduced()) return done();
    gsap.to(lb, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: ease.architect, onComplete: done });
  };
  const step = (d: number) => { k = (k + d + shots.length) % shots.length; draw(d); };
  items.forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.k), b)));
  $('#lb-close', lb)!.addEventListener('click', close);
  $('#lb-prev', lb)!.addEventListener('click', () => step(-1));
  $('#lb-next', lb)!.addEventListener('click', () => step(1));
  const key = (e: KeyboardEvent) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Tab') {
      const f = $$<HTMLElement>('button', lb); const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
    }
  };
  document.addEventListener('keydown', key);
  let sx = 0;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  stage.addEventListener('pointerup', (e) => { const d = e.clientX - sx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });
  return () => document.removeEventListener('keydown', key);
}

function nextBlock(root: HTMLElement, next: Project) {
  const sec = $('#p-next', root)!, img = $('.p-next-img', sec)!, bar = $('#p-next-bar', sec)!;
  let timer: gsap.core.Tween | null = null, fired = false;
  if (!prefersReduced()) gsap.fromTo(img, { clipPath: 'inset(35% 35% 35% 35%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
  const holder = { v: 0 };
  const stopHold = () => { timer?.kill(); timer = null; gsap.to(holder, { v: 0, duration: 0.3, onUpdate: () => { gsap.set(bar, { scaleX: holder.v }); cursorHold(holder.v); } }); };
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom',
    onUpdate: (st) => {
      if (prefersReduced() || fired) return;
      if (st.progress > 0.9 && !timer) {
        timer = gsap.to(holder, { v: 1, duration: 1.2, ease: 'none', onUpdate: () => { gsap.set(bar, { scaleX: holder.v }); cursorHold(holder.v); }, onComplete: () => { fired = true; cursorHold(0); go(`/projects/${next.slug}`); } });
      } else if (st.progress <= 0.9 && timer) stopHold();
    },
  });
  return () => { timer?.kill(); cursorHold(0); };
}

function setInitial(root: HTMLElement) {
  if (prefersReduced()) return;
  const t = split($('#p-title', root)!, 'chars');
  gsap.set(t.chars, { yPercent: 115 });
  gsap.set($$('[data-p-meta]', root), { opacity: 0, y: 20 });
  gsap.set('.p-hero-img .ph-in', { scale: 1.15 });
}

export function projectPage(slug: string): Page | null {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) return null;
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  return {
    title: `${p.title}, ${p.location} | Halvard Studio`,
    description: `${p.lead} ${p.type}, ${p.location}, ${p.year}.`,
    label: p.title,
    render: () => render(p, i),
    mount(root) {
      setInitial(root);
      standardReveals(root);
      if (!prefersReduced()) {
        gsap.to('.p-hero-img .ph-in', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } });
      }
      plan(root);
      const c = [beforeAfter(root), lightbox(root, p), nextBlock(root, next)];
      return () => c.forEach((f) => f?.());
    },
    intro(root) {
      return gsap.timeline()
        .to('.p-hero-img .ph-in', { scale: 1, duration: 1.8, ease: ease.settle }, 0)
        .to($$('#p-title .sc-ch', root), { yPercent: 0, duration: 1.2, stagger: 0.025, ease: ease.settle }, 0.2)
        .to($$('[data-p-meta]', root), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: ease.settle }, 0.6);
    },
  };
}
