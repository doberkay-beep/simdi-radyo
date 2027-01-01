// Çöp metadata süzgeci — bazı istasyonlar parça yerine URL, reklam ya da
// ham XML/HTML döndürür; bunlar hiçbir yüzeyde "çalan parça" olarak basılmaz.
// 22 Ara 2026: e-posta geçen kayıt hiç gösterilmez (yayın kesilince "offline - contact ad@site" gönderen radyo var).
const EPOSTA = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
/** Kayıtta e-posta adresi geçiyor mu? Geçiyorsa arşivde ve karnede de gösterilmez (veritabanına dokunulmaz). */
export function epostali(...t: (string | null | undefined)[]): boolean {
  return t.some((x) => !!x && EPOSTA.test(x));
}
/** istasyon_ozet sonucu: "en sevdiği şarkı" yayın dolgusuysa boş kalır. */
export function karneSuz<T extends { sarki: { artist: string; title: string } | null }>(o: T | null): T | null {
  // 23 Ara 2026: Max FM karnesinde "en sevdiği şarkı" spor haberleri kuşağı çıkıyordu ("NEWS * SPOR HABERLERI").
  return o?.sarki && (!gercekParca(o.sarki) || HABER_KUSAGI.test(o.sarki.title)) ? { ...o, sarki: null } : o;
}
const HABER_KUSAGI = /(^|\s)haberler[iİı]$/i;

export const COP_PARCA = /[^\s@]+@[^\s@]+\.[a-z]{2,}|use http|www\.|https?:|\.com|\.net\b|^\s*<|<\?xml|<[a-z!/][^>]*>|now playing info|(^|[^a-zçğıöşü])j[iı]ngles?\b(?!\s*(bell|all the way))|\breklam(lar)?\b|\banunciate\w*anunciate\b|\b(?:[a-z]{4,}\d+|rvirtual)tienda\b|(^|[\s_-])(imaging|station[\s_-]?id|sweepers?)([\s_-]|$)/i;

// Listelerde yayın dolgusu şarkı gibi görünmesin. Kayıtlara dokunmaz, yalnız gösterimi süzer.
export function gercekParca(s: { artist?: string | null; title?: string | null }): boolean {
  return !COP_PARCA.test(`${s.artist ?? ""} ${s.title ?? ""}`) && !(s.title && yayinNotu(s)); // başlıksız çağrı yalnız sanatçı adıdır: "Time", "112" gerçek ad
}

// Yalnız LİSTELER için ek süzgeç (20 Kas): radyoların reklam/program kuşaklarını şarkı gibi sayan kayıtlar —
// telefon numarası ("0331593377 - 0", "0331 45 21 83 - 0") ya da başlıkta site adı ("…di 70-80.it - 2022"), " - 0" ile biten reklam kuşakları ve alt çizgili reklam kodları ("187683_RGI_ANI_20_…"). Çalan şarkı gösteriminde
// kullanılmaz: orada adında kimlik ya da site geçen gerçek şarkılar var ("Couci Couca §2973505").
const LISTE_COP = /\d{7,}|\s-\s0\s*$|[A-Za-z0-9]+_[A-Za-z0-9]+_[A-Za-z0-9]+|(^|\s)0\d{2,3}[\s.]\d{2,3}[\s.]\d{2}[\s.]?\d{2}\b|\b[\w-]+\.(it|de|fr|es|nl|pl|ru|tr|fm|eu|org|info|uk|co)\b(?!\.)/i;
// 70 80 Hits HQ / NBC Milano (aynı yayın) program kuşaklarını "sanatçı — başlık - yıl" diye gönderiyor
// ("Dieci di noi — Le canzoni che ci somigliano - 2026"). Gerçek şarkılarına da yıl eklediği için genel kural
// olmaz; programlar BAŞLIKLARIYLA tek tek (sanatçı adı "Behind", "Neverland" gibi gerçek adlarla karışmasın).
const PROGRAM = /^(le canzoni che ci somigliano|un artista in tre brani|dietro le storie della musica|we mix again|du gusti is megl che one|settantaxottanta\b.*|dieci over the top à la carte)(\s-\s(19|20)\d\d)?\s*$/i;
export function listeParcasi(s: { artist?: string | null; title?: string | null }): boolean {
  return gercekParca(s) && !LISTE_COP.test(`${s.artist ?? ""} ${s.title ?? ""}`) && !PROGRAM.test((s.title ?? "").trim());
}

// Aylık özet: dolgu satırları çıkar; zirvedeki sanatçı dolguysa listeden yeniden bulunur.
export function ozetSuz<T extends { sanatci: { ad: string; kez: number } | null; liste: { artist: string; title: string; kez: number }[] }>(o: T): T {
  const liste = o.liste.filter(gercekParca);
  let sanatci = o.sanatci;
  if (sanatci && COP_PARCA.test(sanatci.ad)) {
    const say = new Map<string, number>();
    for (const s of liste) say.set(s.artist, (say.get(s.artist) ?? 0) + s.kez);
    const bas = [...say.entries()].sort((a, b) => b[1] - a[1])[0];
    sanatci = bas ? { ad: bas[0], kez: bas[1] } : null;
  }
  return { ...o, liste, sanatci };
}

export function temizMetin(t: unknown): string | null {
  if (typeof t !== "string") return null;
  const s = t.trim();
  if (!s || COP_PARCA.test(s)) return null;
  return s;
}

// Yayın bilgisindeki video eklerini ve kopuk başlangıçları yalnız ekranda temizler.
const VIDEO_EKI = /\s*[([][^)\]]*(official|resmi|video|visuali[sz]er|lyric|audio|klip|remaster|hd\b)[^)\]]*[)\]]/gi;
export function parcaAdi(t: string | null | undefined): string {
  if (!t) return "";
  const s = t.replace(VIDEO_EKI, "").replace(/\s*[-–|]\s*(official|resmi)\b.*$/i, "").replace(/^\s*(x|&|ft\.?|feat\.?)\s+/i, "").trim();
  return s || t.trim();
}

// Sanatçı adresi yayın dolgusu mu ("jingle", "10-00-reklam")?
export const DOLGU_SLUG = /(^|-)(jingle|reklam)(-|$)/;

// 8 Ara 2026: sanatçı sayfaları 1 Ara'dan beri dizin dışı. İnsanların Google'da gerçekten arayıp
// tıkladığı sanatçılar bu kuraldan muaf: dizinde kalır, site haritasına girer.
// Kanıt: Search Console (necaliyor.co, Kasım 2026) — /sanatci/indila en çok tıklanan sayfa (7).
// Yeni ad eklemek için önce Search Console'da o sayfanın tıklama aldığını gör.
export const ARANAN_SANATCILAR: readonly string[] = ["indila"];

// ——— Yayın notu (27 Ara 2026) ———
// Radyolar şarkı arasında kendi notlarını da şarkı alanına yazıyor: "DJ TALK", "Livestream", "Segnale Orario",
// "PowerApp" ya da yalnız radyonun kendi adı. Bunlar "şu an çalan" ve arşivde şarkı gibi görünmesin.
// Yalnız TAM eşleşme: "Time", "News", "TV" gibi kelimeler gerçek sanatçı adı olabilir, o yüzden kısa notlar ancak
// sanatçı ile başlık AYNIYSA (ayraçsız tek metin) not sayılır.
const NOT_TEK = /^(dj[\s_-]?talk|powerapp|powerplay|reklame?|reklama|advert(isement)?:?|ad[\s_-]?break|ad_(stop|start)|commercial-(in|out)|nachrichten.*|news|haberler|time|tv|id\/psa|jingle.*|slogan \d+|spots?|promo|offline|livestream|aphorism about love|mapei\.bg.*|\d{1,3}|[a-z]+\dtienda|chocolate2chocolate|.*\blive broadcast|.*\bmini-song|.*\bora esatta|identificaci[oó]n .*|\*{3} .*|coming up\.{0,3})$/i;
const NOT_CIFT = /\bstation is (on|off)line\b|\bsegnale orario\b|\btop of the hour\b|\bthis station will continue\b|^commercial-free\s+listener-supported$|\s(livestream|nachrichten, wetter und verkehr)$|\bwhatsapp live dj\b|^news \d{3,4}$|%27s\+live\+event/i;
// 30 Ara 2026: BAŞLIĞIN kendisi tanıtım ya da reklam ("Station Ident (09)", "Promo 3", "PROMO ID …", "Advert:", "Spot 4",
// "Paranoise Radio Spot 02"). Şarkı adında geçen "Sweet Spot", "… (Promo Mix)", "Advertising Space", Blur'un "Advert"i kalır.
const NOT_BASLIK = /^station ident\b|^promo\s+(id|artist drops|gotr|t-shirt|eventi)\b|^promo\s+\d+$|^website promo$|^advert(isement)?\s+break\b|^spot[\s_-]*\d+(\.mp3)?$|^(spot[\s_-]+radi?yo?o?|rad(yo|io)[\s_-]+spot)$|^radio\s?spot\b|\bradio\s?spot\s+\d/i;
const NOT_BUYUK = /\S\s+PROMO$/; // yalnız büyük harfle: "TOP200 PROMO"; "… Promo" adlı kayıtlar kalır
// 1 Oca 2027: bazı radyolar jeneriğini, haberini, reklam dosyasının adını kendine özgü kısaltmayla gönderiyor
// ("BRCR — VELIKI BANDI A", "tikeo1conciertos", "I.R"). Genel kurala sığmaz; yalnız o radyoda aranır, öteki
// radyolarda aynı ad gerçek bir şarkı olabilir. Soldaki: radyonun adı. Sağdaki: "sanatçı | başlık".
const NOT_RADYO: readonly (readonly [RegExp, RegExp])[] = [
  // Gerçek şarkıyı hep "sanatçı - başlık" diye gönderir; ayraçsız ad reklam dosyasıdır ("tikeo1conciertos", "2redes+sociales").
  [/^(Free FM|Roca Fm)\b/i, /^(.*) \| \1$|^ \| /],
  [/^BadRock\b/i, /^(BRCR|BRR2?|BRGE|BRGR|BADROCK\b[^|]*|WWW\.[^|]*|ANTIBIOTIK RAZGRAD|Crystal Vision \d+[^|]*) \|/],
  [/^CLASSIC HITS RADIO\b/i, /^classic hits anni\b|classichits|\| CHR_IT\b/i],
  [/^FUNKY RADIO\b/i, /^FUNKY RADIO \||\| FunkyRadio \(/i],
  [/^Funky Corner Radio$/i, /^promo\b/i],
  [/^Italian Radio$/i, /^itr_|^italian[. ]?radio\b|\| italian[. ]?radio\b/i],
  [/^J1 /, /^J1 Radio \|/],
  [/^LOVE\.radio\b/i, /^adv mid-roll\b|^[A-Z]+ Love Songs \|/],
  [/^(NBC Milano|70 80 Hits HQ)$/i, /^(\d{5} |FLASH \||METEO \||PROMO |NEWSLINET\.)/],
  [/^NEW HITS RADIO\b/i, /^NHR(_\w+)? \|/],
  [/^Radio 70 80 90$/i, /^(notiziario|radio linea live|meteo (sera|mattino)) \|/i],
  [/^Radio Planeta\b/i, /^(·+\s*radio planeta|@)/i],
  [/^Viva (Trend Pop|Turka)$/i, /^Viva (Pop|Turca) \|/i],
  [/^Damar Türk FM$/i, /^damar türk k[ıi]sa\b/i],
  [/^Gözde FM$/i, /^(YALOVAHABER|RATEM HABER \d+|GOZDE FM) \|/],
  [/^Max FM$/i, /^NEWS \| SPOR HABERLERI$/],
  [/^Radyo İLEF$/, /^([A-Z]\.){1,3}[A-Z0-9]? \||yeni yıl mesajı/i],
  [/^A Mississippi Blues$/i, /^Mississippi \| Blues$/i],
  [/^Paranoise\b/i, /paranoi[sz]e?[\s_-]?(sub)?spot/i],
  [/^Violeta Radio$/i, /^posicionamiento\b/i],
  [/^DKFM\b/, /^ID\/PSA \||^DKFM \|/],
  [/^estakada99$/i, /^we'll be back\b/i],
];
const sade = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]/gu, "");
export function yayinNotu(p: { artist?: string | null; title?: string | null }, istasyon?: string | null): boolean {
  const a = (p.artist ?? "").trim(), t = (p.title ?? "").trim();
  if (!a && !t) return false;
  const tek = !a || !t || a.toLowerCase() === t.toLowerCase();
  if (NOT_CIFT.test(`${a} ${t}`)) return true;
  if (NOT_BASLIK.test(t || a) || NOT_BUYUK.test(t || a)) return true;
  if (tek && NOT_TEK.test(a || t)) return true;
  if (istasyon) {
    if (NOT_RADYO.some(([radyo, not]) => radyo.test(istasyon) && not.test(`${a} | ${t || a}`))) return true;
    const i = sade(istasyon), s = sade(a || t);
    // "Paranoise Xmas spot": başlık radyonun adıyla başlıyor ve içinde "spot" geçiyor.
    const ilk = sade(istasyon.split(/\s+/)[0]);
    if (ilk.length >= 6 && sade(t).startsWith(ilk) && /\bspot\b/i.test(t)) return true;
    // Sanatçı alanında radyonun kendi adı. NTS programın adını, bazıları da "Sanatçı - Şarkı"yı başlığa yazar: onlar kalır.
    if (s.length >= 4 && s === i && (tek || (!/^nts\b/i.test(istasyon) && !/\S - \S/.test(t)))) return true;
    if (tek && s.length >= 6 && (i.startsWith(s) || s.startsWith(i))) return true;
  }
  return false;
}
