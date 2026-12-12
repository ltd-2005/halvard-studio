import type { Page } from '../lib/types';
import { gsap, Flip, ease, standardReveals, magnetic } from '../lib/motion';
import { $, $$, esc, ph } from '../lib/dom';
import { icon } from '../lib/icons';
import { prefersReduced } from '../lib/env';
import { studio } from '../data';

/** Optional Formspree-style endpoint, set at build time. Without it the form opens the visitor's email app. */
const FORM_ENDPOINT = (import.meta.env.VITE_FORM_ENDPOINT as string | undefined)?.trim();

const budgets = ['Under 2M €', '2-4M €', '4-8M €', 'Over 8M €'];
const steps = ['About you', 'The project', 'Your message'];

const field = (id: string, label: string, type = 'text', extra = '') =>
  `<div class="fld"><input id="${id}" name="${id.replace('f-', '')}" type="${type}" placeholder=" " ${extra}><label for="${id}">${label}</label><span class="fld-line" aria-hidden="true"></span><p class="fld-err" id="${id}-err" aria-live="polite"></p></div>`;

function render() {
  return `
  <section class="ct wrap">
    <div class="ct-left">
      <h1 class="display d-l" data-reveal="lines" data-now>Have a site in mind?</h1>
      <p class="lede" data-fade data-now data-delay="0.4">Tell us a little about yourself and the project. <em class="hi">Ingrid or Tomas reads every enquiry and replies within a week</em>.</p>
      <dl class="ct-details" data-fade-group>
        <div><dt class="mono">Studio</dt><dd>${esc(studio.street)}<br>${esc(studio.city)}</dd></div>
        <div><dt class="mono">Email</dt><dd><a class="link-u" href="mailto:${studio.email}">${studio.email}</a></dd></div>
        <div><dt class="mono">Phone</dt><dd><a class="link-u" href="tel:+4533124807">${esc(studio.phone)}</a></dd></div>
        <div><dt class="mono">Hours</dt><dd>Monday to Friday, 9 to 17</dd></div>
      </dl>
    </div>
    <div class="ct-right" data-fade data-now data-delay="0.3">
      <form class="form" id="form" name="enquiry" method="POST" novalidate>
        <p class="hp" aria-hidden="true"><label>Leave this empty <input name="company-url" tabindex="-1" autocomplete="off"></label></p>
        <div class="f-steps" aria-hidden="true">${steps.map((s, i) => `<span class="${i === 0 ? 'on' : ''}">${i + 1}. ${s}</span>`).join('')}</div>
        <div class="f-progress" aria-hidden="true"><i id="f-progress"></i></div>
        <p class="sr" id="f-status" aria-live="polite">Step 1 of 3, About you</p>
        <div class="f-viewport">
          <fieldset class="f-step" data-step="0">
            <legend class="display d-s">About you</legend>
            ${field('f-name', 'Full name', 'text', 'autocomplete="name" required')}
            ${field('f-email', 'Email', 'email', 'autocomplete="email" required')}
            ${field('f-phone', 'Phone (optional)', 'tel', 'autocomplete="tel"')}
          </fieldset>
          <fieldset class="f-step" data-step="1" hidden>
            <legend class="display d-s">The project</legend>
            <div class="fld fld-select"><select id="f-type" name="type"><option>A new house</option><option>A restoration</option><option>A cultural building</option><option>A hotel or restaurant</option><option>A workspace</option><option>Something else</option></select><label for="f-type">Type of project</label><span class="fld-line" aria-hidden="true"></span></div>
            ${field('f-location', 'Where is the site?', 'text', 'required')}
            <div class="fld-group"><p class="fld-group-label" id="budget-label">Budget, including construction</p>
              <div class="seg seg-budget" role="radiogroup" aria-labelledby="budget-label" id="budget">
                <span class="seg-pill" aria-hidden="true"></span>
                ${budgets.map((b, i) => `<button type="button" role="radio" aria-checked="${i === 1}" data-b="${b}">${b}</button>`).join('')}
              </div>
              <input type="hidden" name="budget" id="f-budget" value="${budgets[1]}">
            </div>
            <div class="fld fld-select"><select id="f-timeline" name="timeline"><option>Start within 6 months</option><option selected>Start in 6 to 12 months</option><option>Start in over a year</option><option>Not sure yet</option></select><label for="f-timeline">Timeline</label><span class="fld-line" aria-hidden="true"></span></div>
          </fieldset>
          <fieldset class="f-step" data-step="2" hidden>
            <legend class="display d-s">Your message</legend>
            <div class="fld"><textarea id="f-message" name="message" rows="6" placeholder=" " required></textarea><label for="f-message">What would you like to build?</label><span class="fld-line" aria-hidden="true"></span><p class="fld-err" id="f-message-err" aria-live="polite"></p></div>
          </fieldset>
        </div>
        <p class="f-error" id="f-error" role="alert" hidden></p>
        <div class="f-nav">
          <button type="button" class="btn ghost" id="f-back" hidden>${icon.arrowLeft} Back</button>
          <button type="submit" class="btn" id="f-next" data-magnetic><span class="f-next-label">Next</span> ${icon.arrowRight}</button>
        </div>
      </form>
      <div class="thanks" id="thanks" hidden tabindex="-1">
        <svg viewBox="0 0 64 64" class="thanks-check" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 17-19"/></svg>
        <h2 class="display d-m">Thank you.</h2>
        <p class="lede" id="thanks-lede">Your enquiry has reached the studio. We will reply to <strong id="thanks-email"></strong> within a week.</p>
      </div>
    </div>
  </section>
  <section class="ct-map wrap">
    <div class="map" data-reveal-img>
      ${ph('Christianshavn and Strandgade from above, greyscale', ['#BDBDB8', '#8E8F8A'], '21/9', 'light')}
      <span class="map-pin" aria-hidden="true"><i></i></span>
      <p class="map-cap mono">${esc(studio.street)}, ten minutes on foot from Christianshavn metro</p>
    </div>
  </section>`;
}

function mount(root: HTMLElement) {
  standardReveals(root);
  const unmag = magnetic(root);
  const reduce = prefersReduced();
  const form = $<HTMLFormElement>('#form', root)!, fs = $$('.f-step', form), labels = $$('.f-steps span', form);
  const back = $('#f-back', root)!, next = $<HTMLButtonElement>('#f-next', root)!, nextLabel = $('.f-next-label', next)!;
  const prog = $('#f-progress', root)!, status = $('#f-status', root)!, err = $('#f-error', root)!;
  let k = 0;

  /* Budget segmented control */
  const seg = $('#budget', root)!, pill = $('.seg-pill', seg)!, bBtns = $$<HTMLButtonElement>('button', seg), hidden = $<HTMLInputElement>('#f-budget', root)!;
  const place = (b: HTMLElement, animate: boolean) => {
    const st = Flip.getState(pill);
    Object.assign(pill.style, { left: `${b.offsetLeft}px`, width: `${b.offsetWidth}px` });
    if (animate && !reduce) Flip.from(st, { duration: 0.6, ease: ease.architect });
  };
  const pick = (b: HTMLButtonElement, animate = true) => { bBtns.forEach((x) => x.setAttribute('aria-checked', String(x === b))); hidden.value = b.dataset.b!; place(b, animate); };
  bBtns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const n = bBtns[(i + d + bBtns.length) % bBtns.length]; pick(n); n.focus(); e.preventDefault(); });
  });

  const setProgress = () => {
    gsap.to(prog, { scaleX: (k + 1) / steps.length, duration: reduce ? 0 : 0.8, ease: ease.architect });
    labels.forEach((l, i) => l.classList.toggle('on', i <= k));
    status.textContent = `Step ${k + 1} of 3, ${steps[k]}`;
    back.hidden = k === 0;
    nextLabel.textContent = k === steps.length - 1 ? 'Send enquiry' : 'Next';
  };
  setProgress();

  const shake = (el: HTMLElement) => { if (!reduce) gsap.fromTo(el, { x: 0 }, { keyframes: { x: [-6, 6, -4, 4, 0] }, duration: 0.3, ease: 'none' }); };
  const setErr = (id: string, msg: string) => {
    const input = $<HTMLInputElement>(`#${id}`, form)!, box = $(`#${id}-err`, form)!;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', `${id}-err`); else input.removeAttribute('aria-describedby');
    box.textContent = msg;
    if (msg) { shake(input.parentElement!); if (!reduce) gsap.fromTo(box, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: ease.settle }); }
    return !msg;
  };
  const val = (id: string) => ($<HTMLInputElement>(`#${id}`, form)!.value || '').trim();
  const validate = () => {
    if (k === 0) {
      const a = setErr('f-name', val('f-name') ? '' : 'Add your name so we know who to reply to.');
      const b = setErr('f-email', /^\S+@\S+\.\S+$/.test(val('f-email')) ? '' : 'Add an email address, for example ingrid@example.dk.');
      return a && b;
    }
    if (k === 1) return setErr('f-location', val('f-location') ? '' : 'Add the town or area, even roughly.');
    return setErr('f-message', val('f-message').length > 9 ? '' : 'Write a sentence or two about the project.');
  };

  const goStep = (to: number) => {
    const from = fs[k], dir = to > k ? 1 : -1;
    k = to;
    const inn = fs[k];
    setProgress();
    const focusFirst = () => (inn.querySelector('input,select,textarea,button') as HTMLElement)?.focus();
    if (reduce) { from.hidden = true; inn.hidden = false; focusFirst(); if (k === 1) place(bBtns.find((b) => b.getAttribute('aria-checked') === 'true')!, false); return; }
    gsap.timeline()
      .to(from, { x: -60 * dir, opacity: 0, duration: 0.6, ease: ease.architect, onComplete: () => { from.hidden = true; gsap.set(from, { clearProps: 'all' }); inn.hidden = false; if (k === 1) place(bBtns.find((b) => b.getAttribute('aria-checked') === 'true')!, false); } })
      .fromTo(inn, { x: 80 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: ease.settle, onComplete: focusFirst });
  };
  back.addEventListener('click', () => goStep(k - 1));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    if (!validate()) return;
    if (k < steps.length - 1) return goStep(k + 1);
    next.disabled = true;
    next.classList.add('is-loading');
    nextLabel.innerHTML = '<span class="dots"><i></i><i></i><i></i></span><span class="sr">Sending</span>';
    const data = new FormData(form);
    try {
      if (data.get('company-url')) return done(String(data.get('email')), true);
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(data)) });
        if (!res.ok) throw new Error(String(res.status));
        await new Promise((r) => setTimeout(r, 600));
        done(String(data.get('email')), true);
      } else {
        // Static hosting has no server to post to, so hand the enquiry to the visitor's email app.
        const lines = ['name', 'email', 'phone', 'type', 'location', 'budget', 'timeline'].map((k) => `${k[0].toUpperCase() + k.slice(1)}: ${data.get(k) ?? ''}`);
        const body = `${lines.join('\n')}\n\n${data.get('message') ?? ''}`;
        window.location.href = `mailto:${studio.email}?subject=${encodeURIComponent('Enquiry from ' + data.get('name'))}&body=${encodeURIComponent(body)}`;
        await new Promise((r) => setTimeout(r, 600));
        done(String(data.get('email')), false);
      }
    } catch {
      next.disabled = false;
      next.classList.remove('is-loading');
      nextLabel.textContent = 'Send enquiry';
      err.hidden = false;
      err.innerHTML = `The enquiry did not send. Check your connection and try again, or email us at <a href="mailto:${studio.email}">${studio.email}</a>.`;
      shake(err);
    }
  });

  const done = (email: string, sent: boolean) => {
    const thanks = $('#thanks', root)!;
    $('#thanks-email', root)!.textContent = email;
    if (!sent) $('#thanks-lede', root)!.innerHTML = `Your email app should have opened with the enquiry written out. Press send there and it reaches the studio. If nothing opened, write to <a href="mailto:${studio.email}">${studio.email}</a>. We will reply to <strong>${esc(email)}</strong> within a week.`;
    const show = () => { form.hidden = true; thanks.hidden = false; thanks.focus(); };
    if (reduce) return show();
    gsap.timeline()
      .to(form, { height: 0, opacity: 0, duration: 0.8, ease: ease.architect, onComplete: show })
      .fromTo('.thanks-check circle', { strokeDashoffset: 189 }, { strokeDashoffset: 0, duration: 0.8, ease: ease.quiet })
      .fromTo('.thanks-check path', { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.5, ease: ease.quiet }, '-=0.3')
      .from('.thanks h2, .thanks p', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: ease.settle }, '-=0.5');
  };

  if (!reduce) gsap.fromTo('.map-pin i', { scale: 0.4, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 1.6, ease: ease.quiet, delay: 1.2, scrollTrigger: { trigger: '.map', start: 'top 80%' } });
  return () => unmag();
}

export function contactPage(): Page {
  return {
    title: 'Contact | Halvard Studio',
    description: 'Start an enquiry with Halvard Studio. Strandgade 27B, 1401 Copenhagen K. studio@halvard.dk, +45 33 12 48 07.',
    label: 'Contact',
    render,
    mount,
  };
}
