import { onSoundChange, setSound, soundEnabled, play } from '../lib/sound';

const bars = '<svg viewBox="0 0 20 14" aria-hidden="true" focusable="false"><rect x="1" y="5" width="2" height="4"/><rect x="6" y="2" width="2" height="10"/><rect x="11" y="4" width="2" height="6"/><rect x="16" y="1" width="2" height="12"/></svg>';

/** A small fixed switch, bottom left. State is remembered in localStorage. */
export function initSoundToggle() {
  const b = document.createElement('button');
  b.id = 'sound-toggle';
  b.type = 'button';
  b.className = 'sound-toggle';
  b.innerHTML = `${bars}<span class="sound-label"></span>`;
  const label = b.querySelector('.sound-label')!;
  const sync = (on: boolean) => {
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', 'Interface sound');
    label.textContent = on ? 'Sound on' : 'Sound off';
    b.classList.toggle('is-on', on);
  };
  sync(soundEnabled());
  onSoundChange(sync);
  b.addEventListener('click', () => { const on = !soundEnabled(); if (!on) play('click'); setSound(on); });
  document.body.appendChild(b);
}
