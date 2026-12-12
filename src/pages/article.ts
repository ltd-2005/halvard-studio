import type { Page } from '../lib/types';
import { gsap, ScrollTrigger, standardReveals } from '../lib/motion';
import { $, $$, esc, plain, rich, ph } from '../lib/dom';
import { icon } from '../lib/icons';
import { prefersReduced } from '../lib/env';
import { scrollTo } from '../lib/scroll';
import { articles, projects, type Article } from '../data';

/* The inline figure reuses a project photograph that the article talks about. */
const figFor: Record<string, [string, 'full' | 'pairA' | 'tall'] | 'group'> = {
  'why-we-still-draw-by-hand': ['villa-naust', 'full'],
  'lime-is-slow': ['the-lime-house', 'tall'],
  'a-winter-on-bornholm': ['kiln-hotel', 'full'],
  'the-north-light-problem': ['studio-ash', 'pairA'],
  'fourteen-at-one-table': 'group',
  'notes-on-board-marked-concrete': ['villa-naust', 'pairA'],
};
function figure(a: Article): [string, [string, string]] {
  const f = figFor[a.slug];
  if (!f || f === 'group') return ['The whole studio at the long table on Strandgade', ['#6E6A62', '#CFC8BA']];
  const p = projects.find((x) => x.slug === f[0])!;
  return [p.shots[f[1]], p.tones];
}

const id = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function render(a: Article) {
  const i = articles.indexOf(a);
  const next = articles[(i + 1) % articles.length];
  return `
  <div class="readbar" aria-hidden="true"><i id="readbar"></i></div>
  <header class="ar-head wrap">
    <a class="link-u ar-back mono" href="/journal">${icon.arrowLeft} Journal</a>
    <p class="mono" data-fade data-now data-delay="0.2">${esc(a.category)}, ${esc(a.date)}</p>
    <h1 class="display d-l" data-reveal="lines" data-now>${esc(a.title)}</h1>
    <p class="lede" data-fade data-now data-delay="0.5">${rich(a.dek)}</p>
  </header>
  <figure class="ar-hero">${ph(a.image, a.tones, '21/9', '', 'data-reveal-img="center" data-now data-delay="0.3"')}</figure>
  <section class="ar-body wrap section">
    <nav class="toc" aria-label="Contents">
      <p class="mono">Contents</p>
      <ol>${a.sections.map((s) => `<li><a href="#${id(s.h)}" data-to="${id(s.h)}">${esc(s.h)}</a></li>`).join('')}</ol>
    </nav>
    <div class="ar-text">
      ${a.sections.map((s, k) => `
        <h2 id="${id(s.h)}" class="display d-s" data-reveal="lines">${esc(s.h)}</h2>
        ${s.p.map((p) => `<p>${rich(p)}</p>`).join('')}
        ${k === 0 ? `<blockquote class="pull display d-m" data-pull data-slide-words>${rich(a.quote)}</blockquote>` : ''}
        ${k === 1 ? `<figure class="ar-fig">${ph(...figure(a), '3/2', '', 'data-reveal-img')}<figcaption class="mono">${esc(figure(a)[0])}</figcaption></figure>` : ''}
      `).join('')}
    </div>
  </section>
  <section class="ar-next wrap">
    <a class="ar-next-link" href="/journal/${next.slug}" data-cursor="view" data-cursor-label="Read">
      <p class="mono">Next entry</p>
      <h2 class="display d-m">${esc(next.title)}</h2>
      ${icon.arrowRight}
    </a>
  </section>`;
}

export function articlePage(slug: string): Page | null {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return null;
  return {
    title: `${a.title} | Journal | Halvard Studio`,
    description: plain(a.dek),
    label: a.title,
    render: () => render(a),
    mount(root) {
      standardReveals(root);
      const bar = $('#readbar', root)!;
      ScrollTrigger.create({ trigger: '.ar-body', start: 'top 60%', end: 'bottom bottom', onUpdate: (st) => gsap.set(bar, { scaleX: st.progress }) });
      const links = $$<HTMLAnchorElement>('.toc a', root);
      links.forEach((l) => {
        l.addEventListener('click', (e) => { e.preventDefault(); const t = document.getElementById(l.dataset.to!)!; scrollTo(t, 1.2); });
        ScrollTrigger.create({ trigger: `#${l.dataset.to}`, start: 'top 50%', endTrigger: links[links.indexOf(l) + 1] ? `#${links[links.indexOf(l) + 1].dataset.to}` : '.ar-text', end: links[links.indexOf(l) + 1] ? 'top 50%' : 'bottom 50%', onToggle: (st) => l.classList.toggle('on', st.isActive) });
      });
      if (prefersReduced()) return;
    },
  };
}
