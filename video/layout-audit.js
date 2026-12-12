// Joylashuv auditi — video/README.md dagi "Joylashuv qoidalari"ni har kadrda avtomatik tekshiradi.
// anim.js yozuv va ramkalarni ro'yxatga oladi (LAYOUT.add), layout.mjs har 0.25 s da render(t) qilib LAYOUT.check() ni yig'adi.
//   text  — chizilgan yozuvning haqiqiy chegarasi (measureText: actualBoundingBox*)
//   box   — ramka/konteyner (karta, terminal, noutbuk, server, yorliq...)
// Faqat to'liq ko'rinib turgan (globalAlpha >= 0.9) va o'tish effektida bo'lmagan elementlar tekshiriladi.
(function (g) {
  const SAFE = { x0: 40, y0: 40, x1: 1880, y1: 930 }; // pastki 150 px — subtitr uchun
  const GAP = 16;  // ramka tashqarisidagi yozuv ramkadan kamida shuncha uzoq turadi
  const PAD = 8;   // ramka ichidagi yozuv chetidan kamida shuncha ichkarida turadi
  const BOX_GAP = 12;
  const R = { run: false, off: 0, items: [] };
  R.begin = () => { R.items = []; R.off = 0; };
  // fn ichida chizilganlar tekshirilmaydi (o'tish effekti, xira fon)
  R.mute = (fn) => { R.off++; try { fn(); } finally { R.off--; } };
  R.add = (ctx, kind, x0, y0, x1, y1, s, o = {}) => {
    if (!R.run || R.off > 0 || o.skip || ctx.globalAlpha < 0.9) return;
    const m = ctx.getTransform();
    // to'rt burchak ham o'tkaziladi: aylantirilgan elementning haqiqiy egallagan joyi
    const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => m.transformPoint(new DOMPoint(x, y)));
    const xs = P.map((p) => p.x), ys = P.map((p) => p.y);
    R.items.push({ kind, s: String(s ?? ''), x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), near: !!o.near, badge: !!o.badge });
  };
  const inter = (p, q) => Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 1 && Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > 1;
  const inside = (p, q) => p.x0 >= q.x0 - 0.5 && p.y0 >= q.y0 - 0.5 && p.x1 <= q.x1 + 0.5 && p.y1 <= q.y1 + 0.5;
  const gap = (p, q) => Math.max(q.x0 - p.x1, p.x0 - q.x1, q.y0 - p.y1, p.y0 - q.y1);
  const edge = (p, q) => Math.min(p.x0 - q.x0, q.x1 - p.x1, p.y0 - q.y0, q.y1 - p.y1);
  R.check = () => {
    const out = [], T = R.items.filter((i) => i.kind === 'text'), B = R.items.filter((i) => i.kind === 'box');
    for (const p of R.items) if (p.x0 < SAFE.x0 || p.x1 > SAFE.x1 || p.y0 < SAFE.y0 || p.y1 > SAFE.y1) out.push(['xavfsiz-hududdan-chiqqan', p.s]);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (inter(T[i], T[j])) out.push(['yozuvlar-ustma-ust', T[i].s, T[j].s]);
    for (const p of T) for (const q of B) {
      if (inside(p, q)) { if (edge(p, q) < PAD) out.push(['yozuv-ramka-chetiga-yopishgan', p.s, q.s]); }
      else if (inter(p, q)) out.push(['yozuv-ramkani-kesadi', p.s, q.s]);
      else if (!p.near && gap(p, q) < GAP) out.push(['yozuv-ramkaga-juda-yaqin', p.s, q.s]);
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const p = B[i], q = B[j];
      if (p.badge || q.badge) continue;
      if (inter(p, q)) { if (!inside(p, q) && !inside(q, p)) out.push(['ramkalar-kesishadi', p.s, q.s]); }
      else if (gap(p, q) < BOX_GAP) out.push(['ramkalar-juda-yaqin', p.s, q.s]);
    }
    return out;
  };
  g.LAYOUT = R;
})(typeof window !== 'undefined' ? window : globalThis);
