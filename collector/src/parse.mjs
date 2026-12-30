// raw_title'ı sanatçı/parça olarak ayırır (brief Faz 1 kuralı).
// İlk " - " karakterinden böler. Bölünemezse ikisi de raw_title olur.

// Ayraçlar öncelik sırasıyla; ilk eşleşenden bölünür. "Sanatçı- Şarkı" gibi
// yalnız sağı boşluklu tire de ayraç sayılır (ör. "Ceylan- Hep Ezildim").
const AYRACLAR = [" - ", " – ", " — ", " ˗ ", " * "];

export function parseTitle(rawTitle) {
  const raw = (rawTitle || "").trim();
  let artist = "", title = "";
  for (const a of AYRACLAR) {
    const i = raw.indexOf(a);
    if (i !== -1) { artist = raw.slice(0, i).trim(); title = raw.slice(i + a.length).trim(); break; }
  }
  if (!artist || !title) {
    const m = raw.match(/^(.*?\S)- (\S.*)$/u);
    if (m) { artist = m[1].trim(); title = m[2].trim(); }
  }
  // Bölünemediyse ikisi de ham başlık (arşiv şeması böyle bekliyor; ekranda
  // sanatçı ≡ başlık ise yalnız başlık gösterilir, bkz. anlik.mjs).
  if (!artist || !title) return { artist: raw, title: raw, raw_title: raw };
  return { artist, title, raw_title: raw };
}

// Başlığı "Parça - Sanatçı" sırasıyla gönderen yayınlar (3 Ara): bölündükten
// sonra iki taraf yer değiştirir. Yalnız birkaç gün gözle doğrulanmış slug'lar.
export const TERS_SIRA = new Set(["virgin-radio-italia"]);

// İstasyona göre ayır: ters sıralı yayınlarda sanatçı/parça yer değiştirir.
export function parseFor(slug, rawTitle) {
  const p = parseTitle(rawTitle);
  if (!TERS_SIRA.has(slug) || p.artist === p.title) return p;
  return { artist: p.title, title: p.artist, raw_title: p.raw_title };
}

// Anlamsız (reklam/istasyon adı/URL) başlık kalıpları. Yüksek isabet: yalnızca
// neredeyse kesin çöp olanları ele; gerçek parçayı yanlışlıkla düşürme.
const JUNK_EXACT = new Set([
  "unknown", "n/a", "na", "-", "--", "...", "no title", "notitle",
  "bilgi yok", "reklam", "reklamlar", "canlı yayın", "canli yayin",
  "live", "live stream", "livestream", "default", "default title",
]);
const JUNK_INCLUDES = [
  "adw_ad", "adcontext", "advertisement", "ad break", "ad_break", "spot reklam",
  "reklam kuşağı", "reklam kusagi", "empty playlist", "now playing info goes here",
  "will continue after this break", "station will continue",
];

// Yayıncıların "imaging" / "station ID" / "sweeper" kuşakları: kelime olarak geçerse (tire ya da alt çizgiyle bitişik de).
const IMAJ = /(^|[\s_-])(imaging|station[\s_-]?id|sweepers?)([\s_-]|$)/i;

// Tek bir yayına özgü reklam ve anonslar (istasyon adının başına göre).
const YAYINA_OZGU = [
  // Botflix Radioo: "Robot Jewelry Expo Ad", "DJ BotLord - Radioo ID - …", "Botropolis Local Radio - …"
  // Epic Pur Radio (laut.fm): "DJ.Epic - DJ.Epic Techno Jingle 1", "Buchwerbung", "laut.fm - Nachrichten & Wetter"
  { ad: /^epic pur/i, cop: /\bjingles?\b|werbung\b|^laut\.fm\b|\bnachrichten\b|^(https?:\/\/|www\.)|verbraucherinformation/i },
  { ad: /^botflix/i, cop: /\bad$|^dj botlord\b|^botflix\b|^botropolis\b/i },
  // 30 Ara 2026, arşivde sayılarak eklendi. BadRock: "BRR - B RAMP E", "WWW.MAPEI.BG - …", "Crystal Vision 30".
  { ad: /^badrock/i, cop: /^(brr2?|brge|brgr|brcr|brhah)(\s+20\d\d\b.*)?(\s-\s|$)|^www\.|^mapei\.bg\b|^crystal vision \d+/i },
  { ad: /^new hits radio/i, cop: /^nhr(\s+20\d\d)?(\s-\s|$)|^segnale orario\b/i },
  { ad: /^radio britannia/i, cop: /^daniel roggiano - britannia \|/i },
  { ad: /^radio citt[àa] fujiko/i, cop: /^gr (breve|\d)/i },
  // "10090 RISPARMIA LE ENERGIE 30S - 0": sonu " - 0" biten her kayıt reklam ya da tanıtım.
  { ad: /^(70 80 hits|nbc milano)/i, cop: /\s-\s0$/ },
  { ad: /^fm 80 funky/i, cop: /^www\./i },
  { ad: /^ubuntufm$/i, cop: /^ubuntufm$|^ubuntufm \| .*ubuntu/i },
];

// Yayının kendi yazım biçimini "Sanatçı - Şarkı"ya indir (30 Ara 2026; yalnız arşivde sayılmış kalıplar).
const EK_BILGI = /^(\d{4}\s+)?(remaster(ed)?|live|mono|stereo|demo|acoustic|instrumental|edit|extended|original|radio|single|album)\b[^(]*$/i;
function yayinBicimi(s, ad) {
  // UbuntuFM: "Kate Bush | Nocturn".
  if (/^ubuntufm$/i.test(ad) && / \| /.test(s)) return s.replace(" | ", " - ");
  // FM4: "Oskar Haag - Drop Out | FM4 Sounds Like FM4" → program adı düşer; "FM4 Davidecks | …" gibi yalnız program olan kalır.
  if (/^fm4$/i.test(ad) && !/^fm4\b/i.test(s) && / - .*\S \| FM4\b/i.test(s)) return s.replace(/\s*\|\s*FM4\b[^|]*$/i, "");
  // Moodhoney: "Sanatçı - Albüm - Şarkı" → albüm düşer ("Song - Remastered 2009" gibi ekler kalır).
  if (/^moodhoney/i.test(ad)) {
    const [sanatci, ...k] = s.split(" - ");
    if (k.length > 2 && /^(single|ep)$/i.test(k[1])) k.splice(1, 1);
    if (k.length >= 2 && !(k.length === 2 && EK_BILGI.test(k[1]))) return [sanatci, ...k.slice(1)].join(" - ");
    return s;
  }
  return s;
}
// "Sanatçı - Şarkı - 1980": sondaki yıl adın parçası değil ("Charli xcx - 1999" iki parçadır, kalır).
const yilAt = (s) => s.replace(/^(.*\S - .*\S) - (19|20)\d\d$/, "$1");

// İstasyon adının çekirdeği: "Radyo Kent" ≡ "Kent Fm" ≡ "kent".
const marka = (s) => low(s).replace(/\b(radyo|radio|fm|tv|online|stream)\b/g, "").replace(/[^a-z0-9çğıöşü]/g, "");

// XML gönderen yayınlardan (Dalet RadioInfo) sanatçı ve parçayı çıkar.
function xmldenBaslik(s) {
  const al = (etiket) => s.match(new RegExp(`<${etiket}>([^<]+)</${etiket}>`))?.[1]?.trim() || "";
  const sanatci = al("DB_DALET_ARTIST_NAME") || al("DB_LEAD_ARTIST_NAME");
  const parca = al("DB_DALET_TITLE_NAME") || al("DB_SONG_NAME");
  return sanatci && parca ? `${sanatci} - ${parca}` : "";
}

// tr-özel küçük harf + boşlukları sadeleştir.
const low = (s) => s.replace(/\s+/g, " ").trim().toLocaleLowerCase("tr");
// p, istasyon adının başı mı ve bir radyo markası mı ("VOX FM" ← "Vox Fm 128")? Yalnız marka sözcüğü
// (fm/radio/radyo) taşıyan önekler sayılır; "Queen" ya da kendi adıyla yayın yapan "irvess" gibi sanatçı adları değil.
const markaOneki = (p, ad) => {
  const lp = low(p), la = low(ad);
  return lp.length >= 3 && la.startsWith(lp) && /\b(fm|radio|radyo)\b/.test(lp);
};

// Aynı başlığın iki kez yapışmasını düzelt: "A - B - A - B" → "A - B".
function dedupeDoubled(s) {
  const parts = s.split(" - ");
  if (parts.length >= 2 && parts.length % 2 === 0) {
    const half = parts.length / 2;
    const a = parts.slice(0, half).join(" - ");
    const b = parts.slice(half).join(" - ");
    if (low(a) === low(b) && a) return a;
  }
  // Ayraçsız birebir tekrar: "Şarkı Şarkı" → "Şarkı".
  const trimmed = s.trim();
  if (trimmed.length % 2 === 1) {
    const mid = (trimmed.length - 1) / 2;
    if (trimmed[mid] === " ") {
      const a = trimmed.slice(0, mid);
      const b = trimmed.slice(mid + 1);
      if (low(a) === low(b) && a) return a;
    }
  }
  return s;
}

// Ham başlığı temizle. Çöpse "" döndür (worker bunu "yazma" diye yorumlar).
export function normalizeTitle(rawTitle, stationName = "") {
  let s = (rawTitle || "").replace(/\s+/g, " ").trim();
  if (!s) return "";

  // Yaygın önekleri at: "Now Playing:", "Şimdi Çalıyor:", "Çalan:".
  s = s.replace(/^(now playing|şimdi çalıyor|simdi caliyor|çalan|calan|nowplaying)\s*[:\-–]\s*/i, "").trim();
  if (!s) return "";

  // XML/HTML parçası gönderen yayınlar (ör. radio-comercial): içinden parçayı çıkar, yoksa çöp.
  if (/^<(\?xml|[a-z!])/i.test(s)) { s = xmldenBaslik(s); if (!s) return ""; }
  // Boşluksuz "+" ile yapışık program adları (Free+FMRokola+I) ve yalnız alt çizgi → çöp.
  if (!/\s/.test(s) && /\+/.test(s)) return "";
  // \W Latin dışı harfleri de "harf değil" sayar: 23 Eki–30 Ara 2026 arası "米津玄師 - 感電", "Артур Пирожков - Деньги" gibi adlar hiç yazılmadı.
  if (!/[\p{L}\p{N}]/u.test(s)) return "";
  // Yayın yazılımının eklediği sayaçlar: "Kesik Çayır@12022" → "Kesik Çayır".
  s = s.replace(/@\d+\b/g, "").replace(/\s+/g, " ").trim();
  // Sonda/başta sarkan ayraç: "Extreme Deep House Radio -" → "Extreme Deep House Radio".
  s = s.replace(/^\s*[-–—]\s*/, "").replace(/\s*[-–—]\s*$/, "").trim();
  if (!s) return "";
  // "Şarkı~Sanatçı~~1970~~151~2026-10-04T02:09:15~…" gibi ~ ile ayrılmış, içinde
  // sayaç/zaman damgası taşıyan biçim: her yoklamada değişip aynı parçayı
  // tekrar tekrar yazdırıyordu (italia-italia-70). Kararlı "Sanatçı - Şarkı"ya indir.
  if (/~/.test(s) && /\d{4}-\d\d-\d\dT\d\d:\d\d|~~/.test(s)) {
    const [baslik, sanatci] = s.split("~").map((x) => x.trim());
    s = sanatci && baslik ? `${sanatci} - ${baslik}` : baslik || "";
    if (!s) return "";
  }
  // İstasyon markası önek (27 Eki): "VOX FM: Naja - Body Talk" → "Naja - Body Talk";
  // "VOX FM - W Rytmie Hitów" gibi marka + slogan → çöp.
  if (stationName) {
    const m = s.match(/^(.{2,40}?)\s*(:|\s[-–—]\s)\s*(.+)$/);
    if (m && markaOneki(m[1], stationName)) {
      // "KAMEME FM - Parça - Sanatçı": markadan sonra hâlâ bir ayraç varsa geri kalanı parçadır.
      if (m[2] !== ":" && !/\s[-–—]\s/.test(m[3])) return "";
      s = m[3].trim();
    }
  }
  const l = low(s);

  // Sadece bir URL ise çöp.
  if (/^(https?:\/\/|www\.)\S+$/i.test(s)) return "";
  // Bilinen çöp kalıpları.
  if (JUNK_EXACT.has(l)) return "";
  if (JUNK_INCLUDES.some((j) => l.includes(j))) return "";
  // İstasyonun kendi tanıtım kuşağı (16 Ara 2026): "RadioTEDU-Imaging - RadioTEDU Pop" gibi;
  // bu kayıtlar şarkı sanılıp Tesadüfler'e düşüyordu.
  if (IMAJ.test(s)) return "";
  // Best Slow (30 Ara 2026): "ŞARKI `_SANATÇI" ve "BIR_SARKI_SANATÇI [+] SANATÇI" ters sırada gelir (son alt çizgi ayırır);
  // öteki kayıtların sonunda " *" durur.
  if (/^best slow$/i.test(stationName.trim())) {
    s = s.replace(/\s*\*+$/, "").trim();
    const m = !/\s[-–—]\s/.test(s) && s.match(/^(.+?)\s*`?_([^_]+)$/);
    if (m) s = `${m[2].replace(/\s*\[\+\]\s*/g, " & ").trim()} - ${m[1].replace(/[_`]+/g, " ").replace(/\s+/g, " ").trim()}`;
    if (!s) return "";
  }
  if (YAYINA_OZGU.some((k) => k.ad.test(stationName) && k.cop.test(s))) return "";
  // Boşluksuz alt çizgili başlık (çöp kontrolünden sonra): "Enta_Maghroor" → "Enta Maghroor".
  if (!/\s/.test(s) && /_/.test(s)) s = s.replace(/_+/g, " ").trim();
  // İstasyon adının kendisi (marka), parça değil.
  if (stationName && (low(s) === low(stationName) || (marka(s) && marka(s) === marka(stationName)))) return "";

  s = yilAt(dedupeDoubled(yayinBicimi(s, stationName.trim())));
  return s.trim();
}
