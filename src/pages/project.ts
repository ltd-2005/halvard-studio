import type { Page } from '../lib/types';
import { gsap, ScrollTrigger, Draggable, ease, split, standardReveals } from '../lib/motion';
import { $, $$, esc, pad, ph, clamp } from '../lib/dom';
import { icon } from '../lib/icons';
import { prefersReduced } from '../lib/env';
import { go } from '../lib/nav';
import { cursorHold } from '../components/cursor';
import { stopScroll, startScroll } from '../lib/scroll';
import { projects, type Project } from '../data';

function render(p: Project, i: number) {
  const next = projects[(i + 1) % projects.length];
  const t = p.tones;
  return `
  <section class="p-hero">
    ${ph(p.shots.full, t, 'auto', 'p-hero-img')}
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
    <p class="display d-s p-intro-text" data-scrub-words>${esc(p.intro)}</p>
  </section>

  <figure class="p-full">${ph(p.shots.full, t, '16/9', '', 'data-reveal-img')}</figure>

  <section class="p-pair section wrap">
    <figure class="pa" data-parallax="-0.06">${ph(p.shots.pairA, t, '3/2', '', 'data-reveal-img')}<figcaption>${esc(p.shots.pairA)}</figcaption></figure>
    <figure class="pb" data-parallax="0.1">${ph(p.shots.pairB, [t[1], t[0]], '4/5', '', 'data-reveal-img="right"')}<figcaption>${esc(p.shots.pairB)}</figcaption></figure>
  </section>

  <section class="p-text wrap">
    ${p.body.map((b) => `<p class="body-l" data-fade>${esc(b)}</p>`).join('')}
  </section>

  <section class="p-tall section wrap">
    <figure>${ph(p.shots.tall, [t[0], t[1]], '4/5', '', 'data-reveal-img')}<figcaption class="lede">${esc(p.shots.tallCaption)}</figcaption></figure>
  </section>

  ${p.before && p.after ? `
  <section class="p-ba section wrap" aria-labelledby="ba-h">
    <div class="p-sub"><h2 class="display d-m" id="ba-h" data-reveal="lines">Before and after</h2><p class="lede" data-fade>Drag the handle to compare the salon before work began and after restoration.</p></div>
    <div class="ba" id="ba" data-cursor="drag">
      ${ph(p.before, ['#B9B4AA', '#8C877D'], '16/9', 'ba-before light')}
      ${ph(p.after, t, '16/9', 'ba-after')}
      <div class="ba-handle" id="ba-handle"><span>${icon.arrows}</span></div>
      <input class="ba-range" id="ba-range" type="range" min="0" max="100" value="50" aria-label="Before and after comparison, percentage of the restored image shown">
      <span class="ba-tag mono ba-l">Before</span><span class="ba-tag mono ba-r">After</span>
    </div>
  </section>` : ''}

  <section class="p-gal section" aria-labelledby="gal-h">
    <div class="wrap p-sub"><h2 class="display d-m" id="gal-h" data-reveal="lines">Gallery</h2><p class="lede" data-fade>${p.gallery.length} more photographs from ${esc(p.photographer)}.</p></div>
    <div class="gal-strip wrap" data-fade-group>
      ${p.gallery.map((g, k) => `<button class="gal-item" data-k="${k}" data-cursor="open" aria-label="Open photograph: ${esc(g)}">${ph(g, k % 2 ? [t[1], t[0]] : t, k % 3 === 0 ? '4/5' : '3/2')}</button>`).join('')}
    </div>
  </section>

  <section class="p-plan section wrap" aria-labelledby="plan-h">
    <div class="p-sub"><h2 class="display d-m" id="plan-h" data-reveal="lines">Plan</h2><p class="lede" data-fade>Ground floor. Hover or tab through the rooms for names and areas.</p></div>
    <div class="plan-box" id="plan-box">
      <svg viewBox="0 0 600 380" class="plan-svg" role="group" aria-label="Ground floor plan">
        <rect class="plan-outline" x="12" y="12" width="576" height="356"/>
        ${p.rooms.map((r) => `<rect class="room" tabindex="0" role="img" aria-label="${esc(r.name)}, ${r.area} square metres" data-n="${esc(r.name)}" data-a="${r.area}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`).join('')}
        <path class="plan-door" d="M380 360 a40 40 0 0 1 40 -40"/>
        <path class="plan-door" d="M120 210 a30 30 0 0 0 30 30"/>
      </svg>
      <div class="plan-label" id="plan-label" hidden><strong></strong><span class="mono"></span></div>
    </div>
  </section>

  <section class="p-mat section wrap" aria-labelledby="mat-h">
    <div class="p-sub"><h2 class="display d-m" id="mat-h" data-reveal="lines">Materials</h2></div>
    <div class="mats" data-fade-group>
      ${p.materials.map((m) => `<div class="mat" tabindex="0" style="--t:${m.tone}"><div class="mat-txt"><strong>${esc(m.name)}</strong><span>${esc(m.supplier)}</span></div></div>`).join('')}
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
  const box = $('#plan-box', root)!, label = $('#plan-label', root)!;
  const rooms = $$<SVGRectElement>('.room', box);
  const show = (r: SVGRectElement, x?: number, y?: number) => {
    const b = box.getBoundingClientRect(), rr = r.getBoundingClientRect();
    label.hidden = false;
    label.querySelector('strong')!.textContent = r.dataset.n!;
    label.querySelector('span')!.textContent = `${r.dataset.a} m²`;
    gsap.to(label, { x: (x ?? rr.left + rr.width / 2) - b.left + 14, y: (y ?? rr.top + rr.height / 2) - b.top + 14, duration: x === undefined ? 0 : 0.4, ease: ease.settle });
  };
  rooms.forEach((r) => {
    r.addEventListener('pointermove', (e) => show(r, e.clientX, e.clientY));
    r.addEventListener('focus', () => show(r));
    r.addEventListener('pointerleave', () => { label.hidden = true; });
    r.addEventListener('blur', () => { label.hidden = true; });
  });
  if (prefersReduced()) return;
  const lines = $$<SVGGeometryElement>('.plan-outline, .room, .plan-door', box);
  lines.forEach((l) => { const len = l.getTotalLength(); gsap.set(l, { strokeDasharray: len, strokeDashoffset: len }); });
  gsap.to(lines, { strokeDashoffset: 0, duration: 1.2, stagger: 3 / lines.length / 1.6, ease: ease.quiet, scrollTrigger: { trigger: box, start: 'top 75%' } });
}

function lightbox(root: HTMLElement, p: Project) {
  const lb = $('#lightbox', root)!, stage = $('#lb-stage', lb)!, cap = $('#lb-cap', lb)!;
  const items = $$('.gal-item', root);
  let k = 0, opener: HTMLElement | null = null;
  const draw = (dir = 0) => {
    const tones = (k % 2 ? [p.tones[1], p.tones[0]] : p.tones) as [string, string];
    const old = stage.firstElementChild;
    stage.insertAdjacentHTML('beforeend', ph(p.gallery[k], tones, k % 3 === 0 ? '4/5' : '3/2', 'lb-img'));
    const fresh = stage.lastElementChild!;
    cap.textContent = `${pad(k + 1)} / ${pad(p.gallery.length)}   ${p.gallery[k]}`;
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
  const step = (d: number) => { k = (k + d + p.gallery.length) % p.gallery.length; draw(d); };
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
        gsap.to('.mat', { '--o': 1, stagger: 0.1, duration: 0.01 });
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
