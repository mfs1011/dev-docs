// Kontakt varaq: node sheet.mjs <chiqish.jpg> <t1> <t2> ... — har kadr 640x360, 3 ustun, vaqt yozuvi bilan.
// Xatolar (sahifa xatosi, topilmagan so'zlar, toshib chiqqan matn) konsolga chiqadi.
import { launch } from './brauzer.mjs';
import fs from 'node:fs';
const [out, ...ts] = process.argv.slice(2);
const times = ts.map(Number);
if (!out || !times.length || times.some((x) => !Number.isFinite(x))) { console.error('ishlatish: node sheet.mjs out.jpg 1 2 3'); process.exit(2); }
const b = await launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + process.cwd() + '/index.html');
await p.evaluate(() => document.fonts.ready.then(() => 1));
const res = await p.evaluate(([times, SW, SC]) => {
  const cols = SC, W = SW, H = Math.round(SW * 9 / 16), rows = Math.ceil(times.length / cols);
  const sh = document.createElement('canvas'); sh.width = cols * W; sh.height = rows * H;
  const g = sh.getContext('2d'), src = document.getElementById('c'), over = [];
  times.forEach((t, i) => {
    render(t); (window.OVERFLOWS || []).forEach((o) => over.push({ t, ...o }));
    const x = (i % cols) * W, y = Math.floor(i / cols) * H;
    g.drawImage(src, x, y, W, H);
    g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(x, y, 86, 26); g.fillStyle = '#fff'; g.font = '600 18px Menlo'; g.fillText(t.toFixed(1), x + 6, y + 19);
    g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(x, y, W, H);
  });
  return { url: sh.toDataURL('image/jpeg', 0.82), over, missing: [...new Set(window.SY.missing)] };
}, [times, +(process.env.SHEET_W || 640), +(process.env.SHEET_COLS || 3)]);
fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64'));
console.log('errors:', errs, 'missing:', res.missing, 'overflows:', res.over);
await b.close();
