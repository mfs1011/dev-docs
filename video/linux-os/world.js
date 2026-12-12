// world.js — kompyuter "shahar" sifatida: markazda apparat, atrofida kernel halqasi (8 bo'lim), devor va darvozalar
// (tizim chaqiruvlari), tashqi halqada foydalanuvchi maydoni (dasturlar). Holat har kadrda ST orqali beriladi.
(function (g) {
  const E = g.E;
  const { box, shadow, rect3, disc3, ring3, poly3, seg3, line3, tag, icon3, drawSorted, shade, mix, alpha, clamp, back, COL } = E;

  const UY = 10, KY = 18, HY = 26; // plitalar balandligi: foydalanuvchi, kernel, apparat
  const RW = 668;                  // devor (kernel chegarasi)
  const D = {
    kirish: { x: 0, z: -450, w: 460, d: 360, c: '#e6d3ad', name: 'Tizim chaqiruvlari', ic: 'gate' },
    jarayon: { x: 450, z: -450, w: 360, d: 360, c: '#ef8354', name: 'Jarayonlar', ic: 'gear' },
    navbat: { x: 450, z: 0, w: 360, d: 460, c: '#f2c14e', name: 'Rejalashtiruvchi', ic: 'clock' },
    xotira: { x: 450, z: 450, w: 360, d: 360, c: '#5fb7e5', name: 'Xotira', ic: 'chip' },
    fayl: { x: 0, z: 450, w: 460, d: 360, c: '#7bc47f', name: 'Fayl tizimi', ic: 'folder' },
    huquq: { x: -450, z: 450, w: 360, d: 360, c: '#e8687a', name: 'Xavfsizlik', ic: 'lock' },
    drayver: { x: -450, z: 0, w: 360, d: 460, c: '#a98bdb', name: 'Drayverlar', ic: 'plug' },
    tarmoq: { x: -450, z: -450, w: 360, d: 360, c: '#4cc9b0', name: 'Tarmoq', ic: 'net' },
  };
  const DORDER = ['kirish', 'jarayon', 'navbat', 'xotira', 'fayl', 'huquq', 'drayver', 'tarmoq'];
  for (const k in D) Object.assign(D[k], { id: k, y: KY, h: 30, ty: KY + 30 });

  const HW = {
    cpu: { x: 0, z: 0, w: 150, d: 150, h: 22, c: '#c9d0d8', name: 'Protsessor' },
    ram: { x: 0, z: 170, w: 320, d: 70, h: 4, c: '#2f6b55', name: 'Operativ xotira' },
    nic: { x: -178, z: -5, w: 90, d: 150, h: 16, c: '#4a7fb5', name: 'Tarmoq kartasi' },
    disk: { x: 178, z: -5, w: 90, d: 150, h: 18, c: '#7d8a99', name: 'Disk' },
    kbd: { x: -125, z: -175, w: 150, d: 60, h: 10, c: '#a3adb7', name: 'Klaviatura' },
    gpu: { x: 125, z: -175, w: 150, d: 60, h: 16, c: '#7a5fa8', name: 'Videokarta' },
    uefi: { x: 0, z: -175, w: 40, d: 40, h: 8, c: '#2b2f36', name: 'UEFI' },
  };
  for (const k in HW) Object.assign(HW[k], { id: k, y: HY, ty: HY + HW[k].h });

  const APP = {
    brauzer: { x: -360, z: -960, w: 220, d: 200, h: 90, c: '#5b8fd6', name: 'Brauzer', ic: 'globe' },
    terminal: { x: 360, z: -960, w: 220, d: 200, h: 70, c: '#46536a', name: 'Terminal', ic: 'term' },
    musiqa: { x: 960, z: -360, w: 200, d: 220, h: 60, c: '#d27aa0', name: 'Musiqa', ic: 'note' },
    veb: { x: 960, z: 360, w: 200, d: 220, h: 80, c: '#6fb37f', name: 'Veb-server', ic: 'server' },
    systemd: { x: -360, z: 960, w: 180, d: 180, h: 210, c: '#e7e2d6', name: 'systemd', ic: 'gear' },
    jurnal: { x: 360, z: 960, w: 220, d: 200, h: 60, c: '#b9a27c', name: 'Jurnal', ic: 'log' },
    kutub: { x: -960, z: -360, w: 200, d: 260, h: 40, c: '#8d7bb8', name: 'Kutubxonalar', ic: 'books' },
    buyruq: { x: -960, z: 360, w: 200, d: 220, h: 50, c: '#c98f5a', name: 'Buyruqlar', ic: 'term' },
    apt: { x: -960, z: 960, w: 200, d: 200, h: 55, c: '#5fa8a0', name: 'Paket o‘rnatuvchi', ic: 'box' },
  };
  for (const k in APP) Object.assign(APP[k], { id: k, y: UY, ty: UY + APP[k].h });
  // "boshqa dasturlar" — mayda uychalar (kirishda: "shuncha dastur")
  const rnd = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const CROWD = [];
  [[-960, -960], [960, 960], [960, -960]].forEach(([cx, cz], q) => {
    for (let i = 0; i < 6; i++) {
      const gx = (i % 3) - 1, gz = Math.floor(i / 3) - 0.5;
      CROWD.push({ id: 'c' + q + i, x: cx + gx * 140 + (rnd(q * 9 + i) - 0.5) * 20, z: cz + gz * 170, w: 90, d: 90, h: 24 + rnd(q * 7 + i * 3) * 46, y: UY,
        c: ['#6c7f99', '#8a7aa8', '#5f9a8c', '#a3876a', '#7c8fb0', '#9b6f86'][(q + i) % 6], k: q * 6 + i });
    }
  });
  const crowdAt = (q) => CROWD.filter((c) => c.id[1] === String(q));

  // devor bo'laklari (har tomonda darvoza uchun 150 lik bo'sh joy)
  const WALL = [];
  const GATE = 75, WT = 14;
  const cuts = [[-RW, -GATE - 296], [-GATE - 296, -GATE], [GATE, GATE + 296], [GATE + 296, RW + WT / 2]];
  cuts.forEach(([a, b]) => {
    const m = (a + b) / 2, L = b - a;
    WALL.push({ x: m, z: -RW, w: L, d: WT }, { x: m, z: RW, w: L, d: WT }, { x: -RW, z: m, w: WT, d: L }, { x: RW, z: m, w: WT, d: L });
  });
  const GATES = { s: [0, -RW], n: [0, RW], w: [-RW, 0], e: [RW, 0] };

  // ---------- holat (har kadr anim.js to'ldiradi)
  const ST = {};
  function resetST() {
    Object.assign(ST, {
      kernel: 1, wall: 1, dark: 0, apps: {}, crowd: [1, 1, 1], lit: {}, focus: {}, glow: {}, hook: {}, hookApp: {}, hookHw: {},
      pinD: 0, pinA: 0, pinH: 0, hwHi: {}, appHi: {}, gateGlow: 0, t: 0,
      // kadrlar orasida holat qolmasin (render tartibi natijaga ta'sir qilmasligi uchun)
      pinOne: null, pinOneA: null, pinOneH: null, pinSkip: null, pinSkipA: null, pinSkipH: null, pinLiftH: null,
    });
    for (const k in APP) ST.apps[k] = 1;
  }
  resetST();

  const lit = (id) => clamp(ST.lit[id] ?? 0);
  const darkOf = (id) => ST.dark * (1 - lit(id));

  // ---------- yer va plitalar
  function ground() {
    const { ctx } = E;
    const gr = ctx.createLinearGradient(0, 0, 0, E.H);
    gr.addColorStop(0, COL.bg0); gr.addColorStop(1, COL.bg1);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, E.W, E.H);
    const a = 0.06 * (1 - ST.dark * 0.6);
    for (let i = -16; i <= 16; i++) {
      seg3([i * 250, 0, -4000], [i * 250, 0, 4000], `rgba(150,175,200,${a})`, 1);
      seg3([-4000, 0, i * 250], [4000, 0, i * 250], `rgba(150,175,200,${a})`, 1);
    }
  }
  function plates() {
    const dk = ST.dark;
    box({ x: 0, z: 0, w: 2520, d: 2520, y: 0, h: UY, c: '#22343a', top: '#1d2d33', dark: dk, edge: 'rgba(120,200,190,0.18)' });
    // yo'llar: darvozalardan tashqariga
    const road = shade('#2a3e45', 1 - dk * 0.7);
    rect3(0, -960, 110, 584, UY + 0.4, road); rect3(0, 960, 110, 584, UY + 0.4, road);
    rect3(-960, 0, 584, 110, UY + 0.4, road); rect3(960, 0, 584, 110, UY + 0.4, road);
    const dash = `rgba(242,184,75,${0.35 * (1 - dk * 0.7) * ST.kernel})`;
    line3([[0, UY + 0.6, -680], [0, UY + 0.6, -1250]], dash, 2, [10, 12]);
    line3([[0, UY + 0.6, 680], [0, UY + 0.6, 1250]], dash, 2, [10, 12]);
    line3([[-680, UY + 0.6, 0], [-1250, UY + 0.6, 0]], dash, 2, [10, 12]);
    line3([[680, UY + 0.6, 0], [1250, UY + 0.6, 0]], dash, 2, [10, 12]);
    if (ST.kernel > 0.01) box({ x: 0, z: 0, w: 2 * RW + WT, d: 2 * RW + WT, y: 0, h: KY * Math.max(0.56, ST.kernel), c: '#3d2f1c', top: '#2f2619', dark: darkOf('kernel'), a: clamp(ST.kernel * 1.5), edge: alpha('#f2b84b', 0.35 * ST.kernel) });
    box({ x: 0, z: 0, w: 480, d: 480, y: 0, h: HY, c: '#1b4a3d', top: '#173f34', dark: darkOf('hw'), edge: 'rgba(120,230,180,0.30)' });
    // plata naqshi (izlar)
    const tr = `rgba(110,220,170,${0.18 * (1 - darkOf('hw') * 0.8)})`;
    for (let i = -3; i <= 3; i++) {
      line3([[i * 30, HY + 0.3, 80], [i * 30, HY + 0.3, 130], [i * 42, HY + 0.3, 140]], tr, 1.4);
      line3([[-80, HY + 0.3, i * 18], [-128, HY + 0.3, i * 20]], tr, 1.4);
      line3([[80, HY + 0.3, i * 18], [128, HY + 0.3, i * 20]], tr, 1.4);
    }
  }

  // ---------- bloklar
  function districtBox(d) {
    const k = ST.kernel, f = clamp(ST.focus[d.id] ?? 0), gl = clamp(ST.glow[d.id] ?? 0);
    const idx = DORDER.indexOf(d.id), kk = back(clamp(k * 1.6 - idx * 0.08));
    if (kk <= 0.01) return null;
    const dk = darkOf(d.id);
    return {
      x: d.x, z: d.z, w: d.w, d: d.d, y: KY, h: d.h * kk, c: d.c, top: mix(d.c, '#121921', 0.12 + f * 0.62), dark: dk,
      edge: gl > 0 ? alpha('#ffffff', 0.25 + gl * 0.6) : 'rgba(255,255,255,0.16)', ew: 1.2 + gl * 2.5, a: clamp(kk * 2),
      draw(o) {
        box(o);
        const ty = KY + o.h;
        if (f < 0.99) icon3(d.ic, d.x, ty + 0.5, d.z, 90, shade(d.c, 0.45 * (1 - dk * 0.7)), (1 - f) * clamp(kk), 120);
        if (gl > 0.01) { E.ctx.save(); E.ctx.globalAlpha *= gl * 0.5; rect3(d.x, d.z, d.w + 6, d.d + 6, ty + 0.3, null, alpha('#ffffff', 0.9), 3); E.ctx.restore(); }
        if (ST.hook[d.id]) ST.hook[d.id](d, ST.t, ty);
      },
    };
  }
  function hwBox(h) {
    const hi = clamp(ST.hwHi[h.id] ?? 0), dk = darkOf(h.id);
    return {
      x: h.x, z: h.z, w: h.w, d: h.d, y: HY, h: h.h, c: h.c, dark: dk, edge: hi ? alpha('#ffffff', 0.3 + hi * 0.6) : 'rgba(255,255,255,0.14)', ew: 1 + hi * 2,
      draw(o) {
        if (h.id === 'ram') {
          for (let i = 0; i < 4; i++) box({ x: 0, z: 146 + i * 16, w: 300, d: 9, y: HY, h: 22, c: '#2f8a63', top: '#3fae7c', dark: dk, edge: hi ? alpha('#ffffff', 0.3 + hi * 0.6) : 'rgba(255,255,255,0.18)', ew: 1 + hi * 1.5 });
        } else box(o);
        const ty = HY + (h.id === 'ram' ? 22 : h.h), dim = 1 - dk * 0.8;
        if (h.id === 'cpu') {
          for (let i = 0; i < 4; i++) rect3(-30 + (i % 2) * 60, -30 + Math.floor(i / 2) * 60, 46, 46, ty + 0.3, shade('#8c96a3', dim), alpha('#ffffff', 0.25 * dim));
        } else if (h.id === 'kbd') {
          for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 9; c2++) rect3(h.x - 60 + c2 * 15, h.z - 15 + r * 15, 11, 11, ty + 0.3, shade('#d9dee3', dim));
        } else if (h.id === 'gpu') {
          disc3(h.x - 35, h.z, 20, ty + 0.3, shade('#3a2f52', dim), alpha('#ffffff', 0.25)); disc3(h.x + 35, h.z, 20, ty + 0.3, shade('#3a2f52', dim), alpha('#ffffff', 0.25));
        } else if (h.id === 'disk') {
          rect3(h.x, h.z + 30, 60, 50, ty + 0.3, shade('#4c5866', dim)); disc3(h.x, h.z - 30, 22, ty + 0.3, shade('#9aa6b3', dim));
        } else if (h.id === 'nic') {
          for (let i = 0; i < 3; i++) rect3(h.x - 36, h.z - 40 + i * 40, 14, 24, ty + 0.3, shade('#20384f', dim));
        } else if (h.id === 'uefi') {
          rect3(h.x, h.z, 26, 26, ty + 0.3, shade('#d4a73c', dim * 0.8));
        }
        if (hi > 0.01) { E.ctx.save(); E.ctx.globalAlpha *= hi; rect3(h.x, h.z, h.w + 10, h.d + 10, ty + 0.5, alpha('#ffffff', 0.12), alpha('#ffffff', 0.85), 2.5); E.ctx.restore(); }
        if (ST.hookHw[h.id]) ST.hookHw[h.id](h, ST.t, ty);
      },
    };
  }
  function appBox(a) {
    const k = clamp(ST.apps[a.id] ?? 0);
    if (k <= 0.01) return null;
    const kk = back(k), dk = darkOf(a.id), hi = clamp(ST.appHi[a.id] ?? 0);
    return {
      x: a.x, z: a.z, w: a.w, d: a.d, y: UY, h: a.h * kk, c: a.c, dark: dk, a: clamp(k * 3),
      edge: hi ? alpha('#ffffff', 0.3 + hi * 0.6) : 'rgba(255,255,255,0.16)', ew: 1.2 + hi * 2,
      draw(o) {
        box(o);
        // derazalar (janub va g'arb yuzi)
        const [C0, , C2] = E.cam.pos, y1 = UY + o.h, win = alpha('#ffd98a', 0.55 * (1 - dk * 0.85) * clamp(k * 2));
        const rows = Math.max(1, Math.floor(o.h / 26));
        if (C2 < a.z - a.d / 2) for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < 4; c2++) {
          const x = a.x - a.w / 2 + 22 + c2 * (a.w - 44) / 3, y = UY + 12 + r * 26;
          if (y + 10 < y1) poly3([[x - 10, y, a.z - a.d / 2 - 0.5], [x + 10, y, a.z - a.d / 2 - 0.5], [x + 10, y + 11, a.z - a.d / 2 - 0.5], [x - 10, y + 11, a.z - a.d / 2 - 0.5]], win);
        }
        if (C0 < a.x - a.w / 2) for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < 4; c2++) {
          const z = a.z - a.d / 2 + 22 + c2 * (a.d - 44) / 3, y = UY + 12 + r * 26;
          if (y + 10 < y1) poly3([[a.x - a.w / 2 - 0.5, y, z - 10], [a.x - a.w / 2 - 0.5, y, z + 10], [a.x - a.w / 2 - 0.5, y + 11, z + 10], [a.x - a.w / 2 - 0.5, y + 11, z - 10]], win);
        }
        icon3(a.ic, a.x, y1 + 0.5, a.z, 80, shade(a.c, 0.42), clamp(k * 2) * (ST.hookApp[a.id] ? 0 : 1), 110);
        if (hi > 0.01) { E.ctx.save(); E.ctx.globalAlpha *= hi; rect3(a.x, a.z, a.w + 12, a.d + 12, y1 + 0.5, null, alpha('#ffffff', 0.9), 3); E.ctx.restore(); }
        if (ST.hookApp[a.id]) ST.hookApp[a.id](a, ST.t, y1);
      },
    };
  }

  function drawWorld(t) {
    ST.t = t;
    ground();
    plates();
    const list = [];
    for (const k in HW) list.push(hwBox(HW[k]));
    for (const k of DORDER) list.push(districtBox(D[k]));
    for (const k in APP) list.push(appBox(APP[k]));
    CROWD.forEach((c) => {
      const kq = clamp(ST.crowd[+c.id[1]] ?? 0), kk = back(clamp(kq * 1.8 - (c.k % 6) * 0.13));
      if (kk > 0.01) list.push({ ...c, h: c.h * kk, a: clamp(kk * 3), dark: darkOf('crowd') });
    });
    const wk = ST.wall * ST.kernel;
    if (wk > 0.01) {
      WALL.forEach((w) => list.push({ ...w, y: KY, h: 40 * back(wk), c: '#b99b66', top: '#d8bd86', dark: darkOf('wall'), a: clamp(wk * 2) }));
      Object.values(GATES).forEach(([x, z]) => [-1, 1].forEach((s) => {
        const horiz = Math.abs(z) > 1, px = horiz ? x + s * (GATE + 9) : x, pz = horiz ? z : z + s * (GATE + 9);
        list.push({ x: px, z: pz, w: 24, d: 24, y: KY, h: 62 * back(wk), c: '#c9a86a', top: mix('#f2b84b', '#ffffff', ST.gateGlow * 0.6), dark: darkOf('wall'), a: clamp(wk * 2) });
      }));
    }
    const L = list.filter(Boolean);
    // soyalar avval (o'z yerida)
    L.forEach((o) => shadow({ ...o, sa: 1 - (o.dark || 0) * 0.5 }, o.y || 0));
    drawSorted(L);
  }

  // ---------- belgilar (pin) — hamma narsadan keyin chiziladi
  function pins() {
    if (ST.pinD > 0.01) for (const k of DORDER) { const d = D[k]; if (!ST.pinSkip?.[k]) tag(d.x, d.ty + 4, d.z, d.name, { size: 34, min: 15, max: 24, lift: 62, c: d.c, a: ST.pinD * clamp(ST.kernel * 2) * (ST.pinOne ? (ST.pinOne[k] ?? 0) : 1), fade: 48 }); }
    if (ST.pinA > 0.01) for (const k in APP) { const a = APP[k]; if (!ST.pinSkipA?.[k]) tag(a.x, a.ty + 4, a.z, a.name, { size: 34, min: 15, max: 24, lift: 56, c: a.c, a: ST.pinA * clamp((ST.apps[k] ?? 0) * 2) * (ST.pinOneA ? (ST.pinOneA[k] ?? 0) : 1), fade: 70 }); }
    if (ST.pinH > 0.01) for (const k in HW) { const h = HW[k]; if (!ST.pinSkipH?.[k]) tag(h.x, h.ty + 4, h.z, h.name, { size: 30, min: 15, max: 24, lift: ST.pinLiftH?.[k] ?? 48, c: '#9fe3c4', a: ST.pinH * (ST.pinOneH ? (ST.pinOneH[k] ?? 0) : 1), fade: 70 }); }
  }

  g.WD = { D, DORDER, HW, APP, CROWD, crowdAt, WALL, GATES, RW, UY, KY, HY, ST, resetST, drawWorld, pins, rnd };
})(window);
