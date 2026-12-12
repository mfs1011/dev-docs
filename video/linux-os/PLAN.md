# "Linux ichiga sayohat" — ish rejasi (davom ettirish uchun)

Holat (2026-12-11 16:50): ovoz tayyor (11:33, `voice/timing.js`), `engine.js` + `world.js` tayyor va sinalgan,
uslub foydalanuvchi tomonidan tasdiqlangan (tungi 3D maket-shahar). Qolgan ish: `scenes.js` (+ `scenes2.js`), `anim.js`
(kamera + render + chip), keyin stills (kontakt varaq), `node ../layout.mjs .` = 0, cues/music/mix, render, encode, poster.
**Sifat pasaytirilmaydi** (foydalanuvchi talabi).

## Fayllar
- `index.html` yuklaydi: voice/timing.js, sync.js, ../layout-audit.js, engine.js, world.js, scenes.js, anim.js
  (scenes2.js qo'shilsa index.html ga ham qo'shish).
- `engine.js` (E): setCam({x,y,z,d,p,yaw}), P(), box({x,z,w,d,y,h,c,top,a,edge,ew,dark}), rect3, disc3, ring3, poly3,
  seg3, line3, arcPts(a,b,h), along(pts,k), sub(pts,k0,k1), orb(x,y,z,r,c,a), pulse(x,y,z,r,c,k), text(), pill(), tag(x,y,z,s,
  {size(dunyo birligi),min,max,lift,c,plain,icon,fade,skip}), icon3(name,x,y,z,size,c,a), ICON.{doc,gear,clock,chip,folder,lock,
  plug,net,gate,term,globe,note,server,log,books,box,user,check,cross,bolt,warn,zzz,eye,key}, win(t,a,b,fi,fo), prog, ease,
  easeOut, back, mix, shade, alpha. E.cam.moving=true bo'lsa tag() auditga yozmaydi.
- `world.js` (WD): D (kernel bo'limlari, ty=48), HW (apparat, HY=26), APP (binolar, UY=10), CROWD (3 burchak: q0 SW,
  q1 NE, q2 SE), WALL, GATES {s:[0,-668],n,w,e}, ST holat: kernel, wall, dark, lit{id}, apps{id}, crowd[3], focus{id},
  glow{id}, hook{distrikt}(d,t,ty), hookApp{id}(a,t,y1), hookHw{id}(h,t,ty), pinD/pinA/pinH + pinOne*/pinSkip*, hwHi, appHi,
  gateGlow. drawWorld(t) keyin pins().
- Joylashuv: Brauzer (-360,-960), Terminal (360,-960), Musiqa (960,-360), Veb (960,360), systemd (-360,960, h210),
  Jurnal (360,960), Kutubxonalar (-960,-360), Buyruqlar (-960,360), apt (-960,960). Bo'limlar: kirish (0,-450),
  jarayon (450,-450), navbat (450,0; 360x460), xotira (450,450), fayl (0,450; 460x360), huquq (-450,450),
  drayver (-450,0; 360x460), tarmoq (-450,-450). Apparat: cpu (0,0), ram (0,170), nic (-178,-5), disk (178,-5),
  kbd (-125,-175), gpu (125,-175), uefi (0,-175).

## anim.js tuzilishi
- Kamera kalitlari: `go(t0, dur, holat, {arc})` ketma-ket (xronologik); camAt(t): ease, d log-interpolyatsiya, uzoq
  masofada d ga yoy (bump = log(dist*0.9/max(dA,dB))). moving = camAt(t) vs camAt(t+0.04) farqi.
- render(t): setCam → resetST → SC._base(t) → faol sahnalar state(t) → drawWorld → faol sahnalar fx(t) → pins() → ui(t)
  (chip + kartalar) → boshida/oxirida qoraga fade. Sahna faol oynasi [s-3, e+3].
- Chip (chap-yuqori 40,40): raqam (amber) + sarlavha 28px + "non › non" yo'li 18px. Hook va xulosada chip yo'q.
  Raqamlar: os 1 … sayohat 15. Yo'llar: os "Kompyuter"; linux "Kompyuter › Linux"; chegara "Kompyuter › Kernel chegarasi";
  kernel "Kompyuter › Kernel"; jarayon…tarmoq "Kernel › <bo'lim>" (xotira sub-zoomda "› Sahifa jadvali", fayl "› Papka va inode",
  huquq "Kernel › Xavfsizlik › Huquqlar"); yuklanish "Kompyuter › Yuklanish"; systemd "Foydalanuvchi maydoni › systemd";
  qobiq "Foydalanuvchi maydoni › Terminal › bash"; sayohat "Butun tizim bo'ylab".
- Kontent yorliqlari: tag(size 9, min 15, max 24); harakatlanuvchi narsalarniki skip:true.
- Poster: shahar o'ngda (kamera x≈-1400), chapda sarlavha, markaz (960,540) bo'sh.

## _base(t) (dunyo evolyutsiyasi)
- kernel: 0 → rise(L3 "operatsion",1.6) → L4 "avval" da 1.2 s cho'kadi → L6 "tartibsizlikni" da qayta o'sadi, keyin doim 1.
- apps: brauzer/musiqa/terminal — L1 so'zlarida; kutub L11 "kutubxonalar", buyruq "buyruqlar", systemd/veb/jurnal
  "servislar" (+0.25 qadam), apt "ornatuvchi". crowd: L2 "shuncha" (+0.3 qadam); q2 (SE) qobiq boshida cho'kadi, sayohatda qaytadi.
- yuklanish: apps.systemd 0 → L47 "sistem-di"-0.4 da qayta o'sadi; dark = rise(yuklanish.s) * (1 - rise(L50 "parallel", 2.0)).

## Kamera kalitlari (xronologik)
set {x0,z-960,d1150,p0.62,yaw-0.38}; go(0,7.4,{yaw-0.12,d1050,z-900}); go(7.6,3,{z-420,d1900,p0.85,yaw0});
go(12.8,2.2,{z-260,d2500,p0.9}); go(18.5,2.6,{z-120,d2800,p0.93}); go(22.8,2.2,{z-60,d3300,p1.15}); go(25.4,2,{d2500,p1.0});
os: go(30,2.2,{z-260,d2500,p0.9}); go(40.4,1.8,{x100,z-420,d1500,p0.82}); go(47.4,1.6,{x0,z-300,d2400,p0.9});
go(53.4,2,{z-120,d2800,p0.95}); go(61.3,1.8,{z-40,y26,d1150,p1.0}); go(67.8,1.8,{z-120,d1500,p0.82}); go(78.2,1.8,{z-820,y10,d1500,p0.85}).
linux: go(86.6,2.4,{z-100,y0,d2500,p0.95,yaw0.12}); go(100.8,2,{z-60,d3100,yaw0}); go(113.8,2.2,{z-40,d3500,p1.22}).
chegara: go(126.2,2.4,{z-640,d1900,p0.8}); go(146.8,1.6,{x120,z-780,d1050,p0.85}); go(154.8,1.6,{x120,z-520,d1600}).
kernel: go(163.2,2.4,{x0,z0,y30,d1900,p1.0,yaw-0.3}); go(165.8,12,{yaw0.3}); go(182.4,3,{x450,y48,z-470,d760,p1.0,yaw0}).
jarayon: go(206.4,1.4,{x390,z-520,d560}); go(215.8,1.6,{x450,z-460,d820}).
navbat: go(225.4,2.4,{x450,z-10,d900,p1.05}). xotira: go(258.4,2.6,{x450,z440,d800,p1.0});
go(281.8,1.8,{x360,y66,z330,d340,p1.05}) (sahifa jadvali); go(284.4,1.6,{x450,y48,z440,d820,p1.0}).
fayl: go(307.8,2.6,{x0,z440,d880}); go(322.4,1.6,{x10,z380,d640}); go(345,1.6,{z430,y60,d820,p0.95}); go(361.4,1.4,{z440,y48,d880,p1.0}).
huquq: go(375.6,2.8,{x-450,z440,d820}); go(388,1.4,{z420,d720}).
drayver: go(437.4,2.6,{x-290,y30,z-20,d1150,p1.0}); go(460.4,1.8,{x-60,z-420,d1800,p0.95}).
tarmoq: go(468,2.4,{x-420,y20,z-620,d1350,p0.92,yaw-0.12}); go(481,2.4,{x-760,z-200,d1800,yaw0}); go(485.4,1.8,{x-420,z-620,d1400}).
yuklanish: go(490.6,2.6,{x0,y0,z-120,d2300,p0.98}). systemd: go(521.4,2.6,{x-150,y60,z880,d1150,p0.9});
go(551.8,2.4,{x-100,y0,z300,d2500,p0.95}); go(556.6,1.8,{x-150,y60,z880,d1150,p0.9}).
qobiq: go(568.2,2.6,{x690,y40,z-980,d1150,p0.95}). sayohat: go(619,2.2,{x0,y0,z-300,d2600,p0.92}); go(628.6,1.6,{x60,z-440,d1800});
go(639.4,2,{x-60,z0,d2300,p1.0}); go(649.8,1.8,{x150,z-620,d1700,p0.92}); go(656.6,2.4,{x0,z-200,d2700,p0.95}).
xulosa: go(662,3,{z-60,d5200,p1.05,yaw0}); go(671.8,2.6,{z-80,d2900,p1.0,yaw0.15}); go(674.6,18.4,{yaw0.45}).
(Hamma qiymatlarni stills bilan tekshirib moslash.)

## Sahnalar (so'z vaqtlari SY.W bilan; quyidagi soniyalar — taxminiy yo'l-yo'riq)
**hook** — L1: Brauzer 2.8, Musiqa 3.5, Terminal 4.2 o'sadi + pinlar; tomlaridan rangli "faollik" sharlari ko'tariladi.
L2: cpu 8.3 / ram 10.7 / disk 11.7 hwHi + pinH; "shuncha dastur" 13.1 — crowd o'sadi, hamma binodan apparatga
(cpu/ram/disk) xaotik yoylar va sharlar 13.4–18.8; "Kim navbat beradi?" pill (960,110) 15.6. L3: 18.8 kernel o'sadi
(yoylar yo'qoladi); 20.3–29 sarlavha "Linux ichiga sayohat" (68px, y130) + "Operatsion tizim qanday ishlaydi" (28px).

**os** — L4 31.7: kernel cho'kadi; 35.6/36.3/37.0 binolardan disk/gpu("ekran")/nic ga to'g'ridan-to'g'ri simlar (yoy).
L5: 42.2 ikki oqim (brauzer ko'k, terminal kulrang) diskka; 43.5 disk ustida aralash chiziqlar (hookHw.disk);
45.5 brauzer qizil, 46.9 hammasi qotadi (dark 0.6 + qizil vinyetka + "Kompyuter qotdi"); 48.1–50.9 binolar ustida
qurilma modeli yorliqlari buluti ("SSD-A","NVMe","HDD","Wi-Fi X"...). L6 54.5: tozalanadi, kernel o'sadi; 58.9 o'ng karta
"Operatsion tizimning 3 vazifasi" (x1440,y60,w420): 1 Resurslarni taqsimlash / 2 Apparatni soddalashtirish / 3 Himoya —
faol qator amber. L7: cpu yadrolari ilova ranglarida aylanadi 63.9, ram plankalari rangli bo'laklar 65.1, disk 65.9.
L8: vertikal nur + pill: disk→"fayl"(doc) 72.0, cpu→"jarayon"(gear) 73.6, nic→"soket"(plug) 75.8.
L9: brauzer va terminal atrofida shisha qobiq (shaffof quti); 81.3 brauzer shari terminalga → qobiqda to'xtaydi, qizil X,
82.6 qulf ikonlari, 83.2 "ruxsat yo'q".

**linux** — L10: 89.6 hamma bo'lim glow + pill "Linux — bu kernel (yadro)" (apparat ustida, lift 150);
92.0 karta chap-past "1991 · Linus Torvalds"; 98.1 "eng ko'p huquq" (key). L11: binolar o'sadi + pinlar
(kutub 102.1, buyruq 102.9, servislar 103.5, apt 104.9); 106.0 shahar chegarasi yorug' ramka; 107.7 pastki karta
"Distributiv = kernel + qolgan hammasi" va chiplar Debian 109.2 / Ubuntu 110.0 / Fedora 110.7 / Arch 111.6.
L12 (tepadan): halqa ramkalari + yorliqlar: "Apparat" 117.9 (markaz), "Kernel" 119.5 (kirish ustida), "Foydalanuvchi
maydoni" 121.1 (0,UY,-1120).

**chegara** — L13: 130.5 "Kernel rejimi — to'liq huquq" (kirish ustida, amber); 132.8 kirish→cpu/disk yoylar;
134.9 "Foydalanuvchi rejimi — cheklangan" (0,UY,-1060); 135.9 gateGlow. L14: 139.9–141.3 terminal shari to'g'ri
diskka → devorda (≈x304,z-668) to'xtaydi, qizil X + "to'g'ridan-to'g'ri — mumkin emas"; 142.5–144.2 so'rov shari
yo'l bo'ylab janubiy darvozaga; 144.8 "tizim chaqiruvi" pill darvozada. L15: open() 148.0 / read() 150.0 / write() 151.6
pill'lar terminaldan darvozaga uchib, ustma-ust navbat (lift 60+48i); o'ng karta "Tizim chaqiruvi": open — faylni och,
read — o'qi, write — yoz; 154.3 check "kernel tekshiradi"; 155.4 ishchi shar darvoza→kirish→disk; 156.7 natija shari
disk→darvoza→terminal; 159.4 darvozada halqalar + "dastur ↔ apparat eshigi".

**kernel** — orbita; pinD; pinOne har bo'lim o'z so'zida (jarayonlar 168.9, rejalashtiruvchi 170.0, xotira 171.3,
fayl 172.2, drayverlar 173.8, tarmoq 174.8, xavfsizlik 175.7; kirish boshidan) + glow impuls. L17 180.2: bo'limlar
orasida yoylar + sharlar (11 juft).

**jarayon** (focus.jarayon; lokal u,v): disk plitasi (-120,105) + doc ikon "terminal (dastur fayli)" 189.2;
191.6 doc P1 ga uchadi; P1 (-80,-20) o'sadi 191.8; xotira plitasi (ko'k, 74x74 h5) ostida 193.4; "PID 2101" 195.1;
"jarayon = ishga tushgan dastur" 187.2. L19: P2 (10,-20) 202.5, P3 (100,-20) 203.1 (PID 2102, 2103).
Blok 56x56 h34 marjon, ustida plain "terminal". L20 (kamera yaqin): 207.8 P4 klon P1 dan (-80,-120) ga suriladi
"fork() — nusxa"; 209.3 "ota"; 211.8 P4 rangi yashilga, nomi "bash" (212.9), "exec() — yangi dastur", PID 2104.
L21: 216.6–218.6 P1–P3 (−110/0/110, 30), P4 (−110,−90); ildiz "systemd" (0,120) 218.2; qirralar 218.4–219.4;
220.1 ildiz impuls; 222.1 "PID 1 · systemd".

**navbat** — 4 yadro (u -120,-40,40,120; v150; 64x64) + "CPU yadrolari"; navbat 6 o'rin (u -125+50j, v-70) + "navbat";
10 kub (36, h30, ranglar ro'yxati). phase(t): L22 "navbat"dan 1.3 s qadam, L23 "shunchalik"dan 0.26 s, L24 boshidan
yana 1.3. cubePos(i,n): r=(i-4n) mod 10, r<4 yadro, aks holda navbat; o'tish qadamning f∈[0.6,1] qismida, sakrash yoyi.
Yadro atrofida vaqt halqasi (f). 235.8 "har biriga — millisekundlar". L23: qadam chegaralarida 1-yadrodan "holat"
kartasi javonga (-130,45) "saqlangan holat"; 245.5 "juda tez → «bir vaqtda»". L24: maxsus kub (ko'k, key ikon)
249.5 (165,-125) da; 252.4 "kutish" zonasiga (130,45) zzz, xira; 254.6 tashqaridan key shari; 256.0 uyg'onadi → navbatga.

**xotira** — RAM 2x10 ramka (26x26, u -139.5+31i, v 120/152) + "Haqiqiy xotira (RAM)"; A tasma v40, B v-20
(8 plitka 24, u -153+28i) + "A jarayoni"/"B jarayoni" (u115); sahifa jadvali (-90,-120) 120x70 h18; MMU (60,-125);
swap (140,-125). L25 262.4/263.6 tasmalar (yaxlit), 264.4 "«butun xotira meniki»", 266.4 "virtual xotira".
L26 270.1 bo'linadi, 274.4 "1 sahifa = 4 KB (ko'p kompyuterlarda)", 277.6 sahifalar ramkalarga uchadi:
A 0→7,1→2,2→13,3→5; B 0→10,1→16,2→3. L27 282.7 jadval o'sadi + kamera sho'ng'iydi, ustida "sahifa → ramka",
"0 → 7","1 → 2","2 → 13","3 → 5"; 285.7 MMU; 286.7–289.2 manzil shari A[2] → MMU → jadval qatori 2 → ramka 13.
L28 B shari ramka 13 ga → yarim yo'lda qizil X "B jadvalida bu sahifa yo'q" 295.0. L29 299.1 RAM to'ladi (kulrang),
301.1 3 ramka xiralashadi, 303.6–305.4 swap ga uchadi "swap (diskda)".

**fayl** — L30 daraxt: "/" (0,120) 316.0 impuls + "ildiz: /"; bolalar v30: bin -180, etc -108, home -36, dev 36,
proc 108, mnt 180 (312.5–314.5); disk (-80,-80) "/" ga; fleshka o'ngdan uchib (180,-70) mnt ga 318.2–320.3
"/mnt/fleshka". L31: daraxt 25% ga; papka-jadval (-90,-60) 170x100: "eslatma.txt 1048","rasm.png 1052","kod.sh 1060",
"papka: hujjatlar"; 327.4 raqam ustuni yorug'; 329.3 "raqam = inode". L32: inode kartasi (110,-60): "inode 1048",
"egasi: ali" 333.4, "ruxsat: rw-r--r--" 334.4, "hajmi: 2 KB" 335.4, "bloklar" 337.9 → 3 blok (v-150) strelka;
340.1 jadvaldagi nom yorug' "nom — papkada", inode yonida "nom bu yerda emas". L33: ext4 347.9 / FAT 349.0 / XFS 349.8
plitalar (v-60, u -140/0/140); 352.5 ustida shaffof "VFS — virtual fayl tizimi"; 357.4/358.2/358.9 open/read/write tushadi.
L34: daraxt qaytadi; /dev bolalari (u0: sda (disk), tty (terminal), null) va /proc (u150: cpuinfo, meminfo);
367.4 "qurilmalar → /dev", 372.0 "kernel ma'lumoti → /proc".

**huquq** — L35: ali (UID 1000) (-110,120), vali (UID 1001) (10,120) foydalanuvchi ikonlari; 383.1 ali jarayoni
(-110,50) + "UID 1000" 386.1. L36: fayl "hisobot.txt · egasi: ali · guruh: talaba" (110,100); 9 plitka v-40
(guruhlar u -110/0/110, ichida ±32; 28x28): rw- r-- --- ; 392.6/393.5/394.1 "egasi"/"guruh"/"boshqalar";
395.2/396.0/396.8 r/w/x impuls; 397.9 "r — o'qish · w — yozish · x — ishga tushirish". L37: 405.9 egasi guruhi
ramka "fayl egasimi?" (ali), 409.2 guruh "guruhdami?" (vali), 411.4 boshqalar "aks holda" (mehmon).
L38: 417.2 qizil "Permission denied" + "ruxsat yo'q"; 419.9 papka + x plitka → eshik ochiladi 421.1 "papkada x = ichiga kirish".
L39: 424.4 oltin "root · UID 0" o'tib ketadi 427.5; skript.sh rw-r--r-- 428.6 → root bajarish → qizil X 430.5;
431.4 x qo'shiladi → yashil 432.1; 434.2 "root — ehtiyot bo'ling" (warn).

**drayver** — 4 modul (u-40; v 150,50,-50,-150; 200x60 h16): klaviatura/disk/tarmoq kartasi/videokarta; kabellar
qurilmalarga (445.1/446.1/447.0/447.7); "drayver — qurilma tilini biladi". L41: 450.3 tugma bosiladi, 452.1 qizil
"uzilish" shari kbd→cpu; cpu ustidagi vazifa kubi 455.5 chetga + pauza; 456.2 amber shar cpu→klaviatura drayveri.
L42: 460.1 "A" belgisi; 460.8–462.8 terminalga uchadi (kamera kengayadi); 462.4 terminal impuls; 465.3 vazifa qaytadi "davom".

**tarmoq** — L43 474.1 brauzer oldida devorda (-360,KY+20,-668) soket (plug) "soket"; 475.4 ma'lumot oqimi.
L44: 478.3 tarmoq bo'limida 4 paket, 479.9 "203.0.113.10 : 443" (manzil + port); 481.6 drayver → nic 482.4 →
g'arbiy darvoza → shahar tashqarisi "Internet" (-1700,0); 484.7 qaytgan paket → nic → tarmoq → 486.1 "port 50312"
→ brauzer 487.7 impuls.

**yuklanish** — dark 1; pastda chiplar qatori y880: Tok → UEFI/BIOS → GRUB → Kernel → systemd (PID 1).
496.0 chaqmoq; 498.7 uefi lit + pill "UEFI / BIOS"; 501.3 skan chizig'i apparat bo'ylab (lit ketma-ket);
503.7 disk ustida "GRUB"; 506.6 kernel shari disk→ram; 507.9 kernel plitasi + bo'limlar yonadi; 509.6 drayver glow;
511.3 fayl glow + "/"; 513.0 birinchi jarayon uchquni shimoliy darvoza orqali systemd joyiga; 519.2 systemd minorasi o'sadi.

**systemd** — L48 523.9 "PID 1" pill minorada; 525.1 minoradan hamma binolarga chiziqlar; 530.9 ko'z + radar halqasi.
L49 unit plitalari (x ±120; z 790/720): veb-server.service 535.6, zaxira.timer 536.4, ssh.socket 537.1, home.mount 537.9;
543.1 network-online.target → veb-server.service strelka; o'ng-past kod karta: `# veb-server.service` / `[Unit]` /
`After=network-online.target` / `Wants=network-online.target`. L50 graf (x -150/0/150): z1030 "fayl tizimlari";
z930 "tarmoq","jurnal","vaqt"; z830 "veb-server","ssh","zaxira"; 552.2 qatlam-1 progress birga, keyin qatlam-2;
shu payt shahar yonadi (dark→0), kamera kengayadi. L51: 557.7 veb-server qizil, yiqiladi; 559.7 minoradan impuls;
561.4 qayta o'sadi "Restart=on-failure"; 562.8–565.7 loglar sharlari Jurnal binosiga, "jurnal (journald)".

**qobiq** — L52: terminal tomida ekran + "Terminal = oyna" 571.9; 574.7 tomdan "bash" bloki "bash = qobiq" 576.7.
Chap-past terminal karta (komandalar, natija emas). SE burchakda halqa (960,-960) r180, stansiyalar: N taklif "$" 580.8,
NE o'qish 582.1 (kartada `$ ls -l /etc`), SE so'zlarga ajratish 583.6 ("ls","-l","/etc"), S PATH qidirish 585.5
("/usr/local/bin ✗","/usr/bin ✓ → /usr/bin/ls" — Debian 12), SW fork 590.0 (shar ikkiga), exec 592.4 (halqa markazida
"ls" bloki), NW kutish 594.5–597.4 (soat), 597.4 taklif qayta. L55: ikki blok "ls /etc" (880) va "wc -l" (1060),
amber quvur "quvur (kernel ichida)", oqim 607.3–609.2; kartada `$ ls /etc | wc -l`. L56: "sleep 100" bloki;
611.9 "Ctrl+C"; janubiy darvozadan chaqmoq "SIGINT" 614.7; 616.4 jarayon to'xtaydi; kartada `^C`.

**sayohat** — terminal karta `$ cat eslatma.txt` yoziladi 624.9–626.7. L58: kbd→cpu→drayver→terminal sharlar
629.8–631.2; Enter 632.6; 635.7 "cat"; 636.5–637.5 terminal yonida (360,UY,-790) "cat" bloki. L59: open() shari
cat→janubiy darvoza→kirish 640.6→huquq 642.7 (check)→fayl 645.0 (inode)→drayver 646.6→disk 648.0.
L60: read 650.9 disk→kirish→darvoza→cat 651.8; write 653.1 cat→darvoza→terminal 653.8; 655.5 kartada
"Ertaga soat 9:00 da — Linux darsi"; 657.1 butun yo'l xira chiziq bo'lib qoladi.

**xulosa** — uzoqdan; 4 karta (x100..430 va 1490..1820; y300/560): Serverlar 665.9, Android telefonlar 666.9,
Routerlar 668.3, Superkompyuterlar 669.3. L62: kernel 675.5 "taqsimlaydi va himoya qiladi", systemd 678.3
"boshqaradi", terminal 679.9 "siz bilan gaplashadi". L63: pastki markaz karta "docs.kamgapir.uz — Linux qo'llanmasi".
Oxirida qoraga fade.

## Keyingi bosqichlar
1. scenes.js/scenes2.js + anim.js yozish → `node stills.mjs <t...>` (kontakt varaq bilan ko'rish) → `node ../layout.mjs .` = 0.
2. cues.js (yangi uslub: yumshoq ambient, 80 BPM; whoosh kamera uchishlarida, ping paketlarda) → music.mjs (v2 dan
   moslab) → ./mix.sh → render.mjs (~20.8k kadr) → full.mp4, web.mp4, poster.
3. Mustaqil reviewer (caveman:cavecrew-reviewer) — merge-parts.mjs, voice.mjs o'zgarishlari, scene kodi.
