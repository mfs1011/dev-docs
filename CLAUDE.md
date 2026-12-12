# docs-web — loyiha eslatmalari

O'zbekcha dasturchi qo'llanmalari sayti (Vue 3 + Vite, GitHub Pages, custom domain: `docs.kamgapir.uz`; videolar — `video.kamgapir.uz`, Oracle). Kontent `content/<kitob>/*.md`, kitoblar ro'yxati `docs.config.mjs`. `npm run sync` kontentni `src/content` ga ko'chiradi va manifest/qidiruv/ovoz segmentlarini yaratadi; `dev` va `build` undan oldin o'zi ishlaydi.

## Ovozli o'qish (TTS)

Batafsil va joriy holat: **[docs/tts.md](docs/tts.md)** — avval shuni o'qing.

Qisqacha:

- `npm run sync` → `segments/` (har bob `[heading]/[paragraph]/[table]/[image]/[code]/[pause]` formatida; `scripts/segments.mjs`).
- `npm run tts` → `audio/<ovoz>/` (Gemini `gemini-3.8-flash-tts`; `scripts/tts.mjs`). Bepul limit kuniga 10 so'rov — skript limit tugaganda to'xtaydi va keyingi safar qolgan joyidan davom etadi (`audio/<ovoz>/state.json`).
- `npm run tts:align` → `<bob>.words.json` (so'z vaqtlari, MMS forced aligner, lokal; `scripts/align.py`).
- Hozirgi ovoz: **Charon** (erkak); keyin **Kore** (ayol).
- **Keyingi ovoz yaratishdan oldin:** docs/tts.md dagi "Jadvallarni o'qish qoidalari"ni `scripts/segments.mjs` da amalga oshirish (har qator ustun nomlari bilan, ✅/❌ o'qilmaydi), so'ng ro'yxatdagi boblarni `--redo`.
- **Kod bloklarini tinglash** (reja, docs/tts.md "Kod bloklarini tinglash"): SQL kitobi tugagach boshlanadi; avval React/Next'da pleyerda "Kodda to'xtash" + `<!-- tinglash: … -->` og'zaki tavsif sinab tasdiqlanadi, keyin qolgan kitoblarga.
- `GEMINI_API_KEY` faqat `.env` da. `segments/` va `audio/` git'da yo'q — boshqa kompyuterga `audio/` ni qo'lda ko'chirish kerak (docs/tts.md).

## Qo'llanma yozish qoidasi (majburiy)

Biror qo'llanma (mundarija yoki bob) yozishga buyruq berilsa:

- **Taxmin qilinmaydi.** Har bir mavzu, da'vo, versiya va misol **rasmiy manbadan** olinadi: rasmiy hujjat sahifasi ochib o'qiladi (fetch), yoddan yozilmaydi. Rasmiy sayt ochilmasa — loyihaning rasmiy GitHub repo'sidagi hujjat manbasi.
- **Mundarija** rasmiy hujjat tuzilmasiga solishtirib tuziladi; har bob yonida u tayangan rasmiy sahifa(lar) ko'rsatiladi. Rasmiy hujjatda asosi yo'q mavzu kiritilmaydi yoki foydalanuvchiga ochiq aytilib, alohida belgilanadi.
- **Har bir bob** yozishdan oldin tegishli rasmiy sahifalar o'qiladi; bob oxiridagi "Rasmiy hujjat" bo'limida aniq havolalar beriladi. Kod misollari real muhitda (Docker va h.k.) ishga tushirib tekshiriladi, chiqish natijalari haqiqiy.
- **Versiya** rasmiy relizlar sahifasidan tekshiriladi va qo'llanma README'sida jadval sifatida yoziladi (sana bilan). Versiya tanlovi ham hujjatdagi mezonga tayanadi (masalan, LTS), "keng tarqalgan" kabi tekshirilmagan gaplarga emas.
- **Til** — tushunarli o'zbek tili: har yangi atama birinchi uchraganda oddiy so'z bilan izohlanadi; atamaning inglizcha asli qavsda.
- Tekshirib bo'lmagan narsa bo'lsa — yozilmaydi va foydalanuvchiga aytiladi.
- **Manba qisqartmalari** (CC, FD, KD, NG …) ishlatilsa — README'dagi ro'yxat bilan bir xil qilib `docs.config.mjs` dagi kitobning `qisqartmalar` maydoniga ham yoziladi: matnda ustiga kelganda/bosilganda to'liq nomi tooltip bo'lib chiqadi (`src/markdown.js`, `src/qisqartma.js`). Oddiy so'z yoki atama ta'rifi bo'lib ham keladigan qisqartma (`SSH`, `API`, `GNU`) — `{ tip, faqatManba: true }`: faqat `X:` va `(X)` shaklida o'raladi. Bir harfli belgilar (muhit kodlari L/C/V) qo'shilmaydi.

## Sayt UI qoidasi

- Ochiladigan har qanday element (tooltip, popover, menyu) kichik ekranda (360–420 px) **ekran chetidan chiqmasligi** kerak: `position: fixed` + ko'rinadigan maydonga qisish (clamp), pastda joy bo'lmasa tepaga — namuna `src/qisqartma.js`. CSS `::after` + `translateX(-50%)` bilan markazlash ishlatilmaydi (chetdagi elementda kesilib qoladi).
- Yangi UI elementi brauzerda telefon kengligida ham sinab ko'riladi (chap va o'ng chetdagi holat bilan).

## Video darsliklar tayyorlash qoidalari (Sifat nazorati)

Batafsil talablar: **`video/README.md`** va kitob uslublari (`video/GIT-VIDEO-USLUBI.md`, `SQL-VIDEO-USLUBI.md`, `FSD-VIDEO-USLUBI.md`).

Har bir video generatsiyasida quyidagi xatoliklarga yo'l qo'yish qat'iyan taqiqlanadi:

1. **Elementlar va sarlavhalar ustma-ust tushishi (Zero Collision):**
   - Chap yuqoridagi sahna chipi (`chip`) bo'lgan sahnalarda ekranning yuqori qismida markaziy uzun sarlavhalar (`heading`) chizilmaydi.
   - Panellar (`panel`), kartochkalar (`card`), `fileChip` va yorliqlar bir-birining ustiga chiqishi yoki panel bo'luvchi chizig'ini (divider) bosib ketishi qat'iyan man etiladi.
   - Panel ichidagi elementlar doim bo'luvchi chiziqdan kamida 20–30 px pastda (`y >= panel.y + 110`) boshlanishi, kartochkalar orasida kamida 18–25 px vertical gap bo'lishi shart.
2. **Kadrlar (Stills) majburiy vizual auditi:**
   - `audit-suite.mjs` kod xatosi va ekran chegarasidan toshishni tekshiradi, lekin **ikkita elementning bir-birini to'sib qo'yishini aniqlay olmaydi**.
   - Shuning uchun har bir sahnaning kalit vaqtlaridan `node stills.mjs` orqali kadrlar olinishi va model/dasturchi tomonidan **vizual ko'rib chiqilishi majburiydir**.
   - 0 ta vizual to'qnashuv tasdiqlanmasdan video render qilish yoki PR ochish taqiqlanadi.
3. **Muqova (Poster) tozaligi:**
   - Markaziy (960, 540) soha pleyerning katta play tugmasi uchun bo'sh qoldiriladi.
4. **Aniq joylashuv auditi (majburiy):**
   - Ramka tashqarisidagi yozuv ramkadan ≥ 16 px, ichidagisi chetdan ≥ 8 px, ramkalar orasi ≥ 12 px; terminal balandligi qatorlar sonidan hisoblanadi, `$` taklifi doim oyna ichida.
   - `video/layout-audit.js` ulanadi va `node ../layout.mjs .` → `buzilishlar: 0` bo'lmaguncha render qilinmaydi. Batafsil: `video/README.md`, 6-qoida.

## Ish tartibi

- **Hozirgi holat, ochiq ishlar, kutilayotgan qarorlar va keyingi rejalar:** [docs/keyingi-ishlar.md](docs/keyingi-ishlar.md) — ishni boshlashdan oldin birinchi shuni o'qing.
- **Joriy holat va qaysi ish qaysi kompyuterda** (Kafka va Docker — ikkinchi noutbukda): [docs/ish-holati.md](docs/ish-holati.md) — ishni boshlashdan oldin o'qing.
- Har vazifa — `main` dan alohida branch; PR `main` ga (repo'da `dev` yo'q). Merge'ni egasi qiladi.
- Commit/PR matnida AI atributsiyasi yo'q.
- Qo'llanma mazmuni faqat rasmiy hujjatga tayanadi; misollar real muhitda sinaladi.
