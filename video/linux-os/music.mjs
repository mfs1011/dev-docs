// Linux ichiga sayohat (v3) — musiqa: tungi shahar ustidan sokin, qiziquvchan ambient.
// Re minor, 80 BPM, Dm9–B♭maj7–Fmaj7–Cadd9; iliq pad, kalimba-pluck arpedjio, sub-bas, yumshoq ritm. Effektlar — cues.js.
// Dramaturgiya: hook — faqat pad va pluck; sarlavhada bas kiradi; os sahnasidan yengil ritm;
// yuklanishda kompyuter qorong'i — faqat pad qoladi, kernel yonganda bas, "parallel" so'zida ritm qaytadi;
// xulosada ritm tushadi, oxirida pad bilan so'nadi.
import './voice/timing.js';
import './sync.js';
import './cues.js';
import fs from 'node:fs';

const TM = globalThis.TM, CUES = globalThis.CUES, { L, W } = globalThis.SY, S = TM.scenes;
const SR = 44100, END = TM.end, DUR = END + 0.5, N = Math.ceil(DUR * SR), TAU = Math.PI * 2;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const pad = bus(), pl = bus(), drums = bus(), sfx = bus(), send = bus(), bass = new Float32Array(N);
let seed = 1991;
const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const put = (b, i, l, r) => { if (i >= 0 && i < N) { b[0][i] += l; b[1][i] += r; } };
const panLR = (p) => [Math.cos((p + 1) * Math.PI / 4), Math.sin((p + 1) * Math.PI / 4)];
// tez sinus: jadval
const TB = 8192, SIN = new Float32Array(TB + 1);
for (let i = 0; i <= TB; i++) SIN[i] = Math.sin((i / TB) * TAU);
const fsin = (ph) => { const x = (ph - Math.floor(ph)) * TB, i = x | 0; return SIN[i] + (SIN[i + 1] - SIN[i]) * (x - i); }; // ph — aylanishlarda

const BPM = 80, BEAT = 60 / BPM, BAR = BEAT * 4;
const CHORDS = [
  { root: 38, notes: [57, 60, 64, 65, 69] }, // Dm9: A C E F A
  { root: 34, notes: [57, 58, 62, 65, 69] }, // B♭maj7: A B♭ D F A
  { root: 41, notes: [57, 60, 64, 65, 72] }, // Fmaj7: A C E F C
  { root: 36, notes: [55, 60, 62, 64, 67] }, // Cadd9: G C D E G
];

// ---- bo'limlar ----
const tTitle = W('L3', 'bugun');
const tDark = S.yuklanish.s - 0.3, tUefi = W('L45', 'yu-i-ef-ay'), tKern = W('L46', 'koyrnel', 1), tPar = W('L50', 'parallel');
const tOut = S.xulosa.s;
const fadeEnd = (t) => 1 - ramp(t, END - 3.5, END);
const padG = (t) => (0.75 + 0.25 * ramp(t, tTitle - 1, tTitle + 2)) * fadeEnd(t);
const plG = (t) => (0.55 + 0.45 * ramp(t, tTitle - 1, tTitle + 1)) * (1 - ramp(t, tDark - 0.5, tDark + 0.5) + ramp(t, tUefi - 0.3, tUefi + 1.5)) * (1 - 0.3 * ramp(t, tOut, tOut + 3)) * fadeEnd(t);
const bassG = (t) => ramp(t, tTitle - 0.3, tTitle + 1.2) * (1 - ramp(t, tDark - 0.5, tDark + 0.5) + ramp(t, tKern - 0.3, tKern + 1)) * (1 - ramp(t, END - 6, END - 1.5));
const beatG = (t) => ramp(t, S.os.s + 1, S.os.s + 4) * (1 - ramp(t, tDark - 0.8, tDark) + ramp(t, tPar - 0.4, tPar + 0.6)) * (1 - ramp(t, tOut - 1.5, tOut + 1));

// ---- pad: har akkord 2 takt, sekin hujum, kesishib o'tadi ----
const PADLEN = BAR * 2;
for (let b = 0; b * PADLEN < DUR; b++) {
  const ch = CHORDS[b % 4], t0 = b * PADLEN, len = PADLEN + 2.2, i0 = Math.floor(t0 * SR);
  ch.notes.slice(0, 4).forEach((m, ni) => {
    const f = mtof(m - 12), [gl, gr] = panLR((ni - 1.5) * 0.45);
    const det = [0.997, 1.003], phs = [noise() * 0.5 + 0.5, noise() * 0.5 + 0.5];
    for (let j = 0; j < len * SR; j++) {
      const t = j / SR, i = i0 + j;
      if (i >= N) break;
      const env = Math.min(1, t / 1.6) * (t < PADLEN ? 1 : Math.max(0, 1 - (t - PADLEN) / 2.2));
      if (env <= 0) continue;
      const g = padG(t0 + t) * env * 0.016;
      let v = 0;
      for (let d = 0; d < 2; d++) { const ph = f * det[d] * t + phs[d]; v += fsin(ph) + 0.32 * fsin(2 * ph) + 0.12 * fsin(3 * ph); }
      const sw = 1 + 0.15 * fsin(0.11 * (t0 + t) + ni * 0.25); // sekin "nafas"
      put(pad, i, v * g * gl * sw, v * g * gr * (2 - sw));
    }
  });
}

// ---- kalimba-pluck: sakkizlik arpedjio, ba'zi notalar tashlab ketiladi ----
function pluck(t0, m, vel, p) {
  const i0 = Math.floor(t0 * SR), f = mtof(m), [gl, gr] = panLR(p);
  for (let j = 0; j < 1.6 * SR; j++) {
    const t = j / SR, env = (1 - Math.exp(-t / 0.002)) * Math.exp(-t / 0.42);
    const I = 0.2 * Math.exp(-t / 0.06) + 0.02; // FM indeksi (aylanishlarda)
    const v = (fsin(f * t + I * fsin(3.5 * f * t)) + 0.18 * fsin(4.02 * f * t) * Math.exp(-t / 0.08)) * env * vel;
    put(pl, i0 + j, v * gl, v * gr); put(send, i0 + j, v * gl * 0.5, v * gr * 0.5);
  }
}
const ARP = [0, 2, 4, 1, 3, 4, 2, 1];
for (let b = 0; b * BAR < DUR; b++) {
  const ch = CHORDS[Math.floor(b / 2) % 4];
  for (let k = 0; k < 8; k++) {
    const t0 = b * BAR + k * BEAT / 2, g = plG(t0);
    if (g <= 0.01 || t0 > END - 1) continue;
    if ((b * 8 + k) % 11 === 7 || (k === 7 && b % 2)) continue; // nafas
    const m = ch.notes[ARP[k]] + 12, acc = k % 4 === 0 ? 1 : k % 2 ? 0.6 : 0.8;
    pluck(t0 + (k % 2 ? 0.012 : 0), m, 0.05 * acc * g, (ARP[k] - 2) * 0.3);
  }
}

// ---- sub-bas ----
for (let b = 0; b * BAR < DUR; b++) {
  const ch = CHORDS[Math.floor(b / 2) % 4];
  [[0, 2.6], [3, 0.9]].forEach(([at, len]) => {
    const t0 = b * BAR + at * BEAT, g = bassG(t0);
    if (g <= 0.01) return;
    const f = mtof(ch.root), dur = len * BEAT, i0 = Math.floor(t0 * SR);
    for (let j = 0; j < (dur + 0.2) * SR; j++) {
      const t = j / SR, env = (1 - Math.exp(-t / 0.02)) * (t < dur ? 1 : Math.max(0, 1 - (t - dur) / 0.2));
      if (i0 + j < N) bass[i0 + j] += (fsin(f * t) + 0.12 * fsin(2 * f * t)) * env * 0.11 * g * (at ? 0.7 : 1);
    }
  });
}

// ---- yumshoq ritm: kick (1, 3), rim (4), shaker (o'n oltilik) ----
for (let k = 0; k * BEAT / 4 < DUR; k++) {
  const t0 = k * BEAT / 4, g = beatG(t0), pos = k % 16;
  if (g <= 0.01) continue;
  const i0 = Math.floor(t0 * SR);
  { // shaker
    const [gl, gr] = panLR(0.3); let a = 0, b2 = 0;
    const lvl = (pos % 4 === 2 ? 0.026 : 0.014) * g;
    for (let j = 0; j < 0.05 * SR; j++) { const t = j / SR, x = noise(); a += 0.5 * (x - a); b2 += 0.5 * ((x - a) - b2); const v = ((x - a) - b2) * Math.min(1, t / 0.006) * Math.exp(-t / 0.016) * lvl; put(drums, i0 + j, v * gl, v * gr); }
  }
  if (pos === 0 || pos === 8 || pos === 11) { // kick
    let ph = 0; const lv = pos === 11 ? 0.12 : 0.22;
    for (let j = 0; j < 0.45 * SR; j++) { const t = j / SR; ph += (45 + 60 * Math.exp(-t / 0.03)) / SR; const v = fsin(ph) * Math.exp(-t / 0.22) * lv * g; put(drums, i0 + j, v, v); }
  }
  if (pos === 12) { // rim
    for (let j = 0; j < 0.08 * SR; j++) { const t = j / SR; const v = (fsin(1700 * t) * 0.6 + noise() * 0.4) * Math.exp(-t / 0.012) * 0.05 * g; put(drums, i0 + j, v, v); put(send, i0 + j, v * 0.5, v * 0.5); }
  }
}

// ---- effektlar ----
const PENTA = [74, 77, 79, 81, 84, 86];
let pi = 0;
function bell(t0, m, g, decay = 1, p = 0, ratio = 2.76) {
  const i0 = Math.floor(t0 * SR), f = mtof(m), [gl, gr] = panLR(p);
  for (let j = 0; j < decay * 3 * SR; j++) {
    const t = j / SR, env = (1 - Math.exp(-t / 0.003)) * Math.exp(-t / decay);
    const v = (fsin(f * t) + 0.35 * fsin(f * ratio * t) * Math.exp(-t / 0.15)) * env * g;
    put(sfx, i0 + j, v * gl, v * gr); put(send, i0 + j, v * 0.6 * gl, v * 0.6 * gr);
  }
}
function noiseBurst(t0, d, g, fc, p = 0, shape = (k) => Math.sin(Math.PI * k)) {
  const i0 = Math.floor(t0 * SR), F = 2 * Math.sin(Math.PI * fc / SR), [gl, gr] = panLR(p); let lp = 0, bp = 0;
  for (let j = 0; j < d * SR; j++) { const x = noise(), hp = x - lp - 0.5 * bp; bp += F * hp; lp += F * bp; const v = bp * shape(j / (d * SR)) * g; put(sfx, i0 + j, v * gl, v * gr); }
}
const FX = {
  swell(t0) { [62, 69, 74, 77, 81].forEach((m, i) => bell(t0 + i * 0.11, m, 0.022, 2.0, -0.4 + i * 0.2)); },
  chime(t0) { bell(t0, 81, 0.045, 1.3, -0.15, 3.5); bell(t0 + 0.3, 74, 0.045, 1.6, 0.15, 3.5); },
  pop(t0) { const m = PENTA[pi++ % PENTA.length]; bell(t0, m, 0.03, 0.22, (pi % 3 - 1) * 0.3, 4); },
  tick(t0) { noiseBurst(t0, 0.012, 0.1, 3400, 0, (k) => Math.exp(-k * 6)); bell(t0, 93, 0.008, 0.08, 0, 2); },
  ok(t0) { bell(t0, 81, 0.035, 0.6, -0.1); bell(t0 + 0.1, 86, 0.035, 0.9, 0.1); },
  error(t0) { [[50, 0], [49, 0.14]].forEach(([m, o]) => { const i0 = Math.floor((t0 + o) * SR), f = mtof(m); for (let j = 0; j < 0.3 * SR; j++) { const t = j / SR, ph = f * t; const v = (fsin(ph) + 0.3 * fsin(3 * ph) + 0.12 * fsin(5 * ph)) * (1 - Math.exp(-t / 0.006)) * Math.exp(-t / 0.12) * 0.05; put(sfx, i0 + j, v, v); } }); },
  whoosh(t0) { noiseBurst(t0, 0.55, 0.035, 800, -0.2, (k) => Math.pow(Math.sin(Math.PI * k), 2)); noiseBurst(t0 + 0.12, 0.45, 0.028, 1900, 0.2, (k) => Math.pow(Math.sin(Math.PI * k), 2)); },
  blip(t0) { const i0 = Math.floor(t0 * SR); let ph = 0; for (let j = 0; j < 0.16 * SR; j++) { const t = j / SR; ph += (900 + 900 * t / 0.16) / SR; const v = fsin(ph) * Math.min(1, t / 0.004) * Math.exp(-t / 0.05) * 0.035; put(sfx, i0 + j, v, v); put(send, i0 + j, v * 0.5, v * 0.5); } },
  key(t0) { noiseBurst(t0, 0.02, 0.13, 5200, 0.2, (k) => Math.exp(-k * 5)); noiseBurst(t0 + 0.08, 0.025, 0.12, 4300, 0.2, (k) => Math.exp(-k * 5)); },
  type(t0, c) { for (let i = 0; i < c.n; i++) { const ti = t0 + (i + 1) * c.d + (((i * 53) % 7) - 3) * 0.002; noiseBurst(ti, 0.012, 0.09 * (i % 3 ? 0.8 : 1), 2600 + (i % 4) * 300, 0.1, (k) => Math.exp(-k * 6)); } },
  thud(t0) { const i0 = Math.floor(t0 * SR); let ph = 0; for (let j = 0; j < 0.35 * SR; j++) { const t = j / SR; ph += (55 + 45 * Math.exp(-t / 0.02)) / SR; const v = fsin(ph) * Math.exp(-t / 0.09) * 0.26; put(sfx, i0 + j, v, v); } noiseBurst(t0, 0.03, 0.1, 1800, 0, (k) => Math.exp(-k * 5)); },
  // tok berildi: past g'uvillash ko'tariladi
  power(t0) { const i0 = Math.floor(t0 * SR); let ph = 0; for (let j = 0; j < 1.6 * SR; j++) { const t = j / SR; ph += (40 + 80 * Math.pow(t / 1.6, 0.6)) / SR; const v = (fsin(ph) + 0.3 * fsin(2 * ph)) * Math.min(1, t / 0.05) * Math.exp(-t / 0.9) * 0.12; put(sfx, i0 + j, v, v); } bell(t0 + 0.4, 74, 0.03, 1.5, 0); },
};
CUES.forEach((c) => FX[c.type](c.t, c));

// ---- reverb + mastering ----
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) send[c][i] += pad[c][i] * 0.5;
for (const ch of send) { let l = 0; const k = 1 - Math.exp(-TAU * 220 / SR); for (let i = 0; i < N; i++) { l += k * (ch[i] - l); ch[i] -= l; } }
function freeverb(inp, spread) {
  const out = new Float32Array(N);
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => ({ b: new Float32Array(d + spread), i: 0, s: 0 }));
  const aps = [556, 441, 341, 225].map((d) => ({ b: new Float32Array(d + spread), i: 0 }));
  for (let n = 0; n < N; n++) {
    const x = inp[n] * 0.015; let y = 0;
    for (const c of combs) { const o = c.b[c.i]; c.s = o * 0.6 + c.s * 0.4; c.b[c.i] = x + c.s * 0.87; if (++c.i >= c.b.length) c.i = 0; y += o; }
    for (const a of aps) { const o = a.b[a.i]; const v = -y + o; a.b[a.i] = y + o * 0.5; if (++a.i >= a.b.length) a.i = 0; y = v; }
    out[n] = y;
  }
  return out;
}
const revL = freeverb(send[0], 0), revR = freeverb(send[1], 23);
// pad va pluckni yumshatish: bir qutbli past chastota filtri
for (const ch of pad) { let l = 0; const k = 1 - Math.exp(-TAU * 1800 / SR); for (let i = 0; i < N; i++) { l += k * (ch[i] - l); ch[i] = l; } }
for (const ch of pl) { let l = 0; const k = 1 - Math.exp(-TAU * 4200 / SR); for (let i = 0; i < N; i++) { l += k * (ch[i] - l); ch[i] = l; } }
const out = [new Float32Array(N), new Float32Array(N)];
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, fade = Math.min(1, t / 1.2) * (1 - ramp(t, END - 3, END + 0.3));
  for (let c = 0; c < 2; c++) { const x = pad[c][i] + pl[c][i] + drums[c][i] + bass[i] + (c ? revR[i] : revL[i]) * 2 + sfx[c][i]; const y = Math.tanh(x * 1.1) * fade; out[c][i] = y; peak = Math.max(peak, Math.abs(y)); }
}
const gain = 0.89 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) buf.writeInt16LE(Math.round(clamp(out[c][i] * gain, -1, 1) * 32767), 44 + i * 4 + c * 2);
fs.writeFileSync('music.wav', buf);
const miss = [...new Set(globalThis.SY.missing || [])];
console.log('music.wav', DUR.toFixed(1) + 's', 'cues', CUES.length, 'peak', peak.toFixed(3), miss.length ? 'TOPILMAGAN: ' + miss.join(', ') : '');
