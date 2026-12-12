// engine.js — "tepadan qaragan odam" kamerasi: haqiqiy perspektiv (pinhole), canvas 2D.
// Dunyo: x — o'ngga (sharq), z — oldinga (shimol), y — tepaga. Yer tekisligi y = 0.
// Kamera: nishon nuqtasi (x, y, z), masofa d (log bilan yaqinlashtiriladi), pitch p (0 — gorizont, π/2 — tik tepadan), yaw.
(function (g) {
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const W = 1920, H = 1080, CX = 960, CY = 470, F = 1500, NEAR = 4;
  const FONT = '-apple-system,"SF Pro Display","Segoe UI",Inter,Helvetica,Arial,sans-serif';
  const MONO = '"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace';
  const COL = {
    bg0: '#0b1016', bg1: '#141c25', ground: '#121820', text: '#f3eee4', dim: '#94a3b3', faint: '#5d6b7a',
    amber: '#f2b84b', red: '#ef5b5b', green: '#5bd08a', blue: '#5aa9f0', ink: '#0e141b', panel: 'rgba(14,20,27,0.92)',
  };
  const EDGE = { x0: 40, y0: 40, x1: 1880, y1: 930 }; // layout-audit.js dagi SAFE bilan bir xil
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => (k = clamp(k), k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const back = (k) => { k = clamp(k); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  // a da paydo bo'ladi (fi soniya), b da yo'qoladi (fo soniya)
  const win = (t, a, b = Infinity, fi = 0.45, fo = 0.45) => clamp((t - a) / fi) * clamp((b - t) / fo);
  const prog = (t, a, b) => clamp((t - a) / (b - a));

  // --- ranglar
  const RGB = new Map();
  const rgb = (hex) => {
    if (RGB.has(hex)) return RGB.get(hex);
    const n = parseInt(hex.slice(1), 16), v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    RGB.set(hex, v); return v;
  };
  // k < 1 — qoraytiradi, k > 1 — oqga yaqinlashtiradi
  const shade = (hex, k, a = 1) => {
    const [r, gg, b] = rgb(hex);
    const f = (c) => Math.round(k <= 1 ? c * k : c + (255 - c) * (k - 1));
    return `rgba(${f(r)},${f(gg)},${f(b)},${a})`;
  };
  const mix = (h1, h2, k) => {
    const a = rgb(h1), b = rgb(h2);
    return '#' + a.map((c, i) => Math.round(lerp(c, b[i], clamp(k))).toString(16).padStart(2, '0')).join('');
  };
  const alpha = (hex, a) => { const [r, gg, b] = rgb(hex); return `rgba(${r},${gg},${b},${a})`; };

  // --- kamera
  let C0 = 0, C1 = 0, C2 = 0, f0 = 0, f1 = 0, f2 = 1, r0 = 1, r1 = 0, r2 = 0, u0 = 0, u1 = 1, u2 = 0;
  const cam = { k: null, moving: false };
  function setCam(k) {
    const cp = Math.cos(k.p), sp = Math.sin(k.p), cy = Math.cos(k.yaw || 0), sy = Math.sin(k.yaw || 0);
    f0 = sy * cp; f1 = -sp; f2 = cy * cp;
    C0 = k.x - k.d * f0; C1 = (k.y || 0) - k.d * f1; C2 = k.z - k.d * f2;
    r0 = cy; r1 = 0; r2 = -sy;
    u0 = f1 * r2 - f2 * r1; u1 = f2 * r0 - f0 * r2; u2 = f0 * r1 - f1 * r0;
    cam.k = k; cam.pos = [C0, C1, C2];
  }
  const cs = (x, y, z) => {
    const vx = x - C0, vy = y - C1, vz = z - C2;
    return [vx * r0 + vy * r1 + vz * r2, vx * u0 + vy * u1 + vz * u2, vx * f0 + vy * f1 + vz * f2];
  };
  // ekran nuqtasi: [x, y, masshtab]; kamera orqasida bo'lsa null
  const P = (x, y, z) => {
    const c = cs(x, y, z);
    if (c[2] < NEAR) return null;
    const s = F / c[2];
    return [CX + c[0] * s, CY - c[1] * s, s];
  };
  const depth = (x, y, z) => cs(x, y, z)[2];
  const clipPoly = (cp) => {
    const out = [];
    for (let i = 0; i < cp.length; i++) {
      const a = cp[i], b = cp[(i + 1) % cp.length], ai = a[2] >= NEAR, bi = b[2] >= NEAR;
      if (ai) out.push(a);
      if (ai !== bi) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); }
    }
    return out;
  };
  function path3(pts, close = true) {
    const cp = close ? clipPoly(pts.map((p) => cs(p[0], p[1], p[2]))) : pts.map((p) => cs(p[0], p[1], p[2]));
    if (cp.length < (close ? 3 : 2)) return false;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < cp.length; i++) {
      const c = cp[i];
      if (c[2] < NEAR) { started = false; continue; }
      const s = F / c[2], X = CX + c[0] * s, Y = CY - c[1] * s;
      if (started) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); started = true; }
    }
    if (close) ctx.closePath();
    return true;
  }
  function poly3(pts, fill, stroke, lw = 1) {
    if (!path3(pts)) return;
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  // chiziq (kesma) — yaqin tekislik bilan kesiladi
  function seg3(a, b, color, lw = 2, dash = null) {
    let ca = cs(a[0], a[1], a[2]), cb = cs(b[0], b[1], b[2]);
    if (ca[2] < NEAR && cb[2] < NEAR) return;
    if (ca[2] < NEAR) { const k = (NEAR - ca[2]) / (cb[2] - ca[2]); ca = ca.map((v, i) => v + (cb[i] - v) * k); }
    if (cb[2] < NEAR) { const k = (NEAR - cb[2]) / (ca[2] - cb[2]); cb = cb.map((v, i) => v + (ca[i] - v) * k); }
    const sa = F / ca[2], sb = F / cb[2];
    ctx.beginPath(); ctx.moveTo(CX + ca[0] * sa, CY - ca[1] * sa); ctx.lineTo(CX + cb[0] * sb, CY - cb[1] * sb);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
    if (dash) ctx.setLineDash([]);
  }
  function line3(pts, color, lw = 2, dash = null) { for (let i = 0; i + 1 < pts.length; i++) seg3(pts[i], pts[i + 1], color, lw, dash); }
  // yoy: a dan b gacha, o'rtada h balandlikka ko'tariladi
  const arcPts = (a, b, h, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * k) * h, lerp(a[2], b[2], k)];
  });
  const along = (pts, k) => {
    k = clamp(k);
    const L = []; let tot = 0;
    for (let i = 0; i + 1 < pts.length; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); L.push(d); tot += d; }
    let rem = k * tot;
    for (let i = 0; i < L.length; i++) {
      if (rem <= L[i] || i === L.length - 1) { const q = L[i] ? clamp(rem / L[i]) : 0; return pts[i].map((v, j) => lerp(v, pts[i + 1][j], q)); }
      rem -= L[i];
    }
    return pts[pts.length - 1];
  };
  const sub = (pts, k0, k1, n = 20) => Array.from({ length: n + 1 }, (_, i) => along(pts, lerp(k0, k1, i / n)));

  // --- yorug'lik: janubi-g'arbdan; soya shimoli-sharqqa tushadi
  const SH = { top: 1, s: 0.8, w: 0.9, e: 0.62, n: 0.52 };
  const SHADOW = [0.42, 0.55];
  function shadow(o, gy) {
    const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, z0 = o.z - o.d / 2, z1 = o.z + o.d / 2, h = o.h + ((o.y || 0) - gy);
    if (h <= 0.5) return;
    const ox = SHADOW[0] * h, oz = SHADOW[1] * h;
    const pts = [[x0, z0], [x1, z0], [x1 + ox, z0 + oz], [x1 + ox, z1 + oz], [x0 + ox, z1 + oz], [x0, z1]];
    ctx.save(); ctx.globalAlpha *= (o.a ?? 1) * (o.sa ?? 1);
    poly3(pts.map(([x, z]) => [x, gy + 0.2, z]), 'rgba(0,0,0,0.30)');
    ctx.restore();
  }
  // quti: {x, z, w, d, y, h, c, top, a, edge, dark}
  function box(o) {
    if ((o.a ?? 1) <= 0.003) return;
    const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, z0 = o.z - o.d / 2, z1 = o.z + o.d / 2, y0 = o.y || 0, y1 = y0 + Math.max(0, o.h);
    const dk = 1 - (o.dark || 0) * 0.78;
    ctx.save(); ctx.globalAlpha *= o.a ?? 1;
    const c = o.c;
    if (o.h > 0.3) {
      if (C2 < z0) poly3([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], shade(c, SH.s * dk), o.side);
      if (C2 > z1) poly3([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], shade(c, SH.n * dk), o.side);
      if (C0 < x0) poly3([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], shade(c, SH.w * dk), o.side);
      if (C0 > x1) poly3([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(c, SH.e * dk), o.side);
    }
    if (C1 > y1) poly3([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.top ? shade(o.top, dk) : shade(c, dk), o.edge ?? 'rgba(255,255,255,0.13)', o.ew ?? 1.2);
    ctx.restore();
  }
  // tekis to'rtburchak (yer yoki blok usti), markaz + o'lcham
  function rect3(x, z, w, d, y, fill, stroke, lw = 1.2) {
    poly3([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]], fill, stroke, lw);
  }
  function disc3(x, z, r, y, fill, stroke, lw = 1.5, n = 40) {
    poly3(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y, z + Math.sin(i / n * 6.2832) * r]), fill, stroke, lw);
  }
  function ring3(x, z, r, y, color, lw = 2, n = 64, a0 = 0, a1 = 6.2832, dash = null) {
    const pts = Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; });
    line3(pts, color, lw, dash);
  }
  // bir nechta qutini chuqurlik bo'yicha (uzoqdan yaqinga) chizish
  function drawSorted(list) {
    list.map((o) => [depth(o.x, (o.y || 0) + (o.h || 0) / 2, o.z), o]).sort((a, b) => b[0] - a[0]).forEach(([, o]) => {
      if (o.ga == null) return o.draw ? o.draw(o) : box(o);
      ctx.save(); ctx.globalAlpha = o.ga; o.draw ? o.draw(o) : box(o); ctx.restore();
    });
  }
  // qo'shilgan paytdagi shaffoflikni (withA) eslab qoladigan ro'yxat
  function bag() {
    const l = [];
    l.push = (...a) => { a.forEach((o) => { if (o) o.ga = ctx.globalAlpha; }); return Array.prototype.push.apply(l, a); };
    return l;
  }

  // --- yorug' shar (paket, signal)
  function orb(x, y, z, r, color, a = 1) {
    const p = P(x, y, z);
    if (!p || a <= 0.01) return null;
    const R = Math.max(2.5, r * p[2]);
    ctx.save(); ctx.globalAlpha *= a;
    const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 3.2);
    gr.addColorStop(0, alpha(color, 0.55)); gr.addColorStop(1, alpha(color, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p[0], p[1], R * 3.2, 0, 6.2832); ctx.fill();
    ctx.fillStyle = shade(color, 1.35); ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, 6.2832); ctx.fill();
    ctx.restore();
    return p;
  }
  // yer ustidagi yorug' halqa (to'lqin)
  function pulse(x, y, z, r, color, k, lw = 3) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= (1 - k);
    ring3(x, z, r * (0.3 + k), y, color, lw);
    ctx.restore();
  }

  // --- yozuvlar (ekranda, joylashuv auditiga yoziladi)
  const LAY = () => g.LAYOUT;
  function text(x, y, s, o = {}) {
    const size = o.size ?? 26;
    ctx.save();
    ctx.globalAlpha *= o.a ?? 1;
    ctx.font = `${o.weight ?? 600} ${size}px ${o.mono ? MONO : FONT}`;
    ctx.fillStyle = o.color ?? COL.text;
    ctx.textAlign = o.align ?? 'left';
    ctx.textBaseline = o.base ?? 'alphabetic';
    if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = o.shadow; }
    ctx.fillText(s, x, y);
    const m = ctx.measureText(s);
    if (!o.noreg) LAY().add(ctx, 'text', x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent, s, { skip: o.skip, near: o.near });
    ctx.restore();
    return m.width;
  }
  const measure = (s, size, weight = 600, mono = false) => { ctx.save(); ctx.font = `${weight} ${size}px ${mono ? MONO : FONT}`; const m = ctx.measureText(s); ctx.restore(); return m; };
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  // yorliq (pill): markaz (x, y); o'lcham px; o.c — rang chizig'i
  function pill(x, y, s, o = {}) {
    const size = o.size ?? 22, m = measure(s, size, o.weight ?? 650, o.mono);
    const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const px = Math.max(12, size * 0.6), py = Math.max(9, size * 0.42), icw = o.icon ? size * 1.15 : 0;
    const w = m.width + px * 2 + icw, h = asc + desc + py * 2;
    let X = x - w / 2, Y = y - h / 2;
    if (o.anchor === 'l') X = x; else if (o.anchor === 'r') X = x - w;
    ctx.save(); ctx.globalAlpha *= o.a ?? 1;
    rrect(X, Y, w, h, Math.min(h / 2, o.r ?? 999));
    ctx.fillStyle = o.bg ?? 'rgba(12,17,23,0.88)'; ctx.fill();
    if (o.c) { ctx.strokeStyle = o.c; ctx.lineWidth = o.lw ?? 2; ctx.stroke(); }
    LAY().add(ctx, 'box', X, Y, X + w, Y + h, s, { skip: o.skip, badge: o.badge });
    if (o.icon) ICON[o.icon](X + px + size * 0.45, Y + h / 2, size * 0.95, o.ic ?? o.c ?? COL.text);
    ctx.restore();
    text(X + px + icw, Y + py + asc, s, { size, weight: o.weight ?? 650, color: o.color ?? COL.text, mono: o.mono, a: o.a ?? 1, skip: o.skip });
    return { x0: X, y0: Y, x1: X + w, y1: Y + h, w, h };
  }
  // 3D nuqtaga bog'langan yorliq: masshtab bilan o'sadi (min..max px), juda kichik bo'lsa yo'qoladi.
  // o.lift — nuqtadan tepaga (px) ko'tariladi, oyoqcha (ingichka chiziq) bilan.
  function tag(x, y, z, s, o = {}) {
    const p = P(x, y, z);
    if (!p) return null;
    let size = (o.size ?? 14) * p[2];
    const lo = o.min ?? 13, hi = o.max ?? 30;
    let a = o.a ?? 1;
    if (size < lo) a *= clamp((size - lo * 0.7) / (lo * 0.3));
    if (o.fade && size > o.fade) a *= clamp(1 - (size - o.fade) / (o.fade * 0.6));
    if (a <= 0.02) return null;
    size = clamp(size, lo, hi);
    const lift = o.lift ?? 0;
    // kadr (xavfsiz hudud) chetiga yaqinlashgan yorliq 28 px davomida so'nadi — kesilib ko'rinmaydi
    if (!o.noEdge) {
      const m = measure(s, size, o.weight ?? 650, o.mono);
      const w = o.plain ? m.width : m.width + Math.max(12, size * 0.6) * 2 + (o.icon ? size * 1.15 : 0);
      const h = o.plain ? size : size + Math.max(9, size * 0.42) * 2;
      const cx = p[0], cy = p[1] - lift;
      const out = Math.max(EDGE.x0 - (cx - w / 2), cx + w / 2 - EDGE.x1, EDGE.y0 - (cy - h / 2), cy + h / 2 - EDGE.y1);
      if (out > -28) a *= clamp(-out / 28);
      if (a <= 0.02) return null;
    }
    const skip = o.skip || cam.moving;
    ctx.save(); ctx.globalAlpha *= a;
    if (lift) {
      ctx.strokeStyle = alpha(o.c ?? '#ffffff', 0.7); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - lift + size); ctx.stroke();
      ctx.fillStyle = o.c ?? '#ffffff'; ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
    if (o.plain) return { p, w: text(p[0], p[1] - lift, s, { size, align: 'center', base: 'middle', color: o.color, weight: o.weight ?? 650, mono: o.mono, a, skip, shadow: 6 }) };
    return { p, ...pill(p[0], p[1] - lift, s, { size, c: o.c, a, skip, mono: o.mono, icon: o.icon, color: o.color, bg: o.bg, weight: o.weight }) };
  }

  // --- ikonlar (ekran koordinatasida, markaz + o'lcham)
  const ICON = {
    doc(x, y, s, c) {
      const w = s * 0.62, h = s * 0.8, f = s * 0.2;
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2 - f, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2 + f); ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x - w / 2, y + h / 2); ctx.closePath(); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - w * 0.28, y - h * 0.08 + i * h * 0.2); ctx.lineTo(x + w * 0.28, y - h * 0.08 + i * h * 0.2); ctx.stroke(); }
      ctx.restore();
    },
    gear(x, y, s, c) {
      ctx.save(); ctx.fillStyle = c; ctx.beginPath();
      const n = 8, R = s * 0.42, r = s * 0.31;
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.2832, rr = i % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(x, y, s * 0.13, 0, 6.2832); ctx.fill();
      ctx.restore();
    },
    clock(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, s * 0.38, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.24); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.17, y + s * 0.08); ctx.stroke();
      ctx.restore();
    },
    chip(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07);
      ctx.strokeRect(x - s * 0.25, y - s * 0.25, s * 0.5, s * 0.5);
      for (let i = -1; i <= 1; i++) {
        const o = i * s * 0.14;
        ctx.beginPath(); ctx.moveTo(x + o, y - s * 0.25); ctx.lineTo(x + o, y - s * 0.4); ctx.moveTo(x + o, y + s * 0.25); ctx.lineTo(x + o, y + s * 0.4);
        ctx.moveTo(x - s * 0.25, y + o); ctx.lineTo(x - s * 0.4, y + o); ctx.moveTo(x + s * 0.25, y + o); ctx.lineTo(x + s * 0.4, y + o); ctx.stroke();
      }
      ctx.restore();
    },
    folder(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineJoin = 'round';
      const w = s * 0.8, h = s * 0.56;
      ctx.beginPath(); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x - w / 2, y - h / 2); ctx.lineTo(x - w * 0.12, y - h / 2); ctx.lineTo(x, y - h * 0.3); ctx.lineTo(x + w / 2, y - h * 0.3); ctx.lineTo(x + w / 2, y + h / 2); ctx.closePath(); ctx.stroke();
      ctx.restore();
    },
    lock(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08);
      ctx.beginPath(); ctx.arc(x, y - s * 0.08, s * 0.17, Math.PI, 0); ctx.stroke();
      rrect(x - s * 0.27, y - s * 0.08, s * 0.54, s * 0.4, s * 0.06); ctx.fill();
      ctx.restore();
    },
    plug(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineCap = 'round';
      rrect(x - s * 0.24, y - s * 0.12, s * 0.48, s * 0.3, s * 0.08); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s * 0.11, y - s * 0.12); ctx.lineTo(x - s * 0.11, y - s * 0.36); ctx.moveTo(x + s * 0.11, y - s * 0.12); ctx.lineTo(x + s * 0.11, y - s * 0.36);
      ctx.moveTo(x, y + s * 0.18); ctx.lineTo(x, y + s * 0.4); ctx.stroke();
      ctx.restore();
    },
    net(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07);
      const P3 = [[0, -0.3], [-0.3, 0.22], [0.3, 0.22]].map(([a, b]) => [x + a * s, y + b * s]);
      ctx.beginPath(); P3.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.stroke();
      P3.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], s * 0.1, 0, 6.2832); ctx.fill(); });
      ctx.restore();
    },
    gate(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - s * 0.3, y + s * 0.32); ctx.lineTo(x - s * 0.3, y - s * 0.08); ctx.arc(x, y - s * 0.08, s * 0.3, Math.PI, 0); ctx.lineTo(x + s * 0.3, y + s * 0.32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.42, y + s * 0.32); ctx.lineTo(x + s * 0.42, y + s * 0.32); ctx.stroke();
      ctx.restore();
    },
    term(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      rrect(x - s * 0.4, y - s * 0.3, s * 0.8, s * 0.6, s * 0.08); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.22, y - s * 0.1); ctx.lineTo(x - s * 0.08, y); ctx.lineTo(x - s * 0.22, y + s * 0.1); ctx.moveTo(x, y + s * 0.12); ctx.lineTo(x + s * 0.2, y + s * 0.12); ctx.stroke();
      ctx.restore();
    },
    globe(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07);
      ctx.beginPath(); ctx.arc(x, y, s * 0.36, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, s * 0.15, s * 0.36, 0, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.36, y); ctx.lineTo(x + s * 0.36, y); ctx.stroke();
      ctx.restore();
    },
    note(x, y, s, c) {
      ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08);
      ctx.beginPath(); ctx.ellipse(x - s * 0.12, y + s * 0.2, s * 0.13, s * 0.1, -0.4, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y + s * 0.18); ctx.lineTo(x, y - s * 0.32); ctx.lineTo(x + s * 0.22, y - s * 0.2); ctx.stroke();
      ctx.restore();
    },
    server(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07);
      for (let i = 0; i < 2; i++) { rrect(x - s * 0.34, y - s * 0.3 + i * s * 0.32, s * 0.68, s * 0.26, s * 0.05); ctx.stroke(); ctx.beginPath(); ctx.arc(x + s * 0.2, y - s * 0.17 + i * s * 0.32, s * 0.04, 0, 6.2832); ctx.fill(); }
      ctx.restore();
    },
    log(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.32, y - s * 0.27 + i * s * 0.18); ctx.lineTo(x + s * (i % 2 ? 0.12 : 0.32), y - s * 0.27 + i * s * 0.18); ctx.stroke(); }
      ctx.restore();
    },
    books(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07);
      [-0.24, -0.06, 0.12].forEach((o, i) => { ctx.strokeRect(x + o * s, y - s * (0.3 - i * 0.03), s * 0.14, s * (0.6 - i * 0.03)); });
      ctx.beginPath(); ctx.moveTo(x + s * 0.3, y + s * 0.3); ctx.lineTo(x + s * 0.4, y - s * 0.24); ctx.stroke();
      ctx.restore();
    },
    box(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.34); ctx.lineTo(x + s * 0.34, y - s * 0.16); ctx.lineTo(x + s * 0.34, y + s * 0.2); ctx.lineTo(x, y + s * 0.38); ctx.lineTo(x - s * 0.34, y + s * 0.2); ctx.lineTo(x - s * 0.34, y - s * 0.16); ctx.closePath();
      ctx.moveTo(x - s * 0.34, y - s * 0.16); ctx.lineTo(x, y + s * 0.02); ctx.lineTo(x + s * 0.34, y - s * 0.16); ctx.moveTo(x, y + s * 0.02); ctx.lineTo(x, y + s * 0.38); ctx.stroke();
      ctx.restore();
    },
    user(x, y, s, c) {
      ctx.save(); ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x, y - s * 0.16, s * 0.16, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.26, s * 0.28, s * 0.2, 0, Math.PI, 0); ctx.fill();
      ctx.restore();
    },
    check(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, s * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - s * 0.28, y); ctx.lineTo(x - s * 0.06, y + s * 0.22); ctx.lineTo(x + s * 0.3, y - s * 0.22); ctx.stroke();
      ctx.restore();
    },
    cross(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, s * 0.13); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - s * 0.24, y - s * 0.24); ctx.lineTo(x + s * 0.24, y + s * 0.24); ctx.moveTo(x + s * 0.24, y - s * 0.24); ctx.lineTo(x - s * 0.24, y + s * 0.24); ctx.stroke();
      ctx.restore();
    },
    bolt(x, y, s, c) {
      ctx.save(); ctx.fillStyle = c; ctx.beginPath();
      [[0.08, -0.42], [-0.22, 0.06], [-0.02, 0.06], [-0.1, 0.42], [0.22, -0.08], [0.02, -0.08]].forEach(([a, b], i) => (i ? ctx.lineTo(x + a * s, y + b * s) : ctx.moveTo(x + a * s, y + b * s)));
      ctx.closePath(); ctx.fill(); ctx.restore();
    },
    warn(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.36); ctx.lineTo(x + s * 0.38, y + s * 0.3); ctx.lineTo(x - s * 0.38, y + s * 0.3); ctx.closePath(); ctx.stroke();
      ctx.fillRect(x - s * 0.03, y - s * 0.12, s * 0.06, s * 0.22); ctx.beginPath(); ctx.arc(x, y + s * 0.19, s * 0.04, 0, 6.2832); ctx.fill();
      ctx.restore();
    },
    zzz(x, y, s, c) {
      ctx.save(); ctx.fillStyle = c; ctx.font = `800 ${s * 0.5}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('z', x - s * 0.2, y + s * 0.15); ctx.font = `800 ${s * 0.38}px ${FONT}`; ctx.fillText('z', x + s * 0.05, y - s * 0.05); ctx.font = `800 ${s * 0.28}px ${FONT}`; ctx.fillText('z', x + s * 0.25, y - s * 0.22);
      ctx.restore();
    },
    eye(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07);
      ctx.beginPath(); ctx.moveTo(x - s * 0.4, y); ctx.quadraticCurveTo(x, y - s * 0.36, x + s * 0.4, y); ctx.quadraticCurveTo(x, y + s * 0.36, x - s * 0.4, y); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, s * 0.12, 0, 6.2832); ctx.fill();
      ctx.restore();
    },
    key(x, y, s, c) {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.09); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x - s * 0.18, y, s * 0.15, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.03, y); ctx.lineTo(x + s * 0.36, y); ctx.moveTo(x + s * 0.24, y); ctx.lineTo(x + s * 0.24, y + s * 0.13); ctx.moveTo(x + s * 0.34, y); ctx.lineTo(x + s * 0.34, y + s * 0.1); ctx.stroke();
      ctx.restore();
    },
  };
  // 3D nuqtadagi ikon (masshtab bilan)
  function icon3(name, x, y, z, size, c, a = 1, maxPx = 90) {
    const p = P(x, y, z);
    if (!p || a <= 0.02) return null;
    const s = Math.min(maxPx, size * p[2]);
    if (s < 6) return null;
    ctx.save(); ctx.globalAlpha *= a; ICON[name](p[0], p[1], s, c); ctx.restore();
    return p;
  }

  g.E = {
    ctx, W, H, CX, CY, F, FONT, MONO, COL, cam, clamp, lerp, ease, easeOut, back, win, prog, rgb, shade, mix, alpha,
    setCam, cs, P, depth, path3, poly3, seg3, line3, arcPts, along, sub, shadow, box, rect3, disc3, ring3, drawSorted, bag,
    orb, pulse, text, measure, rrect, pill, tag, ICON, icon3,
  };
})(window);
