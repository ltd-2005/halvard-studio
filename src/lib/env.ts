export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
export const isMobile = window.matchMedia('(max-width: 767px)');
export const prefersReduced = () => reduceMotion.matches;
/** Rough guess at a weaker machine: few cores, little memory, or data saver on. Used to drop the costliest effects. */
const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
export const lowPower = isMobile.matches || (navigator.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || !!nav.connection?.saveData;
/** Phones and small tablets: coarse pointer, no hover. Drives touch-friendly layouts and lighter motion. */
export const isTouch = window.matchMedia('(hover: none), (pointer: coarse)');

/**
 * A slow or far-away link: data saver, 2G/3G, or a reported downlink under 3 Mbps. Photos then load at 1x first and sharpen once the page is in.
 * Add ?slow to the address to test it. Many slow links are not reported as slow, so the first-screen-first loading in dom.ts helps everyone.
 */
const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection;
export const dataSaver = !!conn?.saveData || /(^|[^3])2g/.test(conn?.effectiveType ?? '') || /slow-2g/.test(conn?.effectiveType ?? '');
export const slowNet = dataSaver || /3g/.test(conn?.effectiveType ?? '') || ((conn?.downlink ?? 0) > 0 && (conn?.downlink ?? 0) < 3) || /[?&]slow\b/.test(location.search);
