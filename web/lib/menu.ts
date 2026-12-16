// Sitenin TEK menü tanımı (16 Ara 2026, Berkay: "menüler tutarsız"). Üst çubuk (SiteUst),
// ana sayfa vitrini ve alt bilgi (AltBilgi) hep buradan okur; bir ad değişecekse yalnız burada değişir.
// en: İngilizce karşılığı olan sayfanın adresi. Yoksa Türkçe sayfaya gidilir ve İngilizcede "(TR)" notu düşülür.
// Adlar şimdilik uygulamadakilerle aynı; yeni adlar arama kanıtıyla ayrı bir adımda gelecek.

export type MenuOge = {
  tr: string;
  enAd: string;
  yol: string;
  en?: string;
  yalnizTr?: boolean;
};

export type MenuGrup = { tr: string; enAd: string; ogeler: MenuOge[] };

const LISTE: MenuOge = { tr: "Liste", enAd: "Chart", yol: "/liste", en: "/en/chart" };
const NABIZ: MenuOge = { tr: "Nabız", enAd: "Pulse", yol: "/nabiz" };
const KESIF: MenuOge = { tr: "Keşif", enAd: "Discover", yol: "/kesif" };
const DUNYA: MenuOge = { tr: "Dünya", enAd: "World", yol: "/ulke", en: "/en/countries" };
const KOSE: MenuOge = { tr: "Köşe", enAd: "Essays", yol: "/kose", yalnizTr: true };

/** Üst çubukta her zaman görünen beş bölüm (ana sayfadaki sırayla). */
export const ANA_MENU: MenuOge[] = [LISTE, NABIZ, KESIF, DUNYA, KOSE];

/** "Menü" açılınca görünen tam liste; alt bilgide de aynısı. Mevsimlik ve tarihli sayfalar burada yok. */
export const TUM_MENU: MenuGrup[] = [
  {
    tr: "Dinle",
    enAd: "Listen",
    ogeler: [
      LISTE,
      NABIZ,
      KESIF,
      DUNYA,
      { tr: "Arşiv", enAd: "Archive", yol: "/arsiv" },
      { tr: "Canlı harita", enAd: "Live map", yol: "/harita", yalnizTr: true },
      { tr: "Gün batımı", enAd: "Sunset", yol: "/gun-batimi", en: "/en/sunset" },
    ],
  },
  {
    tr: "Rakamlar",
    enAd: "Numbers",
    ogeler: [
      { tr: "Radyo Endeksi", enAd: "Radio Index", yol: "/endeks", yalnizTr: true },
      { tr: "Haftalık Rapor", enAd: "Weekly Report", yol: "/rapor", yalnizTr: true },
      { tr: "Gece 3 Listesi", enAd: "3 a.m. Chart", yol: "/gece", yalnizTr: true },
      { tr: "Rekorlar", enAd: "Records", yol: "/rekorlar", yalnizTr: true },
      { tr: "Senkron Defteri", enAd: "Sync Log", yol: "/senkron", yalnizTr: true },
      { tr: "Aynı Anda", enAd: "Same Time", yol: "/ayni-anda", en: "/en/same-time" },
    ],
  },
  {
    tr: "Oku",
    enAd: "Read",
    ogeler: [
      KOSE,
      { tr: "Frekans Falı", enAd: "Frequency Fortune", yol: "/fal", yalnizTr: true },
    ],
  },
  {
    tr: "nowby.",
    enAd: "nowby.",
    ogeler: [
      { tr: "Hakkında", enAd: "About", yol: "/hakkinda" },
      { tr: "Film", enAd: "The film", yol: "/hakkinda#film" },
      { tr: "Rozet", enAd: "Badge", yol: "/rozet", yalnizTr: true },
    ],
  },
];

export function ogeAdi(o: MenuOge, en: boolean) {
  if (!en) return o.tr;
  return o.yalnizTr ? `${o.enAd} (TR)` : o.enAd;
}

export function ogeYolu(o: MenuOge, en: boolean) {
  return en && o.en ? o.en : o.yol;
}

/** Bu bağlantı şu an açık sayfaya mı gidiyor? (iki dildeki adres de sayılır) */
export function ogeEtkin(o: MenuOge, yol: string | null) {
  if (!yol) return false;
  const temiz = (p: string) => p.split("#")[0];
  return [o.yol, o.en].filter(Boolean).some((p) => {
    const h = temiz(p!);
    return yol === h || yol.startsWith(h + "/");
  });
}
