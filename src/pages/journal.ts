import type { Page } from '../lib/types';
import { gsap, ScrollTrigger, ease, standardReveals } from '../lib/motion';
import { $$, esc, rich, ph } from '../lib/dom';
import { prefersReduced } from '../lib/env';
import { articles } from '../data';

function render() {
  const [lead, ...rest] = articles;
  return `
  <section class="jr-head wrap">
    <h1 class="display d-xl" data-reveal="chars" data-now>Journal</h1>
    <p class="lede" data-fade data-now data-delay="0.4">Notes on drawing, materials and the buildings we are working on. A new entry most months.</p>
  </section>
  <section class="jr-lead wrap">
    <a class="jr-lead-link" href="/journal/${lead.slug}" data-cursor="view" data-cursor-label="Read">
      <div class="jr-lead-img">${ph(lead.image, lead.tones, '3/2', '', 'data-reveal-img data-now data-delay="0.3"')}</div>
      <div class="jr-lead-txt" data-fade data-now data-delay="0.6"><p class="mono">${esc(lead.category)}, ${esc(lead.date)}</p><h2 class="display d-m">${esc(lead.title)}</h2><p class="lede">${rich(lead.dek)}</p></div>
    </a>
  </section>
  <section class="jr-grid wrap section">
    <div class="mason" id="mason">
      ${rest.map((a) => `
      <a class="jcard" href="/journal/${a.slug}" data-cursor="view" data-cursor-label="Read">
        <div class="jcard-img">${ph(a.image, a.tones, a.ratio)}</div>
        <p class="mono">${esc(a.category)}, ${esc(a.date)}</p>
        <h3>${esc(a.title)}</h3>
        <p class="jcard-dek">${rich(a.dek)}</p>
      </a>`).join('')}
    </div>
  </section>`;
}

export function journalPage(): Page {
  return {
    title: 'Journal | Halvard Studio',
    description: 'Notes from Halvard Studio on drawing by hand, lime, concrete, daylight and the buildings on our table.',
    label: 'Journal',
    render,
    mount(root) {
      standardReveals(root);
      if (prefersReduced()) return;
      const cards = $$('.jcard', root);
      gsap.set(cards, { y: 80, opacity: 0 });
      ScrollTrigger.batch(cards, {
        start: 'top 85%',
        onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: ease.settle }),
      });
      cards.forEach((c) => {
        const img = c.querySelector('.ph-in')!;
        c.addEventListener('pointerenter', () => gsap.to(img, { scale: 1.06, duration: 1, ease: ease.settle }));
        c.addEventListener('pointerleave', () => gsap.to(img, { scale: 1, duration: 1, ease: ease.settle }));
      });
    },
  };
}
