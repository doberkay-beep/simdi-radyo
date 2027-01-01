// parseTitle testleri — ağ/veritabanı gerektirmez.
// Çalıştır: npm test   (yani node src/parse.test.mjs)

import assert from "node:assert/strict";
import { parseTitle, normalizeTitle, parseFor } from "./parse.mjs";

let failed = 0;
const check = (name, fn) => {
  try {
    fn();
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    console.error(`  ✗ ${name}\n     ${e.message}`);
  }
};

check("normal 'Sanatçı - Parça'", () => {
  assert.deepEqual(parseTitle("Sezen Aksu - Firuze"), {
    artist: "Sezen Aksu",
    title: "Firuze",
    raw_title: "Sezen Aksu - Firuze",
  });
});

check("ilk ' - ' bölünür, sonrakiler parçada kalır", () => {
  const r = parseTitle("MFÖ - Ele Güne Karşı - Remix");
  assert.equal(r.artist, "MFÖ");
  assert.equal(r.title, "Ele Güne Karşı - Remix");
});

check("' - ' yoksa ikisi de raw_title", () => {
  assert.deepEqual(parseTitle("Sadece Başlık"), {
    artist: "Sadece Başlık",
    title: "Sadece Başlık",
    raw_title: "Sadece Başlık",
  });
});

check("boşluksuz tire bölmez", () => {
  const r = parseTitle("AC-DC");
  assert.equal(r.artist, "AC-DC");
  assert.equal(r.title, "AC-DC");
});

check("baş/son boşluklar temizlenir", () => {
  const r = parseTitle("  Barış Manço  -  Gülpembe  ");
  assert.equal(r.artist, "Barış Manço");
  assert.equal(r.title, "Gülpembe");
  assert.equal(r.raw_title, "Barış Manço  -  Gülpembe");
});

check("bir taraf boşsa bölme sayılmaz", () => {
  const r = parseTitle(" - Parça");
  assert.equal(r.artist, "- Parça");
  assert.equal(r.title, "- Parça");
});

// --- normalizeTitle (A2: çöp/çift başlık temizliği) ---
check("normalize: gerçek parça dokunulmaz", () => {
  assert.equal(normalizeTitle("Sezen Aksu - Firuze"), "Sezen Aksu - Firuze");
});
check("normalize: çift ayraçlı başlık teke iner", () => {
  assert.equal(
    normalizeTitle("Sezen Aksu - Firuze - Sezen Aksu - Firuze"),
    "Sezen Aksu - Firuze",
  );
});
check("normalize: ayraçsız birebir tekrar teke iner", () => {
  assert.equal(normalizeTitle("Gülpembe Gülpembe"), "Gülpembe");
});
check("normalize: 'Now Playing:' öneki atılır", () => {
  assert.equal(normalizeTitle("Now Playing: MFÖ - Ali Desidero"), "MFÖ - Ali Desidero");
});
check("normalize: reklam çöpü boş döner", () => {
  assert.equal(normalizeTitle("Reklam"), "");
  assert.equal(normalizeTitle("adw_ad='true'"), "");
});
check("normalize: tek başına URL çöp", () => {
  assert.equal(normalizeTitle("https://radyo.example.com"), "");
});
check("normalize: istasyon adının kendisi çöp", () => {
  assert.equal(normalizeTitle("Radyo 45'lik", "Radyo 45'lik"), "");
});
check("normalize: 'Unknown' çöp", () => {
  assert.equal(normalizeTitle("Unknown"), "");
});

// --- 23 Eki temizlik kuralları ---
check("XML RadioInfo içinden sanatçı ve parça", () => {
  const x = '<?xml version="1.0"?><RadioInfo><Table><DB_DALET_ARTIST_NAME>Janet Jackson</DB_DALET_ARTIST_NAME><DB_DALET_TITLE_NAME>Let\'s Wait Awhile</DB_DALET_TITLE_NAME></Table></RadioInfo>';
  assert.equal(normalizeTitle(x, "Smooth FM"), "Janet Jackson - Let's Wait Awhile");
});
check("reklam kodu çöp", () => assert.equal(normalizeTitle("start_ad_break_30000", "Newstalk"), ""));
check("şablon metin çöp", () => assert.equal(normalizeTitle("Now Playing info goes here", "Oui FM"), ""));
check("boş liste çöp", () => assert.equal(normalizeTitle("Empty playlist", "X"), ""));
check("yalnız alt çizgi çöp", () => assert.equal(normalizeTitle("_", "Talk"), ""));
check("artı ile yapışık program adı çöp", () => assert.equal(normalizeTitle("Free+FMRokola+I", "Free FM"), ""));
check("istasyon çekirdek adı çöp", () => assert.equal(normalizeTitle("Kent Fm", "Radyo Kent"), ""));
check("alt çizgili başlık boşluğa", () => assert.equal(normalizeTitle("Enta_Maghroor", "Amr Diab Radio"), "Enta Maghroor"));
check("@sayaç atılır", () => assert.equal(normalizeTitle("Bedia Akartürk - Kesik Çayır@12022", "Ankara"), "Bedia Akartürk - Kesik Çayır"));
check("sonda sarkan tire atılır", () => assert.equal(normalizeTitle("Extreme Deep House Radio -", "Başka"), "Extreme Deep House Radio"));
check("'Sanatçı- Şarkı' bölünür", () => {
  const r = parseTitle("Ceylan- Hep Ezildim");
  assert.equal(r.artist, "Ceylan"); assert.equal(r.title, "Hep Ezildim");
});
check("yıldız ayracı", () => {
  const r = parseTitle("ELTON JOHN * DON'T LET THE SUN GO DOWN ON ME");
  assert.equal(r.artist, "ELTON JOHN");
});
check("modifier tire ayracı", () => assert.equal(parseTitle("Kim Wilde ˗ Cambodia").title, "Cambodia"));
check("gerçek parça bozulmaz", () => assert.equal(normalizeTitle("Sezen Aksu - Firuze", "Kral FM"), "Sezen Aksu - Firuze"));
check("tireli parça adı bozulmaz", () => assert.equal(parseTitle("MFÖ - Ele Güne Karşı - Remix").title, "Ele Güne Karşı - Remix"));


check("istasyon markası öneki atılır, marka + slogan çöp", () => {
  assert.equal(normalizeTitle("VOX FM: Naja - Body Talk", "Vox Fm 128"), "Naja - Body Talk");
  assert.equal(normalizeTitle("VOX FM - Pobierz apkę i słuchaj wszędzie!", "Vox Fm 128"), "");
  assert.equal(normalizeTitle("Queen - Bohemian Rhapsody", "Queen FM"), "Queen - Bohemian Rhapsody");
  assert.equal(normalizeTitle("Sezen Aksu - Firuze", "Kral FM"), "Sezen Aksu - Firuze");
  assert.equal(normalizeTitle("KAMEME FM - WENYENYA LES LES - MONICA", "Kameme FM"), "WENYENYA LES LES - MONICA");
  assert.equal(normalizeTitle("irvess - Siege", "irvess"), "irvess - Siege");
});

console.log(failed === 0 ? "\nTüm testler geçti." : `\n${failed} test başarısız.`);
process.exitCode = failed === 0 ? 0 : 1;

check("ters sıralı yayın: parça - sanatçı yer değiştirir", () => {
  const r = parseFor("virgin-radio-italia", "I'M A BELIEVER - SMASH MOUTH");
  assert.equal(r.artist, "SMASH MOUTH"); assert.equal(r.title, "I'M A BELIEVER");
  assert.equal(r.raw_title, "I'M A BELIEVER - SMASH MOUTH");
});
check("ters liste dışı yayın etkilenmez", () => assert.equal(parseFor("virgin-radio", "Simge - Kalpsiz Bir Serseri").artist, "Simge"));
check("ters yayında bölünemeyen başlık aynı kalır", () => assert.equal(parseFor("virgin-radio-italia", "Virgin Rock").title, "Virgin Rock"));
check("istasyon tanıtım kuşağı (imaging) çöp", () => assert.equal(normalizeTitle("RadioTEDU-Imaging - RadioTEDU Pop", "RadioTEDU Energy"), ""));
check("station ID çöp", () => assert.equal(normalizeTitle("Station ID - KEXP", "KEXP"), ""));
check("Imagine Dragons imaging sayılmaz", () => assert.equal(normalizeTitle("Imagine Dragons - Believer", "Virgin Radio"), "Imagine Dragons - Believer"));
check("Botflix reklam ve anonsları çöp, şarkıları kalır", () => {
  const ad = "Botflix Radioo · AI";
  for (const x of ["Robot Jewelry Expo Ad", "Botflix.tv Street Interviews Ad", "DJ BotLord - Radioo ID - Keeping You Company", "Botflix Radioo - Botflix Radiioo Station ID 24/7", "Botropolis Local Radio - Mabel’s Joint Shop"]) assert.equal(normalizeTitle(x, ad), "");
  for (const x of ["Chrome Chainz - Soon Is Relative", "Fire Wall Bot - Same Tattoo", "Cage For The Machine - Clean Sweep"]) assert.equal(normalizeTitle(x, ad), x);
  assert.equal(normalizeTitle("Nada Surf - Always Bad", "KEXP"), "Nada Surf - Always Bad");
  assert.equal(normalizeTitle("Robot Jewelry Expo Ad", "KEXP"), "Robot Jewelry Expo Ad");
});
check("Best Slow: ters ve alt çizgili adlar düzelir, sondaki * düşer", () => {
  const b = (x) => normalizeTitle(x, "Best Slow");
  assert.equal(b("BEYAZ `_EBRU GUNDES"), "EBRU GUNDES - BEYAZ");
  assert.equal(b("BIR_DEVIR_BITTI_EBRU GUNDES"), "EBRU GUNDES - BIR DEVIR BITTI");
  assert.equal(b("BIR OMUR YETMEZ KI `_MUSLUM GURSES"), "MUSLUM GURSES - BIR OMUR YETMEZ KI");
  assert.equal(b("GUN_AGARDI_EBRU GUNDES [+] MURAT BOZ"), "EBRU GUNDES & MURAT BOZ - GUN AGARDI");
  assert.equal(b("Sertab Erener - Bu Boyle (Akustık) *"), "Sertab Erener - Bu Boyle (Akustık)");
  assert.equal(b("Gulsen - Delıkanlım"), "Gulsen - Delıkanlım");
  assert.equal(b("Best Slow"), "");
  assert.equal(normalizeTitle("BEYAZ `_EBRU GUNDES", "Best Hit"), "BEYAZ `_EBRU GUNDES");
  const p = parseFor("best-slow", b("SARI SACLARINDAN SEN SUCLUSUN_MUSLUM GURSES"));
  assert.equal(p.artist, "MUSLUM GURSES"); assert.equal(p.title, "SARI SACLARINDAN SEN SUCLUSUN");
});
check("Epic Pur jingle, reklam ve haberleri çöp, şarkıları kalır", () => {
  for (const ad of ["Epic Pur Radio", "Epic Pur Radio (EPIC)"]) {
    for (const x of ["DJ.Epic - DJ.Epic Techno Jingle 1", "Werbung - Buchwerbung", "laut.fm - Nachrichten & Wetter", "Jingle - Epic Pur 3", "www.kaufland.de - Ein bisschen Verbraucherinformationen ..."]) assert.equal(normalizeTitle(x, ad), "");
    for (const x of ["DJ.Epic - Die Hexe von Avalon", "Wind Rose - Diggy Diggy Hole", "dArtagnan - Feuer & Flamme", "Savanna Teas - Glitter in My Veins"]) assert.equal(normalizeTitle(x, ad), x);
  }
  assert.equal(normalizeTitle("DJ.Epic - DJ.Epic Techno Jingle 1", "KEXP"), "DJ.Epic - DJ.Epic Techno Jingle 1");
});
check("30 Ara 2026: yayının kendi biçimi, yıl eki ve anonslar", () => {
  const n = (r, ad) => normalizeTitle(r, ad);
  assert.equal(n("Kate Bush | Nocturn", "UbuntuFM"), "Kate Bush - Nocturn");
  assert.equal(n("UbuntuFM | UbuntuFM World Radio", "UbuntuFM"), "");
  assert.equal(n("UbuntuFM | Give Peace A Chance (Stop War)", "UbuntuFM"), "UbuntuFM - Give Peace A Chance (Stop War)");
  assert.equal(n("Oskar Haag - Drop Out | FM4 Sounds Like FM4", "FM4"), "Oskar Haag - Drop Out");
  assert.equal(n("FM4 Davidecks | fm4.orf.at", "FM4"), "FM4 Davidecks | fm4.orf.at");
  assert.equal(n("The Cardigans - First Band On The Moon - Been It", "Moodhoney Radio"), "The Cardigans - Been It");
  assert.equal(n("Swapmeet - Sand - Single - Sand", "Moodhoney Radio"), "Swapmeet - Sand");
  assert.equal(n("Fad Gadget - Ricky's Hand - Remastered 2009", "Moodhoney Radio"), "Fad Gadget - Ricky's Hand - Remastered 2009");
  assert.equal(n("Robbie Dupree - Steal away - 1980", "NBC Milano"), "Robbie Dupree - Steal away");
  assert.equal(n("Charli xcx - 1999", "Radio X"), "Charli xcx - 1999");
  assert.equal(n("The Smashing Pumpkins - 1979", "Radio X"), "The Smashing Pumpkins - 1979");
  for (const [r, ad] of [["BRR - B RAMP E", "BadRock National"], ["WWW.MAPEI.BG - 0800 18 033", "BadRock National"], ["NHR - Christmas 04", "NEW HITS RADIO Italia"],
    ["10090 RISPARMIA LE ENERGIE 30S - 0", "70 80 Hits HQ"], ["Daniel Roggiano - Britannia | Apertura | Live! Britannia 02", "Radio Britannia"], ["GR breve 17.30 - Radio Popolare", "Radio Città Fujiko"]])
    assert.equal(n(r, ad), "", r);
  for (const [r, ad] of [["BRUCE SPRINGSTEEN - Born In The Usa", "BadRock National"], ["BRUNORI SAS - IL RUMORE DELLE COSE NUOVE", "NEW HITS RADIO Italia"], ["Daniel Roggiano - Canción", "Radio Britannia"], ["Blur - M.O.R.", "Radio Britannia"]])
    assert.equal(n(r, ad), r);
});

check("Latin harfi olmayan adlar yazılır, harfsiz satırlar çöp", () => {
  for (const x of ["Артур Пирожков - Деньги", "米津玄師 - 感電", "이문세 - 붉은 노을", "Σάκης Ρουβάς - Έλα Μου", "อี๊ด - เสี่ยงตาน้อย"]) assert.equal(normalizeTitle(x, "X FM"), x);
  const p = parseFor("x", normalizeTitle("米津玄師 - 感電", "X FM")); assert.equal(p.artist, "米津玄師"); assert.equal(p.title, "感電");
  for (const x of ["- - _", "***", "___", "..."]) assert.equal(normalizeTitle(x, "X FM"), "");
});

check("30 Ara akşamı: izinli radyoların anonsları çöp, benzer adlı gerçek parçalar kalır", () => {
  for (const [r, ad] of [["A - Promo Artist Drops.4", "The Prog Rock Machine"], ["A - Prog Show ID floyd Numb b ID", "The Prog Rock Machine"], ["··Radio Planeta - App", "Radio Planeta Costa del Sol"],
    ["burası damar türk fm", "Damar Türk FM"], ["HITRADIO Ö3 - Livestream", "ORF Hitradio Ö3 | HQ"], ["News - FunkyRadio (Area INFO)", "FUNKY RADIO - Only Funk Music (60's 70's)"], ["Oroscopo - ITALIAN RADIO", "Italian Radio"],
    ["APHORISM ABOUT LOVE", "LOVE.radio Only Love Songs 70s80s90s"], ["ROMANTIK SES", "Romantik Ses Sakarya"], ["BADROCK RADIO - 2026 B", "BadRock National"], ["T-FM - Bayan", "Türkiyem FM"], ["Advert", "Sensual Lounge"],
    ["RATEM HABER 17", "Gözde FM"], ["Borusan Klasik - Sesleri ve Renkleri Hiç Bitmeyen Radyo!", "Borusan Klasik"], ["橋本 洋輔 | Welcome to UbuntuFM Radio Start your musical exploration", "UbuntuFM"], ["Unknown - Paranoise SpotNew", "Paranoise Radio"]])
    assert.equal(normalizeTitle(r, ad), "", r);
  for (const [r, ad] of [["Sugar Business - Night Bus (FUNKY.radio edit) (2023)", "FUNKY RADIO - Only Funk Music (60's 70's)"], ["Vyola - Baciami baciami (ITALIAN.radio version) (2021)", "Italian Radio"], ["Jeff Ronay - Getting Back Home X LOVE.radio (2024)", "LOVE.radio Only Love Songs 70s80s90s"],
    ["Borusan Klasik - Vasily Andreyev: Vospominaniya O Vene", "Borusan Klasik"], ["Blur - Advert", "Sensual Lounge"], ["Bobby Helms - Jingle Bell Rock", "Christmas FM"], ["Pink Floyd - Comfortably Numb", "The Prog Rock Machine"], ["A - Nothing", "The Prog Rock Machine"], ["Simge - Aşkın Olayım", "Romantik Ses Isparta"]])
    assert.ok(normalizeTitle(r, ad).endsWith(r.split(" - ")[1]), r);
  assert.equal(normalizeTitle("MABEL MATIZ - ANTIDEPRESAN ID", "Romantik Ses Isparta"), "MABEL MATIZ - ANTIDEPRESAN");
  assert.equal(normalizeTitle("Çaresizim -damar türk fm", "Damar Türk FM"), "Çaresizim");
  assert.equal(normalizeTitle("Gurriers - Pins ( 8Radio 320K)", "8radio"), "Gurriers - Pins");
  assert.equal(normalizeTitle("paranoiseradio - Jaap - Omerta", "Paranoise Radio"), "Jaap - Omerta");
  const p = parseFor("fresh-92-7", normalizeTitle("Eat Me Better (NEW) - nimino", "Fresh 92.7")); assert.equal(p.artist, "nimino"); assert.equal(p.title, "Eat Me Better");
});

check("Free FM: '+' ile yazılmış ve sanatçısı iki kez yapışmış başlık çözülür", () => {
  const n = (r) => normalizeTitle(r, "Free FM 80 Tokyo");
  assert.equal(n("QueenQueen+-+Under+Pressure"), "Queen - Under Pressure");
  assert.equal(n("Laurent+VoulzyLaurent+Voulzy+-+Rockollection+(live)"), "Laurent Voulzy - Rockollection (live)");
  assert.equal(n("A-haA-ha+-+Take+On+Me"), "A-ha - Take On Me");
  for (const x of ["Free+FMRokola+I", "tikeo1conciertos", "2redes+sociales", "chocolate2+ingleschocolate"]) assert.equal(n(x), "", x);
  assert.equal(normalizeTitle("Hallelujah", "X FM"), "Hallelujah");
  assert.equal(normalizeTitle("Duran Duran - Rio", "X FM"), "Duran Duran - Rio");
  assert.equal(normalizeTitle("Simon + Garfunkel - America", "X FM"), "Simon + Garfunkel - America");
});
