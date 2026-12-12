// "Linux ichiga sayohat" (Charon). Ovoz birinchi: narration.js -> Gemini TTS -> parts/<qism>/voice/raw.wav + lines.json
// Matn uzun, shuning uchun ikki so'rov (NR.parts: a, b). Har qism alohida tekislanadi, keyin merge-parts.mjs birlashtiradi.
//   node voice.mjs --plan [--part a]   # modelga ketadigan matn, so'rovsiz
//   node voice.mjs --part a            # GEMINI_API_KEY kerak; kunlik bepul limitdan 1 so'rov
// Keyin: ../align-lines.py parts/a && ../align-lines.py parts/b && node merge-parts.mjs && node build-timing.mjs
import './narration.js';
import fs from 'node:fs';

const NR = globalThis.NR;
const MODEL = process.env.GEMINI_TTS_MODEL ?? 'gemini-3.8-flash-tts';
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const VOICE = process.env.VOICE ?? 'Charon';
const STYLE = 'calm, curious and warm documentary narration of an explainer about how a computer and Linux work inside, for beginners; clear diction, engaging and confident, moderate pace, natural pauses between sentences';

// Faqat shu videoga xos aytilish (saytdagi lug'atdan oldin qo'llanadi)
const SAY = [
  [/docs\.kamgapir\.uz/g, 'doks nuqta kamgapir nuqta uz'],
  [/1991-yilda/g, 'bir ming to‘qqiz yuz to‘qson birinchi yilda'],
  [/cat eslatma\.txt/g, 'ket eslatma nuqta tekst'],
  [/\bLinux/g, 'Linuks'],
  [/\b[Kk]ernel/g, 'koyrnel'],
  [/\bUEFI\b/g, 'Yu-i-ef-ay'],
  [/\bBIOS\b/g, 'Bayos'],
  [/\bGRUB\b/g, 'Grab'],
  [/\bMMU\b/g, 'Em-em-yu'],
  [/\bext4\b/g, 'ekst to‘rt'],
  [/\bXFS\b/g, 'iks-ef-es'],
  [/\bFAT\b/g, 'fat'],
  [/\bopen\b/g, 'oupen'],
  [/\bread\b/g, 'rid'],
  [/\bwrite\b/g, 'rayt'],
  [/\bexec\b/g, 'egzek'],
  [/\bswap\b/g, 'svop'],
  [/\bPATH\b/g, 'pat'],
  [/\bunit/g, 'yunit'],
  [/Ctrl C/g, 'Kontrol Si'],
  [/r, w, x/g, 'ar, dablyu, iks'],
  [/(?<![\p{L}])x(?![\p{L}])/gu, 'iks'],
];
// Saytdagi tinglash lug'ati (scripts/talaffuz.json) — tts.mjs dagi bilan bir xil qoida.
// "Bash" -> "Besh" bu yerda olinmaydi: "Bash skriptlar" o'zbekcha "besh (5) skript" bo'lib eshitiladi.
const SKIP = new Set(['Bash', 'bash']);
const LEXICON = Object.entries(JSON.parse(fs.readFileSync(new URL('../../scripts/talaffuz.json', import.meta.url), 'utf8')))
  .filter(([word]) => !word.startsWith('_') && !SKIP.has(word))
  .map(([word, spoken]) => [new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'gu'), spoken]);

const toSay = (text) => LEXICON.reduce((s, [re, to]) => s.replace(re, to), SAY.reduce((s, [re, to]) => s.replace(re, to), text))
  .replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (m, p, c) => p + c.toUpperCase());

const pi = process.argv.indexOf('--part'), part = pi > 0 ? process.argv[pi + 1] : null;
let pick = NR.lines;
if (part) {
  const [from, to] = NR.parts?.[part] ?? [];
  const i0 = NR.lines.findIndex((l) => l.id === from), i1 = NR.lines.findIndex((l) => l.id === to);
  if (i0 < 0 || i1 < i0) throw new Error(`noma'lum qism: ${part}`);
  pick = NR.lines.slice(i0, i1 + 1);
} else if (NR.parts && !process.argv.includes('--plan')) throw new Error('--part a|b kerak');
const dir = part ? `parts/${part}/voice` : 'voice';
const lines = pick.map((l) => ({ ...l, show: l.text, say: toSay(l.text) }));
const transcript = lines.map((l) => l.say).join('\n\n');

if (process.argv.includes('--plan')) {
  console.log(transcript);
  console.log(`\n${lines.length} gap, ${transcript.split(/\s+/).length} so'z`);
  process.exit(0);
}

const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error('GEMINI_API_KEY yo\'q');
const body = {
  model: MODEL,
  input: [{ type: 'user_input', content: [{ type: 'text', text: transcript, annotations: [{ type: 'speech_metadata', style: STYLE }] }] }],
  response_format: { type: 'audio' },
  generation_config: { speech_config: [{ voice: VOICE }] },
};
const response = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 400)}`);
const data = await response.json();
const audio = (data.steps ?? []).filter((s) => s.type === 'model_output').flatMap((s) => s.content ?? []).filter((c) => c.type === 'audio').at(-1);
if (!audio) throw new Error(`Audio yo'q, status: ${data.status}`);
// lines.json faqat audio muvaffaqiyatli kelgandan keyin yoziladi: --plan yoki xato so'rov align-lines.py natijasini o'chirmasin
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/raw.wav`, Buffer.from(audio.data, 'base64'));
fs.writeFileSync(`${dir}/lines.json`, JSON.stringify(lines, null, 2));
console.log(`${dir}/raw.wav`, 'status:', data.status, 'tokens:', data.usage?.total_input_tokens, '->', data.usage?.total_output_tokens);
