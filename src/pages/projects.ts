import type { Page } from '../lib/types';
import { gsap, Flip, ease, standardReveals } from '../lib/motion';
import { $, $$, esc, pad, ph } from '../lib/dom';
import { prefersReduced } from '../lib/env';
import { projects, type Category } from '../data';

const filters: ('All' | Category)[] = ['All', 'Houses', 'Cultural', 'Hospitality', 'Restoration', 'Workspace'];

function render() {
  const count = (f: string) => (f === 'All' ? projects.length : projects.filter((p) => p.category === f).length);
  return `
  <section class="ix-head wrap">
    <h1 class="display d-xl" data-reveal="chars" data-now>Index</h1>
    <p class="lede" data-fade data-now data-delay="0.4">Eight buildings, 2019 to 2024. Houses, rooms for the public, a hotel, a workshop and one old house brought back to life.</p>
  </section>
  <section class="ix wrap" id="ix">
    <div class="ix-ctrls" data-fade data-now data-delay="0.5">
      <div class="chips" role="group" aria-label="Filter by type">
        ${filters.map((f, i) => `<button class="chip" data-f="${f}" aria-pressed="${i === 0}">${f}<sup>${count(f)}</sup></button>`).join('')}
      </div>
      <div class="seg" role="group" aria-label="View">
        <span class="seg-pill" aria-hidden="true"></span>
        <button data-v="list" aria-pressed="true">List</button><button data-v="grid" aria-pressed="false">Grid</button>
      </div>
    </div>
    <div class="ix-body">
      <ol class="ix-list" id="ix-list">
        ${projects.map((p, i) => `
        <li class="ix-item" data-c="${p.category}" data-i="${i}">
          <hr class="hairline">
          <a class="ix-row" href="/projects/${p.slug}" data-shared data-cursor="view">
            <div class="ix-thumb">${ph(p.shots.full, p.tones, '3/2')}</div>
            <span class="ix-n mono">${pad(i + 1)}</span>
            <h2 class="ix-title">${esc(p.title)}</h2>
            <span class="ix-type">${esc(p.type)}</span>
            <span class="ix-loc">${esc(p.location)}</span>
            <span class="ix-year mono">${p.year}</span>
          </a>
        </li>`).join('')}
      </ol>
      <p class="ix-empty" id="ix-empty" hidden>Nothing in this category yet. <button class="link-u on" data-reset>Show all projects</button></p>
      <div class="ix-preview" id="ix-preview" aria-hidden="true">
        ${projects.map((p, i) => `<div class="ix-pv" data-i="${i}">${ph(p.shots.pairA, p.tones, '4/5')}</div>`).join('')}
        <p class="ix-pv-cap mono" id="ix-pv-cap">${esc(projects[0].title)}</p>
      </div>
    </div>
  </section>`;
}

function mount(root: HTMLElement) {
  standardReveals(root);
  const list = $('#ix-list', root)!, items = $$('.ix-item', list), wrapEl = $('#ix', root)!;
  const chips = $$<HTMLButtonElement>('.chip', root), empty = $('#ix-empty', root)!;
  const segBtns = $$<HTMLButtonElement>('.seg button', root), pill = $('.seg-pill', root)!;
  const pvs = $$('.ix-pv', root), cap = $('#ix-pv-cap', root)!;
  const reduce = prefersReduced();

  /* Segmented control pill slides between options with Flip */
  const placePill = (btn: HTMLElement, animate: boolean) => {
    const state = Flip.getState(pill);
    btn.parentElement!.insertBefore(pill, btn);
    Object.assign(pill.style, { left: `${btn.offsetLeft}px`, width: `${btn.offsetWidth}px` });
    if (animate && !reduce) Flip.from(state, { duration: 0.6, ease: ease.architect });
  };
  requestAnimationFrame(() => placePill(segBtns[0], false));

  const setView = (v: string) => {
    if (list.classList.contains('is-grid') === (v === 'grid')) return;
    segBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    placePill(segBtns.find((b) => b.dataset.v === v)!, true);
    const state = Flip.getState($$('.ix-item, .ix-row, .ix-thumb, .ix-title, .ix-n, .ix-type, .ix-loc, .ix-year', list));
    list.classList.toggle('is-grid', v === 'grid');
    wrapEl.classList.toggle('is-grid', v === 'grid');
    if (reduce) return;
    Flip.from(state, {
      duration: 1.0, ease: ease.architect, nested: true, absolute: false, scale: false, prune: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.6 }),
    });
    if (v === 'grid') gsap.fromTo($$('.ix-thumb .ph-in', list), { scale: 1.25 }, { scale: 1, duration: 1.2, ease: ease.settle });
  };
  segBtns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.v!)));

  const applyFilter = (f: string) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.f === f)));
    const state = Flip.getState(items);
    let shown = 0;
    items.forEach((it) => { const on = f === 'All' || it.dataset.c === f; it.hidden = !on; if (on) shown++; });
    empty.hidden = shown > 0;
    if (reduce) return;
    Flip.from(state, {
      duration: 0.8, ease: ease.architect, absolute: true, scale: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.2, ease: ease.settle }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scaleY: 0.6, duration: 0.5, ease: ease.quiet }),
    });
  };
  chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.f!)));
  empty.querySelector('[data-reset]')!.addEventListener('click', () => applyFilter('All'));
  const q = new URLSearchParams(location.search).get('type');
  const pre = filters.find((f) => f.toLowerCase() === q?.toLowerCase());
  if (pre && pre !== 'All') { items.forEach((it) => { it.hidden = it.dataset.c !== pre; }); chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.f === pre))); }

  /* Hover preview: new image wipes up over the old one */
  let cur = 0;
  gsap.set(pvs, { clipPath: (i: number) => (i === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)'), zIndex: (i: number) => (i === 0 ? 2 : 1) });
  const show = (i: number) => {
    if (i === cur) return;
    const prev = pvs[cur];
    cur = i;
    cap.textContent = projects[i].title;
    gsap.set(pvs, { zIndex: 1 });
    gsap.set(prev, { zIndex: 2 });
    gsap.set(pvs[i], { zIndex: 3 });
    gsap.fromTo(pvs[i], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? 0 : 0.7, ease: ease.architect, overwrite: true });
    gsap.fromTo(pvs[i].querySelector('.ph-in'), { scale: 1.2 }, { scale: 1, duration: reduce ? 0 : 1, ease: ease.settle });
  };
  items.forEach((it) => {
    const row = it.querySelector('.ix-row')!;
    row.addEventListener('pointerenter', () => show(Number(it.dataset.i)));
    row.addEventListener('focus', () => show(Number(it.dataset.i)));
  });

  /* Keyboard: arrows move between rows, Enter opens */
  list.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const rows = items.filter((i) => !i.hidden).map((i) => i.querySelector('.ix-row') as HTMLElement);
    let k = rows.indexOf(document.activeElement as HTMLElement);
    k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? Math.min(rows.length - 1, k + 1) : Math.max(0, k - 1);
    rows[k]?.focus();
    e.preventDefault();
  });

  if (!reduce) {
    gsap.from(items, { y: 50, opacity: 0, duration: 1, stagger: 0.06, ease: ease.settle, delay: 0.5, clearProps: 'transform,opacity' });
    gsap.from('.ix-preview', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: ease.architect, delay: 0.4 });
  }
}

export function indexPage(): Page {
  return {
    title: 'Index | Halvard Studio',
    description: 'All eight Halvard Studio projects: houses, cultural buildings, a hotel, a workshop and a restoration, 2019 to 2024.',
    label: 'Index',
    render,
    mount,
  };
}
