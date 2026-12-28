import { ULKELER, istasyonUlkesi, type UlkeKodu } from "./ulkeler";

/* İngilizce arşivin sırası: listenin başı bir dakikada dünyayı göstersin.
   Her turda her ülkeden bir radyo gelir; Türkiye turun sonundadır (İngilizce sayfayı
   açan kişi ilk ekranda yalnız Türkiye radyolarını görüyordu, 28 Ara). Hiçbir satır atılmaz. */
export type UlkeliSatir<T> = T & { ulke: string | null };

export function dunyaSirala<T extends { slug: string; artist: string | null; title: string | null }>(satirlar: T[]): UlkeliSatir<T>[] {
  const gruplar = new Map<UlkeKodu, T[]>();
  for (const s of satirlar) {
    const k = istasyonUlkesi(s.slug);
    gruplar.set(k, [...(gruplar.get(k) ?? []), s]);
  }
  const yer = (k: UlkeKodu) => (k === "tr" ? 1000 : ULKELER[k].sira);
  const tam = (s: T) => (s.artist && s.title && s.artist !== s.title ? 0 : 1);
  return [...gruplar.entries()]
    .flatMap(([k, g]) =>
      [...g].sort((a, b) => tam(a) - tam(b)).map((s, tur) => ({ s, k, tur })),
    )
    .sort((a, b) => a.tur - b.tur || yer(a.k) - yer(b.k))
    .map(({ s, k }) => ({ ...s, ulke: k === "www" ? null : ULKELER[k].en }));
}
