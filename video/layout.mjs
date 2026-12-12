// Joylashuv auditi: node video/layout.mjs video/<nom> [qadam_s]
// Har qadamda render(t) chaqiriladi, layout-audit.js qoidalari tekshiriladi; buzilish bo'lsa chiqish kodi 1.
// Talab: index.html ../layout-audit.js ni anim.js dan oldin yuklaydi, anim.js esa LAYOUT.add() bilan ro'yxatga oladi.
import { chromium } from 'playwright-core';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = path.resolve(process.argv[2] || '.');
const step = process.argv[3] === undefined ? 0.25 : Number(process.argv[3]);
if (!Number.isFinite(step) || step <= 0) { console.error('qadam musbat son bo\'lishi kerak'); process.exit(2); }
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await page.evaluate(() => document.fonts.ready.then(() => 1));
const ok = await page.evaluate(() => !!window.LAYOUT);
if (!ok) { console.error('LAYOUT yo\'q: index.html layout-audit.js ni yuklamaydi'); process.exit(2); }
let res = [];
try {
  res = await page.evaluate((step) => {
    const seen = new Map();
    window.LAYOUT.run = true;
    let t = 0;
    try {
      for (; t <= window.DURATION; t += step) {
        window.LAYOUT.begin(); window.render(t);
        for (const v of window.LAYOUT.check()) { const k = v.join(' | '); if (!seen.has(k)) seen.set(k, { t: +t.toFixed(2), v }); else seen.get(k).t2 = +t.toFixed(2); }
      }
    } catch (e) {
      seen.set('render-xato', { t: +t.toFixed(2), v: ['render-xatosi', String(e)] });
    } finally { window.LAYOUT.run = false; }
    return [...seen.values()];
  }, step);
} catch (e) {
  errs.push(String(e));
} finally {
  await browser.close();
}
for (const r of res) console.log(`${String(r.t).padStart(7)}${r.t2 ? '–' + r.t2 : ''}s  ${r.v[0]}: ${r.v.slice(1).map((s) => JSON.stringify(s)).join(' ↔ ')}`);
console.log(`\nxatolar: ${errs.length ? errs.join('; ') : 'yo\'q'}   buzilishlar: ${res.length}`);
process.exit(res.length || errs.length ? 1 : 0);
