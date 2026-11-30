export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
export const isMobile = window.matchMedia('(max-width: 767px)');
export const prefersReduced = () => reduceMotion.matches;
