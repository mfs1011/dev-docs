// Ikki so'rovda yaratilgan ovozni birlashtiradi: parts/<qism>/voice/{raw.wav,lines.json} (tekislangan) ->
// voice/raw.wav + voice/lines.json. Qismlar orasiga GAP soniya jimlik; keyingi qism vaqtlari (a0, a1, words) suriladi.
import './narration.js';
import fs from 'node:fs';

const NR = globalThis.NR;
const GAP = 0.6;
const readPcm = (file) => {
  const wav = fs.readFileSync(file);
  const rate = wav.readUInt32LE(24), channels = wav.readUInt16LE(22), bits = wav.readUInt16LE(34);
  // faqat 'data' bo'lagi: Gemini WAV oxiriga C2PA belgisi qo'shadi
  const at = wav.indexOf('data') + 8, size = wav.readUInt32LE(at - 4);
  return { rate, channels, bits, data: wav.subarray(at, at + size - (size % 2)) };
};
const names = Object.keys(NR.parts);
const parts = names.map((p) => ({ pcm: readPcm(`parts/${p}/voice/raw.wav`), lines: JSON.parse(fs.readFileSync(`parts/${p}/voice/lines.json`, 'utf8')) }));
const { rate, channels, bits } = parts[0].pcm;
if (parts.some((p) => p.pcm.rate !== rate || p.pcm.channels !== channels || p.pcm.bits !== bits)) throw new Error('qismlar formati har xil');
if (parts.some((p) => p.lines.some((l) => l.a0 === undefined))) throw new Error('qism tekislanmagan: ../align-lines.py parts/<qism>');
const bytesPerSec = rate * channels * bits / 8;
const gap = Buffer.alloc(Math.round(GAP * rate) * channels * bits / 8);
const chunks = [], lines = [];
let offset = 0;
parts.forEach((p, k) => {
  if (k) { chunks.push(gap); offset += gap.length / bytesPerSec; }
  const sh = (x) => +(x + offset).toFixed(3);
  p.lines.forEach((l) => lines.push({ ...l, a0: sh(l.a0), a1: sh(l.a1), words: l.words.map((w) => ({ ...w, s: sh(w.s), e: sh(w.e) })) }));
  chunks.push(p.pcm.data);
  offset += p.pcm.data.length / bytesPerSec;
});
const ids = NR.lines.map((l) => l.id).join(), got = lines.map((l) => l.id).join();
if (ids !== got) throw new Error('qismlardagi gaplar narration.js bilan mos emas');
const data = Buffer.concat(chunks), head = Buffer.alloc(44);
head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8);
head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(channels, 22); head.writeUInt32LE(rate, 24);
head.writeUInt32LE(bytesPerSec, 28); head.writeUInt16LE(channels * bits / 8, 32); head.writeUInt16LE(bits, 34);
head.write('data', 36); head.writeUInt32LE(data.length, 40);
fs.mkdirSync('voice', { recursive: true });
fs.writeFileSync('voice/raw.wav', Buffer.concat([head, data]));
fs.writeFileSync('voice/lines.json', JSON.stringify(lines, null, 2));
console.log('voice/raw.wav', offset.toFixed(1) + 's', lines.length, 'gap');
