export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll(s)) as T[];

const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string | number) => String(s).replace(/[&<>"']/g, (c) => map[c]);

export const pad = (n: number) => String(n).padStart(2, '0');

/** Placeholder for a photograph: a tinted block in the image's dominant colours, labelled with what the photo shows. */
export function ph(label: string, tones: [string, string], ratio = '3/2', cls = '', attrs = '') {
  return `<div class="ph ${cls}" role="img" aria-label="${esc(label)}" style="--a:${tones[0]};--b:${tones[1]};--r:${ratio}" ${attrs}><div class="ph-in"></div><span class="ph-label">${esc(label)}</span></div>`;
}

export function clamp(v: number, a: number, b: number) { return Math.min(b, Math.max(a, v)); }
export function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
