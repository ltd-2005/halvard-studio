// Slow-link first screen, fast-scroll blank photos and 4x-CPU stutter. Run: node scripts/perf-measure.cjs http://localhost:8080 label (needs playwright; serve a build with `npm run build && npx vite preview --port 8080`).
// usage: node measure.cjs <baseUrl> <label>
const { chromium } = require('playwright');
const base = process.argv[2], label = process.argv[3] || 'run';
const PAGES = ['/', '/projects', '/projects/villa-naust', '/journal', '/studio'];
const dev = { desktop: { viewport: { width: 1440, height: 900 }, dsf: 2, mobile: false }, phone: { viewport: { width: 390, height: 844 }, dsf: 3, mobile: true } };
async function ctxFor(b, d) { return b.newContext({ viewport: d.viewport, deviceScaleFactor: d.dsf, isMobile: d.mobile, hasTouch: d.mobile, serviceWorkers: 'block' }); }
async function throttle(p, mbps, lat) {
  const c = await p.context().newCDPSession(p);
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: lat, downloadThroughput: mbps * 1e6 / 8, uploadThroughput: 1e6 / 8 });
  return c;
}
const onScreen = () => [...document.images].filter(i => { const f = i.closest('.ph') || i; const r = f.getBoundingClientRect(); return i.closest('.ph') && r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
(async () => {
  const b = await chromium.launch();
  const out = {};
  // 1. slow link first screen
  for (const [dn, d] of Object.entries(dev)) for (const pg of PAGES) {
    const ctx = await ctxFor(b, d), p = await ctx.newPage(); const c = await throttle(p, 2, 150);
    let bytes = 0; const ids = new Map();
    c.on('Network.responseReceived', e => ids.set(e.requestId, e.type));
    c.on('Network.loadingFinished', e => { if (ids.get(e.requestId) === 'Image') bytes += e.encodedDataLength; });
    const t0 = Date.now();
    await p.goto(base + pg, { waitUntil: 'commit' });
    let first = null, all = null;
    while (Date.now() - t0 < 30000) {
      await p.waitForTimeout(250);
      const s = await p.evaluate(`(${(() => { const L = [...document.images].filter(i => { const f = i.closest('.ph'); if (!f) return false; const r = f.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }); return { n: L.length, done: L.filter(i => i.classList.contains('is-in')).length }; }).toString()})()`).catch(() => null);
      if (!s || !s.n) { const g = await p.evaluate(() => { const h = document.querySelector('.hero-stage'); return h ? h.classList.contains('gl-ready') : null; }).catch(() => null); if (g) { if (first == null) first = Date.now() - t0; all = first; break; } continue; }
      if (s.done && first == null) first = Date.now() - t0;
      if (s.done === s.n) { all = Date.now() - t0; break; }
    }
    out[`slow ${dn} ${pg}`] = { firstMs: first, allMs: all, imgKB: Math.round(bytes / 1024) };
    await ctx.close();
  }
  // 2. blank count fast scroll at 5 Mbps (desktop + phone)
  for (const [dn, d] of Object.entries(dev)) for (const pg of ['/', '/projects']) {
    const ctx = await ctxFor(b, d), p = await ctx.newPage(); await throttle(p, 5, 40);
    await p.goto(base + pg, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(4500);
    const blank = new Set(); const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 450) {
      await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120);
      (await p.evaluate(() => [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && !(i.complete && i.naturalWidth); }).map(i => i.currentSrc || i.src || i.dataset.src))).forEach(s => blank.add(s));
    }
    out[`blank5Mbps ${dn} ${pg}`] = blank.size; await ctx.close();
  }
  // 3. stutter frames, 4x CPU
  for (const [dn, d] of Object.entries(dev)) for (const pg of ['/', '/projects']) {
    const ctx = await ctxFor(b, d), p = await ctx.newPage(); const c = await ctx.newCDPSession(p);
    await p.goto(base + pg, { waitUntil: 'load' }); await p.waitForTimeout(5000);
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await p.evaluate(async () => {
      const H = document.documentElement.scrollHeight - innerHeight; const fr = []; let last = performance.now(), y = 0, run = true;
      const tick = t => { fr.push(t - last); last = t; if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      const step = 60; await new Promise(res => { const s = () => { y += step; scrollTo(0, y); if (y < H) requestAnimationFrame(s); else res(); }; s(); });
      run = false; await new Promise(r => setTimeout(r, 100));
      return { frames: fr.length, over33: fr.filter(x => x > 33).length, worst: Math.round(Math.max(...fr)), total: Math.round(fr.reduce((a, b) => a + b, 0)) };
    });
    out[`stutter4x ${dn} ${pg}`] = r; await ctx.close();
  }
  console.log(label, JSON.stringify(out, null, 1)); await b.close();
})();
