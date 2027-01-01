import { unstable_cache } from "next/cache";
import ulkeVeri from "./ulke-veri.json";
import dilimVeri from "./saat-dilimi-veri.json";
import { ULKELER, SAAT_DILIMI, type UlkeKodu } from "./ulkeler";
import { temizMetin, parcaAdi } from "./cop";
import { getSupabase } from "./supabase";

/* GECE YARISI NE ÇALIYORDU? — yılbaşı gecesi her radyoda yerel saatle 00:00'da çalan şarkı.
 *
 * Yük: Supabase'e dokunmaz (yalnız saatte bir küçük "meta_gizli" listesi). Çalınan şarkılar
 * Hetzner'deki arşiv kopyasından (api.nowby.co, archive_at) okunur: gece yarısı aynı ana denk
 * gelen saat dilimleri tek grup, her grup için iki çağrı (00:00 ve 00:03), sonuç kalıcı
 * önbellekte. Bütün gece en çok ~25 grup × 2 çağrı. Henüz gece yarısına girmemiş grup çağrılmaz.
 */

export type Dil = "tr" | "en";

export type GySatir = {
  slug: string;
  ad: string;
  ulke: string; // ISO kodu
  sehir: string | null; // başkent dışı dilimdeyse şehir (Los Angeles, Adelaide…)
  artist: string | null;
  title: string | null;
  sonra: boolean; // 00:00'da sessizdi/eskiydi; 00:00–00:03 arası başlayan ilk şarkı
};

export type GyGrup = {
  an: string; // gece yarısının UTC anı (ISO)
  yerler: { ulke: string; sehir: string | null }[]; // bu anda yeni güne girenler
  durum: "bekliyor" | "hazirlaniyor" | "hazir" | "okunamadi";
  satirlar: GySatir[];
  istasyon: number; // gruptaki radyo sayısı (şarkısı bulunamayanlar dahil)
};

export type GyVeri = {
  tarih: string; // yerel tarih (YYYY-MM-DD) — yılbaşı için "2027-01-01"
  simdi: string;
  gruplar: GyGrup[];
};

const ARSIV_URL = process.env.ARSIV_URL && /^https?:\/\/[\x21-\x7e]+$/.test(process.env.ARSIV_URL)
  ? process.env.ARSIV_URL
  : "https://api.nowby.co";

// Listede başkentte olmayan iki ülke (katalogda var, ULKELER'de yok).
const EK_DILIM: Record<string, string> = { lt: "Europe/Vilnius", mk: "Europe/Skopje" };

const ESKI_DK = 25; // 00:00'dan bu kadar önce başlamış parça artık çalmıyor sayılır
const SONRA_DK = 3; // 00:00'da çalan yoksa bu pencerede başlayan ilk şarkı
const HAZIR_DK = 5; // arşive düşmesi için gece yarısından sonra beklenen süre

export function istasyonDilimi(slug: string): string | null {
  const ozel = (dilimVeri as Record<string, string>)[slug];
  if (ozel) return ozel;
  const u = (ulkeVeri as Record<string, string>)[slug];
  if (!u) return null;
  return SAAT_DILIMI[u as UlkeKodu] ?? EK_DILIM[u] ?? null;
}

/** Saat diliminin o andaki UTC farkı (dakika). */
function fark(tz: string, t: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(t)).map((x) => [x.type, x.value])
  );
  const yerel = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((yerel - Math.floor(t / 1000) * 1000) / 60000);
}

/** Yerel tarih (YYYY-MM-DD) 00:00'ının UTC anı (ms). */
export function geceYarisiAni(tarih: string, tz: string): number {
  const [y, m, d] = tarih.split("-").map(Number);
  const saf = Date.UTC(y, m - 1, d);
  let t = saf - fark(tz, saf) * 60000;
  t = saf - fark(tz, t) * 60000; // yaz saati geçişine karşı ikinci tur
  return t;
}

export type ArsivSatir = { slug: string; name: string; artist: string | null; title: string | null; raw_title: string | null; started_at: string };

export async function arsivAn(ts: string): Promise<ArsivSatir[]> {
  // Bilerek Supabase'e düşmez: archive_at Supabase'te ağır, gece boyunca orayı yormayalım.
  const r = await fetch(`${ARSIV_URL}/rest/v1/rpc/archive_at`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ts }),
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`arsiv ${r.status}`);
  const d = await r.json();
  if (!Array.isArray(d)) throw new Error("arsiv biçim");
  return d as ArsivSatir[];
}

type Parca = { ad: string; artist: string | null; title: string | null; sonra: boolean };

// Yayın dolgusu: "offline - contact x@y", "sei sintonizzato su…", "{+info: …}" ekleri.
const DOLGU = /@|^\s*offline\b|sintonizzato|you('| a)re listening|şu an dinlediğiniz/i;
// 13 Ara: dosya uzantısı ("…星座.mp3") ve "Unknown" yer tutucusu şarkı adı değildir.
// 17 Ara: yayın bilgisindeki HTML varlıkları ("&#304;", "&amp;", "G&ouml;k&ccedil;eada") ve
// UTF-8'i Latin-1 diye okunmuş adlar ("MargrÃ©t") düzeltilir.
const VARLIK: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  ouml: "ö", Ouml: "Ö", uuml: "ü", Uuml: "Ü", ccedil: "ç", Ccedil: "Ç", auml: "ä", Auml: "Ä",
  eacute: "é", Eacute: "É", egrave: "è", agrave: "à", aacute: "á", iacute: "í", oacute: "ó",
  igrave: "ì", ograve: "ò", ugrave: "ù", Agrave: "À", Egrave: "È", Igrave: "Ì", Ograve: "Ò", Ugrave: "Ù",
  uacute: "ú", ntilde: "ñ", Ntilde: "Ñ", szlig: "ß", aring: "å", Aring: "Å", oslash: "ø", Oslash: "Ø",
};
const varlikCoz = (s: string) =>
  s
    .replace(/&#(\d{2,6});/g, (m, n) => (+n > 0 && +n < 0x110000 ? String.fromCodePoint(+n) : m))
    .replace(/&#x([0-9a-f]{2,6});/gi, (m, h) => (parseInt(h, 16) < 0x110000 ? String.fromCodePoint(parseInt(h, 16)) : m))
    .replace(/&([a-z]{2,8});/gi, (m, a) => VARLIK[a] ?? m);
const bozukUtf8 = (s: string) => {
  if (!/[ÃÂ][\u0080-\u00bf]/.test(s)) return s;
  const d = Buffer.from(s, "latin1").toString("utf8");
  return d.includes("\ufffd") ? s : d;
};
// Yayın yazılımının eklediği kısa kimlikler: "3 Stars & A Sun [4ij8]", "Jet Lag §3003707".
const KIMLIK_EKI = /\s*\[(?=[^\]]*\d)[0-9a-z]{4}\]|\s*§\d{3,}/gi;
// 30 Ara: boşluk yerine alt çizgi ("YAKTIN_YANDIRDIN_BENI") ve yayında bozulmuş harf ("Gnahorï¿½" → "Gnahor?").
// Yalnız büyük harfli adlar: "ame_no_parade" grubun kendi yazımıdır.
const altCizgi = (s: string) => (/^\p{Lu}+(_\p{Lu}+)+$/u.test(s) ? s.replace(/_/g, " ") : s);
const BOZUK_HARF = /ï¿½|\ufffd/g;
const ek = (t: string | null) => {
  if (!t) return null;
  const s = altCizgi(bozukUtf8(varlikCoz(t)).replace(BOZUK_HARF, "?")).replace(/\s*\{\+?info:[^}]*\}/gi, "").replace(/\.(mp3|m4a|aac|ogg|flac|wav)$/i, "").replace(KIMLIK_EKI, "").trim();
  return s && !/^(unknown|unknown artist|bilinmiyor|sconosciuto|artista desconocido|desconocido|n\/a|-+)$/i.test(s) ? s : null;
};

// 24 Ara: 18–24 Aralık gecelerinde şarkı yerine çıkan yayın anonsları (saat, haber, tanıtım, kuşak adı).
// Bilerek dar: yalnız görülen biçimler. Sanatçısı olan "Time", "Radio…", "…Live" gibi gerçek şarkılara dokunmaz.
const ANONS = /\.radio\b|mini-song|segnale orario|ora esatta|notiziario|radiogiornale|giornale radio|musikpodcast|(^|\s)haberler[iİı]\s*$|hiç bitmeyen radyo\s*!*\s*$/i; // sonuncusu 25 Ara: Borusan Klasik'in tanıtım cümlesi (sanatçı alanında radyonun adı var)
const ANONS_BAS = /^\s*promo\s+\S|^\s*(arabic|italian|french|spanish|german|english|portuguese|greek|turkish) love songs\s*$/i;
// 30 Ara: haber bülteni ("*** hr2 Nachrichten"), kuşak adı ("*** Das Kulturradio"), istasyon anonsu ("Identificación …"), "files".
const ANONS_ADSIZ = /^\s*(time|powerapp|promo|spot|news|files?|return.to.program)\s*$|^\s*\*{3}|^\s*([\w-]+\s+)?nachrichten\s*$|^\s*identificaci[oó]n\b|\bsweep(er)?s?\s*\d+\s*$|^[a-z]*\d[a-z]{8,}$/i; // yalnız sanatçı yokken

// 1 Oca 2027: karşılaştırma için sade biçim: "Joy Türk" = "Joyturk", "Vıva Nostaljık" = "viva nostaljik", "Gözde FM" = "GOZDE FM".
const sade = (t: string) => t.replace(/[ıİI]/g, "i").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
// Radyonun kendini anlattığı cümle ("BOLGENIN EN IYI RADYOSU 96.9 MHZ"); yalnız sanatçı alanında radyonun adı varken.
const TANITIM_SOZU = /radyo|\bmhz\b|dinlenilen|dinlenen/i;

// 1 Oca 2027: sanatçı alanında radyonun kendi adı: jenerik, slogan, reklam ("Radio EskaROCK — Dobrze Rockuje", "Cafe del Mar — Station Ident").
// Aşağıdaki üç radyo gerçek şarkıları da kendi adıyla yayınlıyor; onlara dokunulmaz.
const KENDI_ADIYLA_SARKI = new Set(["always-elvis-radio", "paranoise", "intimidad-relax"]);
const cekirdek = (t: string) => sade(t).replace(/^(radio|radyo)|(radio|radyo|fm)$/g, "");
const kendiAdi = (r: ArsivSatir, artist: string) => {
  if (KENDI_ADIYLA_SARKI.has(r.slug)) return false;
  const a = cekirdek(artist), n = cekirdek(r.name);
  return (a.length >= 7 && a === n) || (a.length >= 10 && n.startsWith(a)); // kısa ön ek yetmez: "Norther" gerçek bir grup
};

/** Arşiv satırını şarkıya çevirir; reklam, anons ve yayın dolgusu için null. /api/archive de kullanır. */
export function parca(r: ArsivSatir | undefined, sonra: boolean): Parca | null {
  if (!r) return null;
  if (DOLGU.test(`${r.artist ?? ""} ${r.title ?? ""} ${r.raw_title ?? ""}`)) return null;
  if (/^\s*[\w-]+\.(de|fr|it|es|nl|pl|fm|eu|uk|com|net)\s*$/i.test(r.title ?? "")) return null; // başlık yalnız site adı: reklam ("rewe.de")
  // 17 Ara: reklam/yayın etiketi: "…netto.de", "commercial-in", "anunciate…", "DLF | MP3 128k", "101311144.3111…-part1"
  const hepsi = `${r.artist ?? ""} ${r.title ?? ""} ${r.artist ?? ""}`; // iki sıra: "…netto.de" sanatçı alanında da olabilir
  if (/\.\.\.\s*[\w-]+\.(de|fr|it|es|nl|pl|com|net)\b|^\s*commercial|\banunci|\b(mp3|aac)\s*\d{2,3}k\b/i.test(hepsi)) return null;
  if (/^\s*\d{6,}[\d.]*(-part\d+)?\s*$/i.test(r.title ?? "")) return null;
  let artist = ek(temizMetin(r.artist));
  let title = ek(temizMetin(r.title));
  if (!title && !artist) {
    const ham = temizMetin(r.raw_title);
    if (!ham) return null;
    title = ham;
  }
  if (artist && title && artist.toLowerCase() === title.toLowerCase()) artist = null; // "Özledim - Özledim"
  if (artist && /^none$/i.test(artist)) artist = null; // boş alanın yazıya dönmüş hâli
  // 1 Oca 2027: sanatçı yerine yalnız ".", "?" ya da "@" (Epic Pur, R/a/dio, Moodhoney). "!!!" gerçek bir gruptur, listede yok.
  if (artist && /^[.?@_*#·-]+$/.test(artist)) {
    artist = null;
    const iki = title?.split(" - ") ?? []; // ". - The Vamps & Matoma - All Night": asıl sanatçı başlığın içinde
    if (iki.length === 2 && iki[0].trim() && iki[1].trim()) { artist = iki[0].trim(); title = iki[1].trim(); }
  }
  if (artist) artist = artist.replace(/^.*\bnu spelas\s+(?=\S)/i, ""); // Sveriges Radio: "P3 med …, nu spelas Abba" (şimdi çalıyor)
  if (artist && /^\*{3}/.test(artist)) { // hr2, Bayern 3: "*** Verkehr", "*** Buchtipp…" program; çan ve şiir ("*** Das Gedicht — Rilke") kalır
    if (!/läuten|glocken|gedicht/i.test(artist)) return null;
    artist = artist.replace(/^\*+\s*/, "");
  }
  if (artist && title && kendiAdi(r, artist)) return null;
  if (artist && /^(liners?|sweepers?)$/i.test(artist)) return null; // "LINERS — Fred Film Radio - Liners 4"
  if (!title && artist && /\bsweep(er)?s?\s*\d+\s*$/i.test(artist)) return null; // "Distorsion Punto FM Sweep 5"
  if (title && (ANONS.test(title) || ANONS_BAS.test(title))) return null;
  if (!artist && title) {
    if (ANONS_ADSIZ.test(title) || /^all about dance from \d{4}/i.test(title)) return null; // Dance Wave! sloganı
    title = title.replace(/\s*\((ma|di|wo|do|vr|za|zo) \d{1,2} \p{L}{3} \d{4} \d{2}:\d{2}\)$/iu, ""); // Concertzender: "Een vroege wandeling (di 22 sep 2015 09:00)"
    // "R.E.M | Everybody Hurts": sanatçı ile şarkı tek alanda. Yalnız UbuntuFM: FM4 program adını,
    // Damar Türk FM önce şarkıyı sonra sanatçıyı yazıyor ("Sustum | Linet").
    const ikili = r.slug === "ubuntufm" ? title.split(" | ") : [];
    if (ikili.length === 2 && ikili[0].trim() && ikili[1].trim()) { artist = ikili[0].trim(); title = ikili[1].trim(); }
  } else if (title) title = title.replace(/\s\|\sFM4\b.*$/, ""); // "Sungazer | FM4 Heartbeat"
  // Radyonun kendi adını basan yayın bilgisi şarkı değildir.
  const ad = r.name.toLowerCase();
  if (artist && ad.length >= 6 && artist.toLowerCase().startsWith(ad + " ")) return null; // "Borusan Klasik Radyo — …" (tanıtım sözü)
  if (artist && /radio|radyo/i.test(artist) && artist.toLowerCase() !== ad && ad.startsWith(artist.toLowerCase())) return null; // "FRED FILM RADIO — Korean"
  const adSade = sade(r.name);
  // "Vıva Nostaljık — Viva Nostaljik Yılbaşı Özel 2027": yayın kuşağı. Sanatçısı ayrı olan set kalır ("Kaan Gökman — Yılbaşı Özel 1").
  if (artist && title && sade(title).startsWith(sade(artist)) && sade(title).includes("yilbasiozel")) return null;
  if (artist && title && adSade.length >= 6 && sade(artist) === adSade && TANITIM_SOZU.test(title)) return null; // "GOZDE FM — BOLGENIN EN IYI RADYOSU"
  if (artist && artist.toLowerCase() === ad) artist = null; // "Breathing — Radyo Gökçeada"
  if (!artist && title && ANONS_ADSIZ.test(title)) return null; // "MANGORADIO — Nachrichten": sanatçı alanında radyonun kendi adı
  if (!artist && title && (title.toLowerCase() === ad || title.toLowerCase().startsWith(ad) || (title.length >= 6 && ad.startsWith(title.toLowerCase())))) return null; // "Deutschlandfunk" — "Deutschlandfunk | DLF | MP3 128k"
  if (title && adSade.length >= 6 && sade(title).startsWith(adSade)) return null; // Joy Türk: "Joyturk Top 26 04", "Gamze Elgin — JoyTürk Top 26" (sunucu + program)
  return { ad: r.name, artist, title: title ? parcaAdi(title) : null, sonra };
}

/** Bir gece yarısı anı için radyo → parça. Kalıcı önbellek: geçmiş an değişmez. Hata önbelleğe girmez (fırlatır). */
async function anParcalari(anIso: string): Promise<Record<string, Parca>> {
  const an = Date.parse(anIso);
  const [once, sonra] = await Promise.all([
    arsivAn(new Date(an).toISOString()),
    arsivAn(new Date(an + SONRA_DK * 60000).toISOString()),
  ]);
  const sonraMap = new Map(sonra.map((r) => [r.slug, r]));
  const out: Record<string, Parca> = {};
  for (const r of once) {
    const bas = Date.parse(r.started_at);
    let p: Parca | null = null;
    if (bas >= an - ESKI_DK * 60000) p = parca(r, false);
    if (!p) {
      const s = sonraMap.get(r.slug);
      if (s && Date.parse(s.started_at) > an) p = parca(s, true);
    }
    if (p) out[r.slug] = p;
  }
  // 00:00'da hiç kaydı olmayan, 00:03'e kadar başlayan radyolar
  for (const s of sonra) {
    if (out[s.slug]) continue;
    if (Date.parse(s.started_at) > an) {
      const p = parca(s, true);
      if (p) out[s.slug] = p;
    }
  }
  return out;
}

const anParcalariC = unstable_cache(anParcalari, ["gece-yarisi-an-v12"], { revalidate: false, tags: ["gece-yarisi"] });

// Radyo şu an çalanın gösterilmesini istemediyse (meta_gizli) şarkı gösterilmez. Küçük, saatlik.
const gizliler = unstable_cache(
  async (): Promise<string[]> => {
    const { data, error } = await getSupabase().from("stations").select("slug").eq("meta_gizli", true);
    if (error) throw error;
    return (data ?? []).map((r: { slug: string }) => r.slug);
  },
  ["gece-yarisi-gizli"],
  { revalidate: 3600 }
);

// Gizli liste okunamazsa grup "okunamadı" görünür: gizli bir radyonun şarkısını yanlışlıkla basmaktansa.
const sehirAdi = (tz: string) => (tz === "America/Edmonton" ? "Calgary" : tz.split("/").pop()!.replace(/_/g, " ")); // CJSW Calgary'de
// Birden çok saat dilimine yayılan ülkelerde (ABD, Avustralya…) her yerin yanında şehir yazılır.
const COK_DILIMLI = new Set(Object.keys(dilimVeri).map((s) => (ulkeVeri as Record<string, string>)[s]));

/** izinli verilirse (App Store uygulaması, Apple 5.2.3) yalnız o radyolar: gruplar, yerler ve sayılar
 *  onlara göre kurulur; izinli radyosu olmayan saat dilimi grubu hiç oluşmaz. */
export async function geceYarisi(tarih: string, simdi = Date.now(), izinli: Set<string> | null = null): Promise<GyVeri> {
  // Katalogdaki radyolar, gece yarısı anına göre gruplanır.
  const gruplar = new Map<number, { yerler: Map<string, { ulke: string; sehir: string | null }>; radyolar: { slug: string; ulke: string; sehir: string | null }[] }>();
  for (const [slug, ulke] of Object.entries(ulkeVeri as Record<string, string>)) {
    if (izinli && !izinli.has(slug)) continue;
    const tz = istasyonDilimi(slug);
    if (!tz) continue;
    const an = geceYarisiAni(tarih, tz);
    const sehir = COK_DILIMLI.has(ulke) ? sehirAdi(tz) : null;
    let g = gruplar.get(an);
    if (!g) gruplar.set(an, (g = { yerler: new Map(), radyolar: [] }));
    g.yerler.set(`${ulke}|${sehir ?? ""}`, { ulke, sehir });
    g.radyolar.push({ slug, ulke, sehir });
  }

  let gizli: Set<string> | null = null;
  const sirali = [...gruplar.entries()].sort((a, b) => a[0] - b[0]);
  const sonuc: GyGrup[] = [];
  for (const [an, g] of sirali) {
    const yerler = [...g.yerler.values()].sort((a, b) => sira(a.ulke) - sira(b.ulke) || (a.sehir ?? "").localeCompare(b.sehir ?? ""));
    const temel = { an: new Date(an).toISOString(), yerler, istasyon: g.radyolar.length };
    if (simdi < an) { sonuc.push({ ...temel, durum: "bekliyor", satirlar: [] }); continue; }
    if (simdi < an + HAZIR_DK * 60000) { sonuc.push({ ...temel, durum: "hazirlaniyor", satirlar: [] }); continue; }
    try {
      if (!gizli) gizli = new Set(await gizliler());
      const p = await anParcalariC(temel.an);
      const satirlar: GySatir[] = [];
      for (const r of g.radyolar) {
        if (gizli.has(r.slug)) continue;
        const x = p[r.slug];
        if (!x) continue;
        satirlar.push({ slug: r.slug, ulke: r.ulke, sehir: r.sehir, ...x });
      }
      sonuc.push({ ...temel, durum: "hazir", satirlar });
    } catch (e) {
      console.warn("gece yarısı okunamadı:", temel.an, (e as Error).message);
      sonuc.push({ ...temel, durum: "okunamadi", satirlar: [] });
    }
  }
  return { tarih, simdi: new Date(simdi).toISOString(), gruplar: sonuc };
}

/** Tek bir anda bütün radyolar (Dünya Radyo Günü, lib/radyo-gunu.ts). Aynı ayıklama, aynı kalıcı önbellek; hata fırlatır. */
export async function anSatirlari(anIso: string): Promise<GySatir[]> {
  const [p, gizli] = await Promise.all([anParcalariC(anIso), gizliler()]);
  const g = new Set(gizli);
  const out: GySatir[] = [];
  for (const [slug, x] of Object.entries(p)) {
    const ulke = (ulkeVeri as Record<string, string>)[slug];
    const tz = istasyonDilimi(slug);
    if (!ulke || !tz || g.has(slug)) continue;
    out.push({ slug, ulke, sehir: COK_DILIMLI.has(ulke) ? sehirAdi(tz) : null, ...x });
  }
  return out;
}

function sira(u: string): number {
  return (ULKELER as Record<string, { sira: number }>)[u]?.sira ?? 80;
}

/** Gösterilecek yeni yıl: Temmuz'dan itibaren gelecek yılbaşı, öncesinde geçen. */
export function guncelYil(simdi = Date.now()): number {
  const d = new Date(simdi);
  return d.getUTCMonth() >= 6 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
}

/** İstek parametreleri → hangi gece. ?tarih=YYYY-MM-DD herhangi bir geçmiş gece (sınama ve meraklılar için),
 *  ?yil=2027 o yılbaşı; ikisi de yoksa güncel yılbaşı. ?simdi= yalnız yerel geliştirmede saati kaydırır. */
export function istekCoz(p: { tarih?: string | null; yil?: string | null; simdi?: string | null; gorunum?: string | null }) {
  const gelistirme = process.env.NODE_ENV !== "production";
  let simdi = Date.now();
  if (gelistirme && p.simdi && !Number.isNaN(Date.parse(p.simdi))) simdi = Date.parse(p.simdi);
  let tarih: string | null = null;
  let deneme = false;
  if (p.tarih && /^\d{4}-\d{2}-\d{2}$/.test(p.tarih) && !Number.isNaN(Date.parse(p.tarih))) {
    // Arşiv Ekim 2026'da başladı; gelecekteki geceler için de yalnız bir gün ilerisi.
    const t = Date.parse(p.tarih);
    if (t >= Date.UTC(2026, 9, 1) && t <= simdi + 2 * 864e5) { tarih = p.tarih; deneme = !p.tarih.endsWith("-01-01"); }
  }
  if (!tarih && p.yil && /^20\d\d$/.test(p.yil) && +p.yil >= 2027 && +p.yil <= guncelYil(simdi)) tarih = `${p.yil}-01-01`;
  if (!tarih) tarih = `${guncelYil(simdi)}-01-01`;
  // Yerelde, sıradan bir geceyi yılbaşı arşivi gibi göstermek için: ?gorunum=yil
  if (gelistirme && p.gorunum === "yil") deneme = false;
  return { tarih, simdi, deneme };
}

export function bitti(v: GyVeri): boolean {
  return v.gruplar.every((g) => g.durum === "hazir");
}
