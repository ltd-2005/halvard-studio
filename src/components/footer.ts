import { gsap, ease, split, ScrollTrigger } from '../lib/motion';
import { scrollTo } from '../lib/scroll';
import { $, esc } from '../lib/dom';
import { icon } from '../lib/icons';
import { prefersReduced } from '../lib/env';
import { studio } from '../data';

export function footerHTML() {
  return `
  <footer class="site-footer" id="footer">
    <div class="foot-grid">
      <div class="foot-mail">
        <p class="foot-lead">Write to us about a site, a building or a job.</p>
        <a class="mail-link" href="mailto:${studio.email}">${studio.email}</a>
      </div>
      <div class="foot-col"><p class="mono">Studio</p><p>${esc(studio.street)}<br>${esc(studio.city)}<br><a href="tel:+4533124807">${esc(studio.phone)}</a></p></div>
      <div class="foot-col"><p class="mono">Pages</p><p><a href="/projects">Index</a><br><a href="/studio">Studio</a><br><a href="/journal">Journal</a><br><a href="/contact">Contact</a></p></div>
      <div class="foot-col"><p class="mono">Elsewhere</p><p><a href="${studio.instagram}" rel="noopener">${icon.instagram} Instagram</a><br><a href="${studio.linkedin}" rel="noopener">${icon.linkedin} LinkedIn</a></p></div>
    </div>
    <div class="foot-base">
      <p class="mono">Copenhagen <span id="clock">--:--:--</span></p>
      <button class="to-top" id="to-top">Back to top ${icon.arrowUp}</button>
    </div>
    <p class="foot-word" aria-label="Halvard Studio" id="foot-word">Halvard Studio</p>
  </footer>`;
}

export function initFooter() {
  const clock = $('#clock')!;
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 1000);
  $('#to-top')!.addEventListener('click', () => scrollTo(0, 2.2));

  const word = $('#foot-word')!;
  const foot = $('#footer')!;
  // Size the wordmark to the exact width of the footer, whatever the font and viewport do.
  // Watching both the footer and the word catches resizes and the moment the web font arrives.
  const fit = () => {
    const cs = getComputedStyle(foot);
    const target = (foot.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * 0.99;
    const w = word.getBoundingClientRect().width;
    if (!target || !w || Math.abs(w - target) < 1) return;
    word.style.fontSize = `${parseFloat(getComputedStyle(word).fontSize) * target / w}px`;
    ScrollTrigger.refresh();
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(fit));
  ro.observe(foot); ro.observe(word);
  document.fonts?.ready.then(fit);

  if (prefersReduced()) return;
  const s = split(word, 'chars');
  fit();
  gsap.from(s.chars, {
    yPercent: 110, duration: 1.2, ease: ease.settle, stagger: 0.035,
    scrollTrigger: { trigger: word, start: 'top 98%', toggleActions: 'play none none reverse' },
  });
}
