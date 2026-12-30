import { unstable_cache } from "next/cache";
import ulkeVeri from "./ulke-veri.json";
import { listeParcasi, yayinNotu } from "./cop";
import { arsivAn, parca } from "./gece-yarisi";
import { izinliKume } from "./uygulama";

/* SANA YAZDIĞI DAKİKA — bir dakika yazılır, o anda bir radyoda çalan TEK şarkı çıkar.
 * Yük: Supabase'e dokunmaz; Hetzner'deki arşiv kopyası dakika başına bir kez okunur, sonuç kalıcı önbellekte. */

export type DakikaSarki = { slug: string; ad: string; ulke: string | null; sarki: string; sanatci: string };
export type DakikaSonuc = { durum: "hazir" | "bos" | "erken" | "bekle" | "okunamadi"; liste: DakikaSarki[] };

const ILK_AN = Date.parse("2026-08-15T00:00:00+03:00");
const BEKLE_MS = 5 * 60e3; // arşive düşme süresi
const ESKI_MS = 6 * 60e3; // bundan önce başlayan parça büyük ihtimalle bitmiştir
const EN_COK = 8;
const EKSIK = "dakika eksik";

// Elle seçildi (30 Ara 2026): "sanatçı / şarkı" bilgisini temiz ve doğru sırada gönderen radyolar. İzin ayrıca
// okunurken denetlenir. Yapay zekâ müziği, Noel ve doğa sesi kanalları ile alanları karışık gönderenler yok.
const SECKI = new Set([
  "radio-paradise", "radio-paradise-rock", "radio-paradise-mellow", "wmr-world-music-radio", "radio-swiss-jazz",
  "ubuntufm", "feeling-91-9-fm", "radio-britannia", "violetaradio", "wrbb", "paranoise", "plantland-radio",
  "orf-hitradio-o3-hq", "fm4-orf", "badrock-classic-rock", "badrock-golden-era", "classic-hits-radio-italia",
  "funky-corner-radio-spain", "love-radio-only-love-songs-70s80s90s", "smooth-jazz-deluxe", "a-mississippi-blues",
  "groove-wave-jazz", "groove-wave-soul", "groove-wave-pop", "jazz-sakura", "j1-hits", "kurd1-fm",
  "kiyi-caz", "kiyi-gece", "kiyi-muzik", "kiyi-turkce", "dunyadan-sesler", "joy-turk", "joyturk-rock", "joyturk-akustik",
  "retro-turk", "pop-90", "radyo-viva", "show-radyo", "show-akustik", "show-slow", "show-90lar", "radyo-ilef",
  "radiotedu", "radiotedu-jazz", "turkiyem-fm",
]);

// Birine gönderilecek şarkı: kaba ya da ağır sözlü adlar, dinî ve Noel şarkıları bu sayfada önerilmez.
const UYGUNSUZ = /(?<![\p{L}])(fuck\w*|shit\w*|bitch\w*|sluts?|s\.l\.u\.t|whore|nigg\w*|sex\w*|erotic|porn\w*|suicid\w*|kill(er|ing|s)?|murder|dead|death|die|hate|cocaine|heroin|funeral|jesus|christ\w*|xmas|fairytale of new york|god|lord|hallelujah|pray(er|ers|ing)?|gospel|amen|allah\w*|rabb\w*|tanrı\w*|mevla\w*|ilahi\w*|noel|öl(üm\w*|ü|dür\w*)|katil\w*|intihar\w*|nefret\w*|cenaze\w*|yarabbi\w*)(?![\p{L}])/iu;
const YIL_EKI = /\s*[([](19|20)\d\d[)\]]\s*$|\s-\s(19|20)\d\d\s*$|\s*\(joyt[uü]rk akustik\)\s*$/i;
const sus = (t: string) => t.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]/gu, "");

// "SENİ GÖRDÜĞÜM AN" → "Seni Gördüğüm An"; "BC" gibi kısa adlara dokunma. "Selin,Canozan" → "Selin, Canozan".
function duzelt(t: string, ulke: string | null): string {
  const d = ulke === "tr" ? "tr" : "en";
  const y = t.length > 6 && !/\p{Ll}/u.test(t) ? t.toLocaleLowerCase(d).replace(/(^|[\s(,/&-])(\p{L})/gu, (_, o, h) => o + h.toLocaleUpperCase(d)) : t;
  return y.replace(/,(?=\p{L})/gu, ", ").trim();
}

// Aynı dakika herkese aynı sırayı verir.
function karma(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return h >>> 0;
}

async function adaylar(anIso: string): Promise<DakikaSarki[]> {
  const an = Date.parse(anIso);
  const satirlar = await arsivAn(anIso);
  // Hata olarak dönenler önbelleğe girmez: arşiv geride kaldıysa yarım liste kalıcı olmasın.
  if (satirlar.length === 0) throw new Error("arsiv yanıtsız");
  const sonKayit = Math.max(...satirlar.map((r) => Date.parse(r.started_at)).filter((t) => t <= an + 59e3));
  if (an - sonKayit > 3 * 60e3) throw new Error(EKSIK);
  const liste = satirlar
    .flatMap((r): DakikaSarki[] => {
      const bas = Date.parse(r.started_at);
      if (!SECKI.has(r.slug) || bas > an + 59e3 || an - bas > ESKI_MS) return [];
      const p = parca(r, false);
      if (!p?.artist || !p.title) return [];
      const ulke = (ulkeVeri as Record<string, string>)[r.slug] ?? null;
      const sarki = duzelt(p.title.replace(YIL_EKI, ""), ulke), sanatci = duzelt(p.artist, ulke);
      const cift = { artist: sanatci, title: sarki };
      if (!listeParcasi(cift) || yayinNotu(cift, r.name) || UYGUNSUZ.test(`${sanatci} ${sarki}`)) return [];
      if (sarki.length < 2 || sarki.length > 48 || sanatci.length < 2 || sanatci.length > 48 || sus(sarki) === sus(sanatci)) return [];
      return [{ slug: r.slug, ad: r.name.replace(/\s*\|\s*HQ$/, ""), ulke, sarki, sanatci }];
    })
    .sort((a, b) => karma(`${anIso}|${a.slug}`) - karma(`${anIso}|${b.slug}`));
  if (liste.length === 0) throw new Error(EKSIK);
  return liste;
}
const adaylarC = unstable_cache(adaylar, ["dakika-v4"], { revalidate: false, tags: ["dakika"] });

/** "2027-01-01T00:07Z" → o dakikanın şarkıları (ilki gösterilir, ötekiler "başka bir radyo"). Biçim bozuksa null. */
export async function dakika(at: string | null | undefined, simdi = Date.now()): Promise<DakikaSonuc | null> {
  if (!at || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(at)) return null;
  const an = Date.parse(at);
  if (Number.isNaN(an)) return null;
  if (an < ILK_AN) return { durum: "erken", liste: [] };
  if (an > simdi - BEKLE_MS) return { durum: "bekle", liste: [] };
  try {
    const [hepsi, izinli] = await Promise.all([adaylarC(new Date(an).toISOString()), izinliKume()]);
    const kalan = hepsi.filter((x) => izinli.sluglar.has(x.slug));
    // Arka arkaya aynı ülke gelmesin.
    const liste: DakikaSarki[] = [];
    while (kalan.length && liste.length < EN_COK) {
      const son = liste[liste.length - 1]?.ulke;
      const i = Math.max(0, kalan.findIndex((x) => x.ulke !== son));
      liste.push(...kalan.splice(i, 1));
    }
    return { durum: liste.length ? "hazir" : "bos", liste };
  } catch (e) {
    if ((e as Error).message === EKSIK) return { durum: simdi - an < 2 * 3600e3 ? "bekle" : "bos", liste: [] };
    console.warn("dakika okunamadı:", at, (e as Error).message);
    return { durum: "okunamadi", liste: [] };
  }
}
