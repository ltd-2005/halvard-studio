import { photos } from './photos';
import { asset } from './base';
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
export function ph(label: string, tones: [string, string], ratio = '3/2', cls = '', attrs = '') {
  const p = photos[label];
  const open = `<div class="ph ${cls}${p ? ' has-photo' : ''}" role="img" aria-label="${esc(label)}" style="--a:${tones[0]};--b:${tones[1]};--r:${ratio}" ${attrs}>`;
  if (!p) return `${open}<div class="ph-in"></div><span class="ph-label">${esc(label)}</span></div>`;
  const [id, w, h, widths, preview] = p;
  const eager = /p-hero-img|lb-img/.test(cls) || /data-now/.test(attrs);
  const set = (ext: string) => widths.map((x) => `${asset('/photos/')}${id}-${x}.${ext} ${x}w`).join(', ');
  const k = eager ? '' : 'data-';
  const sizes = eager ? 'sizes="100vw"' : '';
  const mid = widths[Math.min(1, widths.length - 1)];
  return `${open}<div class="ph-in" style="background-image:url(${preview})"><picture>`
    + `<source type="image/avif" ${k}srcset="${set('avif')}" ${sizes}>`
    + `<img ${k}src="${asset('/photos/')}${id}-${mid}.webp" ${k}srcset="${set('webp')}" ${sizes} width="${w}" height="${h}" alt="" decoding="async"${eager && cls.includes('p-hero-img') ? ' fetchpriority="high"' : ''} draggable="false" onload="this.classList.add('is-in')">`
    + `</picture></div></div>`;
}

/** Start one deferred photo: size it to its frame's real width, then hand the browser its sources. */
function startPhoto(img: HTMLImageElement) {
  if (!img.dataset.srcset) return;
  const frame = img.closest('.ph-in') as HTMLElement | null;
  const width = Math.max(120, Math.ceil(frame?.offsetWidth || innerWidth / 2));
  const sizes = `${width}px`;
  const source = img.previousElementSibling as HTMLSourceElement | null;
  if (source?.dataset.srcset) { source.sizes = sizes; source.srcset = source.dataset.srcset; source.removeAttribute('data-srcset'); }
  img.sizes = sizes;
  img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset');
  img.src = img.dataset.src!; img.removeAttribute('data-src');
}

let io: IntersectionObserver | null = null;
let idleQueue: HTMLImageElement[] = [];

/**
 * Photos start loading about two screens before they come into view, in any direction
 * (the horizontal gallery and the photo wall move sideways). Once the page has settled,
 * the rest load quietly in the background, a few at a time, so they are ready when reached.
 */
export function primePhotos(root: ParentNode) {
  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { io!.unobserve(e.target); startPhoto(e.target as HTMLImageElement); } });
  }, { rootMargin: '200% 200% 200% 200%' });
  const imgs = $$<HTMLImageElement>('img[data-srcset]', root);
  imgs.forEach((img) => io!.observe(img));
  idleQueue = imgs;
  // Background fill: four at a time, the next one starting as soon as one finishes. Skipped on data saver or slow links.
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return;
  const next = () => {
    while (idleQueue.length) {
      const img = idleQueue.shift()!;
      if (!img.isConnected || !img.dataset.srcset) continue;
      startPhoto(img);
      const done = () => setTimeout(next, 30);
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      return;
    }
  };
  const begin = () => setTimeout(() => { for (let i = 0; i < 4; i++) next(); }, 300);
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
}

export function clamp(v: number, a: number, b: number) { return Math.min(b, Math.max(a, v)); }
export function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
