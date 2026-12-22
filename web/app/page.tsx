import Vitrin from "@/components/Vitrin";
import { aktifIstasyonlar } from "@/lib/now";
import { istasyonUlkesi, ULKELER, type UlkeKodu } from "@/lib/ulkeler";
import { parcaAdi } from "@/lib/cop";
import { acilisaUygun, suAnSarkisi, yilsiz } from "@/lib/su-an";
import type { SuAnSatir } from "@/components/SuAn";
import "./vitrin.css";

// 19 Kas 2026 (Berkay): ana sayfa uygulamaların vitrini oldu. Bütün radyoların canlı listesi
// gizli /canli adresine taşındı; 4 Ara 2026: /canli kalktı, /uygulama'ya yönlenir (web'de ses çalınmaz).
// Ülke sayısı elle yazılmaz: uygulamaların gösterdiği listeden (app_izinli) hesaplanır.
export const revalidate = 300;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "nowby.",
  alternateName: "nowby.co",
  url: "https://nowby.co",
  inLanguage: "tr-TR",
  description: "Radyolarda şu an çalan şarkılar, canlı. iPhone, iPad, Mac, Apple TV ve Apple Watch için nowby. uygulaması.",
  creator: { "@type": "Person", name: "Berkay Doğan", url: "https://berkaydogan.co" },
};

// Açılıştaki "Şu an çalıyor": Türkiye + dört ülke; her 5 dakikada bir başka ülkeler gelir.
function suAnSec(liste: Awaited<ReturnType<typeof aktifIstasyonlar>>): SuAnSatir[] {
  const ulkeler = new Map<string, SuAnSatir[]>();
  for (const s of liste) {
    const c = s.nowPlaying;
    const u = istasyonUlkesi(s.slug);
    if (u === "www" || !suAnSarkisi(s.name, c) || !acilisaUygun(s.name, c.title)) continue;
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
  return tr ? [al(tr), ...sec] : sec;
}

export default async function Home() {
  const izinli = await aktifIstasyonlar({ uygulama: true, onbellekli: true }).catch(() => []);
  // 28 Kas 2026 (Berkay): radyo sayısı söylenmez, kaç ülkeden oldukları söylenir ("sayı değil, yer").
  const ulkeSayi = new Set(izinli.map((s) => istasyonUlkesi(s.slug)).filter((u) => u !== "www")).size;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Vitrin ulkeSayi={ulkeSayi} suAn={suAnSec(izinli)} />
    </>
  );
}
