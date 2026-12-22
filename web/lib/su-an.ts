import { listeParcasi } from "./cop";

// Ana sayfadaki "Şu an çalıyor" satırları için süzgeç; sunucu seçerken ve istemci tazelerken aynı kural.
const YAYIN = /live\s*stream|live broadcast|offline|canlı yayın|\btop \d+\b|^\s*(brr|hq|n\/a|-)\s*$/i;
const sade = (t: string) => t.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, "");

/** Gerçek bir şarkı mı? Radyonun kendi adı, anons ve "Livestream" gibi yayın dolgusu değil. */
export function suAnSarkisi(radyo: string, c: { artist: string | null; title: string | null } | null | undefined): c is { artist: string; title: string } {
  if (!c?.artist || !c.title || !listeParcasi(c)) return false;
  if (YAYIN.test(c.artist) || YAYIN.test(c.title)) return false;
  const r = sade(radyo), a = sade(c.artist);
  return !!a && !r.includes(a) && !a.includes(r);
}

/** Açılışta güzel duran radyo: adı kısa, şarkı adı baştan sona büyük harf değil, yıl boyu yayında (mevsimlik kanal değil). */
export function acilisaUygun(radyo: string, sarki: string): boolean {
  return radyo.length <= 26 && !/christmas|noel|^\W*\d+ greatest/i.test(radyo) && sarki.length <= 44 && !(sarki.length > 3 && sarki === sarki.toLocaleUpperCase("tr"));
}

/** "Run to you - 1984" → "Run to you": bazı radyolar yılı şarkı adına ekliyor. */
export const yilsiz = (t: string) => t.replace(/\s+-\s+(19|20)\d\d\s*$/, "");
