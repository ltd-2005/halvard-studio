import { isTouch, prefersReduced } from './env';

/**
 * Interface sounds, synthesized with the Web Audio API (no audio files).
 * Everything is quiet, short and made from sine and filtered noise, so it reads as the tap of a pencil or a door closing, not as a game.
 * The AudioContext is only created after the first pointer or key press (autoplay policy), and the whole thing is off for people who prefer reduced motion until they switch it on.
 */
type Kind = 'hover' | 'click' | 'page' | 'section' | 'open' | 'close' | 'on';

const KEY = 'halvard-sound';
const stored = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
let enabled = stored ? stored === 'on' : !prefersReduced();
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
const last: Partial<Record<Kind, number>> = {};
const gap: Record<Kind, number> = { hover: 90, click: 60, page: 500, section: 1100, open: 300, close: 300, on: 0 };
const listeners = new Set<(on: boolean) => void>();

export const soundEnabled = () => enabled;
export const onSoundChange = (f: (on: boolean) => void) => { listeners.add(f); };

function unlock() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC({ latencyHint: 'interactive' });
  master = ctx.createGain();
  master.gain.value = 0.5;
  const soft = ctx.createDynamicsCompressor();
  master.connect(soft).connect(ctx.destination);
  const n = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
  const d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noise = n;
}

/** A sine with a quick attack and exponential decay. */
function tone(freq: number, dur: number, vol: number, at = 0, slideTo?: number, type: OscillatorType = 'sine') {
  if (!ctx || !master) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Band-passed noise, optionally sweeping: the breath of a page turning or a panel sliding. */
function air(from: number, to: number, dur: number, vol: number, at = 0, q = 1.2) {
  if (!ctx || !master || !noise) return;
  const t = ctx.currentTime + at;
  const s = ctx.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t);
  s.stop(t + dur + 0.02);
}

const voices: Record<Kind, () => void> = {
  hover: () => tone(1480 + Math.random() * 120, 0.05, 0.035),
  click: () => { tone(210, 0.09, 0.16, 0, 120); tone(1900, 0.03, 0.05); },
  open: () => { air(300, 1800, 0.5, 0.1); tone(196, 0.5, 0.05, 0.05, 262); },
  close: () => { air(1800, 300, 0.4, 0.08); tone(262, 0.4, 0.04, 0, 175); },
  page: () => { air(220, 2400, 0.7, 0.13); tone(110, 0.8, 0.09, 0, 82); tone(165, 0.5, 0.03, 0.55); },
  section: () => { tone(523.25, 0.9, 0.04); tone(783.99, 1.1, 0.025, 0.07); },
  on: () => { tone(660, 0.25, 0.08); tone(990, 0.35, 0.05, 0.08); },
};

export function play(kind: Kind) {
  if (!enabled || !ctx || ctx.state !== 'running' || document.hidden) return;
  if (kind === 'hover' && isTouch.matches) return;
  const now = performance.now();
  if (now - (last[kind] ?? -1e9) < gap[kind]) return;
  // Never stack two sounds on top of each other when one is a hover.
  if (kind === 'hover' && now - Math.max(last.click ?? 0, last.page ?? 0, last.open ?? 0, last.close ?? 0) < 250) return;
  last[kind] = now;
  voices[kind]();
}

export function setSound(on: boolean) {
  enabled = on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  if (on) { unlock(); play('on'); }
  listeners.forEach((f) => f(on));
}

/** Call once. Wires the first-gesture unlock and the global hover and click sounds. */
export function initSound() {
  const first = () => { unlock(); };
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, first, { passive: true, capture: true }));

  const target = 'a,button,[role=button],summary,label[for],input[type=submit]';
  let over: Element | null = null;
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = (e.target as HTMLElement).closest(target);
    if (!el || el === over) { if (!el) over = null; return; }
    over = el;
    if (el.closest('#sound-toggle')) return;
    play('hover');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { over = null; }, { passive: true });
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest(target);
    if (!el || el.closest('#menu-toggle') || el.closest('#sound-toggle')) return;
    play('click');
  }, { passive: true, capture: true });
}

/** Chime softly as each section of a page scrolls into the middle of the screen. Returns a cleanup. */
export function watchSections(root: HTMLElement) {
  if (!('IntersectionObserver' in window)) return () => {};
  let ready = false;
  const arm = window.setTimeout(() => { ready = true; }, 1800);
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver((list) => {
    for (const en of list) {
      if (!en.isIntersecting || seen.has(en.target)) continue;
      seen.add(en.target);
      if (ready) play('section');
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  root.querySelectorAll('section:not(.hero), .cta').forEach((s) => io.observe(s));
  return () => { clearTimeout(arm); io.disconnect(); };
}
