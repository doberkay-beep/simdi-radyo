import type { SuAnSatir } from "@/components/SuAn";
import { parcaAdi } from "@/lib/cop";
import type { aktifIstasyonlar } from "@/lib/now";
import { acilisaUygun, suAnSarkisi, yilsiz } from "@/lib/su-an";
import { GIZLI } from "@/lib/ulke-kilidi";
import { istasyonUlkesi, ULKELER, type UlkeKodu } from "@/lib/ulkeler";

// Açılıştaki "Şu an çalıyor": Türkiye + dört ülke; her 5 dakikada bir başka ülkeler gelir.
// İngilizce girişte (/en) aynı satırlar, Türkiye sonda. Bir ülkede gizli radyo (GIZLI) burada hiç gösterilmez: sayfa bütün ülkelere aynı gider.
export function suAnSec(liste: Awaited<ReturnType<typeof aktifIstasyonlar>>, dil: "tr" | "en" = "tr"): SuAnSatir[] {
  const ulkeler = new Map<string, SuAnSatir[]>();
  for (const s of liste) {
    const c = s.nowPlaying;
    const u = istasyonUlkesi(s.slug);
    if (GIZLI[s.slug] || u === "www" || !suAnSarkisi(s.name, c) || !acilisaUygun(s.name, c.title)) continue;
    const ad = ULKELER[u as UlkeKodu];
    if (!ad) continue;
    const satir = { slug: s.slug, radyo: s.name, ulke: ad.tr, ulkeEn: ad.en, sanatci: c.artist, sarki: yilsiz(parcaAdi(c.title)) };
    ulkeler.set(u, [...(ulkeler.get(u) ?? []), satir]);
  }
  const tur = Math.floor(Date.now() / 300_000);
  const al = (l: SuAnSatir[]) => l[tur % l.length];
  const tr = ulkeler.get("tr");
  ulkeler.delete("tr");
  const oteki = [...ulkeler.values()];
  const sec = Array.from({ length: Math.min(4, oteki.length) }, (_, i) => al(oteki[(tur * 4 + i) % oteki.length]));
  if (!tr) return sec;
  return dil === "en" ? [...sec, al(tr)] : [al(tr), ...sec];
}
