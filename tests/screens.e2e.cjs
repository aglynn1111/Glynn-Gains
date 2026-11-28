// Opens every screen on a phone-sized browser and fails on any error.
// Needs Playwright installed. Serve the app first, then pass its URL as argv[2]
// (default http://localhost:8765/).
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/';
const ROUTES = ['', 'start/upper', 'start/lower', 'session', 'finish', 'history', 'records', 'library', 'exercise/bench-press', 'stats', 'settings'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(U); await p.waitForSelector('.topbar');
  for (const r of ROUTES) {
    await p.evaluate((h) => { location.hash = '#/' + h; }, r); await p.waitForTimeout(400);
    const ok = await p.locator('.topbar h1').count();
    console.log(ok && !errs.length ? 'ok  ' : 'FAIL', '/' + r, errs.length ? errs.join(' | ') : '');
    if (errs.length) { await b.close(); process.exit(1); }
  }
  await ctx.setOffline(true); await p.reload(); await p.waitForSelector('.topbar', { timeout: 15000 });
  console.log('ok   works offline');
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
