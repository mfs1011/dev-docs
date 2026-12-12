// scenes.js — sahnalar (1-qism: kirish … fayl tizimi). Har sahna: state(t) — dunyo holati, fx(t) — dunyo ustidagi
// harakat (sharlar, nurlar), ui(t) — ekran kartalari. Vaqtlar ovozdagi so'zlarga bog'langan (SY.W).
(function (g) {
  const E = g.E, WD = g.WD, SY = g.SY, LAY = g.LAYOUT;
  const { D, HW, APP, ST, GATES, UY, KY, HY } = WD;
  const { ctx, clamp, lerp, ease, easeOut, back, win, prog, box, rect3, disc3, ring3, poly3, seg3, line3, arcPts, along, sub,
    orb, pulse, tag, text, pill, icon3, measure, rrect, shade, mix, alpha, COL, drawSorted } = E;
  const T = (id, w, n = 0) => SY.W(id, w, n);
  const TS = (id) => SY.L(id).s, TE = (id) => SY.L(id).e;
  const SCN = (n) => SY.scene(n);
  const rise = (t, a, d = 0.6) => easeOut(prog(t, a, a + d));
  const withA = (a, fn) => { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fn(); ctx.restore(); };
  const Dp = (id, u = 0, v = 0, yy = 0) => [D[id].x + u, D[id].ty + yy, D[id].z + v];
  const Ap = (id, yy = 0) => [APP[id].x, APP[id].ty + yy, APP[id].z];
  const Hp = (id, yy = 0) => [HW[id].x, HW[id].ty + yy, HW[id].z];
  const LBL = { size: 10, min: 18, max: 26 };
  const lbl = (p, s, o = {}) => (o.a ?? 1) > 0.01 && tag(p[0], p[1], p[2], s, { ...LBL, ...o });
  // dunyo chizilgandan keyin chiziladigan yorliqlar (boshqa bloklar ostida qolmasin)
  const LATE = [];
  const late = (fn) => LATE.push(fn);
  // harakatlanuvchi shar: k ∈ (0,1]; k > 1 — ko'rinmaydi
  const fk = (t, a, b, hold = 0.15) => (t > b + hold ? 2 : prog(t, a, b));
  function fly(pts, k, color, o = {}) {
    if (k <= 0 || k > 1) return null;
    const tr = o.trail ?? 0.22;
    withA((o.a ?? 1) * 0.8, () => line3(sub(pts, Math.max(0, k - tr), k, 10), alpha(color, 0.8), o.lw ?? 3));
    const p = along(pts, k);
    orb(p[0], p[1], p[2], o.r ?? 7, color, o.a ?? 1);
    if (o.label) late(() => tag(p[0], p[1], p[2], o.label, { size: 600, min: 22, max: 22, lift: 36, c: color, skip: true, ...(o.lo || {}) }));
    return p;
  }
  const via = (...pts) => pts;
  // ekran kartasi
  function card(x, y, w, h, o = {}) {
    withA(o.a ?? 1, () => {
      rrect(x, y, w, h, 16); ctx.fillStyle = COL.panel; ctx.fill();
      ctx.strokeStyle = o.c ? alpha(o.c, 0.75) : 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2; ctx.stroke();
      LAY.add(ctx, 'box', x, y, x + w, y + h, o.name ?? 'karta');
    });
  }
  function chip(n, title, crumbs, a) {
    if (a <= 0.01) return;
    const num = String(n).padStart(2, '0');
    const wn = measure(num, 30, 800).width, wt = measure(title, 28, 700).width, wc = measure(crumbs, 18, 600).width;
    const w = 24 + wn + 18 + Math.max(wt, wc) + 26, h = 92;
    withA(a, () => {
      rrect(40, 40, w, h, 16); ctx.fillStyle = 'rgba(12,17,23,0.86)'; ctx.fill();
      ctx.strokeStyle = alpha(COL.amber, 0.55); ctx.lineWidth = 2; ctx.stroke();
      LAY.add(ctx, 'box', 40, 40, 40 + w, 40 + h, 'chip');
    });
    text(64, 98, num, { size: 30, weight: 800, color: COL.amber, a });
    text(64 + wn + 18, 80, title, { size: 28, weight: 700, a });
    text(64 + wn + 18, 112, crumbs, { size: 18, color: COL.dim, a });
  }
  // terminal oynasi (ekranda): balandlik qatorlar sonidan
  function termCard(x, y, w, lines, o = {}) {
    const rows = Math.max(1, lines.length), h = 52 + rows * 40 + 16, a = o.a ?? 1;
    if (a <= 0.01) return h;
    withA(a, () => {
      rrect(x, y, w, h, 14); ctx.fillStyle = 'rgba(9,13,18,0.95)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2; ctx.stroke();
      ['#ef5b5b', '#f2b84b', '#5bd08a'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 26 + i * 20, y + 26, 6, 0, 6.2832); ctx.fill(); });
      LAY.add(ctx, 'box', x, y, x + w, y + h, 'terminal');
    });
    text(x + w - 22, y + 32, o.title ?? 'Terminal', { size: 16, color: COL.dim, align: 'right', a });
    lines.forEach((l, i) => {
      if (!l) return;
      const s = typeof l === 'string' ? l : l.s, yy = y + 52 + i * 40 + 28;
      const wdt = s ? text(x + 26, yy, s, { size: 24, mono: true, color: l.c ?? '#e6f3e8', a, weight: 500 }) : 0;
      if (wdt > w - 52) g.OVERFLOWS.push({ s, w: Math.round(wdt), max: w - 52 });
      if (l.cur && Math.floor(SY.now * 2.2) % 2 === 0) withA(a, () => { ctx.fillStyle = '#e6f3e8'; ctx.fillRect(x + 30 + wdt, yy - 20, 12, 24); });
    });
    return h;
  }
  const typed = (s, t, a, cps = 14) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - a) * cps))));

  const SC = {};
  SC._lateRun = () => { const l = LATE.splice(0); l.forEach((f) => f()); };

  // ================= dunyo evolyutsiyasi =================
  SC._base = (t) => {
    const ka = T('L3', 'operatsion'), kd = T('L4', 'avval'), ku = T('L6', 'tartibsizlikni');
    ST.kernel = t < kd ? rise(t, ka, 1.6) : t < ku ? 1 - rise(t, kd, 1.2) : rise(t, ku, 1.6);
    const s1 = T('L11', 'servislar');
    ST.apps = {
      brauzer: rise(t, T('L1', 'brauzer'), 0.8), musiqa: rise(t, T('L1', 'musiqa'), 0.8), terminal: rise(t, T('L1', 'terminal'), 0.8),
      kutub: rise(t, T('L11', 'kutubxonalar'), 0.8), buyruq: rise(t, T('L11', 'buyruqlar'), 0.8),
      systemd: rise(t, s1, 0.8), veb: rise(t, s1 + 0.25, 0.8), jurnal: rise(t, s1 + 0.5, 0.8), apt: rise(t, T('L11', 'ornatuvchi'), 0.8),
    };
    const c0 = T('L2', 'shuncha'), q = SCN('qobiq'), sy = SCN('sayohat');
    ST.crowd = [rise(t, c0, 1.2), rise(t, c0 + 0.3, 1.2), clamp(rise(t, c0 + 0.6, 1.2) - rise(t, q.s + 0.5, 1.2) + rise(t, sy.s + 0.3, 1.4))];
    // yuklanish: hammasi o'chadi, keyin bosqichma-bosqich yonadi
    const yb = SCN('yuklanish');
    if (t > yb.s - 0.5) {
      ST.dark = rise(t, yb.s, 1.2) * (1 - rise(t, T('L50', 'parallel'), 2.2));
      const st = T('L47', 'sistem-di') - 0.5;
      ST.apps.systemd = t < yb.s + 1.2 ? 1 - rise(t, yb.s, 1.0) : rise(t, st, 1.1);
    }
  };

  // ================= kamera =================
  SC._cam = (go, set) => {
    set({ x: 0, y: 0, z: -960, d: 1150, p: 0.62, yaw: -0.38 });
    go(0, 7.4, { yaw: -0.12, d: 1050, z: -900 });
    go(7.6, 3.0, { x: 0, z: -420, d: 1900, p: 0.85, yaw: 0 });
    go(12.8, 2.2, { z: -260, d: 2500, p: 0.9 });
    go(18.5, 2.6, { z: 60, d: 3300, p: 0.98 });
    go(22.8, 2.2, { z: 200, d: 4300, p: 1.2 });
    go(25.4, 2.0, { z: 130, d: 3300, p: 1.05 });
    // os
    go(30.0, 2.2, { z: -260, d: 2500, p: 0.9 });
    go(40.4, 1.8, { x: 100, z: -420, d: 1500, p: 0.82 });
    go(47.4, 1.6, { x: 0, z: -300, d: 2400, p: 0.9 });
    go(53.4, 2.0, { z: -120, d: 2800, p: 0.95 });
    go(61.3, 1.8, { z: -40, y: 26, d: 1150, p: 1.0 });
    go(67.8, 1.8, { z: -120, d: 1500, p: 0.82 });
    go(78.2, 1.8, { z: -820, y: 10, d: 1500, p: 0.85 });
    // linux
    go(86.6, 2.4, { z: -100, y: 0, d: 2500, p: 0.95, yaw: 0.12 });
    go(100.8, 2.0, { z: 130, d: 3500, yaw: 0 });
    go(113.8, 2.2, { z: -40, d: 3500, p: 1.22 });
    // chegara
    go(126.2, 2.4, { x: 0, z: -640, d: 1900, p: 0.8 });
    go(146.8, 1.6, { x: 120, z: -780, d: 1050, p: 0.85 });
    go(154.8, 1.6, { x: 120, z: -520, d: 1600 });
    // kernel xaritasi — sekin aylanish
    go(163.2, 2.4, { x: 0, z: 0, y: 30, d: 1900, p: 1.0, yaw: -0.3 });
    go(165.8, 12.0, { yaw: 0.3 });
    // jarayonlar
    go(182.4, 3.0, { x: 450, y: 48, z: -440, d: 640, p: 1.0, yaw: 0 });
    go(206.4, 1.4, { x: 400, z: -510, d: 520 });
    go(215.8, 1.6, { x: 450, z: -450, d: 700 });
    // rejalashtiruvchi
    go(225.4, 2.4, { x: 450, z: 30, d: 680, p: 1.1 });
    // xotira
    go(258.4, 2.6, { x: 450, z: 455, d: 620, p: 1.0 });
    go(281.8, 1.8, { x: 360, y: 66, z: 330, d: 340, p: 1.05 });
    go(284.4, 1.6, { x: 450, y: 48, z: 455, d: 640, p: 1.0 });
    // fayl tizimi
    go(307.8, 2.6, { x: 20, z: 490, d: 600 });
    go(322.4, 1.6, { x: 10, z: 385, d: 540 });
    go(345.0, 1.6, { z: 430, y: 60, d: 700, p: 0.95 });
    go(361.4, 1.4, { x: 40, z: 470, y: 48, d: 600, p: 1.0 });
    if (SC._cam2) SC._cam2(go, set);
  };

  // ================= HOOK =================
  SC.hook = {
    state(t) {
      const e1 = TS('L2') + 0.2, e2 = T('L3', 'javob');
      ST.pinA = 1;
      ST.pinOneA = { brauzer: win(t, T('L1', 'brauzer') + 0.35, e1), musiqa: win(t, T('L1', 'musiqa') + 0.35, e1), terminal: win(t, T('L1', 'terminal') + 0.35, e1) };
      ST.pinH = 1;
      ST.pinOneH = { cpu: win(t, T('L2', 'protsessor'), e2), ram: win(t, T('L2', 'operativ'), e2), disk: win(t, T('L2', 'disk'), e2) };
      ST.hwHi = { ...ST.pinOneH };
    },
    fx(t) {
      const act = win(t, 2.0, T('L3', 'operatsion') + 0.5, 0.5, 0.8);
      ['brauzer', 'musiqa', 'terminal'].forEach((id, j) => {
        const a = act * clamp(ST.apps[id] * 2);
        if (a <= 0) return;
        for (let i = 0; i < 3; i++) { const ph = (t * 0.55 + i / 3 + j * 0.21) % 1, p = Ap(id, 10 + ph * 150); orb(p[0], p[1], p[2], 6, APP[id].c, a * (1 - ph)); }
      });
      const ca = win(t, T('L2', 'dastur'), T('L3', 'operatsion') + 0.3, 0.6, 0.5);
      if (ca <= 0) return;
      const src = [['brauzer', Ap('brauzer'), APP.brauzer.c, 1], ['musiqa', Ap('musiqa'), APP.musiqa.c, 1], ['terminal', Ap('terminal'), APP.terminal.c, 1],
        ...WD.CROWD.map((c) => [c.id, [c.x, UY + c.h, c.z], c.c, clamp(ST.crowd[+c.id[1]] * 1.5)])];
      const dst = [Hp('cpu'), Hp('ram', 22), Hp('disk')];
      src.forEach(([, s, c, qa], i) => {
        const pts = arcPts(s, dst[i % 3], 240 + (i % 4) * 45, 20);
        withA(ca * qa * 0.35, () => line3(pts, c, 1.6));
        const p = along(pts, (t * 0.45 + WD.rnd(i)) % 1);
        orb(p[0], p[1], p[2], 6, c, ca * qa);
      });
    },
    ui(t) {
      const q = win(t, T('L2', 'kim'), T('L3', 'javob') + 0.3, 0.35, 0.4);
      if (q > 0) pill(960, 110, 'Kim navbat beradi?', { size: 40, c: COL.amber, a: q, weight: 750 });
      const ti = win(t, T('L3', 'bugun') - 0.2, SCN('hook').e + 0.2, 0.8, 0.8);
      if (ti > 0) {
        withA(ti, () => { const gr = ctx.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, 'rgba(8,12,17,0.88)'); gr.addColorStop(1, 'rgba(8,12,17,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1920, 270); });
        text(960, 134, 'Linux ichiga sayohat', { size: 72, weight: 800, align: 'center', a: ti });
        text(960, 190, 'Operatsion tizim qanday ishlaydi', { size: 30, weight: 600, color: COL.amber, align: 'center', a: ti });
      }
    },
  };

  // ================= 1. OS nima uchun kerak =================
  const OSA = ['brauzer', 'musiqa', 'terminal'];
  SC.os = {
    chip: [1, 'Operatsion tizim nima uchun kerak', 'Kompyuter'],
    state(t) {
      const s = SCN('os');
      // aralashgan fayllar (diskda)
      const mA = win(t, T('L5', 'diskka') + 0.2, T('L6', 'operatsion'), 0.4, 0.6);
      if (mA > 0) ST.hookHw.disk = (h, tt, ty) => withA(mA, () => {
        const n = Math.floor(clamp((tt - T('L5', 'diskka') - 0.2) / 1.5) * 10);
        for (let i = 0; i < n; i++) {
          const r = WD.rnd(i * 7 + 3), c = r > 0.5 ? APP.brauzer.c : '#d6dbe1';
          rect3(h.x - (r > 0.75 ? 18 : 0), h.z - 64 + i * 13.5, r > 0.75 ? 40 : 78, 10, ty + 0.8, alpha(c, 0.95));
        }
      });
      const frz = win(t, T('L5', 'qotadi'), T('L5', 'har', 0) + 0.2, 0.25, 0.6);
      ST.dark = Math.max(ST.dark, frz * 0.55);
      // resurslarni taqsimlash
      const r7 = win(t, T('L7', 'protsessor') - 0.2, T('L8', 'ikkinchi'), 0.4, 0.6);
      if (r7 > 0) ST.hookHw.cpu = (h, tt, ty) => withA(r7, () => {
        for (let i = 0; i < 4; i++) rect3(-30 + (i % 2) * 60, -30 + Math.floor(i / 2) * 60, 46, 46, ty + 0.6, alpha(APP[OSA[(i + Math.floor(tt * 2.2)) % 3]].c, 0.92));
      });
      const r7m = win(t, T('L7', 'xotirani') - 0.1, T('L8', 'ikkinchi'), 0.4, 0.6);
      if (r7m > 0) ST.hookHw.ram = (h, tt, ty) => withA(r7m, () => {
        for (let i = 0; i < 4; i++) {
          let x = -150; [0.42, 0.31, 0.27].forEach((w, j) => { const ww = 300 * w; rect3(x + ww / 2, 146 + i * 16, ww - 3, 8, ty + 0.6, alpha(APP[OSA[(i + j) % 3]].c, 0.95)); x += ww; });
        }
      });
      const r7d = win(t, T('L7', 'diskni') - 0.1, T('L8', 'ikkinchi'), 0.4, 0.6);
      if (r7d > 0) ST.hookHw.disk = (h, tt, ty) => withA(r7d, () => {
        [0.45, 0.3, 0.25].reduce((z, w, j) => { const dd = 140 * w; rect3(h.x, z + dd / 2, 78, dd - 3, ty + 0.8, alpha(APP[OSA[j]].c, 0.95)); return z + dd; }, h.z - 70);
      });
      ST.pinH = 1;
      ST.pinOneH = {
        cpu: Math.max(win(t, T('L7', 'protsessor'), T('L8', 'ikkinchi')), win(t, T('L8', 'jarayon') - 0.2, T('L9', 'uchinchi'))),
        ram: win(t, T('L7', 'xotirani'), T('L8', 'ikkinchi')),
        disk: Math.max(win(t, T('L7', 'diskni'), T('L8', 'ikkinchi')), win(t, T('L8', 'fayl') - 0.2, T('L9', 'uchinchi'))),
        nic: win(t, T('L8', 'soket') - 0.2, T('L9', 'uchinchi')),
      };
      // L4 da qurilma nomlari
      const w4 = (w) => win(t, T('L4', w) - 0.1, T('L5', 'ikki'));
      ST.pinOneH.disk = Math.max(ST.pinOneH.disk, w4('diskka'));
      ST.pinOneH.gpu = w4('ekranga');
      ST.pinOneH.nic = Math.max(ST.pinOneH.nic, w4('tarmoqqa'));
      if (t > T('L8', 'jarayon') - 0.4) ST.pinLiftH = { cpu: 96 }; // Tarmoq kartasi yorlig'i bilan to'qnashmasin
      ST.pinA = 1;
      const pa = win(t, s.s + 1.0, T('L4', 'diskka'));
      ST.pinOneA = { brauzer: pa, musiqa: pa, terminal: pa };
    },
    fx(t) {
      // operatsion tizimsiz: har dastur qurilmalarga to'g'ridan-to'g'ri
      const wa = win(t, T('L4', 'diskka') - 0.2, T('L6', 'tartibsizlikni') + 0.2, 0.4, 0.6);
      if (wa > 0) {
        [['disk', T('L4', 'diskka')], ['gpu', T('L4', 'ekranga')], ['nic', T('L4', 'tarmoqqa')]].forEach(([hid, t0], j) => {
          OSA.forEach((id, i) => {
            const pts = arcPts(Ap(id, 4), Hp(hid, 2), 200 + i * 40 + j * 30, 22), k = easeOut(prog(t, t0 + i * 0.12, t0 + 0.7 + i * 0.12));
            if (k <= 0) return;
            withA(wa * 0.55, () => line3(sub(pts, 0, k, 18), APP[id].c, 2));
            if (k >= 1) { const p = along(pts, (t * 0.6 + i * 0.3 + j * 0.17) % 1); orb(p[0], p[1], p[2], 6, APP[id].c, wa); }
          });
        });
      }
      // ikki dastur bir paytda diskka yozadi
      const sa = win(t, T('L5', 'diskka') - 0.3, T('L5', 'xato'), 0.3, 0.4);
      if (sa > 0) ['brauzer', 'terminal'].forEach((id, i) => {
        const pts = arcPts(Ap(id, 4), Hp('disk', 3), 170, 22);
        for (let j = 0; j < 5; j++) { const p = along(pts, (t * 1.1 + j / 5 + i * 0.1) % 1); orb(p[0], p[1], p[2], 7, id === 'brauzer' ? APP.brauzer.c : '#d6dbe1', sa); }
      });
      // brauzer xato qiladi
      const red = win(t, T('L5', 'xato'), T('L5', 'har', 0) + 0.2, 0.3, 0.6);
      if (red > 0) { const a = APP.brauzer; box({ x: a.x, z: a.z, w: a.w + 8, d: a.d + 8, y: UY, h: a.h + 4, c: '#ef5b5b', top: '#ff6b6b', a: red * (0.55 + 0.2 * Math.sin(t * 20)) }); }
      // qurilma modellari buluti
      const mdl = [['brauzer', ['disk: SSD-A', 'disk: NVMe-B', 'tarmoq: Wi-Fi X']], ['musiqa', ['ovoz: karta-1', 'ovoz: karta-2', 'disk: HDD-C']], ['terminal', ['ekran: GPU-1', 'ekran: GPU-2', 'klaviatura: K-3']]];
      mdl.forEach(([id, list], i) => list.forEach((s, j) => {
        const a = win(t, T('L5', 'har', 1) + i * 0.25 + j * 0.3, TS('L6') - 0.3, 0.3, 0.4);
        if (a > 0) late(() => lbl(Ap(id, 6), s, { size: 30, min: 15, max: 20, lift: 70 + j * 56, c: APP[id].c, a }));
      }));
      // 3 vazifa: abstraksiya nurlari
      [['disk', T('L8', 'fayl'), 'fayl', 'doc'], ['cpu', T('L8', 'jarayon'), 'jarayon', 'gear'], ['nic', T('L8', 'soket'), 'soket', 'plug']].forEach(([id, t0, s, ic]) => {
        const a = win(t, t0 - 0.3, T('L9', 'uchinchi') + 0.3, 0.3, 0.6), k = easeOut(prog(t, t0 - 0.3, t0 + 0.35));
        if (a <= 0) return;
        const b = Hp(id, 2), top = [b[0], b[1] + 230 * k, b[2]];
        withA(a, () => { line3([b, top], alpha('#9fe3c4', 0.85), 3); orb(top[0], top[1], top[2], 6, COL.amber, 1); });
        late(() => lbl(top, s, { size: 26, min: 20, max: 30, c: COL.amber, icon: ic, a: a * clamp(k * 2 - 1) }));
      });
      // himoya: shisha qobiqlar
      const sh = win(t, T('L9', 'himoya'), SCN('os').e + 0.4, 0.6, 0.6);
      if (sh > 0) {
        ['brauzer', 'terminal'].forEach((id) => { const a = APP[id]; box({ x: a.x, z: a.z, w: a.w + 70, d: a.d + 70, y: UY, h: a.h + 55, c: '#8fd3ff', top: '#8fd3ff', a: sh * 0.17, edge: alpha('#bfe8ff', 0.9), ew: 2 }); });
        const pts = arcPts(Ap('brauzer', 10), Ap('terminal', 10), 130, 24), t0 = T('L9', 'bir-birining');
        fly(pts, fk(t, t0, t0 + 0.8, 0.05) * 0.8 + (t > t0 + 0.85 ? 0 : 0), '#ff8a80', { r: 8 });
        const hit = along(pts, 0.8);
        if (t > t0 + 0.8) { pulse(hit[0], hit[1], hit[2], 40, '#ff6b6b', prog(t, t0 + 0.8, t0 + 1.6)); withA(win(t, t0 + 0.8, SCN('os').e, 0.2, 0.5), () => icon3('cross', hit[0], hit[1], hit[2], 40, '#ff6b6b', 1, 60)); }
        const la = win(t, T('L9', 'fayllariga'), SCN('os').e + 0.2, 0.4, 0.5);
        ['brauzer', 'terminal'].forEach((id) => withA(la, () => icon3('lock', APP[id].x, APP[id].ty + 75, APP[id].z, 46, '#bfe8ff', 1, 60)));
        late(() => lbl([hit[0], hit[1] + 10, hit[2]], 'ruxsat yo‘q', { size: 22, min: 20, max: 28, lift: 70, c: '#ff8a80', a: win(t, T('L9', 'ruxsatsiz'), SCN('os').e + 0.2, 0.3, 0.5) }));
      }
    },
    ui(t) {
      const frz = win(t, T('L5', 'qotadi'), T('L5', 'har', 0) + 0.2, 0.25, 0.6);
      if (frz > 0) {
        withA(frz, () => { const gr = ctx.createRadialGradient(960, 540, 300, 960, 540, 1100); gr.addColorStop(0, 'rgba(239,91,91,0)'); gr.addColorStop(1, 'rgba(239,91,91,0.5)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1920, 1080); });
        pill(960, 220, 'Butun kompyuter qotdi', { size: 36, c: '#ff8a80', a: frz, weight: 750 });
      }
      const jc = win(t, T('L6', 'uchta'), SCN('os').e + 0.2, 0.5, 0.6);
      if (jc > 0) {
        const x = 1430, y = 60, w = 430, h = 236;
        card(x, y, w, h, { a: jc, name: '3 vazifa' });
        text(x + 26, y + 46, 'Operatsion tizimning 3 vazifasi', { size: 22, weight: 700, color: COL.amber, a: jc });
        const rows = [['Resurslarni taqsimlash', T('L7', 'birinchi'), TS('L8')], ['Apparatni soddalashtirish', T('L8', 'ikkinchi'), TS('L9')], ['Himoya', T('L9', 'uchinchi'), SCN('os').e + 1]];
        rows.forEach(([s, a0, a1], i) => {
          const on = win(t, a0 - 0.1, a1, 0.3, 0.3), yy = y + 100 + i * 52;
          withA(jc, () => { ctx.fillStyle = on > 0.5 ? COL.amber : 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(x + 44, yy - 8, 16, 0, 6.2832); ctx.fill(); });
          text(x + 44, yy, String(i + 1), { size: 20, weight: 800, align: 'center', color: on > 0.5 ? COL.ink : COL.dim, a: jc, near: true });
          text(x + 76, yy, s, { size: 24, weight: on > 0.5 ? 700 : 600, color: on > 0.5 ? COL.text : COL.dim, a: jc });
        });
      }
    },
  };

  // ================= 2. Linux: kernel va distributiv =================
  SC.linux = {
    chip: [2, 'Linux: kernel va distributiv', 'Kompyuter › Linux'],
    state(t) {
      const gk = win(t, T('L10', 'koyrnel'), T('L11', 'koyrnel') + 0.6, 0.5, 0.8);
      for (const k of WD.DORDER) ST.glow[k] = gk * 0.85;
      const e = T('L12', 'tepadan');
      ST.pinA = 1;
      ST.pinOneA = {
        kutub: win(t, T('L11', 'kutubxonalar') + 0.3, e), buyruq: win(t, T('L11', 'buyruqlar') + 0.3, e),
        systemd: win(t, T('L11', 'servislar') + 0.3, e), veb: win(t, T('L11', 'servislar') + 0.55, e), jurnal: win(t, T('L11', 'servislar') + 0.8, e),
        apt: win(t, T('L11', 'ornatuvchi') + 0.3, e),
      };
    },
    fx(t) {
      const a10 = win(t, T('L10', 'koyrnel') + 0.2, T('L11', 'koyrnel'), 0.5, 0.6);
      late(() => lbl(Hp('cpu', 10), 'Linux — bu kernel (yadro)', { size: 42, min: 22, max: 34, lift: 175, c: COL.amber, a: a10, weight: 750 }));
      late(() => lbl(Dp('kirish', 0, 0, 2), 'eng ko‘p huquqli qism', { size: 32, min: 18, max: 26, lift: 70, c: COL.amber, icon: 'key', a: win(t, T('L10', 'huquqli'), T('L11', 'koyrnel'), 0.4, 0.6) }));
      const ready = win(t, T('L11', 'tayyor'), T('L12', 'tepadan'), 0.4, 0.8);
      if (ready > 0) withA(ready * (0.6 + 0.4 * Math.sin(t * 5)), () => rect3(0, 0, 2540, 2540, UY + 0.5, null, alpha('#f2b84b', 0.9), 4));
      // tepadan: uch halqa
      const rings = [['hw', 480, HY + 0.6, '#9fe3c4', T('L12', 'apparat'), 'Apparat', [0, HY + 30, 0]],
        ['k', 1350, KY + 0.6, COL.amber, T('L12', 'koyrnel'), 'Kernel', [0, KY + 31, -450]],
        ['u', 2520, UY + 0.6, '#7fd6c8', T('L12', 'foydalanuvchi'), 'Foydalanuvchi maydoni', [1125, UY + 1, 0]]];
      rings.forEach(([, w, y, c, t0, s, p]) => {
        const a = win(t, t0 - 0.2, SCN('linux').e + 0.3, 0.4, 0.6);
        if (a <= 0) return;
        withA(a, () => rect3(0, 0, w, w, y, null, c, 5));
        late(() => lbl(p, s, { size: 62, min: 22, max: 32, c, a }));
      });
    },
    ui(t) {
      const a = win(t, T('L10', 'bir'), T('L11', 'koyrnel') - 0.2, 0.5, 0.6);
      if (a > 0) { card(60, 790, 470, 112, { a, c: COL.amber, name: '1991' }); text(88, 846, '1991-yil', { size: 40, weight: 800, color: COL.amber, a }); text(88, 884, 'Linus Torvalds yozishni boshlagan', { size: 22, a }); }
      const b = win(t, T('L11', 'distributiv'), T('L12', 'tepadan') - 0.2, 0.5, 0.6);
      if (b > 0) {
        card(460, 780, 1000, 124, { a: b, name: 'distributiv' });
        text(960, 826, 'Distributiv = Linux kernel + qolgan hammasi', { size: 26, weight: 700, align: 'center', a: b });
        const names = [['Debian', T('L11', 'debian'), '#d4475f'], ['Ubuntu', T('L11', 'ubuntu'), '#e9663a'], ['Fedora', T('L11', 'fedora'), '#4a86cf'], ['Arch', T('L11', 'arch'), '#1793d1']];
        names.forEach(([s, t0, c], i) => pill(660 + i * 200, 870, s, { size: 22, c, a: b * win(t, t0 - 0.15, 1e9, 0.3), badge: true }));
      }
    },
  };

  // ================= 3. Ikki rejim va tizim chaqiruvi =================
  const GS = [0, KY + 24, -690];  // janubiy darvoza oldi
  SC.chegara = {
    chip: [3, 'Ikki rejim va tizim chaqiruvi', 'Kompyuter › Kernel chegarasi'],
    state(t) {
      ST.gateGlow = Math.max(win(t, T('L13', 'cheklangan'), SCN('chegara').e, 0.6, 0.6) * 0.6, win(t, T('L14', 'chaqiruvi') - 0.3, T('L14', 'chaqiruvi') + 1.2, 0.3, 0.6), win(t, T('L15', 'eshik') - 0.3, SCN('chegara').e, 0.3, 0.6));
      ST.glow.kirish = win(t, T('L15', 'tekshiradi') - 0.2, T('L15', 'natijani'), 0.3, 0.5);
      ST.hwHi.disk = win(t, T('L15', 'bajaradi'), T('L15', 'dastur'), 0.3, 0.5);
      ST.appHi.terminal = win(t, T('L14', 'dastur') - 0.2, T('L14', 'yuboradi'), 0.3, 0.5) + win(t, T('L15', 'qaytaradi') + 0.6, T('L15', 'dastur') + 0.5, 0.2, 0.5);
    },
    fx(t) {
      const ea = SCN('chegara').e + 0.3;
      late(() => lbl(Dp('kirish', 0, 30, 2), 'Kernel rejimi — to‘liq huquq', { size: 30, min: 20, max: 28, c: COL.amber, a: win(t, T('L13', 'koyrnel') - 0.1, T('L14', 'shuning'), 0.4, 0.5) }));
      late(() => lbl([0, UY + 1, -800], 'Foydalanuvchi rejimi — cheklangan', { size: 30, min: 20, max: 28, c: '#7fd6c8', a: win(t, T('L13', 'oddiy') - 0.1, T('L14', 'shuning'), 0.4, 0.5) }));
      // kernel apparatga to'g'ridan-to'g'ri tegadi
      const ka = win(t, T('L13', 'apparatga') - 0.1, T('L14', 'shuning'), 0.4, 0.5);
      if (ka > 0) ['cpu', 'disk'].forEach((id, i) => { const pts = arcPts(Dp('kirish', 0, 40, 2), Hp(id, 2), 120, 18); withA(ka * 0.7, () => line3(pts, COL.amber, 2.5)); const p = along(pts, (t * 0.8 + i * 0.5) % 1); orb(p[0], p[1], p[2], 6, COL.amber, ka); });
      // to'g'ridan-to'g'ri diskka urinish — devorda to'xtaydi
      const t14 = T('L14', 'diskka');
      const dPts = [Ap('terminal', 6), [304, KY + 30, -660]];
      fly(dPts, fk(t, t14 - 0.9, t14 + 0.5, 0.05), '#ff8a80', { r: 8 });
      if (t > t14 + 0.5) {
        pulse(304, KY + 30, -664, 50, '#ff6b6b', prog(t, t14 + 0.5, t14 + 1.4));
        withA(win(t, t14 + 0.5, T('L14', 'koyrnelga'), 0.15, 0.4), () => icon3('cross', 304, KY + 34, -664, 46, '#ff6b6b', 1, 64));
      }
      late(() => lbl([304, KY + 40, -664], 'to‘g‘ridan-to‘g‘ri — mumkin emas', { size: 30, min: 18, max: 24, lift: 70, c: '#ff8a80', a: win(t, T('L14', 'bormaydi') - 0.2, T('L14', 'chaqiruvi') - 0.2, 0.3, 0.4) }));
      // so'rov darvoza orqali
      const rPts = via(Ap('terminal', 4), [360, UY + 30, -800], [120, UY + 30, -760], [0, UY + 30, -740], GS);
      fly(rPts, fk(t, T('L14', 'koyrnelga'), T('L14', 'chaqiruvi'), 0.6), COL.amber, { r: 8, label: 'so‘rov' });
      late(() => lbl(GS, 'tizim chaqiruvi', { size: 30, min: 20, max: 28, lift: 80, c: COL.amber, a: win(t, T('L14', 'chaqiruvi'), T('L15', 'masalan') + 0.2, 0.3, 0.4) }));
      // open / read / write
      [['open()', T('L15', 'oupen')], ['read()', T('L15', 'rid')], ['write()', T('L15', 'rayt')]].forEach(([s, t0], i) => {
        const pts = via(Ap('terminal', 10), [200, UY + 60, -820], [0, UY + 40, -740], GS);
        const k = prog(t, t0 - 0.2, t0 + 0.8);
        const a = win(t, t0 - 0.2, T('L15', 'tekshiradi') - 0.1, 0.2, 0.3);
        if (a <= 0) return;
        const p = along(pts, k);
        late(() => lbl(p, s, { size: 26, min: 20, max: 30, mono: true, lift: k < 1 ? 30 : 70 + i * 68, c: COL.amber, skip: k < 1, a }));
      });
      const ck = win(t, T('L15', 'tekshiradi') - 0.1, T('L15', 'ishni') + 0.4, 0.2, 0.3);
      if (ck > 0) { icon3('check', GS[0], GS[1] + 30, GS[2], 50, COL.green, ck, 70); late(() => lbl(GS, 'kernel tekshiradi', { size: 30, min: 20, max: 26, lift: 110, c: COL.green, a: ck })); }
      const wPts = via(GS, [0, KY + 40, -450], [120, KY + 50, -200], Hp('disk', 4));
      fly(wPts, fk(t, T('L15', 'ishni'), T('L15', 'natijani'), 0.1), COL.amber, { r: 8 });
      fly([...wPts].reverse().concat([[0, UY + 30, -740], [200, UY + 40, -820], Ap('terminal', 6)]), fk(t, T('L15', 'natijani'), T('L15', 'dastur') - 0.2, 0.2), COL.green, { r: 8, label: 'natija' });
      const ga = win(t, T('L15', 'eshik') - 0.2, ea, 0.3, 0.5);
      if (ga > 0) { for (let i = 0; i < 3; i++) pulse(GS[0], KY + 2, GS[2] + 22, 120, COL.amber, ((t - T('L15', 'eshik')) * 0.7 + i / 3) % 1, 3); late(() => lbl(GS, 'dastur ↔ apparat orasidagi eshik', { size: 30, min: 20, max: 28, lift: 80, c: COL.amber, a: ga })); }
    },
    ui(t) {
      const a = win(t, T('L15', 'masalan'), T('L15', 'eshik') - 0.3, 0.5, 0.5);
      if (a <= 0) return;
      const x = 1400, y = 160, w = 460, h = 250;
      card(x, y, w, h, { a, c: COL.amber, name: 'syscall' });
      text(x + 26, y + 46, 'Tizim chaqiruvlari', { size: 24, weight: 700, color: COL.amber, a });
      [['open', 'faylni och', T('L15', 'oupen')], ['read', 'o‘qi', T('L15', 'rid')], ['write', 'yoz', T('L15', 'rayt')]].forEach(([c, s, t0], i) => {
        const r = a * win(t, t0 - 0.1, 1e9, 0.3), yy = y + 106 + i * 54;
        text(x + 26, yy, c, { size: 26, mono: true, weight: 700, color: '#ffe2a8', a: r });
        text(x + 150, yy, '— ' + s, { size: 24, a: r });
      });
    },
  };

  // ================= 4. Kernel xaritasi =================
  const KSAY = [['jarayon', 'jarayonlar'], ['navbat', 'rejalashtiruvchi'], ['xotira', 'xotira'], ['fayl', 'fayl'], ['drayver', 'drayverlari'], ['tarmoq', 'tarmoq'], ['huquq', 'xavfsizlik']];
  const KPAIRS = [['jarayon', 'navbat'], ['navbat', 'xotira'], ['xotira', 'fayl'], ['fayl', 'huquq'], ['huquq', 'drayver'], ['drayver', 'tarmoq'], ['tarmoq', 'kirish'], ['kirish', 'jarayon'], ['jarayon', 'xotira'], ['fayl', 'drayver'], ['kirish', 'fayl']];
  SC.kernel = {
    chip: [4, 'Kernel xaritasi', 'Kompyuter › Kernel'],
    state(t) {
      const s = SCN('kernel'), e = s.e - 0.2;
      ST.pinD = 1; ST.pinOne = { kirish: win(t, s.s + 0.5, e) };
      KSAY.forEach(([id, w]) => { const t0 = T('L16', w); ST.pinOne[id] = win(t, t0 - 0.1, e); ST.glow[id] = clamp(1 - Math.abs(t - t0 - 0.3) / 0.9); });
    },
    fx(t) {
      KPAIRS.forEach(([a, b], i) => {
        const al = win(t, T('L17', 'boshqalari') + i * 0.1, SCN('kernel').e + 0.4, 0.4, 0.6);
        if (al <= 0) return;
        const pts = arcPts(Dp(a, 0, 0, 2), Dp(b, 0, 0, 2), 110 + (i % 3) * 30, 20);
        withA(al * 0.45, () => line3(pts, '#ffffff', 1.6));
        const p = along(pts, (t * 0.5 + i * 0.13) % 1); orb(p[0], p[1], p[2], 6, D[a].c, al);
      });
    },
  };

  // ================= 5. Jarayonlar =================
  const PR = [{ row: [-80, -20], tree: [-110, 30], pid: 2101 }, { row: [10, -20], tree: [0, 30], pid: 2102 }, { row: [100, -20], tree: [110, 30], pid: 2103 }];
  function procBlock(list, d, ty, u, v, k, c, name, o = {}) {
    if (k <= 0.01) return;
    const x = d.x + u, z = d.z + v;
    list.push({ x, z, y: ty, h: 40, draw() {
      if (o.slab) box({ x, z, w: 74, d: 74, y: ty, h: 5, c: '#5fb7e5', top: '#78c6ef', a: o.slab });
      box({ x, z, w: 56, d: 56, y: ty + 5, h: 34 * back(k), c, a: clamp(k * 2) * (o.a ?? 1), edge: o.hi ? alpha('#ffffff', 0.9) : undefined, ew: o.hi ? 3 : undefined });
      if (k > 0.6) tag(x, ty + 5 + 34 * back(k) + 0.5, z, name, { size: 9, min: 15, max: 22, plain: true, color: '#1b222b', weight: 750, a: clamp(k * 2 - 1) * (o.a ?? 1) });
    } });
    if (o.pid) late(() => lbl([x, ty + 40, z], o.pid, { size: 10, min: 17, max: 24, lift: 44, c, a: o.pidA ?? 1 }));
  }
  function hookJarayon(d, t, ty) {
    const s = SCN('jarayon'), A = win(t, s.s - 1.4, s.e + 0.5, 0.9, 0.9);
    if (A <= 0) return;
    const L = (u, v, yy = 0) => [d.x + u, ty + yy, d.z + v];
    const tTree = T('L21', 'shu'), kT = ease(prog(t, tTree + 0.2, tTree + 2.2));
    const CO = '#ef8354', GR = '#7bc47f';
    withA(A, () => {
      const items = [];
      // disk va dastur fayli
      const dA = win(t, T('L18', 'dastur', 1) - 0.5, tTree + 0.5, 0.5, 0.6);
      if (dA > 0) items.push({ x: d.x - 120, z: d.z + 105, y: ty, h: 8, draw() {
        box({ x: d.x - 120, z: d.z + 105, w: 104, d: 72, y: ty, h: 8, c: '#3a4554', top: '#2b3440', a: dA });
        withA(dA, () => icon3('doc', d.x - 120, ty + 26, d.z + 105, 36, '#e8eef5', 1, 80));
      } });
      late(() => lbl(L(-120, 105, 30), 'dastur = diskdagi fayl', { lift: 56, c: '#e8eef5', a: A * win(t, T('L18', 'dastur', 1), T('L18', 'ishga', 1) + 0.6, 0.3, 0.5) }));
      late(() => lbl(L(40, 120, 2), 'jarayon = ishga tushgan dastur', { c: CO, a: A * win(t, T('L18', 'jarayon'), T('L18', 'dastur', 1) - 0.1, 0.3, 0.4) }));
      // fayldan jarayonga uchadigan ikonlar
      const starts = [T('L18', 'tushirsangiz'), T('L19', 'terminal'), T('L19', 'oynasi')];
      PR.forEach((p, i) => {
        const t0 = starts[i], k = prog(t, t0 - 0.55, t0 + 0.05);
        if (k > 0 && k < 1) { const q = along(arcPts(L(-120, 105, 26), L(p.row[0], p.row[1], 40), 60, 12), ease(k)); icon3('doc', q[0], q[1], q[2], 30, '#e8eef5', A, 70); }
      });
      // uch jarayon
      PR.forEach((p, i) => {
        const t0 = starts[i], k = prog(t, t0, t0 + 0.7);
        const u = lerp(p.row[0], p.tree[0], kT), v = lerp(p.row[1], p.tree[1], kT);
        const slab = i === 0 ? rise(t, T('L18', 'xotira'), 0.5) : rise(t, t0, 0.5);
        const pidT = i === 0 ? T('L18', 'raqam') : t0 + 0.5;
        const ota = i === 0 && t > T('L20', 'ota') && t < tTree + 0.5;
        procBlock(items, d, ty, u, v, k, CO, 'terminal', { slab, pid: (ota ? 'ota · ' : '') + 'PID ' + p.pid, pidA: A * rise(t, pidT, 0.4), hi: ota });
      });
      // fork → exec
      const tf = T('L20', 'fork'), te = T('L20', 'egzek');
      if (t > tf) {
        const ks = ease(prog(t, tf + 0.2, tf + 1.3)), kx = prog(t, te, te + 0.8);
        const u = lerp(lerp(-80, -80, ks), -110, kT), v = lerp(lerp(-20, -125, ks), -90, kT);
        procBlock(items, d, ty, u, v, 1, mix(CO, GR, kx), t > T('L20', 'ichiga') ? 'bash' : 'terminal', { slab: ks, a: 0.45 + 0.55 * ks, pid: 'PID 2104', pidA: A * rise(t, tf + 1.3, 0.4) });
        late(() => lbl(L(60, -125, 4), 'fork() — o‘zidan nusxa', { c: CO, mono: false, a: A * win(t, tf, te - 0.1, 0.3, 0.3) }));
        late(() => lbl(L(60, -125, 4), 'exec() — yangi dastur yuklandi', { c: GR, a: A * win(t, te, tTree + 0.2, 0.3, 0.4) }));
      }
      // daraxt
      const tr = rise(t, T('L21', 'daraxtga') - 0.2, 0.7);
      if (tr > 0) {
        procBlock(items, d, ty, 0, 125, tr, '#e7e2d6', 'systemd', { slab: 0, pid: t < T('L21', 'pi-ay-di') ? 'ildiz' : 'PID 1 · systemd', pidA: A * rise(t, T('L21', 'ildizi'), 0.4), hi: win(t, T('L21', 'ildizi'), tTree + 6, 0.2, 0.5) > 0.5 && Math.sin(t * 6) > 0 });
        const ke = prog(t, T('L21', 'daraxtga'), T('L21', 'daraxtga') + 1.0);
        const edges = [[[0, 125], [-110, 30]], [[0, 125], [0, 30]], [[0, 125], [110, 30]], [[-110, 30], [-110, -90]]];
        withA(ke > 0 ? 1 : 0, () => edges.forEach(([a, b]) => line3(sub([L(a[0], a[1], 1), L(b[0], b[1], 1)], 0, ke, 4), alpha('#ffffff', 0.75), 3)));
      }
      drawSorted(items);
    });
  }
  SC.jarayon = {
    chip: [5, 'Jarayonlar', 'Kernel › Jarayonlar'],
    state(t) {
      const s = SCN('jarayon');
      ST.focus.jarayon = win(t, s.s - 2.0, s.e + 1.2, 1.4, 1.2);
      ST.hook.jarayon = hookJarayon;
    },
  };

  // ================= 6. Rejalashtiruvchi =================
  const QC = ['#ef8354', '#5b8fd6', '#d27aa0', '#6fb37f', '#b9a27c', '#8d7bb8', '#c98f5a', '#5fa8a0', '#e8687a', '#7c8fb0'];
  const CORE = (r) => [-120 + r * 80, 150];
  const QSLOT = (j) => [-125 + j * 50, -70];
  function phase(t) {
    const t0 = T('L22', 'navbat'), tf = T('L23', 'shunchalik'), tf2 = TS('L24') - 0.4, slow = 1.3, fast = 0.26;
    if (t < t0) return 0;
    if (t < tf) return (t - t0) / slow;
    const p1 = (tf - t0) / slow;
    if (t < tf2) return p1 + (t - tf) / fast;
    return p1 + (tf2 - tf) / fast + (t - tf2) / slow;
  }
  const cubeAt = (i, n) => { const r = ((i - 4 * n) % 10 + 10) % 10; return r < 4 ? CORE(r) : QSLOT(r - 4); };
  function hookNavbat(d, t, ty) {
    const s = SCN('navbat'), A = win(t, s.s - 1.4, s.e + 0.5, 0.9, 0.9);
    if (A <= 0) return;
    const L = (u, v, yy = 0) => [d.x + u, ty + yy, d.z + v];
    const ph = phase(t), n = Math.floor(ph), f = ph - n, m = ease(clamp((f - 0.6) / 0.4));
    withA(A, () => {
      // yadrolar
      for (let r = 0; r < 4; r++) {
        const [u, v] = CORE(r);
        box({ x: d.x + u, z: d.z + v, w: 64, d: 64, y: ty, h: 5, c: '#8a6a1f', top: '#5d4a1c', edge: alpha(COL.amber, 0.8), ew: 2 });
        if (t > T('L22', 'navbat') && t < s.e) withA(0.9, () => ring3(d.x + u, d.z + v, 40, ty + 1, COL.amber, 4, 40, -Math.PI / 2, -Math.PI / 2 + 6.2832 * f));
      }
      // holat javoni va kutish zonasi
      const shA = win(t, T('L23', 'holati') - 0.6, s.e + 0.4, 0.4, 0.5);
      if (shA > 0) rect3(d.x - 130, d.z + 45, 92, 62, ty + 0.5, alpha('#3a4554', shA), alpha('#ffffff', 0.4 * shA), 2);
      const zA = win(t, TS('L24') - 0.4, s.e + 0.4, 0.4, 0.5);
      if (zA > 0) rect3(d.x + 130, d.z + 45, 92, 62, ty + 0.5, alpha('#24324a', zA), alpha('#8fb8ff', 0.6 * zA), 2);
      // kublar
      const items = [];
      const appear = (i) => rise(t, T('L22', 'jarayonlar') + i * 0.08, 0.5);
      for (let i = 0; i < 10; i++) {
        const a = cubeAt(i, n), b = cubeAt(i, n + 1), moved = a[0] !== b[0] || a[1] !== b[1];
        const u = lerp(a[0], b[0], m), v = lerp(a[1], b[1], m), hop = moved ? Math.sin(Math.PI * m) * 34 : 0, k = appear(i);
        if (k <= 0) continue;
        items.push({ x: d.x + u, z: d.z + v, y: ty + hop, h: 30, c: QC[i], w: 36 * back(k), d: 36 * back(k), a: clamp(k * 2) });
      }
      // uxlovchi jarayon
      const t24 = TS('L24'), tz = T('L24', 'uxlaydi'), tw = T('L24', 'uygotadi');
      const sp = win(t, t24, s.e + 0.4, 0.4, 0.5);
      if (sp > 0) {
        const kz = ease(prog(t, tz - 0.3, tz + 0.5)), kw = ease(prog(t, tw, tw + 0.8));
        const u = lerp(lerp(165, 130, kz), 165, kw), v = lerp(lerp(-130, 45, kz), -130, kw);
        const dim = kz * (1 - kw);
        items.push({ x: d.x + u, z: d.z + v, y: ty, h: 30, w: 36, d: 36, c: mix('#5aa9f0', '#2b3a52', dim * 0.7), a: sp, edge: alpha('#bfe0ff', 0.9), ew: 2 });
        if (dim > 0.3) late(() => icon3('zzz', d.x + u, ty + 60 + Math.sin(t * 3) * 4, d.z + v, 40, '#bfe0ff', A * dim, 60));
        const kk = prog(t, T('L24', 'javob', 1) - 0.2, tw);
        if (kk > 0 && kk < 1) { const p = along(arcPts(L(250, 60, 30), L(130, 45, 40), 50, 10), kk); orb(p[0], p[1], p[2], 7, '#bfe0ff', A); }
      }
      drawSorted(items);
      // holat kartalari: yadro 1 dan javonga
      if (t > T('L23', 'vaqt') && t < T('L23', 'shunchalik')) {
        const kc = clamp((f - 0.55) / 0.45);
        if (kc > 0 && kc < 1) { const p = along(arcPts(L(-120, 150, 40), L(-130, 45, 8), 60, 12), ease(kc)); box({ x: p[0], z: p[2], w: 26, d: 18, y: p[1], h: 3, c: '#e8eef5', a: 0.95 }); }
      }
      // yorliqlar
      late(() => lbl(L(0, 205, 2), 'protsessor yadrolari', { c: COL.amber, a: A * win(t, T('L22', 'protsessor') - 0.1, s.e, 0.4, 0.5) }));
      late(() => lbl(L(0, -120, 2), 'navbat', { c: '#e8eef5', a: A * win(t, T('L22', 'jarayonlar'), s.e, 0.4, 0.5) }));
      late(() => lbl(L(0, 60, 2), 'har biriga — millisekundlar', { c: COL.amber, a: A * win(t, T('L22', 'millisekundlar') - 0.2, T('L23', 'vaqt') + 0.6, 0.3, 0.4) }));
      late(() => lbl(L(-130, 45, 2), 'saqlangan holat', { size: 8, c: '#e8eef5', lift: 44, a: A * win(t, T('L23', 'holati') - 0.3, T('L23', 'bu') + 0.5, 0.3, 0.4) }));
      late(() => lbl(L(0, 60, 2), 'juda tez almashadi → «bir vaqtda»', { c: COL.amber, a: A * win(t, T('L23', 'tezki'), TS('L24') - 0.2, 0.3, 0.4) }));
      late(() => lbl(L(130, 45, 2), 'kutmoqda (uxlaydi)', { size: 8, c: '#bfe0ff', lift: 50, a: A * win(t, T('L24', 'uxlaydi'), tw - 0.1, 0.3, 0.3) }));
      late(() => lbl(L(165, -130, 2), 'uyg‘ondi → navbatga', { size: 8, c: '#bfe0ff', lift: 50, a: A * win(t, tw + 0.8, s.e + 0.2, 0.3, 0.4) }));
    });
  }
  SC.navbat = {
    chip: [6, 'Rejalashtiruvchi', 'Kernel › Rejalashtiruvchi'],
    state(t) { const s = SCN('navbat'); ST.focus.navbat = win(t, s.s - 1.6, s.e + 1.2, 1.2, 1.2); ST.hook.navbat = hookNavbat; },
  };

  // ================= 7. Virtual xotira =================
  const RAMF = (f) => [-139.5 + (f % 10) * 31, 120 + Math.floor(f / 10) * 32];
  const VP = (i, row) => [-153 + i * 28, row === 'A' ? 40 : -20];
  const MAPA = [7, 2, 13, 5], MAPB = [10, 16, 3], SWAPF = [4, 11, 18];
  const PT = [-90, -120], MMU = [60, -125], SWP = [140, -125];
  function hookXotira(d, t, ty) {
    const s = SCN('xotira'), A = win(t, s.s - 1.4, s.e + 0.5, 0.9, 0.9);
    if (A <= 0) return;
    const L = (u, v, yy = 0) => [d.x + u, ty + yy, d.z + v];
    const CA = '#ef8354', CB = '#f2c14e';
    const tA = T('L25', 'jarayon'), tB = T('L25', 'toza'), tSp = T('L26', 'sahifalarga'), tFly = T('L26', 'haqiqiy') - 0.4;
    const kSp = ease(prog(t, tSp, tSp + 0.8));
    const tFill = T('L29', 'tolib'), tKam = T('L29', 'kam'), tSw = T('L29', 'svop');
    withA(A, () => {
      // RAM ramkalari
      const owner = {};
      MAPA.forEach((f, i) => { if (t > tFly + i * 0.25 + 0.9) owner[f] = CA; });
      MAPB.forEach((f, i) => { if (t > tFly + 0.5 + i * 0.25 + 0.9) owner[f] = CB; });
      for (let f = 0; f < 20; f++) {
        const [u, v] = RAMF(f);
        let c = owner[f] ? owner[f] : null, aa = 1;
        if (!c && t > tFill + (f % 7) * 0.12) c = '#7c8fb0';
        if (SWAPF.includes(f) && t > tKam) aa = 0.35 + 0.35 * Math.sin(t * 8);
        if (SWAPF.includes(f) && t > tSw + 0.2 + SWAPF.indexOf(f) * 0.25) c = null;
        rect3(d.x + u, d.z + v, 26, 26, ty + 0.5, c ? alpha(c, aa) : 'rgba(255,255,255,0.07)', alpha('#9fd3f5', 0.55), 1.5);
      }
      // virtual tasmalar
      [['A', CA, tA, MAPA], ['B', CB, tB, MAPB]].forEach(([row, c, t0, map]) => {
        const k = rise(t, t0, 0.6);
        if (k <= 0) return;
        for (let i = 0; i < 8; i++) {
          const [u, v] = VP(i, row), w = lerp(28.5, 24, kSp);
          const used = i < map.length, landed = used && t > tFly + (row === 'B' ? 0.5 : 0) + i * 0.25;
          const fill = kSp < 1 ? alpha(c, 0.75) : used ? alpha(c, landed ? 0.45 : 0.85) : alpha(c, 0.18);
          rect3(d.x + u, d.z + v, w * k, 24, ty + 0.5, fill, alpha(c, 0.9), 1.5);
        }
        // sahifalar RAM ga uchadi
        map.forEach((f, i) => {
          const t1 = tFly + (row === 'B' ? 0.5 : 0) + i * 0.25, kk = prog(t, t1, t1 + 0.9);
          if (kk <= 0 || kk >= 1) return;
          const [u0, v0] = VP(i, row), [u1, v1] = RAMF(f), p = along(arcPts(L(u0, v0, 2), L(u1, v1, 2), 70, 14), ease(kk));
          box({ x: p[0], z: p[2], w: 24, d: 24, y: p[1], h: 4, c, a: 0.95 });
        });
      });
      // sahifa jadvali, MMU, swap
      const items = [];
      const kt = rise(t, T('L27', 'sahifa', 1) - 0.2, 0.7);
      if (kt > 0) items.push({ x: d.x + PT[0], z: d.z + PT[1], y: ty, h: 18, draw() {
        box({ x: d.x + PT[0], z: d.z + PT[1], w: 124, d: 84, y: ty, h: 18 * back(kt), c: '#e8eef5', top: '#f4f7fa', a: clamp(kt * 2) });
        const hl = win(t, T('L27', 'shu', 0) - 0.3, T('L27', 'tarjima') + 0.9, 0.2, 0.3);
        if (hl > 0) withA(hl, () => rect3(d.x + PT[0], d.z + PT[1] - 14, 116, 11, ty + 18.5, alpha(COL.amber, 0.7)));
      } });
      const km = rise(t, T('L27', 'em-em-yu') - 0.2, 0.6);
      if (km > 0) items.push({ x: d.x + MMU[0], z: d.z + MMU[1], y: ty, h: 14, draw() {
        box({ x: d.x + MMU[0], z: d.z + MMU[1], w: 62, d: 50, y: ty, h: 14 * back(km), c: '#4a5a6e', top: '#2f3b4a', a: clamp(km * 2), edge: alpha('#9fd3f5', 0.8), ew: 2 });
        icon3('chip', d.x + MMU[0], ty + 15, d.z + MMU[1], 34, '#9fd3f5', clamp(km * 2), 60);
      } });
      const ks = rise(t, tKam + 0.6, 0.6);
      if (ks > 0) items.push({ x: d.x + SWP[0], z: d.z + SWP[1], y: ty, h: 10, c: '#7d8a99', w: 62, d: 50, a: ks });
      drawSorted(items);
      // jadval qatorlari (yaqin kamerada o'qiladi)
      const rowsA = win(t, T('L27', 'sahifa', 1) + 0.4, T('L27', 'protsessor') + 0.3, 0.4, 0.4);
      if (rowsA > 0) late(() => {
        const y = ty + 19;
        lbl([d.x + PT[0], y, d.z + PT[1] + 28], 'sahifa → ramka', { size: 8, min: 14, max: 30, plain: true, color: '#516070', a: A * rowsA });
        ['0 → 7', '1 → 2', '2 → 13', '3 → 5'].forEach((r, i) => lbl([d.x + PT[0], y, d.z + PT[1] + 12 - i * 14], r, { size: 9, min: 14, max: 32, plain: true, mono: true, color: '#1b222b', a: A * rowsA }));
      });
      // manzil tarjimasi: A[2] → MMU → jadval → ramka 13
      const t27 = T('L27', 'har');
      const aPts = via(L(VP(2, 'A')[0], 40, 4), L(MMU[0], MMU[1], 30), L(PT[0], PT[1], 34), L(RAMF(13)[0], RAMF(13)[1], 6));
      fly(aPts, fk(t, t27, T('L27', 'tarjima') + 0.4, 0.1), CA, { r: 8, label: 'A: sahifa 2' });
      const f13 = RAMF(13);
      if (t > T('L27', 'tarjima') + 0.4) pulse(d.x + f13[0], ty + 1, d.z + f13[1], 30, CA, prog(t, T('L27', 'tarjima') + 0.4, T('L27', 'tarjima') + 1.3));
      late(() => lbl(L(f13[0], f13[1], 4), 'ramka 13', { size: 8, lift: 40, c: CA, a: A * win(t, T('L27', 'tarjima') + 0.4, TS('L28') + 0.6, 0.3, 0.4) }));
      // izolyatsiya: B begona ramkaga urinadi
      const t28 = T('L28', 'bir');
      const bPts = [L(VP(1, 'B')[0], -20, 4), L(f13[0], f13[1], 4)];
      const kb = t > T('L28', 'begona') + 1.6 ? 2 : Math.min(0.5, prog(t, t28, T('L28', 'boshqasining') + 0.6) * 0.5);
      fly(bPts.map((p, i) => p), kb > 1 ? 2 : kb, CB, { r: 8 });
      const hitB = along(arcPts(bPts[0], bPts[1], 0, 2), 0.5);
      if (t > T('L28', 'olmaydi') - 0.2 && t < T('L28', 'begona') + 1.6) icon3('cross', hitB[0], hitB[1] + 6, hitB[2], 34, '#ff6b6b', A * win(t, T('L28', 'olmaydi') - 0.2, T('L28', 'begona') + 1.6, 0.2, 0.4), 60);
      late(() => lbl(hitB, 'B jadvalida bu sahifa yo‘q', { lift: 46, c: '#ff8a80', a: A * win(t, T('L28', 'begona') - 0.2, TS('L29') - 0.1, 0.3, 0.4) }));
      // swap
      SWAPF.forEach((f, i) => {
        const t1 = tSw + 0.2 + i * 0.25, kk = prog(t, t1 - 0.1, t1 + 0.8);
        if (kk <= 0 || kk >= 1) return;
        const [u, v] = RAMF(f), p = along(arcPts(L(u, v, 2), L(SWP[0], SWP[1], 12), 80, 14), ease(kk));
        box({ x: p[0], z: p[2], w: 24, d: 24, y: p[1], h: 4, c: '#7c8fb0', a: 0.95 });
      });
      // yorliqlar
      late(() => lbl(L(0, 168, 2), 'haqiqiy xotira (RAM)', { lift: 34, c: '#9fd3f5', a: A * win(t, s.s + 0.6, s.e, 0.4, 0.5) }));
      late(() => lbl(L(115, 40, 2), 'A jarayoni', { c: CA, a: A * rise(t, tA + 0.3, 0.4) * win(t, 0, s.e, 0, 0.5) }));
      late(() => lbl(L(115, -20, 2), 'B jarayoni', { c: CB, a: A * rise(t, tB + 0.3, 0.4) * win(t, 0, s.e, 0, 0.5) }));
      late(() => lbl(L(-55, 10, 2), t < T('L25', 'bu') ? 'har biri: «butun xotira meniki»' : 'bu — virtual xotira', { c: '#e8eef5', a: A * win(t, T('L25', 'yagona') - 0.3, tSp - 0.2, 0.3, 0.4) }));
      late(() => lbl(L(VP(0, 'A')[0] + 14, 40, 4), '1 sahifa = 4 KB (ko‘p kompyuterlarda)', { lift: 46, c: '#e8eef5', a: A * win(t, T('L26', 'tort') - 0.3, tFly + 0.2, 0.3, 0.4) }));
      late(() => lbl(L(PT[0], PT[1], 20), 'sahifa jadvali', { lift: 40, c: '#e8eef5', a: A * win(t, T('L27', 'protsessor') - 0.2, s.e, 0.4, 0.5) }));
      late(() => lbl(L(MMU[0], MMU[1], 16), 'MMU — manzil tarjimoni', { lift: 76, c: '#9fd3f5', a: A * win(t, T('L27', 'em-em-yu'), TS('L28') + 0.5, 0.3, 0.4) }));
      late(() => lbl(L(0, 88, 2), 'xotira to‘ldi', { lift: 0, c: '#e8eef5', a: A * win(t, tFill, tKam + 0.4, 0.3, 0.4) }));
      late(() => lbl(L(RAMF(11)[0], RAMF(11)[1], 2), 'kam ishlatilgan', { lift: 84, c: '#e8eef5', a: A * win(t, tKam + 0.2, tSw, 0.3, 0.3) }));
      late(() => lbl(L(SWP[0], SWP[1], 10), 'swap (diskda)', { lift: 44, c: '#e8eef5', a: A * win(t, tSw, s.e, 0.3, 0.5) }));
    });
  }
  SC.xotira = {
    chip: [7, 'Virtual xotira', 'Kernel › Xotira'],
    crumbs(t) { return t > T('L27', 'sahifa', 1) - 0.3 && t < T('L27', 'protsessor') ? 'Kernel › Xotira › Sahifa jadvali' : 'Kernel › Xotira'; },
    state(t) { const s = SCN('xotira'); ST.focus.xotira = win(t, s.s - 1.6, s.e + 1.2, 1.2, 1.2); ST.hook.xotira = hookXotira; },
  };

  // ================= 8. Fayl tizimi =================
  const KIDS = [['bin', -180], ['etc', -108], ['home', -36], ['dev', 36], ['proc', 108], ['mnt', 180]];
  function node(items, d, ty, u, v, k, name, o = {}) {
    if (k <= 0.01) return;
    const x = d.x + u, z = d.z + v, w = o.w ?? 58;
    items.push({ x, z, y: ty, h: 12, draw() {
      box({ x, z, w: w * back(k), d: 30, y: ty, h: o.h ?? 10, c: o.c ?? '#bfe6c1', top: o.top, a: clamp(k * 2), edge: o.hi ? alpha('#ffffff', 0.95) : undefined, ew: o.hi ? 3 : undefined });
      if (k > 0.6) tag(x, ty + (o.h ?? 10) + 0.5, z, name, { size: o.fs ?? 10, min: 15, max: 24, plain: true, color: '#14301a', weight: 800, mono: true, a: clamp(k * 2 - 1) });
    } });
  }
  function hookFayl(d, t, ty) {
    const s = SCN('fayl'), A = win(t, s.s - 1.4, s.e + 0.5, 0.9, 0.9);
    if (A <= 0) return;
    const L = (u, v, yy = 0) => [d.x + u, ty + yy, d.z + v];
    const t31 = TS('L31'), t33 = TS('L33'), t34 = TS('L34');
    // daraxt ko'rinishi: L30 to'liq, L31–L33 xira/yo'q, L34 qaytadi
    const treeA = Math.max(win(t, 0, t31 + 0.2, 0, 0.6) * 1, win(t, t31, t33, 0.6, 0.6) * 0.18, win(t, t34 - 0.4, 1e9, 0.7) * 1);
    withA(A, () => {
      const items = E.bag();
      if (treeA > 0.01) withA(treeA, () => {
        const kr = rise(t, T('L30', 'hamma') - 0.1, 0.6);
        node(items, d, ty, 0, 120, kr, '/', { w: 54, h: 16, c: '#7bc47f', top: '#9ad89d', fs: 13, hi: win(t, T('L30', 'slesh'), T('L30', 'disk'), 0.2, 0.4) > 0.5 });
        KIDS.forEach(([n, u], i) => {
          const k = rise(t, T('L30', 'bitta') + i * 0.14, 0.5);
          const hi = (n === 'dev' && t > T('L34', 'qurilmalar') - 0.2) || (n === 'proc' && t > T('L34', 'prok') - 0.2) || (n === 'mnt' && t > T('L30', 'shoxiga') && t < t31);
          node(items, d, ty, u, 30, k, n, { hi });
          if (k > 0) withA(k, () => line3([L(0, 104, 1), L(u, 46, 1)], alpha('#ffffff', 0.55), 2));
        });
        // disk va fleshka
        const kd = win(t, T('L30', 'disk') - 0.1, t31 + 0.2, 0.4, 0.5);
        if (kd > 0) { items.push({ x: d.x - 120, z: d.z + 125, y: ty, h: 14, c: '#7d8a99', w: 64, d: 40, a: kd }); withA(kd, () => line3([L(-88, 125, 2), L(-28, 122, 2)], alpha('#ffffff', 0.7), 2.5)); }
        const tfl = T('L30', 'fleshka'), kf = ease(prog(t, tfl - 0.2, tfl + 1.4)), fa = win(t, tfl - 0.2, t31 + 0.2, 0.3, 0.5);
        if (fa > 0) {
          const p = [lerp(320, 180, kf), lerp(70, 0, kf), -60];
          items.push({ x: d.x + p[0], z: d.z + p[2], y: ty + p[1], h: 10, c: '#5aa9f0', w: 46, d: 26, a: fa });
          if (kf > 0.95) withA(fa, () => line3([L(180, -46, 2), L(180, 14, 2)], alpha('#5aa9f0', 0.9), 3));
        }
        // /dev va /proc bolalari
        const devK = [['sda', -40], ['tty', -90], ['null', -140]], procK = [['cpuinfo', -40], ['meminfo', -90]];
        devK.forEach(([n, v], i) => { const k = rise(t, T('L34', 'dev') + i * 0.15, 0.5); if (k > 0) { node(items, d, ty, 0, v, k, n, { w: 66, c: '#c9b8ef' }); withA(k, () => line3([L(36, 14, 1), L(36, v + 15, 1), L(33, v + 15, 1)], alpha('#c9b8ef', 0.8), 2)); } });
        procK.forEach(([n, v], i) => { const k = rise(t, T('L34', 'prok') + i * 0.15, 0.5); if (k > 0) { node(items, d, ty, 160, v, k, n, { w: 84, c: '#f2d38a' }); withA(k, () => line3([L(108, 14, 1), L(108, v, 1), L(118, v, 1)], alpha('#f2d38a', 0.8), 2)); } });
      });
      // papka = jadval
      const tbA = win(t, t31 + 0.1, t33 - 0.3, 0.5, 0.6);
      if (tbA > 0) {
        items.push({ x: d.x - 90, z: d.z - 60, y: ty, h: 10, draw() {
          box({ x: d.x - 90, z: d.z - 60, w: 176, d: 104, y: ty, h: 10, c: '#e8eef5', top: '#f4f7fa', a: tbA });
          const hn = win(t, T('L31', 'raqam') - 0.2, T('L32', 'aynodda') + 0.5, 0.3, 0.4);
          if (hn > 0) withA(tbA * hn, () => rect3(d.x - 30, d.z - 60, 56, 96, ty + 10.5, alpha(COL.amber, 0.45)));
          const hm = win(t, T('L32', 'fayl', 1) - 0.2, t33 - 0.3, 0.3, 0.4);
          if (hm > 0) withA(tbA * hm, () => rect3(d.x - 128, d.z - 30, 100, 24, ty + 10.5, alpha('#7bc47f', 0.6)));
        } });
        late(() => [['eslatma.txt', '1048', -30], ['rasm.png', '1052', -60], ['kod.sh', '1060', -90]].forEach(([n, num, v]) => {
          lbl(L(-128, v, 11), n, { size: 7.5, min: 13, max: 24, plain: true, mono: true, color: '#1b222b', a: A * tbA });
          lbl(L(-30, v, 11), num, { size: 7.5, min: 13, max: 24, plain: true, mono: true, color: '#7a4b00', a: A * tbA });
        }));
        late(() => lbl(L(-90, -136, 11), t < T('L31', 'bu') ? 'papka = jadval: nom → raqam' : 'bu raqam — inode raqami', { lift: 0, c: '#e8eef5', a: A * tbA * win(t, t31 + 0.3, T('L32', 'aynodda') - 0.2, 0.3, 0.4) }));
        late(() => lbl(L(-90, -136, 11), 'nom — papkada', { lift: 0, c: '#7bc47f', a: A * tbA * win(t, T('L32', 'fayl', 1), t33 - 0.3, 0.3, 0.4) }));
      }
      // inode kartasi
      const inA = win(t, T('L31', 'aynodni') - 0.2, t33 - 0.3, 0.5, 0.6);
      if (inA > 0) {
        items.push({ x: d.x + 110, z: d.z - 60, y: ty, h: 12, c: '#d7e8f5', top: '#e6f1fa', w: 156, d: 136, a: inA });
        const fl = prog(t, T('L31', 'aynodni') - 0.2, T('L31', 'aynodni') + 0.6);
        if (fl > 0 && fl < 1) { const p = along([L(-2, -30, 12), L(32, -14, 13)], fl); orb(p[0], p[1], p[2], 6, COL.amber, A); }
        if (fl >= 1) withA(inA, () => line3([L(-2, -30, 11), L(32, -14, 13)], alpha(COL.amber, 0.9), 2.5));
        const rows = [['inode 1048', T('L31', 'aynodni'), '#1b222b'], ['egasi: ali', T('L32', 'egasi'), '#1b222b'], ['ruxsat: rw-r--r--', T('L32', 'ruxsatlari'), '#1b222b'], ['hajmi: 2 KB', T('L32', 'hajmi'), '#1b222b'], ['bloklar: 3 ta', T('L32', 'bloklarida'), '#1b222b']];
        late(() => rows.forEach(([r, t0, c], i) => lbl(L(110, -10 - i * 25, 13), r, { size: 7, min: 13, max: 22, plain: true, mono: true, color: i === 0 ? '#20507a' : c, weight: i === 0 ? 800 : 650, a: A * inA * rise(t, t0 - 0.2, 0.4) })));
        // bloklar
        const kb = rise(t, T('L32', 'bloklarida') - 0.1, 0.5);
        if (kb > 0) [60, 110, 160].forEach((u, i) => {
          items.push({ x: d.x + u, z: d.z - 158, y: ty, h: 8, c: '#7d8a99', w: 38, d: 24, a: inA * kb });
          withA(inA * kb, () => line3([L(110 + (i - 1) * 30, -128, 13), L(u, -146, 8)], alpha('#9fd3f5', 0.85), 2));
        });
        late(() => lbl(L(110, -158, 8), 'disk bloklari', { size: 8, lift: 34, c: '#9fd3f5', a: A * inA * win(t, T('L32', 'yotgani'), T('L32', 'fayl', 1), 0.3, 0.4) }));
        late(() => lbl(L(110, -196, 8), 'nom bu yerda emas', { lift: 0, c: '#ff8a80', a: A * inA * win(t, T('L32', 'emas') - 0.3, t33 - 0.3, 0.3, 0.4) }));
      }
      // VFS
      const vA = win(t, t33 + 0.2, t34 - 0.3, 0.5, 0.6);
      if (vA > 0) {
        [['ext4', -140, '#7d8a99', T('L33', 'ekst')], ['FAT', 0, '#9a8c6e', T('L33', 'fat')], ['XFS', 140, '#6e7f9a', T('L33', 'iks-ef-es')]].forEach(([n, u, c, t0]) => {
          const k = rise(t, t0 - 0.2, 0.5);
          if (k <= 0) return;
          items.push({ x: d.x + u, z: d.z - 70, y: ty, h: 14, draw() {
            box({ x: d.x + u, z: d.z - 70, w: 112, d: 74, y: ty, h: 14 * back(k), c, a: vA * clamp(k * 2) });
            tag(d.x + u, ty + 15, d.z - 70, n, { size: 10, min: 15, max: 26, plain: true, mono: true, color: '#f3eee4', weight: 800, a: vA * clamp(k * 2 - 1) });
          } });
        });
        const kv = rise(t, T('L33', 'virtual') - 0.2, 0.6);
        if (kv > 0) late(() => {
          withA(A * vA, () => box({ x: d.x, z: d.z - 60, w: 430, d: 120, y: ty + 62, h: 7, c: '#7bc47f', top: '#7bc47f', a: kv * 0.42, edge: alpha('#c8f0c9', 0.95), ew: 2 }));
          withA(A * vA * kv, () => [-140, 0, 140].forEach((u) => line3([L(u, -70, 62), L(u, -70, 16)], alpha('#c8f0c9', 0.5), 2, [6, 6])));
          lbl(L(0, -10, 70), 'VFS — virtual fayl tizimi', { c: '#7bc47f', a: A * vA * kv });
        });
        [['open()', T('L33', 'oupen')], ['read()', T('L33', 'rid')], ['write()', T('L33', 'rayt')]].forEach(([n, t0], i) => {
          const k = ease(prog(t, t0 - 0.4, t0 + 0.2)), a = A * vA * win(t, t0 - 0.4, t34 - 0.3, 0.2, 0.5);
          if (a > 0) late(() => lbl(L(-140 + i * 140, -178, lerp(220, 40, k)), n, { size: 9, min: 16, max: 24, mono: true, c: COL.amber, skip: k < 1, a }));
        });
      }
      drawSorted(items);
      // daraxt yorliqlari
      late(() => lbl(L(0, 120, 16), 'ildiz: /', { lift: 66, c: '#7bc47f', a: A * win(t, T('L30', 'slesh') - 0.1, t31, 0.3, 0.4) }));
      late(() => lbl(L(-120, 125, 14), 'disk', { size: 8, lift: 36, c: '#e8eef5', a: A * win(t, T('L30', 'disk'), t31, 0.3, 0.4) }));
      late(() => lbl(L(180, -60, 12), '/mnt/fleshka', { size: 8, lift: 40, mono: true, c: '#5aa9f0', a: A * win(t, T('L30', 'ulanadi') - 0.2, t31 + 0.1, 0.3, 0.4) }));
      late(() => lbl(L(-100, -70, 2), 'qurilmalar → /dev', { c: '#c9b8ef', a: A * win(t, T('L34', 'qurilmalar'), s.e, 0.3, 0.5) }));
      late(() => lbl(L(150, -150, 2), 'kernel ma’lumoti → /proc', { c: '#f2d38a', a: A * win(t, T('L34', 'prok') - 0.2, s.e, 0.3, 0.5) }));
    });
  }
  SC.fayl = {
    chip: [8, 'Fayl tizimi', 'Kernel › Fayl tizimi'],
    crumbs(t) { return t > TS('L31') && t < TS('L33') ? 'Kernel › Fayl tizimi › Papka va inode' : 'Kernel › Fayl tizimi'; },
    state(t) { const s = SCN('fayl'); ST.focus.fayl = win(t, s.s - 1.6, s.e + 1.2, 1.2, 1.2); ST.hook.fayl = hookFayl; },
  };

  g.SC = SC;
  g.SCU = { T, TS, TE, SCN, rise, withA, Dp, Ap, Hp, LBL, lbl, late, fk, fly, via, card, chip, termCard, typed };
})(window);
