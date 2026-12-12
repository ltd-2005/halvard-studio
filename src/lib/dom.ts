import { photos } from './photos';
import { asset } from './base';
import { slowNet, dataSaver } from './env';
export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll(s)) as T[];

const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string | number) => String(s).replace(/[&<>"']/g, (c) => map[c]);

/** Escapes text, then turns *phrase* into an accent-coloured, semibold highlight. */
export const rich = (s: string) => esc(s).replace(/\*([^*]+)\*/g, '<em class="hi">$1</em>');
/** The same text with the highlight markers removed (meta tags, labels). */
export const plain = (s: string) => s.replace(/\*/g, '');

export const pad = (n: number) => String(n).padStart(2, '0');

/**
 * A photograph in a tinted frame. A tiny blurred copy shows at once; the full photo fades in over it.
 * Photos below the fold carry their sources in data attributes and are started by primePhotos().
 */
/** `sizes` for full-width photos that start with the page: 2x at most with a 10% upscale allowance, and 1x on a slow link. */
const eagerSizes = () => { const d = Math.max(1, devicePixelRatio || 1); return `${Math.ceil(innerWidth * 0.9 * Math.min(d, slowNet ? 1 : 2) / d)}px`; };

export function ph(label: string, tones: [string, string], ratio = '3/2', cls = '', attrs = '') {
  const p = photos[label];
  const open = `<div class="ph ${cls}${p ? ' has-photo' : ''}" role="img" aria-label="${esc(label)}" style="--a:${tones[0]};--b:${tones[1]};--r:${ratio}" ${attrs}>`;
  if (!p) return `${open}<div class="ph-in"></div><span class="ph-label">${esc(label)}</span></div>`;
  const [id, w, h, widths, preview] = p;
  const eager = /p-hero-img|lb-img/.test(cls) || /data-now/.test(attrs);
  const set = (ext: string) => widths.map((x) => `${asset('/photos/')}${id}-${x}.${ext} ${x}w`).join(', ');
  const k = eager ? '' : 'data-';
  const sizes = eager ? `sizes="${eagerSizes()}"` : '';
  const mid = widths[Math.min(1, widths.length - 1)];
  return `${open}<div class="ph-in" style="background-image:url(${preview})"><picture>`
    + `<source type="image/avif" ${k}srcset="${set('avif')}" ${sizes}>`
    + `<img ${k}src="${asset('/photos/')}${id}-${mid}.webp" ${k}srcset="${set('webp')}" ${sizes} width="${w}" height="${h}" alt="" decoding="async"${eager && cls.includes('p-hero-img') ? ' fetchpriority="high"' : ''} draggable="false" onload="this.classList.add('is-in')">`
    + `</picture></div></div>`;
}

const dprNow = () => Math.max(1, devicePixelRatio || 1);
/** Highest pixel density photos are fetched at. Slow links start at 1x and are raised to 2x once the page is in. */
let densityCap = slowNet ? 1 : 2;
/**
 * `sizes` for a frame of this CSS width: never sharper than 2x, and a 10% upscale is allowed so a slot just over a
 * file's width does not jump to the next, much larger file.
 */
const sizesFor = (cssW: number) => `${Math.max(100, Math.ceil(cssW * 0.9 * Math.min(dprNow(), densityCap) / dprNow()))}px`;
const widthsOf = (img: HTMLImageElement) => (img.dataset.srcset ?? img.getAttribute('srcset') ?? '').split(',').map((c) => parseInt(c.trim().split(/\s+/)[1] ?? '0', 10)).filter(Boolean);
/** Which file the browser will pick for this frame at a density cap. */
const pick = (img: HTMLImageElement, cssW: number, cap: number) => {
  const need = cssW * 0.9 * Math.min(dprNow(), cap), w = widthsOf(img).sort((a, b) => a - b);
  return w.find((x) => x >= need) ?? w[w.length - 1];
};
/** Resolves once the photo is loaded and decoded, so it paints in one go instead of popping in. */
const settle = (img: HTMLImageElement) => new Promise<void>((res) => {
  const done = () => (img.naturalWidth && img.decode ? img.decode().then(() => res(), () => res()) : res());
  if (img.complete && img.currentSrc) done();
  else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => res(), { once: true }); }
});

/** Start one deferred photo: size it to its frame's real width, then hand the browser its sources. */
function startPhoto(img: HTMLImageElement, priority: 'high' | 'low' | 'auto' = 'auto') {
  if (!img.dataset.srcset) return settle(img);
  const frame = img.closest('.ph-in') as HTMLElement | null;
  const cssW = Math.max(120, frame?.offsetWidth || innerWidth / 2);
  img.dataset.fw = String(cssW);
  const sizes = sizesFor(cssW);
  const source = img.previousElementSibling as HTMLSourceElement | null;
  img.fetchPriority = priority;
  // The <source> first: if the img got its sizes first, the source would briefly fall back to `auto` and start a bigger file.
  if (source?.dataset.srcset) { source.sizes = sizes; source.srcset = source.dataset.srcset; source.removeAttribute('data-srcset'); }
  img.sizes = sizes;
  img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset');
  img.src = img.dataset.src!; img.removeAttribute('data-src');
  return settle(img);
}

/** After everything is in on a slow link, raise the density cap to 2x and re-fetch only the photos whose file would change. One at a time, nearest first. */
async function sharpen(imgs: HTMLImageElement[]) {
  if (dataSaver || dprNow() < 1.5 || densityCap >= 2) return;
  const todo = imgs.filter((i) => i.isConnected && i.dataset.fw && !i.dataset.srcset && pick(i, +i.dataset.fw!, 1) !== pick(i, +i.dataset.fw!, 2));
  densityCap = 2;
  const mid = innerHeight / 2;
  todo.sort((a, b) => { const d = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid); }; return d(a) - d(b); });
  for (const img of todo) {
    if (!img.isConnected) continue;
    const sizes = sizesFor(+img.dataset.fw!);
    const source = img.previousElementSibling as HTMLSourceElement | null;
    if (source?.tagName === 'SOURCE') source.sizes = sizes;
    img.sizes = sizes;
    await settle(img);
    await new Promise((r) => setTimeout(r, 30));
  }
}

let io: IntersectionObserver | null = null;
let idleQueue: HTMLImageElement[] = [];

const onScreen = (img: HTMLImageElement) => {
  const r = (img.closest('.ph') || img).getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
};

/**
 * First screen first. Photos on screen start at once at high priority, together with the page's own eager photos.
 * Everything else waits until those have settled (2.5 s at most), so a slow link spends its bandwidth on what is in view.
 * After that, photos start about two screens before they come into view in any direction (the horizontal gallery and
 * the photo wall move sideways), and the rest fill in quietly, nearest first, a few at a time.
 */
export function primePhotos(root: ParentNode) {
  io?.disconnect();
  const imgs = $$<HTMLImageElement>('img[data-srcset]', root);
  const now = imgs.filter(onScreen);
  const eager = $$<HTMLImageElement>('img:not([data-srcset])', root).filter((i) => !i.complete);
  const firstScreen = Promise.race([
    Promise.all([...now.map((i) => startPhoto(i, 'high')), ...eager.map(settle)]),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  const gate = (img: HTMLImageElement) => { if (onScreen(img)) startPhoto(img, 'high'); else firstScreen.then(() => startPhoto(img)); };
  io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { io!.unobserve(e.target); gate(e.target as HTMLImageElement); } });
  }, { rootMargin: '200% 200% 200% 200%' });
  imgs.forEach((img) => io!.observe(img));
  idleQueue = imgs.filter((i) => !now.includes(i));
  // Background fill: three at a time, the next one starting as soon as one finishes. Skipped on data saver.
  if (dataSaver) return;
  let active = 0, sharpened = false;
  const next = () => {
    while (idleQueue.length) {
      const img = idleQueue.shift()!;
      if (!img.isConnected || !img.dataset.srcset) continue;
      active++;
      startPhoto(img, 'low').then(() => { active--; setTimeout(next, 30); });
      return;
    }
    if (!active && !sharpened && slowNet) { sharpened = true; sharpen($$<HTMLImageElement>('img[data-fw]', root)); }
  };
  const begin = () => firstScreen.then(() => setTimeout(() => {
    const mid = innerHeight / 2;
    const dist = (img: HTMLImageElement) => { const r = (img.closest('.ph') || img).getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid) + Math.abs(r.left + r.width / 2 - innerWidth / 2) * 0.5; };
    idleQueue.sort((a, b) => dist(a) - dist(b));
    for (let i = 0; i < 3; i++) next();
  }, 150));
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
}

export function clamp(v: number, a: number, b: number) { return Math.min(b, Math.max(a, v)); }
export function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
