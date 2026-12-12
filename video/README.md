# Qo'llanma videolari — manba

Har kitobning video uslubi va stilistikasi mutlaqo alohida va betakror bo'lib qoladi (ularni aslo bir xillashtirilmaydi!):
- **Git** — [GIT-VIDEO-USLUBI.md](GIT-VIDEO-USLUBI.md) (to'q neon, animatsiya ovozga cho'ziladi), namuna `git-umumiy/`
- **SQL** — [SQL-VIDEO-USLUBI.md](SQL-VIDEO-USLUBI.md) ("daftar" uslubi, ovoz birinchi, haqiqiy PostgreSQL ma'lumoti), namuna `sql-umumiy/`
- **FSD** — [FSD-VIDEO-USLUBI.md](FSD-VIDEO-USLUBI.md) (izometrik 3D bino, uzluksiz kamera, haqiqiy Steiger chiqishi, Kore ovozi), namuna `fsd-umumiy/`

## Barcha darsliklar uchun umumiy aniqlik va sifat qoidalari (Universal Visual Accuracy)

Stilistika har xil bo'lsa-da, quyidagi texnik va vizual aniqlik talablari **barcha videolarda 100% majburiydir**:

1. **Qat'iy toshmaslik (Zero Text Overflow)**:
   - Har qanday karta (`card`), yopishqoq qog'oz (`sticky`), doska yoki quti ichidagi matn konteyner chegarasidan chiqib ketmasligi shart.
   - Hech bir matn qatori karta ramkasini kesib o'tmasligi, qo'shni kartalar ustiga chiqmasligi yoki ekran chetidan toshib ketmasligi shart.
   - Bir qatorga sig'maydigan barcha matnlarga majburiy `wrap: boxWidth - padding` (odatda `w - 40` yoki `w - 60`) beriladi va u so'z chegaralari bo'yicha ko'p qatorga bo'linadi.
   - Har bir kadrda matn toshishi `window.OVERFLOWS` da avtomatik kuzatiladi.

2. **Terminal va komponentlar butunligi (Component Integrity)**:
   - Terminallar sarlavhasida hech qachon `undefined` yoki bo'sh joy chiqmasligi shart (`term` imzosi ham obyekt, ham pozitsion argumentlarni xatosiz qabul qilishi ta'minlangan).
   - Terminal ichida kiritilgan buyruqlar va natijalar aniq, to'liq va o'z vaqtida render bo'lishi shart (qora bo'sh oyna qolishi taqiqlanadi).

3. **Keraksiz terminallardan qochish (No Unnecessary Terminals)**:
   - Terminal oynasi faqat haqiqiy interaktiv CLI seansini (psql/mysql/sqlite yoki bash buyruqlari oqimi) ko'rsatish shart bo'lgandagina ishlatiladi.
   - Nazariy, arxitektura yoki qoidalar bayonida (masalan, `q1-tushuncha` yoki matematik hisob-kitoblar) terminal chizilmaydi; ular o'rniga vizual kartalar, kod bloklari (`codeCard`), natijalar (`outCard`) va chizmalar ishlatiladi.
   - Terminal hech qachon 1-2 qatorli oddiy so'rov uchun butun ekranni egallab (1640 px) qora bo'sh quti bo'lib turmasligi shart (`q2-kod` da terminal doim chapda ixcham `w: 800–880 px` bo'ladi).

4. **Renderdan oldingi avtomatik tekshiruv (Automated Pre-render Scan)**:
   - Hech bir video to'liq kadrli skaner tekshiruvidan (`check-video.mjs` yoki `audit-suite.mjs`) o'tmasdan render qilinmaydi.
   - Butun video davomiyligi bo'yicha `window.OVERFLOWS.length === 0` va `missing: []` bo'lishi renderga ruxsat etilishining asosiy shartidir.

5. **Elementlar to'qnashuvi va ustma-ust tushishini qat'iy taqiqlash (Zero Visual Collision & Mandatory Stills Audit)**:
   - Chip, sarlavha, panel va ichki kartochkalar hech qachon bir-birining ustiga tushmasligi, panel bo'luvchi chiziqlarini (divider) bosib ketmasligi yoki qo'shaloq chegaralar hosil qilmasligi shart.
   - Chap yuqoridagi sahna chipi (`chip`) bo'lgan sahnalarda ekranning yuqorisida markaziy uzun sarlavhalar (`heading`) chizish qat'iyan taqiqlanadi.
   - Har qanday panel ichidagi kontent panel divideridan kamida **20–30 px pastda** (`y >= panel.y + 110`) boshlanadi.
   - `audit-suite.mjs` faqat xatolik va ekran toshishini tekshiradi, lekin **ikkita element bir-birining ustiga chizilishini (visual overlap) aniqlay olmaydi**.
   - Shu sababli har sahnaning asosiy vaqtlaridan `node stills.mjs` orqali kadrlar olinishi va **inson/model tomonidan vizual ko'rib chiqilishi majburiydir**. 0 ta vizual to'qnashuv tasdiqlanmasdan video render qilish yoki PR ochish taqiqlanadi.

6. **Aniq joylashuv (Precise Layout) — avtomatik audit bilan**:
   Kelib chiqishi: Linux videosining birinchi versiyasida "ishlayapti" yozuvi noutbukka yopishib qolgan, kichik terminalda `$` taklifi oynadan tashqariga chiqqan edi — kadrlarni ko'zda ko'rishda o'tib ketgan. Shuning uchun quyidagilar raqam bilan belgilanadi va dastur tekshiradi:
   - **Ramka tashqarisidagi yozuv** (yorliq, izoh, "ishlayapti" kabi holat) eng yaqin ramka/tasvir chegarasidan kamida **16 px** uzoqda turadi. Tasvir (noutbuk, server, karta) atrofida yozuv uchun joy oldindan rejalanadi: yozuv tasvirning *ostiga* yoki *yoniga* qo'yiladi, ustiga emas.
   - **Ramka ichidagi yozuv** chetidan kamida **8 px** ichkarida turadi; ramka chizig'ini kesib o'tmaydi.
   - **Ramkalar** bir-birini qisman qoplamaydi va orasida kamida **12 px** bo'ladi (ataylab ustiga qo'yilgan nishon — `badge`).
   - **Terminal balandligi mazmunidan hisoblanadi**: `qatorlar soni × qator balandligi + sarlavha + 2 × ichki chekka`. Bo'sh terminal ham kamida 1 qatorga ega; kutayotgan `$` taklifi va kursor faqat bo'sh qator bor bo'lsa, oyna *ichida* chiziladi. Terminal enini eng uzun qatorga qarab tanlanadi (`OVERFLOWS` tekshiradi).
   - **Xavfsiz hudud**: hamma yozuv va ramka `x 40–1880, y 40–930` ichida; pastki ~150 px subtitr uchun bo'sh.
   - Harakatdagi (uchayotgan, so'nayotgan) elementlar va o'tish effektlari auditdan chiqariladi (`LAYOUT.mute`), lekin ularning **oxirgi turgan joyi** qoidalarga bo'ysunadi.

   Vosita: `video/layout-audit.js` (qoidalar) va `video/layout.mjs` (butun videoni 0.25 s qadam bilan tekshiradi). Ulash:
   - `index.html` — `anim.js` dan oldin `<script src="../layout-audit.js"></script>`;
   - `anim.js` — `text()` har yozuvni `LAYOUT.add(ctx, 'text', …measureText chegarasi…)`, ramka chizadigan har yordamchi (`box`, `terminal`, `label`, qurilmalar) `LAYOUT.add(ctx, 'box', …)` bilan ro'yxatga oladi (namuna: `linux-os/engine.js` — `text()`, `pill()`);
   - tekshirish: `node ../layout.mjs .` (video papkasi ichidan). Natija `buzilishlar: 0` bo'lmaguncha kadrlar ko'rigi va render boshlanmaydi. Buzilish vaqti va ikkala element nomi bilan chiqadi.

Har papka — bitta video. Tayyor fayl `public/video/<kitob>/` ga qo'yiladi va bobga `<figure class="video">` bilan qo'shiladi (namuna: `content/git/README.md`).

Tuzilishi (`git-umumiy/`):

| Fayl | Vazifasi |
| --- | --- |
| `timeline.js` | Sahna va voqea vaqtlari. Animatsiya ham, musiqa ham shundan o'qiydi — vaqt bir joyda o'zgaradi |
| `anim.js` | Canvas sahnalari; `render(t)` — `t` soniyadagi kadrni chizadi (deterministik) |
| `index.html` | Sahifa. Brauzerda `index.html#play` — real vaqtda ko'rish |
| `music.mjs` | Fon musiqasi va ovoz effektlari sintezi → `music.wav` |
| `poster.mjs` | Muqova (`renderPoster()` — markaz pleyer tugmasi uchun bo'sh) → `poster.png` |
| `stills.mjs` | Tanlangan soniyalarni `stills/*.jpg` ga chiqaradi (tez tekshirish) |
| `render.mjs` | Barcha kadrlar → `segs/*.mp4` (4 parallel brauzer) |

Ovozli hikoya (Gemini TTS, Charon) — subtitrlar `timeline.js` dagi `captions` dan:

| Fayl | Vazifasi |
| --- | --- |
| `voice.mjs` | Subtitrlar → talaffuz shakli ("kommit", "brench"…) → **bitta** Gemini so'rovi → `voice/raw.wav` |
| `../align-lines.py` | MMS aligner (`scripts/align.py`) bilan har gapning audio'dagi chegarasi → `voice/lines.json` |
| `build-voice.mjs` | Gaplarni kesadi, animatsiya vaqtini ovozga moslab cho'zadi (`voice/warp.js`), `voice/voice.wav`, `voice/subtitles.vtt`, `voice/chapters.vtt` |
| `mix.sh` | Musiqa gap paytida cho'kadi (sidechain), ikki bosqichli loudnorm → `mix.wav` |

```bash
node voice.mjs --plan                                   # modelga ketadigan matn, so'rovsiz
set -a; . ../../.env; set +a; node voice.mjs            # kunlik bepul limitdan 1 so'rov
../../.venv-align/bin/python ../align-lines.py .        # (papka ichidan; .venv-align — asosiy repo'da)
node build-voice.mjs && node music.mjs && ./mix.sh
```

`voice/warp.js` bo'lsa, `index.html` va `music.mjs` cho'zilgan vaqtda ishlaydi va subtitr kadrga chizilmaydi (pleyerda CC).

Yig'ish (papka ichida):

```bash
npm i --no-save playwright-core@1.57.0   # Chromium ~/Library/Caches/ms-playwright dan olinadi
node stills.mjs 4 33 90 131              # kadrlarni ko'rib chiqish
node music.mjs
node render.mjs
ffmpeg -f concat -safe 0 -i segs/list.txt -i mix.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 192k -shortest -movflags +faststart full.mp4   # ovozsiz versiyada mix.wav o'rniga music.wav
# sayt uchun siqish va muqova
ffmpeg -i full.mp4 -c:v libx264 -preset slow -crf 23 -tune animation -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart web.mp4
node poster.mjs && ffmpeg -i poster.png -vf scale=1280:-2 -q:v 3 poster.jpg
```

`render.mjs` davomiylikni sahifadan (`window.DURATION`) oladi.

## Asl nusxalar — Google Drive

Repo'ga faqat saytga siqilgan nusxa (`public/video/`) tushadi. Asl 1080p `video/<nom>/full.mp4` (git'da yo'q) Google Drive'ga arxivlanadi:

```bash
rclone config create gdrive drive scope=drive.file   # bir marta: brauzerda Google akkauntga ruxsat
video/arxiv.sh git-umumiy                             # yoki argumentsiz — hamma videolar
```

`scope=drive.file` — rclone faqat o'zi yuklagan fayllarni ko'radi, Drive'dagi boshqa fayllarga kirmaydi. Fayllar Drive'da `dev-docs/video/<nom>/full.mp4` da turadi.

Ulanish o'z OAuth client'imiz orqali (Google Cloud: Drive API yoqilgan, Desktop client, foydalanuvchi — test user). rclone'ning umumiy client_id'si 2026-yilda yopiladi, shuning uchun u ishlatilmaydi. Ilova Testing rejimida — ruxsat 7 kunda eskiradi; skript buni aniqlab `rclone config reconnect gdrive:` ni so'raydi. Client ID/secret faqat `~/.config/rclone/rclone.conf` da, repo'da yo'q.
