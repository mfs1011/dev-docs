// "Linux ichiga sayohat" — operatsion tizim nima va Linux qanday ishlaydi (qo'llanmaga bog'lanmagan umumiy video).
// G'oya: kompyuter — tepadan ko'rinadigan 3D "shahar". Markazda apparat, atrofida kernel halqasi (bo'limlari bilan),
// devordagi darvozalar — tizim chaqiruvlari, tashqi halqada dasturlar. Kamera har bo'limga sho'ng'iydi, ichida yana chuqurroq.
// Texnik da'volar manbasi:
//   fork/execve — man7.org fork(2), execve(2); ruxsat tekshiruvi (egasi -> guruh -> boshqalar, faqat bittasi; root va x biti)
//   — man7.org path_resolution(7); virtual xotira, sahifa jadvali, MMU, sahifa hajmi arxitekturaga bog'liq —
//   docs.kernel.org/admin-guide/mm/concepts.html; inode (nom papkada, inode'da egasi/ruxsat/hajm/bloklar) — inode(7);
//   tizim chaqiruvlari — syscalls(2); signal, Ctrl+C -> SIGINT — signal(7); quvur — pipe(7);
//   systemd unit turlari, bog'liqlik, parallel ishga tushirish, Restart=, journald — systemd.unit(5), systemd.service(5),
//   bootup(7), systemd-journald(8); qobiqning buyruq qidirishi (PATH) va bajarishi — bash qo'llanmasi "Command Search and Execution".
(function (g) {
  const scenes = ['hook', 'os', 'linux', 'chegara', 'kernel', 'jarayon', 'navbat', 'xotira', 'fayl', 'huquq', 'drayver', 'tarmoq', 'yuklanish', 'systemd', 'qobiq', 'sayohat', 'xulosa'];
  const sceneNames = {
    hook: 'Kim navbat beradi?', os: 'Operatsion tizim nima uchun kerak', linux: 'Linux: kernel va distributiv', chegara: 'Ikki rejim va tizim chaqiruvi',
    kernel: 'Kernel xaritasi', jarayon: 'Jarayonlar', navbat: 'Rejalashtiruvchi', xotira: 'Virtual xotira', fayl: 'Fayl tizimi', huquq: 'Huquqlar',
    drayver: 'Drayverlar va uzilishlar', tarmoq: 'Tarmoq', yuklanish: 'Kompyuter qanday yonadi', systemd: 'systemd', qobiq: 'Qobiq (shell)',
    sayohat: 'Bitta buyruqning yo‘li', xulosa: 'Xulosa',
  };
  const lines = [
    ['L1', 'hook', 'Kompyuterni yoqdingiz. Brauzer, musiqa, terminal — hammasi bir vaqtda ishlayapti.'],
    ['L2', 'hook', 'Lekin protsessor yadrolari sanoqli, operativ xotira bitta, disk bitta. Shuncha dastur ularni qanday bo‘lishadi? Kim navbat beradi?'],
    ['L3', 'hook', 'Javob — operatsion tizim. Bugun Linux misolida uning ichiga kiramiz: avval tepadan umumiy rasmni ko‘ramiz, keyin har bir qismga birma-bir sho‘ng‘iymiz.'],

    ['L4', 'os', 'Avval operatsion tizim yo‘q dunyoni tasavvur qiling. Har dastur diskka, ekranga, tarmoqqa o‘zi to‘g‘ridan-to‘g‘ri murojaat qiladi.'],
    ['L5', 'os', 'Ikki dastur bir paytda diskka yozsa, fayllar aralashib ketadi. Bitta dastur xato qilsa, butun kompyuter qotadi. Har dastur har bir qurilma modelini alohida bilishi kerak bo‘ladi.'],
    ['L6', 'os', 'Operatsion tizim shu tartibsizlikni yo‘q qiladi. U dasturlar bilan apparat orasida turadi va uchta asosiy ishni bajaradi.'],
    ['L7', 'os', 'Birinchi: resurslarni taqsimlaydi — protsessor vaqtini, xotirani, diskni.'],
    ['L8', 'os', 'Ikkinchi: apparatni oddiy qilib ko‘rsatadi. Disk o‘rniga — fayl, protsessor o‘rniga — jarayon, tarmoq kartasi o‘rniga — soket.'],
    ['L9', 'os', 'Uchinchi: himoya qiladi. Dasturlar bir-birining xotirasiga va fayllariga ruxsatsiz tega olmaydi.'],

    ['L10', 'linux', 'Linux aslida kernel, ya’ni yadro. Uni 1991-yilda Linus Torvalds yozishni boshlagan. Kernel — operatsion tizimning markazi va eng huquqli qismi.'],
    ['L11', 'linux', 'Kernel ustiga kutubxonalar, buyruqlar, servislar va dastur o‘rnatuvchi qo‘shilsa, tayyor tizim chiqadi. Uni distributiv deyiladi: Debian, Ubuntu, Fedora, Arch.'],
    ['L12', 'linux', 'Tepadan qarasak, Linux tizimi uch halqadan iborat: markazda apparat, uning atrofida kernel, tashqarida esa foydalanuvchi maydoni — dasturlaringiz yashaydigan joy.'],

    ['L13', 'chegara', 'Protsessor ikki rejimda ishlay oladi. Kernel to‘liq huquqli rejimda ishlaydi va apparatga to‘g‘ridan-to‘g‘ri tega oladi. Oddiy dasturlar esa cheklangan rejimda.'],
    ['L14', 'chegara', 'Shuning uchun dastur faylni o‘qimoqchi bo‘lsa, diskka o‘zi bormaydi. U kernelga so‘rov yuboradi. Bu so‘rov tizim chaqiruvi deyiladi.'],
    ['L15', 'chegara', 'Masalan: open — faylni och, read — o‘qi, write — yoz. Kernel so‘rovni tekshiradi, ishni o‘zi bajaradi va natijani qaytaradi. Dastur bilan apparat orasidagi eshik — shu.'],

    ['L16', 'kernel', 'Endi kernelning ichiga kiramiz. Unda bir nechta bo‘lim bor: jarayonlar, rejalashtiruvchi, xotira, fayl tizimi, qurilma drayverlari, tarmoq va xavfsizlik.'],
    ['L17', 'kernel', 'Har bo‘lim o‘z ishini qiladi va boshqalari bilan doim gaplashib turadi. Birma-bir ko‘ramiz.'],

    ['L18', 'jarayon', 'Jarayon — ishga tushgan dastur. Dastur diskda yotgan oddiy fayl. Uni ishga tushirsangiz, kernel unga xotira ajratadi, raqam beradi — PID — va jarayon yaratadi.'],
    ['L19', 'jarayon', 'Bitta dasturdan bir nechta jarayon bo‘lishi mumkin: uchta terminal oynasi — uchta alohida jarayon.'],
    ['L20', 'jarayon', 'Yangi jarayon fork bilan tug‘iladi: ota jarayon o‘zidan nusxa oladi. Keyin exec bilan bu nusxa ichiga boshqa dastur yuklanadi.'],
    ['L21', 'jarayon', 'Shu tariqa hamma jarayonlar bitta daraxtga yig‘iladi. Daraxtning ildizi — birinchi jarayon, PID 1.'],

    ['L22', 'navbat', 'Jarayonlar yuzlab, protsessor yadrolari esa bir nechta. Rejalashtiruvchi har jarayonga navbat bilan juda qisqa vaqt beradi — millisekundlar.'],
    ['L23', 'navbat', 'Vaqt tugasa, jarayon to‘xtatiladi, uning holati saqlanadi va navbat keyingisiga o‘tadi. Bu almashinuv shunchalik tezki, bizga hammasi bir vaqtda ishlayotgandek ko‘rinadi.'],
    ['L24', 'navbat', 'Diskdan yoki klaviaturadan javob kutayotgan jarayon esa uxlaydi va navbat egallamaydi. Javob kelganda kernel uni uyg‘otadi.'],

    ['L25', 'xotira', 'Xotira. Har jarayon o‘zini katta va toza xotiraning yagona egasi deb o‘ylaydi. Bu — virtual xotira.'],
    ['L26', 'xotira', 'Aslida kernel xotirani sahifalarga bo‘ladi. Sahifa hajmi protsessorga bog‘liq, ko‘p kompyuterlarda to‘rt kilobayt. Kernel jarayon sahifalarini haqiqiy xotiraning bo‘sh joylariga joylaydi.'],
    ['L27', 'xotira', 'Qaysi sahifa qayerda turgani sahifa jadvalida yoziladi. Protsessor ichidagi MMU har murojaatda manzilni shu jadval bo‘yicha tarjima qiladi.'],
    ['L28', 'xotira', 'Shuning uchun bir jarayon boshqasining xotirasini ko‘ra olmaydi: uning jadvalida begona sahifalar umuman yo‘q.'],
    ['L29', 'xotira', 'Xotira to‘lib qolsa, kernel kam ishlatilgan sahifalarni diskdagi swap maydoniga vaqtincha chiqarib qo‘yadi.'],

    ['L30', 'fayl', 'Fayl tizimi. Linuxda hamma narsa bitta daraxtda turadi, uning ildizi — slesh belgisi. Disk ham, fleshka ham shu daraxtning bir shoxiga ulanadi.'],
    ['L31', 'fayl', 'Ichkariga qaraymiz. Papka aslida jadval: fayl nomi va raqam. Bu raqam inode’ni ko‘rsatadi.'],
    ['L32', 'fayl', 'Inode’da faylning egasi, ruxsatlari, hajmi va ma’lumot diskning qaysi bloklarida yotgani yozilgan. Fayl nomi esa inode’da emas, papkada turadi.'],
    ['L33', 'fayl', 'Disklar har xil formatda bo‘ladi: ext4, FAT, XFS. Kernel ularni virtual fayl tizimi orqali bir xil ko‘rsatadi. Dastur uchun hammasi oddiy open, read va write.'],
    ['L34', 'fayl', 'Linuxning mashhur g‘oyasi: deyarli hamma narsa fayl. Qurilmalar slesh dev papkasida, kernel haqidagi jonli ma’lumot esa slesh prok papkasida fayl bo‘lib turadi.'],

    ['L35', 'huquq', 'Huquqlar. Linuxda har bir foydalanuvchining raqami bor — UID. Jarayon kim nomidan ishga tushgan bo‘lsa, o‘sha raqamni olib yuradi.'],
    ['L36', 'huquq', 'Har faylning egasi, guruhi va to‘qqizta ruxsat belgisi bor: egasi uchun, guruh uchun va boshqalar uchun — o‘qish, yozish, ishga tushirish: r, w, x.'],
    ['L37', 'huquq', 'Jarayon faylni ochmoqchi bo‘lganda kernel tekshiradi. Jarayon fayl egasimi? Unda faqat egasining belgilariga qaraydi. Guruhdanmi? Guruh belgilariga. Aks holda — boshqalarnikiga.'],
    ['L38', 'huquq', 'Kerakli belgi yo‘q bo‘lsa, kernel rad etadi: ruxsat yo‘q. Papkada esa x belgisi ichiga kirish huquqini bildiradi.'],
    ['L39', 'huquq', 'root, ya’ni nol raqamli foydalanuvchi, bu tekshiruvlardan o‘tib ketadi. Faqat dasturni ishga tushirish uchun faylda kamida bitta x bo‘lishi shart. Shuning uchun root bilan ehtiyot bo‘lib ishlanadi.'],

    ['L40', 'drayver', 'Qurilma drayverlari. Drayver — kernelning muayyan qurilma tilini biladigan qismi: klaviatura, disk, tarmoq kartasi, videokarta.'],
    ['L41', 'drayver', 'Tugmani bosganingizda qurilma protsessorga uzilish signalini yuboradi. Protsessor qilayotgan ishini bir lahza to‘xtatib, kernelga beradi.'],
    ['L42', 'drayver', 'Drayver bosilgan tugmani o‘qiydi, kernel esa uni kutayotgan dasturga yetkazadi. Keyin protsessor to‘xtagan joyidan davom etadi.'],

    ['L43', 'tarmoq', 'Tarmoq. Dastur uchun tarmoq ham faylga o‘xshaydi: u soket ochadi va unga yozadi.'],
    ['L44', 'tarmoq', 'Kernel ma’lumotni paketlarga bo‘ladi, har biriga manzil va port yozadi, drayver esa tarmoq kartasi orqali jo‘natadi. Kelgan paketni kernel portiga qarab kerakli jarayonga yetkazadi.'],

    ['L45', 'yuklanish', 'Endi kompyuter qanday yonishini ko‘raylik. Tok berilganda avval anakartadagi dastur — UEFI yoki BIOS — apparatni tekshiradi va yuklovchini topadi, masalan GRUB.'],
    ['L46', 'yuklanish', 'GRUB kernelni xotiraga yuklaydi. Kernel apparatni sozlaydi, drayverlarni ishga tushiradi, ildiz fayl tizimini ulaydi va birinchi jarayonni boshlaydi.'],
    ['L47', 'yuklanish', 'Bugungi distributivlarning ko‘pchiligida bu birinchi jarayon — systemd.'],

    ['L48', 'systemd', 'systemd — PID 1, hamma jarayonlarning boshlig‘i. Uning ishi — qolgan hamma narsani to‘g‘ri tartibda ishga tushirish va kuzatib turish.'],
    ['L49', 'systemd', 'U har narsani unit deb ataydi: servis, taymer, soket, ulanish nuqtasi. Har unitda u nimaga bog‘liqligi yoziladi: masalan, veb-server tarmoq tayyor bo‘lgandan keyin ishga tushadi.'],
    ['L50', 'systemd', 'systemd bog‘liqliklar xaritasini tuzadi va bir-biriga bog‘liq bo‘lmagan unitlarni parallel yoqadi. Shuning uchun tizim tez yonadi.'],
    ['L51', 'systemd', 'Servis yiqilsa, systemd buni darhol sezadi va sozlamaga ko‘ra qayta ishga tushiradi. Hamma servislarning loglarini esa jurnal bir joyga yig‘adi.'],

    ['L52', 'qobiq', 'Va nihoyat, qobiq. Terminal — bu shunchaki oyna. Uning ichida qobiq dasturi ishlaydi, masalan bash.'],
    ['L53', 'qobiq', 'Qobiq aylana bo‘ylab ishlaydi: taklifni ko‘rsatadi, buyruqni o‘qiydi, uni so‘zlarga ajratadi va dasturni PATH ro‘yxatidagi papkalardan qidiradi.'],
    ['L54', 'qobiq', 'Topgach, fork bilan o‘zidan nusxa oladi, nusxa exec bilan o‘sha dasturga aylanadi, qobiq esa u tugashini kutadi. So‘ng yana taklif chiqadi.'],
    ['L55', 'qobiq', 'Ikki buyruqni tik chiziq bilan ulasangiz, qobiq ikkita jarayon yaratadi va ularni kernel ichidagi quvur bilan bog‘laydi: birining chiqishi ikkinchisining kirishiga oqadi.'],
    ['L56', 'qobiq', 'Ctrl C bossangiz, kernel ishlayotgan jarayonga signal yuboradi, va u odatda to‘xtaydi.'],

    ['L57', 'sayohat', 'Endi hammasini bitta sayohatda ko‘ramiz. Siz terminalga cat eslatma.txt deb yozdingiz.'],
    ['L58', 'sayohat', 'Har tugma — uzilish, drayver, terminal. Enter bosilganda qobiq buyruqni o‘qiydi, cat dasturini topadi, fork va exec qiladi.'],
    ['L59', 'sayohat', 'cat kernelga open chaqiruvini yuboradi. Kernel huquqlarni tekshiradi, fayl tizimidan inode’ni topadi, disk drayveri kerakli bloklarni o‘qiydi.'],
    ['L60', 'sayohat', 'Ma’lumot read orqali cat xotirasiga keladi, write orqali terminalga ketadi va ekranda matn paydo bo‘ladi. Bularning hammasi ko‘z ochib yumguncha sodir bo‘ldi.'],

    ['L61', 'xulosa', 'Linux bugun deyarli hamma joyda: serverlarda, Android telefonlarda, routerlarda, superkompyuterlarda.'],
    ['L62', 'xulosa', 'Endi siz uning ichida nima bo‘layotganini bilasiz: kernel taqsimlaydi va himoya qiladi, systemd boshqaradi, qobiq esa siz bilan gaplashadi.'],
    ['L63', 'xulosa', 'Amalda sinab ko‘rish uchun — docs.kamgapir.uz saytidagi Linux qo‘llanmasi.'],
  ].map(([id, scene, text]) => ({ id, scene, text }));
  // ovoz ikki so'rovda yaratiladi (bitta so'rov uchun juda uzun): A — L1..L34, B — L35..L63
  const parts = { a: ['L1', 'L34'], b: ['L35', 'L63'] };
  // gapdan keyingi qo'shimcha vaqt (animatsiya natijani ko'rsatib ulgursin)
  const hold = {
    L1: 0.6, L2: 1.0, L3: 1.4, L4: 0.8, L5: 1.4, L6: 0.6, L7: 1.2, L8: 1.6, L9: 1.4, L10: 0.8, L11: 1.2, L12: 1.6,
    L13: 1.0, L14: 0.8, L15: 1.8, L16: 1.2, L17: 1.0, L18: 1.0, L19: 1.0, L20: 1.6, L21: 1.6, L22: 1.0, L23: 1.6, L24: 1.6,
    L25: 1.0, L26: 1.2, L27: 1.4, L28: 1.4, L29: 1.6, L30: 1.2, L31: 1.2, L32: 1.6, L33: 1.4, L34: 1.6,
    L35: 1.0, L36: 1.4, L37: 1.6, L38: 1.4, L39: 1.6, L40: 1.0, L41: 1.2, L42: 1.6, L43: 1.0, L44: 1.8,
    L45: 1.0, L46: 1.4, L47: 1.2, L48: 1.0, L49: 1.4, L50: 1.6, L51: 1.6, L52: 1.0, L53: 1.4, L54: 1.6, L55: 1.6, L56: 1.6,
    L57: 1.0, L58: 1.2, L59: 1.2, L60: 1.6, L61: 1.2, L62: 1.0,
  };
  g.NR = { scenes, sceneNames, lines, hold, parts };
})(typeof window !== 'undefined' ? window : globalThis);
