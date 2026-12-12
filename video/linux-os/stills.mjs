import { launch } from './brauzer.mjs';
import fs from 'node:fs';
const times = process.argv.slice(2).map(Number);
const b = await launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type()==='error' && errs.push(m.text()));
await p.goto('file://' + process.cwd() + '/index.html');
await p.evaluate(() => document.fonts.ready.then(() => 1));
fs.mkdirSync('stills', { recursive: true });
for (const t of times) {
  const d = await p.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.85); }, t);
  fs.writeFileSync(`stills/t${String(t).padStart(6,'0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
const over = await p.evaluate(() => { const m = new Map(); (window.OVERFLOWS || []).forEach(o => m.set(o.s, o)); return [...m.values()]; });
console.log("errors:", errs, "missing:", await p.evaluate(() => [...new Set(window.SY.missing)]), "overflows:", over);
await b.close();
