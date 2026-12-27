import { prefersReduced } from './env';

/** Light/dark section changes. A sheet of the new colour fades in behind the page (opacity only, so the compositor does it),
 *  and the theme class flips once, part-way through the fade. Nothing transitions a colour on body, so the page is not restyled every frame. */
let tone = '';
let flip = 0;

const box = () => document.getElementById('tone');

export function setTone(next: '' | 'inverted') {
  const host = box();
  if (!host || next === tone) return;
  tone = next;
  const reduced = prefersReduced();
  const sheet = document.createElement('i');
  sheet.dataset.tone = next || 'light';
  host.append(sheet);
  sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 0 : 620, easing: 'ease-in-out' }).onfinish = () => {
    while (sheet.previousSibling) sheet.previousSibling.remove();
  };
  clearTimeout(flip);
  flip = window.setTimeout(() => document.body.classList.toggle('inverted', next === 'inverted'), reduced ? 0 : 260);
}

/** On page change: drop every sheet and return to the light theme. */
export function resetTone() {
  clearTimeout(flip);
  tone = '';
  box()?.replaceChildren();
  document.body.classList.remove('inverted');
}
