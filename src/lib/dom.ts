import { photos } from './photos';
export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll(s)) as T[];

const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string | number) => String(s).replace(/[&<>"']/g, (c) => map[c]);

export const pad = (n: number) => String(n).padStart(2, '0');

/** A photograph in a tinted frame. The tint shows while the image loads; the label only shows if no photo exists for it. */
export function ph(label: string, tones: [string, string], ratio = '3/2', cls = '', attrs = '') {
  const p = photos[label];
  const open = `<div class="ph ${cls}${p ? ' has-photo' : ''}" role="img" aria-label="${esc(label)}" style="--a:${tones[0]};--b:${tones[1]};--r:${ratio}" ${attrs}>`;
  if (!p) return `${open}<div class="ph-in"></div><span class="ph-label">${esc(label)}</span></div>`;
  const [id, w, h, widths] = p;
  const eager = /p-hero-img|lb-img/.test(cls) || /data-now/.test(attrs);
  const srcset = widths.map((x) => `/photos/${id}-${x}.webp ${x}w`).join(', ');
  const mid = widths[Math.min(1, widths.length - 1)];
  const img = `<img src="/photos/${id}-${mid}.webp" srcset="${srcset}" sizes="${eager ? '100vw' : 'auto, (max-width: 767px) 100vw, 60vw'}" width="${w}" height="${h}" alt="" decoding="async" ${eager ? `fetchpriority="${cls.includes('p-hero-img') ? 'high' : 'auto'}"` : 'loading="lazy"'} draggable="false" onload="this.classList.add('is-in')">`;
  return `${open}<div class="ph-in">${img}</div></div>`;
}

export function clamp(v: number, a: number, b: number) { return Math.min(b, Math.max(a, v)); }
export function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
