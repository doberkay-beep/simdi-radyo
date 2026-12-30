// Ülkeye göre radyo gizleme (24 Ara 2026). KURALLAR boşken ülke geneli kapalı değildir; GIZLI yalnız adı yazılı radyoları etkiler.
// Neden: radyonun izni her ülkede dinletmeye yetmeyebilir; gerekirse uygulama güncellemesi beklenmeden kapatılır.
// Açmak: aşağıya satır ekle ve yayına al. Anahtar = dinleyicinin ülkesi (ISO 3166-1, büyük harf).
//   TR: "hepsi"         → Türkiye'de uygulama listesinde hiçbir radyo görünmez
//   GB: "yabanci"       → İngiltere'de yalnız İngiliz radyoları görünür
// Geri almak: satırı sil. Telefonda liste bir sonraki yenilemede değişir; çalmakta olan yayın kendiliğinden durmaz.
export type Kural = "hepsi" | "yabanci";
export const KURALLAR: Readonly<Record<string, Kural>> = {};

// Tek tek radyolar: slug → gizlendiği ülkeler. laut.fm kanalları Türkiye'de açılmadığı için listede de görünmez
// (Berkay kararı 27 Ara 2026; Epic Pur Radio bunu 30 Ara 2026'da yazılı kabul etti).
export const GIZLI: Readonly<Record<string, readonly string[]>> = {
  "epic-pur-epic": ["TR"],
  "epic-pur-radio": ["TR"],
};

export const ULKE_BASLIGI = "X-Vercel-IP-Country";

export function kilitAcikMi(
  kurallar: Readonly<Record<string, Kural>> = KURALLAR,
  gizli: Readonly<Record<string, readonly string[]>> = GIZLI,
): boolean {
  return Object.keys(kurallar).length > 0 || Object.keys(gizli).length > 0;
}

export function dinleyiciUlkesi(req: Request): string | null {
  return req.headers.get(ULKE_BASLIGI)?.trim().toUpperCase() || null;
}

/** Bu ülkedeki dinleyici bu radyoyu görebilir mi? Ülkesi bilinmeyen dinleyici için kural uygulanmaz. */
export function gorunur(
  radyoUlkesi: string | null | undefined,
  dinleyici: string | null,
  kurallar: Readonly<Record<string, Kural>> = KURALLAR,
): boolean {
  const kural = dinleyici ? kurallar[dinleyici] : undefined;
  if (!kural) return true;
  if (kural === "hepsi") return false;
  return radyoUlkesi?.toUpperCase() === dinleyici;
}

/** Radyo + ülke kuralı birlikte: önce tek tek gizlenen radyolar, sonra ülkenin genel kuralı. */
export function radyoGorunur(slug: string, radyoUlkesi: string | null | undefined, dinleyici: string | null): boolean {
  if (dinleyici && GIZLI[slug]?.includes(dinleyici)) return false;
  return gorunur(radyoUlkesi, dinleyici);
}
