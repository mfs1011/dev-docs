// scenes2.js — sahnalar (2-qism: huquqlar … xulosa) va ularning kamera kalitlari.
(function (g) {
  const E = g.E, WD = g.WD, SC = g.SC, U = g.SCU, LAY = g.LAYOUT;
  const { D, HW, APP, ST, UY, KY, HY } = WD;
  const { ctx, clamp, lerp, ease, easeOut, back, win, prog, box, rect3, ring3, line3, arcPts, along, sub, orb, pulse, tag, text, pill, icon3, measure, rrect, mix, alpha, COL, drawSorted, ICON } = E;
  const { T, TS, TE, SCN, rise, withA, Dp, Ap, Hp, LBL, late, fk, fly, via, card, termCard, typed } = U;
  // izoh yorliqlari kamera masofasidan qat'i nazar bir xil piksel o'lchamda (22 px, muhimlari 26–30 px);
  // plain (quti ustidagi) yozuvlar esa dunyo bilan birga kattalashadi
  const lbl = (p, s, o = {}) => {
    if (o.plain) return U.lbl(p, s, o);
    const px = (o.max ?? 0) >= 26 ? Math.min(o.max, 30) : 22;
    return U.lbl(p, s, { ...o, size: 600, min: px, max: px });
  };
  const GS = [0, KY + 24, -690];

  SC._cam2 = (go) => {
    // huquqlar
    go(375.6, 2.8, { x: -450, y: 48, z: 445, d: 660, p: 1.0, yaw: 0 });
    go(388.0, 1.4, { z: 425, d: 600 });
    // drayverlar
    go(437.4, 2.6, { x: -290, y: 30, z: -20, d: 1150, p: 1.0 });
    go(460.4, 1.8, { x: -60, z: -420, d: 1800, p: 0.95 });
    // tarmoq
    go(468.0, 2.4, { x: -420, y: 20, z: -620, d: 1350, p: 0.92, yaw: -0.12 });
    go(481.0, 2.4, { x: -820, z: -200, d: 1900, yaw: 0 });
    go(485.4, 1.8, { x: -420, z: -620, d: 1400 });
    // yuklanish
    go(490.6, 2.6, { x: -40, y: 0, z: 60, d: 2500, p: 0.98 });
    go(512.4, 2.0, { x: -160, z: 430, d: 2500, p: 0.95 });
    // systemd
    go(521.4, 2.6, { x: -220, y: 60, z: 760, d: 1600, p: 0.92 });
    go(532.4, 1.8, { x: -110, y: 40, z: 860, d: 1050, p: 0.92 });
    go(548.0, 2.0, { x: -110, y: 40, z: 900, d: 1100, p: 0.92 });
    // qobiq
    go(568.2, 2.6, { x: 640, y: 30, z: -1030, d: 940, p: 0.98 });
    // sayohat
    go(619.0, 2.2, { x: 0, y: 0, z: -300, d: 2600, p: 0.92 });
    go(628.6, 1.6, { x: 60, z: -440, d: 1800 });
    go(639.4, 2.0, { x: -60, z: -90, d: 2300, p: 1.0 });
    go(649.8, 1.8, { x: 150, z: -620, d: 1700, p: 0.92 });
    go(656.6, 2.4, { x: 0, z: -200, d: 2700, p: 0.95 });
    // xulosa
    go(662.0, 3.0, { x: 0, z: -60, d: 5200, p: 1.05, yaw: 0 });
    go(671.8, 2.6, { z: 60, d: 3400, p: 1.0, yaw: 0.15 });
    go(674.6, 18.4, { yaw: 0.45 });
  };

  // ================= 9. Huquqlar =================
  const GU = [-118, 0, 118], OFF = [-38, 0, 38];
  function hookHuquq(d, t, ty) {
    const s = SCN('huquq'), A = win(t, s.s - 1.4, s.e + 0.5, 0.9, 0.9);
    if (A <= 0) return;
    const L = (u, v, yy = 0) => [d.x + u, ty + yy, d.z + v];
    const tRoot = T('L39', 'rut'), tSk = T('L39', 'faqat') - 0.2, tX = T('L39', 'bitta');
    const sk = t > tSk;
    const bits = sk ? [['r', 'w', t > tX ? 'x' : '-'], ['r', '-', '-'], ['r', '-', '-']] : [['r', 'w', '-'], ['r', '-', '-'], ['-', '-', '-']];
    withA(A, () => {
      const items = [];
      // foydalanuvchilar va ali jarayoni
      const uA = win(t, T('L35', 'foydalanuvchining') - 0.2, tRoot - 0.3, 0.4, 0.5);
      [['ali', -130, '#ef8354'], ['vali', -40, '#5aa9f0']].forEach(([n, u, c], i) => {
        if (uA > 0) late(() => { icon3('user', d.x + u, ty + 24, d.z + 135, 46, c, A * uA, 70); lbl(L(u, 135, 30), `${n} · UID ${1000 + i}`, { size: 8, lift: 40, c, a: A * uA }); });
      });
      const pA = win(t, T('L35', 'jarayon') - 0.1, T('L37', 'jarayon') + 0.2, 0.4, 0.4);
      if (pA > 0) {
        items.push({ x: d.x - 130, z: d.z + 60, y: ty, h: 26, c: '#ef8354', w: 40, d: 40, a: pA });
        late(() => lbl(L(-130, 60, 26), 'jarayon · UID 1000', { size: 8, lift: 36, c: '#ef8354', a: A * pA * rise(t, T('L35', 'olib') - 0.4, 0.4) }));
      }
      // fayl
      const fA = win(t, T('L36', 'faylning') - 0.2, s.e + 1, 0.4, 0.5);
      if (fA > 0) {
        items.push({ x: d.x + 110, z: d.z + 110, y: ty, h: 22, c: sk ? '#c9e7c4' : '#e8eef5', w: 70, d: 50, a: fA });
        late(() => { icon3('doc', d.x + 110, ty + 40, d.z + 110, 30, '#e8eef5', A * fA, 60); lbl(L(110, 110, 24), sk ? 'skript.sh' : 'hisobot.txt', { lift: 52, mono: true, c: '#e8eef5', a: A * fA * (1 - win(t, T('L38', 'rad') - 0.1, T('L38', 'papkada') - 0.1, 0.2, 0.4)) }); });
      }
      // 9 ta belgi
      const bA = win(t, T('L36', 'toqqizta') - 0.2, s.e + 1, 0.4, 0.5);
      const own = win(t, T('L37', 'egasimi') - 0.2, T('L37', 'guruhdanmi') - 0.1, 0.25, 0.25);
      const grp = win(t, T('L37', 'guruhdanmi') - 0.1, T('L37', 'aks') - 0.1, 0.25, 0.25);
      const oth = win(t, T('L37', 'aks') - 0.1, T('L38', 'ruxsat') + 1.0, 0.25, 0.4);
      const act = [own, grp, oth];
      if (bA > 0) {
        GU.forEach((gu, gi) => OFF.forEach((o, bi) => {
          const ch = bits[gi][bi], on = ch !== '-';
          const pr = [T('L36', 'oqish'), T('L36', 'yozish'), T('L36', 'ishga')][bi];
          const pul = clamp(1 - Math.abs(t - pr - 0.3) / 0.6) * (on ? 1 : 0.4);
          const dimmed = (own + grp + oth) > 0.5 && act[gi] < 0.5 ? 0.35 : 1;
          let c = on ? '#7bc47f' : '#3a4554';
          if (gi === 2 && bi === 0 && t > T('L38', 'kerakli') && t < T('L38', 'papkada')) c = '#ef5b5b';
          if (sk && bi === 2 && t > T('L39', 'kamida') && t < tX) c = '#ef5b5b';
          if (sk && gi === 0 && bi === 2 && t > tX) c = '#5bd08a';
          rect3(d.x + gu + o, d.z - 30, 34, 34, ty + 0.6, alpha(mix(c, '#ffffff', pul * 0.5), bA * dimmed), alpha('#ffffff', 0.35 * bA), 1.5);
          late(() => lbl(L(gu + o, -30, 1), ch, { size: 12, min: 15, max: 30, plain: true, mono: true, color: on ? '#0f1a10' : '#9aa5b1', weight: 800, a: A * bA * dimmed }));
        }));
        const names = ['egasi · ali', 'guruh · talaba', 'boshqalar'], nt = [T('L36', 'egasi', 1), T('L36', 'guruh', 1), T('L36', 'boshqalar')];
        names.forEach((n, i) => late(() => lbl(L(GU[i], -76, 1), n, { size: 8, c: '#e8eef5', a: A * bA * rise(t, nt[i] - 0.2, 0.4) })));
        act.forEach((k, i) => { if (k > 0) withA(k, () => rect3(d.x + GU[i], d.z - 30, 116, 50, ty + 0.8, null, COL.amber, 4)); });
        const qs = [['ali: fayl egasimi? — ha', own], ['vali: guruhdami? — ha', grp], ['mehmon: aks holda', oth]];
        qs.forEach(([q, k], i) => late(() => lbl(L(GU[i], -30, 2), q, { size: 8, lift: 64, c: COL.amber, a: A * k })));
        late(() => lbl(L(0, -120, 2), 'r — o‘qish · w — yozish · x — ishga tushirish', { size: 8, c: '#e8eef5', a: A * win(t, T('L36', 'ar') - 0.1, T('L37', 'egasimi') - 0.3, 0.3, 0.4) }));
        late(() => lbl(L(110, 110, 24), 'kernel tekshiradi', { size: 8, lift: 100, c: COL.amber, a: A * win(t, T('L37', 'koyrnel') - 0.1, T('L37', 'egasimi') - 0.2, 0.3, 0.3) }));
      }
      // rad etish
      const den = win(t, T('L38', 'rad') - 0.1, T('L38', 'papkada') - 0.1, 0.2, 0.4);
      late(() => lbl(L(110, 110, 24), 'Permission denied — ruxsat yo‘q', { lift: 52, c: '#ff8a80', mono: false, a: A * den }));
      // papka va x
      const pk = win(t, T('L38', 'papkada') - 0.2, tRoot - 0.2, 0.4, 0.5);
      if (pk > 0) {
        const xOn = t > T('L38', 'iks'), open = ease(prog(t, T('L38', 'ichiga'), T('L38', 'ichiga') + 0.6));
        items.push({ x: d.x + 110, z: d.z - 145, y: ty, h: 20, draw() {
          box({ x: d.x + 110, z: d.z - 145, w: 86, d: 46, y: ty, h: 20, c: '#f2d38a', a: pk });
          withA(pk, () => E.poly3([[d.x + 92 + 36 * open, ty, d.z - 168.6], [d.x + 128, ty, d.z - 168.6], [d.x + 128, ty + 16, d.z - 168.6], [d.x + 92 + 36 * open, ty + 16, d.z - 168.6]], '#5a4220'));
        } });
        rect3(d.x + 30, d.z - 145, 28, 28, ty + 0.6, alpha(xOn ? '#7bc47f' : '#3a4554', pk), alpha('#ffffff', 0.4 * pk), 1.5);
        late(() => lbl(L(30, -145, 1), xOn ? 'x' : '-', { size: 12, min: 15, max: 30, plain: true, mono: true, color: xOn ? '#0f1a10' : '#9aa5b1', weight: 800, a: A * pk }));
        late(() => lbl(L(80, -145, 20), 'papkada x = ichiga kirish', { size: 8, lift: 56, c: '#f2d38a', a: A * pk * rise(t, T('L38', 'iks'), 0.4) }));
        const ko = prog(t, T('L38', 'ichiga') + 0.3, T('L38', 'ichiga') + 1.2);
        if (ko > 0 && ko < 1) { const p = along([L(-30, -175, 10), L(110, -175, 10), L(110, -150, 10)], ko); orb(p[0], p[1], p[2], 6, '#f2d38a', A * pk); }
      }
      // root
      const rA = win(t, tRoot - 0.2, s.e + 0.6, 0.3, 0.5);
      if (rA > 0) {
        const pass = prog(t, T('L39', 'tekshiruvlardan') - 0.2, T('L39', 'ketadi') + 0.3);
        const rp = along([L(-175, -30, 30), L(175, -30, 30), L(110, 110, 34)], pass * 0.62);
        if (t < tSk) { orb(rp[0], rp[1], rp[2], 9, '#f2c14e', A * rA); late(() => lbl(rp, 'root · UID 0', { size: 8, lift: 40, c: '#f2c14e', skip: true, a: A * rA })); }
        // skript.sh ni ishga tushirish
        const ex1 = prog(t, T('L39', 'dasturni') - 0.2, T('L39', 'kamida')), ex2 = prog(t, tX + 0.2, T('L39', 'shart') + 0.4);
        if (sk) {
          const pts = [L(-175, 60, 30), L(GU[0] + 38, -30, 30)];
          if (t < tX) { if (ex1 > 0) { const p = along(pts, ex1); orb(p[0], p[1], p[2], 9, '#f2c14e', A * rA); } if (t > T('L39', 'kamida')) late(() => icon3('cross', d.x + GU[0] + 38, ty + 34, d.z - 30, 40, '#ff6b6b', A, 60)); }
          else if (ex2 > 0) { const p = along([...pts, L(110, 110, 34)], ex2); orb(p[0], p[1], p[2], 9, '#f2c14e', A * rA); if (ex2 >= 1) late(() => icon3('check', d.x + 165, ty + 30, d.z + 110, 46, COL.green, A, 70)); }
          late(() => lbl(L(-175, 60, 30), 'root: ishga tushirish', { size: 8, lift: 40, c: '#f2c14e', a: A * rA * win(t, tSk, T('L39', 'shuning'), 0.3, 0.3) }));
          late(() => lbl(L(GU[0] + 38, -30, 2), 'kamida bitta x kerak', { size: 8, lift: 64, c: '#ff8a80', a: A * win(t, T('L39', 'kamida') - 0.1, tX + 0.2, 0.2, 0.3) }));
        }
        late(() => lbl(L(-60, 60, 30), 'root bilan ehtiyot bo‘ling', { icon: 'warn', c: '#f2c14e', a: A * win(t, T('L39', 'ehtiyot') - 0.4, s.e + 0.3, 0.3, 0.5) }));
      }
      drawSorted(items);
    });
  }
  SC.huquq = {
    chip: [9, 'Huquqlar', 'Kernel › Xavfsizlik › Huquqlar'],
    state(t) { const s = SCN('huquq'); ST.focus.huquq = win(t, s.s - 1.6, s.e + 1.2, 1.2, 1.2); ST.hook.huquq = hookHuquq; },
  };

  // ================= 10. Drayverlar va uzilishlar =================
  const MODS = [['klaviatura', 150, 'kbd', 'klaviatura'], ['disk', 50, 'disk', 'disk'], ['tarmoq kartasi', -50, 'nic', 'tarmoq'], ['videokarta', -150, 'gpu', 'videokarta']];
  const modEnd = (v) => Dp('drayver', 60, v, 8);
  const cable = (v, hid) => { const a = modEnd(v), h = HW[hid]; return [a, [a[0] + 70, KY + 46, a[2]], [lerp(a[0], h.x, 0.65), HY + 50, lerp(a[2], h.z, 0.75)], Hp(hid, 2)]; };
  function hookDrayver(d, t, ty) {
    const s = SCN('drayver'), A = win(t, s.s - 1.4, s.e + 0.5, 0.9, 0.9);
    if (A <= 0) return;
    withA(A, () => {
      const items = [];
      MODS.forEach(([n, v, , w]) => {
        const k = rise(t, T('L40', w) - 0.3, 0.6);
        if (k <= 0) return;
        items.push({ x: d.x - 40, z: d.z + v, y: ty, h: 16, draw() {
          box({ x: d.x - 40, z: d.z + v, w: 200 * back(k), d: 60, y: ty, h: 16, c: '#c9b8ef', top: '#ddd0f7', a: clamp(k * 2), edge: n === 'klaviatura' && win(t, T('L41', 'koyrnelga'), T('L42', 'koyrnel'), 0.2, 0.3) > 0.5 ? alpha('#ffffff', 0.95) : undefined, ew: 3 });
          tag(d.x - 40, ty + 16.5, d.z + v, n, { size: 17, min: 16, max: 24, plain: true, color: '#2a1f45', weight: 800, a: clamp(k * 2 - 1) });
        } });
      });
      drawSorted(items);
      late(() => lbl(Dp('drayver', -40, -208, 2), 'drayver — qurilma tilini biladi', { c: '#c9b8ef', a: A * win(t, T('L40', 'drayver', 1), s.e, 0.4, 0.5) }));
    });
  }
  SC.drayver = {
    chip: [10, 'Drayverlar va uzilishlar', 'Kernel › Drayverlar'],
    state(t) {
      const s = SCN('drayver');
      ST.focus.drayver = win(t, s.s - 1.6, s.e + 1.2, 1.2, 1.2); ST.hook.drayver = hookDrayver;
      ST.pinH = 1; const pa = win(t, s.s + 0.5, T('L41', 'tugmani'));
      ST.pinOneH = { kbd: Math.max(pa, win(t, T('L41', 'tugmani'), T('L41', 'uzilish'))), disk: pa, nic: pa, gpu: pa };
      ST.hwHi.kbd = win(t, T('L41', 'bosganingizda') - 0.1, T('L41', 'uzilish') + 0.3, 0.2, 0.4);
      ST.appHi.terminal = win(t, T('L42', 'yetkazadi') - 0.3, T('L42', 'keyin') + 0.4, 0.2, 0.4);
      // klaviatura tugmasi va CPU dagi vazifa
      ST.hookHw.kbd = (h, tt, ty) => { const k = win(tt, T('L41', 'bosganingizda') - 0.1, T('L41', 'uzilish') + 0.5, 0.1, 0.3); if (k > 0) rect3(h.x - 60 + 4 * 15, h.z, 12, 12, ty + 0.5, alpha(COL.amber, k)); };
      ST.hookHw.cpu = (h, tt, ty) => {
        const a = win(tt, TS('L41') - 0.5, s.e + 0.5, 0.4, 0.5);
        if (a <= 0) return;
        const out = ease(prog(tt, T('L41', 'toxtatib') - 0.2, T('L41', 'toxtatib') + 0.4)) * (1 - ease(prog(tt, T('L42', 'keyin'), T('L42', 'toxtagan'))));
        box({ x: h.x + 50 * out, z: h.z + 50 * out, w: 34, d: 34, y: ty, h: 22, c: '#ef8354', a });
        if (out > 0.5) icon3('clock', h.x + 50 * out, ty + 40, h.z + 50 * out, 30, '#ffe2a8', a * out, 50);
      };
    },
    fx(t) {
      const s = SCN('drayver');
      MODS.forEach(([, v, hid, w]) => {
        const k = easeOut(prog(t, T('L40', w) - 0.1, T('L40', w) + 0.8)), a = win(t, T('L40', w) - 0.1, s.e + 0.3, 0.2, 0.5);
        if (k <= 0 || a <= 0) return;
        withA(a * 0.85, () => line3(sub(cable(v, hid), 0, k, 24), '#c9b8ef', 2.5));
      });
      // uzilish: klaviatura → CPU
      const iP = arcPts(Hp('kbd', 4), Hp('cpu', 4), 70, 16);
      fly(iP, fk(t, T('L41', 'uzilish') - 0.1, T('L41', 'yuboradi') + 0.5, 0.3), '#ff6b6b', { r: 9, label: 'uzilish' });
      if (t > T('L41', 'yuboradi') + 0.5) pulse(0, HY + 24, 0, 80, '#ff6b6b', prog(t, T('L41', 'yuboradi') + 0.5, T('L41', 'yuboradi') + 1.4));
      // CPU → kernel (drayver)
      const kP = arcPts(Hp('cpu', 24), Dp('drayver', -40, 150, 18), 110, 20);
      fly(kP, fk(t, T('L41', 'koyrnelga') - 0.1, T('L41', 'beradi') + 0.6, 0.2), COL.amber, { r: 8, label: 'kernel' });
      // "A" harfi terminalga
      late(() => lbl(Dp('drayver', -40, 150, 18), 'A', { size: 14, min: 22, max: 34, mono: true, lift: 50, c: COL.amber, a: win(t, T('L42', 'oqiydi') - 0.2, T('L42', 'koyrnel') + 0.2, 0.2, 0.2) }));
      const aP = arcPts(Dp('drayver', -40, 150, 30), Ap('terminal', 8), 260, 30);
      const ka = fk(t, T('L42', 'koyrnel'), T('L42', 'yetkazadi') + 0.2, 0.2);
      if (ka > 0 && ka <= 1) { const p = along(aP, ka); orb(p[0], p[1], p[2], 8, COL.amber, 1); late(() => lbl(p, 'A', { size: 14, min: 22, max: 34, mono: true, lift: 40, c: COL.amber, skip: true })); }
      late(() => lbl(Ap('terminal', 4), '«A» yetib keldi', { lift: 60, c: COL.amber, a: win(t, T('L42', 'yetkazadi') + 0.3, T('L42', 'davom') + 0.6, 0.3, 0.4) }));
      late(() => lbl(Hp('cpu', 24), 'davom etadi', { lift: 70, c: '#ffe2a8', a: win(t, T('L42', 'davom') - 0.2, s.e, 0.3, 0.4) }));
      late(() => lbl(Hp('cpu', 24), 'protsessor bir lahza to‘xtaydi', { lift: 70, c: '#ffe2a8', a: win(t, T('L41', 'toxtatib') - 0.2, T('L41', 'koyrnelga'), 0.3, 0.3) }));
    },
  };

  // ================= 11. Tarmoq =================
  const SOCK = [-360, KY + 30, -690];
  const NETOUT = () => [Dp('tarmoq', 0, -40, 20), Dp('drayver', 40, -120, 20), Hp('nic', 4), [-668, KY + 30, 0], [-1260, UY + 30, 0], [-1700, UY + 60, 0]];
  SC.tarmoq = {
    chip: [11, 'Tarmoq', 'Kernel › Tarmoq'],
    state(t) {
      const s = SCN('tarmoq');
      ST.focus.tarmoq = win(t, s.s - 1.6, s.e + 1.2, 1.2, 1.2);
      ST.glow.drayver = win(t, T('L44', 'drayver') - 0.2, T('L44', 'jonatadi'), 0.3, 0.4);
      ST.hwHi.nic = win(t, T('L44', 'kartasi') - 0.2, T('L44', 'kelgan') + 1.2, 0.3, 0.4);
      ST.appHi.brauzer = win(t, T('L44', 'yetkazadi') - 0.1, s.e + 0.3, 0.2, 0.5);
      ST.pinA = 1; ST.pinOneA = { brauzer: win(t, s.s + 0.4, T('L44', 'koyrnel')) };
      ST.pinH = 1; ST.pinOneH = { nic: win(t, T('L44', 'kartasi') - 0.2, T('L44', 'kelgan') + 1.4) };
      ST.hook.tarmoq = (d, tt, ty) => {
        const sp = T('L44', 'paketlarga');
        const a = win(tt, sp - 0.3, T('L44', 'drayver') + 0.1, 0.3, 0.2);
        if (a <= 0) return;
        const k = ease(prog(tt, sp - 0.2, sp + 0.5));
        const items = [0, 1, 2, 3].map((i) => ({ x: d.x + lerp(0, -90 + i * 60, k), z: d.z - 40, y: ty, h: 16, c: '#4cc9b0', top: '#7fe0cc', w: 30, d: 22, a }));
        drawSorted(items);
      };
    },
    fx(t) {
      const s = SCN('tarmoq');
      const so = win(t, T('L43', 'soket') - 0.2, s.e + 0.3, 0.3, 0.5);
      if (so > 0) { icon3('plug', SOCK[0], SOCK[1] + 40, SOCK[2], 90, '#4cc9b0', so, 90); late(() => lbl(SOCK, 'soket', { lift: 110, c: '#4cc9b0', a: so })); }
      // brauzer soketga yozadi
      const wa = win(t, T('L43', 'yozadi') - 0.3, T('L44', 'paketlarga'), 0.3, 0.3);
      if (wa > 0) for (let i = 0; i < 4; i++) { const p = along(arcPts(Ap('brauzer', 4), SOCK, 60, 12), (t * 1.2 + i / 4) % 1); orb(p[0], p[1], p[2], 6, '#4cc9b0', wa); }
      fly([SOCK, Dp('tarmoq', 0, -40, 20)], fk(t, T('L44', 'koyrnel') - 0.2, T('L44', 'paketlarga') - 0.2, 0.05), '#4cc9b0', { r: 10 });
      late(() => lbl(Dp('tarmoq', -30, -40, 18), 'manzil: 203.0.113.10 · port: 443', { lift: 56, c: '#4cc9b0', a: win(t, T('L44', 'manzil') - 0.3, T('L44', 'drayver') + 0.3, 0.3, 0.3) }));
      // paketlar chiqib ketadi
      const out = NETOUT();
      for (let i = 0; i < 4; i++) fly(out, fk(t, T('L44', 'drayver') + i * 0.18, T('L44', 'jonatadi') + 0.7 + i * 0.18, 0.05), '#4cc9b0', { r: 8, trail: 0.1 });
      const ia = win(t, T('L44', 'kartasi'), T('L44', 'qarab') + 0.5, 0.4, 0.5);
      late(() => lbl([-1700, UY + 60, 0], 'Internet', { size: 40, min: 20, max: 30, icon: 'globe', c: '#9fd3f5', a: ia }));
      // javob paketi qaytadi
      const back = [...out].reverse().concat([SOCK, Ap('brauzer', 6)]);
      fly(back, fk(t, T('L44', 'kelgan') - 0.2, T('L44', 'yetkazadi') + 0.3, 0.1), '#f2c14e', { r: 9, trail: 0.08, label: t > T('L44', 'portiga') - 0.2 ? 'port 50312 → brauzer' : 'javob' });
    },
  };

  // ================= 12. Yuklanish =================
  const BOOT = [['Tok', 'tok'], ['UEFI / BIOS', 'yu-i-ef-ay'], ['GRUB', 'grab'], ['Kernel', 'koyrnelni'], ['systemd · PID 1', 'sistem-di']];
  const bootT = () => [T('L45', 'tok'), T('L45', 'yu-i-ef-ay'), T('L45', 'grab'), T('L46', 'koyrnelni'), T('L47', 'sistem-di')];
  SC.yuklanish = {
    chip: [12, 'Kompyuter qanday yonadi', 'Kompyuter › Yuklanish'],
    state(t) {
      const tok = T('L45', 'tok'), ue = T('L45', 'yu-i-ef-ay'), sc = T('L45', 'tekshiradi'), kr = T('L46', 'koyrnel', 1);
      ST.lit.hw = rise(t, tok, 0.6) * 0.55 + rise(t, sc, 1.2) * 0.45;
      ST.lit.uefi = rise(t, ue - 0.2, 0.5);
      ST.hwHi.uefi = win(t, ue - 0.2, sc + 0.4, 0.3, 0.5);
      for (const k in HW) if (k !== 'uefi') ST.lit[k] = rise(t, sc + ((HW[k].z + 240) / 480) * 1.2, 0.35);
      ST.hwHi.disk = win(t, T('L45', 'grab') - 0.2, T('L46', 'yuklaydi') + 0.3, 0.3, 0.4);
      ST.hwHi.ram = win(t, T('L46', 'xotiraga') - 0.1, T('L46', 'koyrnel', 1) + 0.4, 0.3, 0.4);
      ST.lit.kernel = rise(t, kr, 0.8); ST.lit.wall = rise(t, kr + 0.3, 0.8);
      WD.DORDER.forEach((k, i) => { ST.lit[k] = rise(t, kr + 0.1 * i, 0.6); });
      ST.glow.drayver = win(t, T('L46', 'drayverlarni') - 0.1, T('L46', 'ildiz') + 0.2, 0.3, 0.4);
      ST.glow.fayl = win(t, T('L46', 'ildiz') - 0.1, T('L46', 'birinchi') + 0.6, 0.3, 0.4);
      ST.lit.systemd = rise(t, T('L47', 'sistem-di') - 0.5, 0.8);
    },
    fx(t) {
      const s = SCN('yuklanish');
      const tok = T('L45', 'tok');
      const ba = win(t, tok - 0.1, tok + 1.4, 0.1, 0.5);
      if (ba > 0) { icon3('bolt', 0, HY + 90, 0, 110, COL.amber, ba, 120); pulse(0, HY + 2, 0, 300, COL.amber, prog(t, tok, tok + 1.2), 4); }
      const sc = T('L45', 'tekshiradi');
      const sw = prog(t, sc, sc + 1.2);
      if (sw > 0 && sw < 1) { const z = lerp(-240, 240, sw); withA(0.9, () => line3([[-240, HY + 30, z], [240, HY + 30, z]], '#9fe3c4', 4)); }
      const lab = (p, sstr, a0, a1, c = COL.amber, lift = 60) => late(() => lbl(p, sstr, { size: 30, min: 18, max: 26, lift, c, a: win(t, a0, a1, 0.3, 0.4) }));
      lab(Hp('uefi', 2), 'UEFI / BIOS — apparatni tekshiradi', T('L45', 'yu-i-ef-ay') - 0.1, T('L45', 'grab') - 0.2);
      lab(Hp('disk', 4), 'GRUB — yuklovchi', T('L45', 'grab') - 0.1, T('L46', 'koyrnelni') - 0.1);
      fly(arcPts(Hp('disk', 6), Hp('ram', 26), 120, 20), fk(t, T('L46', 'koyrnelni') - 0.1, T('L46', 'yuklaydi') + 0.4, 0.1), COL.amber, { r: 10, label: 'kernel → xotiraga' });
      lab(Hp('cpu', 4), 'kernel apparatni sozlaydi', T('L46', 'koyrnel', 1), T('L46', 'drayverlarni') - 0.1);
      lab(Dp('drayver', 0, 0, 2), 'drayverlar ishga tushdi', T('L46', 'drayverlarni'), T('L46', 'ildiz') - 0.1, '#c9b8ef');
      lab(Dp('fayl', 0, 0, 2), 'ildiz fayl tizimi «/» ulandi', T('L46', 'ildiz'), T('L46', 'birinchi') + 0.3, '#7bc47f');
      const spark = via(Hp('cpu', 30), [0, KY + 60, 450], [0, KY + 50, 690], [-200, UY + 80, 860], Ap('systemd', -150));
      fly(spark, fk(t, T('L46', 'birinchi'), T('L47', 'bugungi'), 0.3), '#ffffff', { r: 10, label: 'birinchi jarayon' });
      lab(Ap('systemd', 4), 'systemd · PID 1', T('L47', 'sistem-di') - 0.1, s.e + 0.4, '#ffffff', 70);
    },
    ui(t) {
      const s = SCN('yuklanish'), a = win(t, s.s + 0.8, s.e + 0.6, 0.5, 0.6);
      if (a <= 0) return;
      const tt = bootT(), sizes = BOOT.map(([n]) => measure(n, 22, 700).width + 40), gap = 46;
      const total = sizes.reduce((x, y) => x + y, 0) + gap * (BOOT.length - 1);
      let x = 960 - total / 2;
      card(x - 28, 834, total + 56, 76, { a, name: 'boot' });
      BOOT.forEach(([n], i) => {
        const on = t > tt[i] - 0.15, done = i + 1 < BOOT.length && t > tt[i + 1] - 0.15;
        pill(x + sizes[i] / 2, 872, n, { size: 22, c: done ? COL.green : on ? COL.amber : 'rgba(255,255,255,0.25)', color: on ? COL.text : COL.dim, a, badge: true });
        if (i + 1 < BOOT.length) withA(a * (done ? 1 : 0.4), () => { ctx.strokeStyle = done ? COL.green : COL.dim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sizes[i] + 10, 872); ctx.lineTo(x + sizes[i] + gap - 10, 872); ctx.lineTo(x + sizes[i] + gap - 18, 865); ctx.moveTo(x + sizes[i] + gap - 10, 872); ctx.lineTo(x + sizes[i] + gap - 18, 879); ctx.stroke(); });
        x += sizes[i] + gap;
      });
    },
  };

  // ================= 13. systemd =================
  const UNITS = [['veb-server.service', -120, 790, '#6fb37f', 'servis'], ['zaxira.timer', 120, 790, '#f2c14e', 'taymer'], ['ssh.socket', -120, 722, '#4cc9b0', 'soket'], ['home.mount', 120, 722, '#a98bdb', 'ulanish']];
  const GN = [['fayl tizimlari', 0, 1030, 0], ['tarmoq', -150, 930, 1], ['jurnal', 0, 930, 1], ['vaqt', 150, 930, 1], ['veb-server', -150, 830, 2], ['ssh', 0, 830, 2], ['zaxira', 150, 830, 2]];
  const GE = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [3, 6]];
  const TOP = () => Ap('systemd', 2);
  SC.systemd = {
    chip: [13, 'systemd — birinchi jarayon', 'Foydalanuvchi maydoni › systemd'],
    state(t) {
      const s = SCN('systemd');
      ST.lit.systemd = 1;
      ST.appHi.systemd = win(t, T('L48', 'pi-ay-di') - 0.2, T('L49', 'u') + 0.2, 0.3, 0.5) + win(t, T('L51', 'sezadi') - 0.6, T('L51', 'qayta'), 0.2, 0.3);
      ST.appHi.jurnal = win(t, T('L51', 'jurnal') - 0.3, s.e + 0.3, 0.3, 0.5);
      ST.pinSkipA = { systemd: true, jurnal: true };
    },
    fx(t) {
      const s = SCN('systemd'), e = s.e + 0.3;
      late(() => lbl(TOP(), 'PID 1 — hamma jarayonlarning boshlig‘i', { size: 30, min: 18, max: 26, lift: 64, c: '#ffffff', a: win(t, T('L48', 'pi-ay-di') - 0.2, T('L49', 'u'), 0.3, 0.4) }));
      // boshliq: hamma binolarga chiziqlar
      const la = win(t, T('L48', 'hamma') - 0.2, T('L49', 'u') + 0.2, 0.5, 0.5);
      if (la > 0) Object.keys(APP).filter((k) => k !== 'systemd').forEach((k, i) => {
        const pts = arcPts(TOP(), Ap(k, 2), 120, 18);
        withA(la * 0.5, () => line3(pts, '#ffffff', 1.6));
        const p = along(pts, (t * 0.4 + i * 0.13) % 1); orb(p[0], p[1], p[2], 6, APP[k].c, la);
      });
      // kuzatish: ko'z va radar
      const ra = win(t, T('L48', 'kuzatib') - 0.2, T('L49', 'u') + 0.2, 0.4, 0.5);
      if (ra > 0) { const a0 = t * 2.2; withA(ra, () => { ring3(APP.systemd.x, APP.systemd.z, 190, UY + 1, alpha('#ffffff', 0.3), 2); ring3(APP.systemd.x, APP.systemd.z, 190, UY + 1, '#ffffff', 5, 16, a0, a0 + 0.9); }); icon3('eye', APP.systemd.x, APP.systemd.ty + 50, APP.systemd.z, 60, '#ffffff', ra, 80); }
      // unitlar
      const ua = win(t, T('L49', 'yunit') - 0.2, T('L50', 'bogliqliklar') - 0.2, 0.4, 0.5);
      if (ua > 0) {
        const items = UNITS.map(([n, x, z, c, w]) => {
          const k = rise(t, T('L49', w) - 0.2, 0.5);
          return k > 0 && { x, z, y: UY, h: 8, draw() { box({ x, z, w: 220 * back(k), d: 46, y: UY, h: 8, c, a: ua * clamp(k * 2) }); tag(x, UY + 8.5, z, n, { size: 16, min: 15, max: 24, plain: true, mono: true, color: '#10161d', weight: 800, a: ua * clamp(k * 2 - 1) }); } };
        }).filter(Boolean);
        const kt = rise(t, T('L49', 'tarmoq') - 0.3, 0.5);
        if (kt > 0) items.push({ x: 60, z: 890, y: UY, h: 8, draw() { box({ x: 60, z: 890, w: 300 * back(kt), d: 46, y: UY, h: 8, c: '#9fd3f5', a: ua * clamp(kt * 2) }); tag(60, UY + 8.5, 890, 'network-online.target', { size: 16, min: 15, max: 24, plain: true, mono: true, color: '#10161d', weight: 800, a: ua * clamp(kt * 2 - 1) }); } });
        drawSorted(items);
        const ka = easeOut(prog(t, T('L49', 'keyin') - 0.4, T('L49', 'tushadi')));
        if (ka > 0) withA(ua, () => line3(sub([[10, UY + 9, 866], [-80, UY + 9, 814]], 0, ka, 6), COL.amber, 4));
        late(() => lbl([-215, UY + 9, 840], 'After= (keyin)', { size: 11, mono: true, lift: 0, c: COL.amber, a: ua * clamp(ka * 2 - 1) }));
      }
      // bog'liqlik grafi
      const ga = win(t, T('L50', 'bogliqliklar') - 0.3, e, 0.5, 0.5);
      if (ga > 0) {
        const st = [T('L50', 'tuzadi'), T('L50', 'parallel'), T('L50', 'parallel') + 1.0];
        const crash = T('L51', 'yiqilsa'), rest = T('L51', 'qayta');
        const kE = easeOut(prog(t, T('L50', 'bogliqliklar'), T('L50', 'tuzadi') + 0.4));
        withA(ga, () => GE.forEach(([a, b]) => { const A2 = GN[a], B2 = GN[b]; line3(sub([[A2[1], UY + 1, A2[2] - 20], [B2[1], UY + 1, B2[2] + 20]], 0, kE, 6), alpha('#ffffff', 0.55), 2.5); }));
        const items = GN.map(([n, x, z, lay], i) => {
          const pr = prog(t, st[lay], st[lay] + 0.8);
          const isWeb = i === 4, down = isWeb ? clamp(ease(prog(t, crash, crash + 0.5)) - ease(prog(t, rest - 0.1, rest + 0.6))) : 0;
          const c = isWeb && down > 0.02 ? '#ef5b5b' : mix('#3a4554', '#5bd08a', pr);
          const k = rise(t, T('L50', 'bogliqliklar') - 0.2 + lay * 0.15, 0.5);
          return { x, z, y: UY, h: 14, draw() {
            box({ x, z, w: 128, d: 40, y: UY, h: Math.max(1, 14 * back(k) * (1 - down)), c, a: ga * clamp(k * 2) });
            tag(x, UY + 14 * (1 - down) + 0.5, z, n, { size: 16, min: 15, max: 24, plain: true, color: '#10161d', weight: 800, a: ga * clamp(k * 2 - 1) * (1 - down * 0.6) });
          } };
        });
        drawSorted(items);
        late(() => lbl([0, UY + 14, 1075], 'bog‘liq bo‘lmaganlar — bir vaqtda (parallel)', { size: 11, lift: 20, c: COL.green, a: ga * win(t, T('L50', 'parallel') - 0.1, T('L50', 'shuning') + 0.6, 0.3, 0.4) }));
        // yiqilish va qayta ishga tushirish
        const nb = [GN[4][1], UY + 14, GN[4][2]];
        fly(arcPts(TOP(), nb, 80, 16), fk(t, T('L51', 'sistem-di') - 0.2, T('L51', 'sezadi'), 0.1), '#ffffff', { r: 8 });
        late(() => lbl([nb[0], UY + 2, nb[2] - 52], 'yiqildi', { size: 11, lift: 0, c: '#ff8a80', a: win(t, crash + 0.1, rest - 0.1, 0.2, 0.3) }));
        late(() => lbl([nb[0], UY + 2, nb[2] - 52], 'Restart=on-failure', { size: 11, mono: true, lift: 0, c: COL.green, a: win(t, rest + 0.3, T('L51', 'servislarning') + 0.8, 0.3, 0.4) }));
        // loglar jurnalga
        const lg = win(t, T('L51', 'servislarning') - 0.2, e, 0.3, 0.5);
        if (lg > 0) GN.forEach(([, x, z], i) => { const p = along(arcPts([x, UY + 16, z], Ap('jurnal', 2), 90, 16), (t * 0.7 + i * 0.14) % 1); orb(p[0], p[1], p[2], 6, '#b9a27c', lg); });
        late(() => lbl(Ap('jurnal', 2), 'jurnal (journald) — hamma loglar', { size: 11, lift: 96, c: '#e3cfa6', a: win(t, T('L51', 'jurnal') - 0.2, e, 0.3, 0.4) }));
      }
    },
    ui(t) {
      const a = win(t, T('L49', 'masalan') - 0.2, T('L50', 'bogliqliklar'), 0.4, 0.5);
      if (a <= 0) return;
      termCard(60, 640, 600, [{ s: '# veb-server.service', c: '#94a3b3' }, '[Unit]', { s: 'After=network-online.target', c: '#ffe2a8' }, 'Wants=network-online.target'], { a, title: 'unit fayli' });
    },
  };

  // ================= 14. Qobiq (shell) =================
  const RC = [960, -960], RR = 180;
  const ST6 = [['taklif ($)', 90, 'taklifni'], ['o‘qish', 30, 'buyruqni'], ['so‘zlarga ajratish', -30, 'sozlarga'], ['PATH bo‘yicha qidirish', -90, 'pat'], ['fork + exec', -150, 'fork'], ['kutish', 150, 'kutadi']];
  const stP = (deg, y = UY + 2) => [RC[0] + Math.cos((deg * Math.PI) / 180) * RR, y, RC[1] + Math.sin((deg * Math.PI) / 180) * RR];
  SC.qobiq = {
    chip: [14, 'Qobiq (shell)', 'Foydalanuvchi maydoni › Terminal › bash'],
    state(t) {
      const s = SCN('qobiq');
      ST.appHi.terminal = win(t, T('L52', 'terminal') - 0.2, T('L52', 'uning') + 0.3, 0.3, 0.4);
      ST.pinA = 0;
      ST.hookApp.terminal = (a, tt, y1) => {
        const sa = win(tt, s.s - 0.5, s.e + 0.5, 0.6, 0.6);
        if (sa <= 0) return;
        rect3(a.x, a.z, a.w - 40, a.d - 40, y1 + 0.5, alpha('#0b1015', sa), alpha('#5bd08a', 0.6 * sa), 2);
        icon3('term', a.x, y1 + 1, a.z + 30, 60, '#5bd08a', sa, 80);
        const kb = rise(tt, T('L52', 'qobiq', 1) - 0.2, 0.7);
        if (kb > 0) { box({ x: a.x, z: a.z - 40, w: 76, d: 64, y: y1, h: 38 * back(kb), c: '#7bc47f', a: sa * clamp(kb * 2) }); tag(a.x, y1 + 38 * back(kb) + 0.5, a.z - 40, 'bash', { size: 13, min: 14, max: 22, plain: true, mono: true, color: '#0f1a10', weight: 800, a: sa * clamp(kb * 2 - 1) }); }
      };
    },
    fx(t) {
      const s = SCN('qobiq'), e = s.e + 0.3;
      late(() => lbl(Ap('terminal', 2), 'Terminal = oyna', { size: 11, lift: 40, c: '#e8eef5', a: win(t, T('L52', 'terminal') - 0.1, T('L53', 'qobiq') + 0.4, 0.3, 0.4) }));
      late(() => lbl(Ap('terminal', 40), 'bash = qobiq dasturi', { size: 11, lift: 96, c: '#7bc47f', a: win(t, T('L52', 'bash') - 0.4, T('L53', 'qobiq') + 0.4, 0.3, 0.4) }));
      // aylana
      const ringA = win(t, T('L53', 'aylana') - 0.3, T('L55', 'ikki') - 0.2, 0.5, 0.5) * 1 + win(t, T('L55', 'ikki') - 0.2, e, 0.4, 0.5) * 0.22;
      if (ringA > 0) {
        withA(ringA, () => { E.disc3(RC[0], RC[1], RR + 30, UY + 0.5, 'rgba(10,14,19,0.55)'); ring3(RC[0], RC[1], RR, UY + 1, alpha('#7bc47f', 0.8), 4); });
        ST6.forEach(([n, deg, w], i) => {
          const p = stP(deg), on = win(t, T(i === 5 ? 'L54' : i === 4 ? 'L54' : 'L53', w) - 0.2, 1e9, 0.3);
          withA(ringA * (0.4 + 0.6 * on), () => E.disc3(p[0], p[2], 26, UY + 1.5, '#1f2b22', '#7bc47f', 3));
          late(() => lbl(p, n, { size: 11, lift: deg === -90 ? 0 : 44, c: '#7bc47f', a: ringA * on * (t < T('L55', 'ikki') ? 1 : 0) }));
        });
        // bash shari aylana bo'ylab
        const way = [[90, T('L53', 'taklifni')], [30, T('L53', 'buyruqni')], [-30, T('L53', 'sozlarga')], [-90, T('L53', 'pat')], [-150, T('L54', 'fork')], [-210, T('L54', 'qobiq')], [-270, T('L54', 'taklif')]];
        let deg = 90;
        for (let i = 0; i + 1 < way.length; i++) if (t > way[i + 1][1] - 0.6) deg = lerp(way[i][0], way[i + 1][0], ease(prog(t, way[i + 1][1] - 0.6, way[i + 1][1])));
        if (t > T('L53', 'taklifni') - 0.4 && t < T('L55', 'ikki')) {
          const p = stP(deg, UY + 28);
          orb(p[0], p[1], p[2], 12, '#7bc47f', 1);
        }
      }
      late(() => lbl([RC[0], UY + 2, RC[1]], 'bash sikli', { mono: true, c: '#7bc47f', a: win(t, T('L53', 'aylana') - 0.2, T('L54', 'fork') + 0.2, 0.4, 0.3) }));
      // so'zlar, PATH
      const wd = win(t, T('L53', 'sozlarga') - 0.1, T('L53', 'pat') - 0.2, 0.3, 0.3);
      ['ls', '-l', '/etc'].forEach((w, i) => late(() => lbl([RC[0] - 110 + i * 110, UY + 2, RC[1] - RR - 80], w, { size: 12, mono: true, lift: 0, c: '#e8eef5', a: wd * rise(t, T('L53', 'sozlarga') + i * 0.18, 0.3) })));
      const pa = win(t, T('L53', 'pat') - 0.1, T('L54', 'fork') - 0.2, 0.3, 0.3);
      late(() => lbl([RC[0], UY + 2, RC[1] - RR - 80], '/usr/local/bin — yo‘q', { size: 12, mono: true, lift: 0, c: '#ff8a80', a: pa * rise(t, T('L53', 'papkalardan'), 0.3) }));
      late(() => lbl([RC[0], UY + 2, RC[1] - RR - 140], '/usr/bin/ls — topildi', { size: 12, mono: true, lift: 0, c: COL.green, a: pa * rise(t, T('L53', 'qidiradi'), 0.3) }));
      // fork → exec → ls bloki
      const tf = T('L54', 'fork'), tx = T('L54', 'egzek'), tw = T('L54', 'tugashini');
      const cp = prog(t, tf, tf + 0.9);
      if (cp > 0 && cp < 1) { const p = along([stP(-150, UY + 28), [RC[0], UY + 28, RC[1]]], ease(cp)); orb(p[0], p[1], p[2], 11, '#7bc47f', 0.8); }
      const lk = rise(t, tf + 0.9, 0.4) * (1 - rise(t, tw + 0.6, 0.6));
      if (lk > 0.01 && t < T('L55', 'ikki')) {
        const c = mix('#7bc47f', '#5b8fd6', prog(t, tx, tx + 0.6));
        box({ x: RC[0], z: RC[1], w: 64, d: 64, y: UY, h: 36 * back(lk), c, a: clamp(lk * 2) });
        tag(RC[0], UY + 36 * back(lk) + 0.5, RC[1], t > tx + 0.3 ? 'ls' : 'bash', { size: 13, min: 14, max: 22, plain: true, mono: true, color: '#0f141b', weight: 800, a: clamp(lk * 2 - 1) });
      }
      late(() => lbl([RC[0], UY + 2, RC[1] - 70], 'fork() — o‘zidan nusxa', { size: 11, lift: 0, c: '#7bc47f', a: win(t, tf + 0.3, tx - 0.1, 0.3, 0.3) }));
      late(() => lbl([RC[0], UY + 2, RC[1] - 70], 'exec() — nusxa endi ls', { size: 11, lift: 0, c: '#9fc3f0', a: win(t, tx, tw - 0.2, 0.3, 0.3) }));
      late(() => lbl([RC[0], UY + 2, RC[1] - 70], 'bash kutadi', { size: 11, icon: 'clock', lift: 0, c: '#ffe2a8', a: win(t, T('L54', 'kutadi') - 0.4, T('L54', 'taklif') - 0.2, 0.3, 0.3) }));
      // quvur
      const pa2 = win(t, T('L55', 'ikkita') - 0.3, T('L56', 'kontrol') - 0.4, 0.4, 0.5);
      if (pa2 > 0) {
        const items = [{ x: 850, z: -960, y: UY, h: 36, c: '#5b8fd6', w: 70, d: 60, a: pa2 }, { x: 1070, z: -960, y: UY, h: 36, c: '#d27aa0', w: 70, d: 60, a: pa2 }];
        drawSorted(items);
        const kq = rise(t, T('L55', 'quvur') - 0.3, 0.5);
        if (kq > 0) withA(pa2, () => box({ x: 960, z: -960, w: 150 * kq, d: 22, y: UY + 12, h: 14, c: COL.amber, top: '#ffd27a', a: 0.75 }));
        late(() => { lbl([850, UY + 36, -960], 'ls /etc', { size: 12, mono: true, lift: 34, c: '#9fc3f0', a: pa2 }); lbl([1070, UY + 36, -960], 'wc -l', { size: 12, mono: true, lift: 34, c: '#e9a7c4', a: pa2 }); });
        late(() => lbl([960, UY + 2, -1012], 'quvur (kernel ichida)', { size: 11, lift: 0, c: COL.amber, a: pa2 * kq }));
        const fl = win(t, T('L55', 'birining') - 0.3, T('L56', 'kontrol') - 0.4, 0.3, 0.4);
        if (fl > 0) for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i / 4) % 1; orb(lerp(890, 1030, k), UY + 20, -960, 6, '#ffffff', fl); }
      }
      // Ctrl+C → SIGINT
      const sl = win(t, T('L56', 'kontrol') - 0.6, e, 0.4, 0.5);
      if (sl > 0) {
        const dn = ease(prog(t, T('L56', 'toxtaydi') - 0.2, T('L56', 'toxtaydi') + 0.6));
        const sh = t > T('L56', 'yuboradi') && t < T('L56', 'toxtaydi') ? Math.sin(t * 50) * 4 : 0;
        if (dn < 0.99) box({ x: RC[0] + sh, z: RC[1], w: 76, d: 64, y: UY, h: 36 * (1 - dn), c: '#5fa8a0', a: sl * (1 - dn * 0.6) });
        late(() => lbl([RC[0], UY + 2, RC[1] - 70], dn > 0.5 ? 'sleep 100 — to‘xtadi' : 'sleep 100', { size: 12, mono: true, lift: 0, c: '#8fd8cf', a: sl }));
        late(() => lbl(Ap('terminal', 2), 'Ctrl+C', { size: 13, icon: 'key', lift: 50, c: COL.amber, a: win(t, T('L56', 'kontrol') - 0.1, T('L56', 'signal') + 0.5, 0.2, 0.4) }));
        const sp = arcPts(GS, [RC[0], UY + 30, RC[1]], 220, 24);
        fly(sp, fk(t, T('L56', 'koyrnel') - 0.1, T('L56', 'yuboradi') + 0.3, 0.2), COL.amber, { r: 10, label: 'SIGINT (signal)' });
      }
    },
    ui(t) {
      const s = SCN('qobiq'), a = win(t, T('L53', 'qobiq') - 0.2, s.e + 0.2, 0.4, 0.5);
      if (a <= 0) return;
      const lines = [];
      const P = '$ ';
      lines.push({ s: P + typed('ls -l /etc', t, T('L53', 'buyruqni') - 0.6, 12), cur: t < T('L54', 'taklif') });
      if (t > T('L54', 'kutadi')) lines.push({ s: '  ··· natija ···', c: '#5d6b7a' });
      if (t > T('L54', 'taklif')) lines.push({ s: P + typed('ls /etc | wc -l', t, T('L55', 'tik') - 0.6, 14), cur: t < T('L55', 'kirishiga') });
      if (t > T('L55', 'oqadi')) lines.push({ s: '  ··· natija ···', c: '#5d6b7a' });
      if (t > T('L56', 'kontrol') - 1.4) lines.push({ s: P + typed('sleep 100', t, T('L56', 'kontrol') - 1.4, 14), cur: t < T('L56', 'kontrol') });
      if (t > T('L56', 'kontrol')) lines.push({ s: '^C', c: '#ffe2a8' });
      if (t > T('L56', 'toxtaydi')) lines.push({ s: P, cur: true });
      termCard(60, 930 - (52 + Math.min(6, lines.length) * 40 + 16), 600, lines.slice(-6), { a, title: 'bash' });
    },
  };

  // ================= 15. Bitta buyruqning yo'li =================
  const CAT = [360, UY, -790];
  const pOpen = () => via([CAT[0], UY + 40, CAT[2]], [120, UY + 40, -740], GS, Dp('kirish', 0, 0, 20), Dp('huquq', 0, 0, 20), Dp('fayl', 0, 0, 20), Dp('drayver', 0, 60, 20), Hp('disk', 6));
  const pRead = () => via(Hp('disk', 6), Dp('kirish', 60, 40, 20), GS, [120, UY + 40, -740], [CAT[0], UY + 40, CAT[2]]);
  const pWrite = () => via([CAT[0], UY + 40, CAT[2]], [120, UY + 40, -740], GS, [200, UY + 50, -820], Ap('terminal', 6));
  SC.sayohat = {
    chip: [15, 'Bitta buyruqning yo‘li', 'Butun tizim bo‘ylab'],
    state(t) {
      ST.hwHi.kbd = win(t, T('L58', 'uzilish') - 0.3, T('L58', 'drayver'), 0.2, 0.3);
      ST.glow.drayver = win(t, T('L58', 'drayver') - 0.1, T('L58', 'terminal') + 0.2, 0.2, 0.3) + win(t, T('L59', 'disk') - 0.2, T('L59', 'oqiydi') + 0.3, 0.2, 0.3);
      ST.appHi.terminal = win(t, T('L58', 'terminal') - 0.1, T('L58', 'enter') + 0.3, 0.2, 0.3) + win(t, T('L60', 'terminalga') - 0.1, T('L60', 'paydo') + 0.8, 0.2, 0.4);
      ST.glow.kirish = win(t, T('L59', 'oupen') - 0.1, T('L59', 'yuboradi') + 0.6, 0.2, 0.3);
      ST.glow.huquq = win(t, T('L59', 'huquqlarni') - 0.2, T('L59', 'tekshiradi') + 0.8, 0.2, 0.3);
      ST.glow.fayl = win(t, T('L59', 'aynodni') - 0.3, T('L59', 'topadi') + 0.6, 0.2, 0.3);
      ST.hwHi.disk = win(t, T('L59', 'bloklarni') - 0.1, T('L60', 'rid') + 0.4, 0.2, 0.3);
      ST.pinD = 1; ST.pinOne = { kirish: ST.glow.kirish, drayver: ST.glow.drayver };
    },
    fx(t) {
      const s = SCN('sayohat'), e = s.e + 0.3;
      // tugma: kbd → cpu → drayver → terminal
      const kp = via(Hp('kbd', 4), Hp('cpu', 20), Dp('drayver', 0, 150, 18), [-200, KY + 60, -560], GS, [200, UY + 50, -820], Ap('terminal', 6));
      fly(kp, fk(t, T('L58', 'uzilish') - 0.3, T('L58', 'terminal') + 0.3, 0.1), '#ff8a80', { r: 9, trail: 0.12, label: 'tugma' });
      // cat jarayoni
      const ck = rise(t, T('L58', 'fork') - 0.1, 0.5);
      if (ck > 0) { box({ x: CAT[0], z: CAT[2], w: 54, d: 50, y: UY, h: 30 * back(ck), c: '#5b8fd6', a: clamp(ck * 2) * win(t, 0, e, 0, 0.5) }); late(() => lbl([CAT[0], UY + 30, CAT[2]], 'cat', { size: 30, mono: true, min: 16, max: 24, lift: 40, c: '#9fc3f0', a: clamp(ck * 2 - 1) * win(t, 0, e, 0, 0.5) })); }
      late(() => lbl(Ap('terminal', 4), 'bash: cat ni topdi → fork + exec', { size: 30, min: 16, max: 24, lift: 60, c: '#7bc47f', a: win(t, T('L58', 'ket') - 0.2, T('L58', 'qiladi') + 0.8, 0.3, 0.4) }));
      // open() yo'li
      const op = pOpen(), t0 = T('L59', 'ket'), t1 = T('L59', 'oqiydi') + 0.1;
      const ko = fk(t, t0, t1, 0.4);
      withA(win(t, t0, e, 0.3, 0.6) * 0.3, () => line3(sub(op, 0, clamp(prog(t, t0, t1)), 60), COL.amber, 3));
      fly(op, ko, COL.amber, { r: 10, trail: 0.06, label: 'open()' });
      const ev = [[Dp('huquq', 0, 0, 2), 'Xavfsizlik: huquq ✓', T('L59', 'huquqlarni'), T('L59', 'fayl'), '#e8687a'], [Dp('fayl', 0, 0, 2), 'Fayl tizimi: inode topildi', T('L59', 'aynodni') - 0.2, T('L59', 'disk'), '#7bc47f'], [Hp('disk', 4), 'disk bloklari o‘qildi', T('L59', 'bloklarni'), T('L59', 'oqiydi') + 1.2, '#d6dbe1']];
      ev.forEach(([p, sstr, a0, a1, c]) => late(() => lbl(p, sstr, { size: 30, min: 16, max: 24, lift: 70, c, a: win(t, a0, a1, 0.3, 0.4) })));
      // read va write
      fly(pRead(), fk(t, T('L60', 'rid') - 0.3, T('L60', 'xotirasiga') + 0.4, 0.1), COL.green, { r: 10, trail: 0.08, label: 'read()' });
      fly(pWrite(), fk(t, T('L60', 'rayt') - 0.2, T('L60', 'terminalga') + 0.4, 0.2), '#9fc3f0', { r: 10, trail: 0.1, label: 'write()' });
    },
    ui(t) {
      const s = SCN('sayohat'), a = win(t, T('L57', 'siz') - 0.4, s.e + 0.2, 0.4, 0.5);
      if (a <= 0) return;
      const lines = [{ s: '$ ' + typed('cat eslatma.txt', t, T('L57', 'ket') - 0.3, 9), cur: t < T('L60', 'paydo') }];
      if (t > T('L60', 'matn') - 0.2) lines.push({ s: 'Ertaga soat 9:00 da — Linux darsi', c: '#ffe2a8' }, { s: '$ ', cur: true });
      termCard(60, 930 - (52 + lines.length * 40 + 16), 640, lines, { a, title: 'bash' });
    },
  };

  // ================= Xulosa =================
  function phone(x, y, s, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, s * 0.08); rrect(x - s * 0.22, y - s * 0.38, s * 0.44, s * 0.76, s * 0.08); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y + s * 0.28, s * 0.04, 0, 6.2832); ctx.fillStyle = c; ctx.fill(); ctx.restore(); }
  const WHERE = [['Serverlar', 'serverlarda', 'server', 60, 300], ['Android telefonlar', 'android', 'phone', 60, 480], ['Routerlar', 'routerlarda', 'net', 1420, 300], ['Superkompyuterlar', 'superkompyuterlarda', 'chip', 1420, 480]];
  SC.xulosa = {
    state(t) {
      ST.pinD = 0;
      const k = win(t, T('L62', 'koyrnel') - 0.2, T('L62', 'sistem-di') + 0.4, 0.3, 0.5);
      for (const id of WD.DORDER) ST.glow[id] = k * 0.8;
      ST.appHi.systemd = win(t, T('L62', 'sistem-di') - 0.2, T('L62', 'qobiq') + 0.4, 0.3, 0.5);
      ST.appHi.terminal = win(t, T('L62', 'qobiq') - 0.2, TS('L63') + 0.4, 0.3, 0.5);
    },
    fx(t) {
      const a1 = win(t, T('L62', 'koyrnel') - 0.2, TS('L63') + 0.4, 0.3, 0.5);
      late(() => lbl(Hp('cpu', 10), 'kernel — taqsimlaydi va himoya qiladi', { size: 46, min: 18, max: 26, lift: 120, c: COL.amber, a: a1 }));
      late(() => lbl(Ap('systemd', 2), 'systemd — boshqaradi', { size: 46, min: 18, max: 26, lift: 50, c: '#ffffff', a: win(t, T('L62', 'sistem-di') - 0.2, TS('L63') + 0.4, 0.3, 0.5) }));
      late(() => lbl(Ap('terminal', 2), 'qobiq — siz bilan gaplashadi', { size: 46, min: 18, max: 26, lift: 50, c: '#7bc47f', a: win(t, T('L62', 'qobiq') - 0.2, TS('L63') + 0.4, 0.3, 0.5) }));
    },
    ui(t) {
      const s = SCN('xulosa');
      WHERE.forEach(([n, w, ic, x, y]) => {
        const a = win(t, T('L61', w) - 0.2, T('L62', 'endi') + 0.2, 0.4, 0.5);
        if (a <= 0) return;
        card(x, y, 440, 124, { a, name: n });
        withA(a, () => (ic === 'phone' ? phone : ICON[ic])(x + 64, y + 62, 64, '#9fd3f5'));
        text(x + 120, y + 72, n, { size: 30, weight: 700, a });
      });
      const c = win(t, TS('L63') - 0.2, s.e + 1, 0.5, 0.5);
      if (c > 0) {
        withA(c, () => { const gr = ctx.createLinearGradient(0, 600, 0, 1080); gr.addColorStop(0, 'rgba(11,16,22,0)'); gr.addColorStop(1, 'rgba(11,16,22,0.88)'); ctx.fillStyle = gr; ctx.fillRect(0, 600, 1920, 480); });
        card(560, 740, 800, 140, { a: c, c: COL.amber, name: 'cta' });
        text(960, 794, 'Amalda sinab ko‘ring', { size: 26, color: COL.dim, align: 'center', a: c });
        text(960, 846, 'docs.kamgapir.uz — Linux qo‘llanmasi', { size: 38, weight: 800, color: COL.amber, align: 'center', a: c });
      }
    },
  };
})(window);
