// Ovoz effektlari: sahnalardagi harakatlar bilan bir xil so'z bog'lanishlari (SY.W) -> { t, type, n, d }
// Turlar (music.mjs FX): swell, chime, pop, tick, ok, error, whoosh, blip, key, type (n — belgi soni, d — bir belgi), thud, power.
(function (g) {
  const { L, W } = g.SY, S = g.TM.scenes;
  const cues = [];
  const add = (t, type, n, d) => cues.push({ t, type, n, d });
  const typing = (s, t0, cps) => add(t0, 'type', s.length, 1 / cps); // scenes typed(s, t, t0, cps) bilan bir xil

  // sahna almashishi: kamera uchadi
  ['os', 'linux', 'chegara', 'kernel', 'jarayon', 'navbat', 'xotira', 'fayl', 'huquq', 'drayver', 'tarmoq', 'yuklanish', 'systemd', 'qobiq', 'sayohat', 'xulosa']
    .forEach((k) => add(S[k].s - 0.4, 'whoosh'));

  // ---- hook ----
  add(0.2, 'swell');
  ['brauzer', 'musiqa', 'terminal'].forEach((w) => add(W('L1', w) + 0.35, 'pop'));
  add(W('L2', 'kim'), 'tick');
  add(W('L3', 'bugun') - 0.2, 'chime');
  add(W('L3', 'bugun'), 'swell');

  // ---- os ----
  add(W('L5', 'xato'), 'error');
  add(W('L5', 'qotadi'), 'thud');
  add(W('L6', 'uchta'), 'pop');
  [['L7', 'birinchi'], ['L8', 'ikkinchi'], ['L9', 'uchinchi']].forEach(([id, w]) => add(W(id, w) - 0.1, 'tick'));
  ['fayl', 'jarayon', 'soket'].forEach((w) => add(W('L8', w), 'pop'));
  add(W('L9', 'bir-birining') + 0.8, 'error');

  // ---- linux ----
  add(W('L10', 'koyrnel'), 'swell');
  ['debian', 'ubuntu', 'fedora', 'arch'].forEach((w) => add(W('L11', w), 'pop'));

  // ---- chegara ----
  add(W('L14', 'bormaydi') - 0.2, 'error');
  add(W('L14', 'chaqiruvi'), 'blip');
  ['oupen', 'rid', 'rayt'].forEach((w) => add(W('L15', w), 'pop'));
  add(W('L15', 'tekshiradi'), 'ok');

  // ---- kernel: tumanlar birin-ketin yonadi ----
  ['jarayonlar', 'rejalashtiruvchi', 'xotira', 'fayl', 'drayverlari', 'tarmoq', 'xavfsizlik'].forEach((w) => add(W('L16', w), 'tick'));

  // ---- jarayon ----
  add(W('L18', 'raqam'), 'pop');
  add(W('L20', 'fork'), 'pop');
  add(W('L20', 'egzek'), 'blip');

  // ---- xotira ----
  add(W('L28', 'olmaydi') - 0.2, 'error');

  // ---- fayl ----
  add(W('L31', 'aynodni'), 'blip');
  ['oupen', 'rid', 'rayt'].forEach((w) => add(W('L33', w) - 0.4, 'pop'));

  // ---- huquq ----
  ['egasimi', 'guruhdanmi', 'aks'].forEach((w) => add(W('L37', w) - 0.1, 'tick'));
  add(W('L38', 'rad'), 'error');
  add(W('L38', 'iks'), 'ok');
  add(W('L39', 'kamida'), 'error');
  add(W('L39', 'shart') + 0.4, 'ok');

  // ---- drayver ----
  add(W('L41', 'bosganingizda'), 'key');
  add(W('L41', 'uzilish'), 'tick');
  add(W('L42', 'yetkazadi') + 0.3, 'pop');

  // ---- tarmoq ----
  add(W('L43', 'soket'), 'pop');
  add(W('L44', 'jonatadi'), 'whoosh');
  add(W('L44', 'kelgan'), 'blip');
  add(W('L44', 'yetkazadi'), 'ok');

  // ---- yuklanish ----
  add(W('L45', 'tok'), 'power');
  add(W('L45', 'yu-i-ef-ay'), 'tick');
  add(W('L45', 'tekshiradi'), 'blip');
  add(W('L45', 'grab'), 'tick');
  add(W('L46', 'koyrnel', 1), 'swell');
  add(W('L46', 'birinchi'), 'blip');
  add(W('L47', 'sistem-di') - 0.5, 'chime');

  // ---- systemd ----
  ['servis', 'taymer', 'soket', 'ulanish'].forEach((w) => add(W('L49', w) - 0.2, 'pop'));
  add(W('L50', 'parallel'), 'swell');
  add(W('L51', 'yiqilsa'), 'error');
  add(W('L51', 'qayta'), 'ok');

  // ---- qobiq ----
  typing('ls -l /etc', W('L53', 'buyruqni') - 0.6, 12);
  add(W('L54', 'fork'), 'pop');
  add(W('L54', 'egzek'), 'blip');
  typing('ls /etc | wc -l', W('L55', 'tik') - 0.6, 14);
  add(W('L55', 'quvur'), 'blip');
  typing('sleep 100', W('L56', 'kontrol') - 1.4, 14);
  add(W('L56', 'kontrol'), 'key');
  add(W('L56', 'toxtaydi'), 'thud');

  // ---- sayohat ----
  typing('cat eslatma.txt', W('L57', 'ket') - 0.3, 9);
  add(W('L58', 'enter'), 'key');
  add(W('L58', 'fork'), 'pop');
  add(W('L59', 'oupen'), 'pop');
  ['huquqlarni', 'aynodni', 'bloklarni'].forEach((w) => add(W('L59', w), 'tick'));
  add(W('L60', 'rid'), 'blip');
  add(W('L60', 'rayt'), 'blip');
  add(W('L60', 'matn'), 'ok');

  // ---- xulosa ----
  ['serverlarda', 'android', 'routerlarda', 'superkompyuterlarda'].forEach((w) => add(W('L61', w) - 0.2, 'pop'));
  ['koyrnel', 'sistem-di', 'qobiq'].forEach((w) => add(W('L62', w) - 0.2, 'tick'));
  add(L('L63').s - 0.2, 'swell');
  add(L('L63').s + 1.8, 'chime');

  cues.sort((a, b) => a.t - b.t);
  g.CUES = cues;
})(typeof window !== 'undefined' ? window : globalThis);
