// anim.js — kamera yo'li (SC._cam), har kadr tartibi va poster.
// Tartib: kamera → dunyo holati (_base + sahnalar state) → dunyo → fx → pinlar → kechiktirilgan yorliqlar → chip va kartalar.
(function () {
  const E = window.E, WD = window.WD, SC = window.SC, SCU = window.SCU, SY = window.SY, TM = window.TM;
  const { ctx, clamp, lerp, ease, win } = E;
  window.OVERFLOWS = [];
  const ORDER = ['hook', 'os', 'linux', 'chegara', 'kernel', 'jarayon', 'navbat', 'xotira', 'fayl', 'huquq', 'drayver', 'tarmoq', 'yuklanish', 'systemd', 'qobiq', 'sayohat', 'xulosa'];
  const S = TM.scenes;

  // ---------- kamera
  const KEYS = [];
  let cur = null;
  const set = (s) => { cur = { x: 0, y: 0, z: 0, d: 1000, p: 1, yaw: 0, ...s }; KEYS.length = 0; KEYS.push({ t: -1, ...cur }); };
  const go = (t0, dur, st, o = {}) => {
    const last = KEYS[KEYS.length - 1];
    if (t0 < last.t - 1e-6) { console.error(`kamera kaliti tartibsiz: ${t0} < ${last.t}`); t0 = last.t; }
    if (t0 > last.t + 1e-6) KEYS.push({ t: t0, ...cur });
    cur = { ...cur, ...st };
    KEYS.push({ t: t0 + dur, ...cur, arc: o.arc ?? true });
  };
  SC._cam(go, set);
  const FIELDS = ['x', 'y', 'z', 'p', 'yaw'];
  function camAt(t) {
    if (t <= KEYS[0].t) return KEYS[0];
    for (let i = 0; i + 1 < KEYS.length; i++) {
      const a = KEYS[i], b = KEYS[i + 1];
      if (t > b.t) continue;
      const k = ease((t - a.t) / Math.max(1e-6, b.t - a.t)), o = {};
      FIELDS.forEach((n) => { o[n] = lerp(a[n], b[n], k); });
      // uzoq parvozda kamera yuqoriga ko'tarilib o'tadi (yoy)
      const dist = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(a.d, b.d);
      const bump = b.arc && dist * 0.9 > m ? Math.log((dist * 0.9) / m) : 0;
      o.d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), k) + bump * Math.sin(Math.PI * k));
      return o;
    }
    return KEYS[KEYS.length - 1];
  }
  const moving = (t) => {
    const a = camAt(t), b = camAt(t + 0.04);
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) + Math.abs(a.d - b.d) > 0.05 || Math.abs(a.p - b.p) + Math.abs(a.yaw - b.yaw) > 1e-5;
  };
  window.camAt = camAt;

  const active = (n, t, pad = 3) => S[n] && t >= S[n].s - pad && t <= S[n].e + pad;
  function vignette() {
    const gr = ctx.createRadialGradient(960, 500, 520, 960, 500, 1250);
    gr.addColorStop(0, 'rgba(5,8,12,0)'); gr.addColorStop(1, 'rgba(5,8,12,0.55)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 1920, 1080);
  }
  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    window.OVERFLOWS.length = 0;
    SY.now = t;
    E.setCam(camAt(t)); E.cam.moving = moving(t);
    WD.resetST(); SC._base(t);
    ORDER.forEach((n) => { if (SC[n] && SC[n].state && active(n, t)) SC[n].state(t); });
    WD.drawWorld(t);
    vignette();
    ORDER.forEach((n) => { if (SC[n] && SC[n].fx && active(n, t)) SC[n].fx(t); });
    WD.pins();
    SC._lateRun();
    ORDER.forEach((n) => {
      const sc = SC[n];
      if (!sc) return;
      if (sc.chip && t >= S[n].s - 0.6 && t <= S[n].e + 0.6) {
        const a = win(t, S[n].s - 0.2, S[n].e - 0.1, 0.6, 0.5);
        SCU.chip(sc.chip[0], sc.chip[1], sc.crumbs ? sc.crumbs(t) : sc.chip[2], a);
      }
      if (sc.ui && active(n, t)) sc.ui(t);
    });
    const fin = Math.max(1 - clamp(t / 0.8), clamp((t - (TM.end - 1.6)) / 1.4));
    if (fin > 0) { ctx.globalAlpha = fin; ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, 1920, 1080); ctx.globalAlpha = 1; }
  }
  window.render = render;
  window.DURATION = TM.end;
  // poster: shahar o'ngda, sarlavha chapda, markaz (960,540) bo'sh
  window.renderPoster = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    E.setCam({ x: -1450, y: 0, z: -180, d: 2700, p: 0.95, yaw: 0.32 }); E.cam.moving = true;
    WD.resetST(); SC._base(400);
    WD.drawWorld(400);
    vignette();
    const gr = ctx.createLinearGradient(0, 0, 1100, 0);
    gr.addColorStop(0, 'rgba(8,12,17,0.94)'); gr.addColorStop(1, 'rgba(8,12,17,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 1920, 1080);
    E.text(110, 400, 'Linux', { size: 150, weight: 800, noreg: true });
    E.text(114, 482, 'ichiga sayohat', { size: 64, weight: 700, noreg: true });
    E.text(116, 556, 'Operatsion tizim qanday ishlaydi', { size: 34, weight: 600, color: E.COL.amber, noreg: true });
    E.text(116, 612, 'kernel · jarayonlar · xotira · fayllar · huquqlar · systemd · shell', { size: 24, color: E.COL.dim, noreg: true });
  };
  if (location.hash === '#play') {
    const t0 = performance.now();
    const loop = () => { render(((performance.now() - t0) / 1000) % TM.end); requestAnimationFrame(loop); };
    document.fonts.ready.then(loop);
  } else render(0);
})();
