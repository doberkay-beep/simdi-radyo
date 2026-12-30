import { ceviri } from "./i18n-core";

// Sitenin TEK menü tanımı (16 Ara 2026, Berkay: "menüler tutarsız"). Üst çubuk (SiteUst),
// ana sayfa vitrini ve alt bilgi (AltBilgi) hep buradan okur; bir ad değişecekse yalnız burada değişir.
// en: İngilizce karşılığı olan sayfanın adresi. Yoksa Türkçe sayfaya gidilir ve İngilizcede "(TR)" notu düşülür.
// Adlar 16 Ara 2026 Berkay onayıyla sadeleşti (Nabız→Şu an, Köşe→Yazılar, Frekans Falı→Bugün ne dinlesem?, Rozet→Sitene ekle,
// Endeks/Rapor→Aylık/Haftalık rapor). Adresler (/nabiz, /kose, /fal, /rozet…) bilerek aynı kaldı: eski bağlantılar kırılmasın.

export type MenuOge = {
  /** Sözlük anahtarı (menu.*): 48 dilde ad buradan. */
  k: string;
  tr: string;
  enAd: string;
  yol: string;
  en?: string;
  yalnizTr?: boolean;
};

export type MenuGrup = { k?: string; tr: string; enAd: string; ogeler: MenuOge[] };

const LISTE: MenuOge = { k: "menu.liste", tr: "Liste", enAd: "Chart", yol: "/liste", en: "/en/chart" };
const NABIZ: MenuOge = { k: "menu.suan", tr: "Şu an", enAd: "Now", yol: "/nabiz" };
const KESIF: MenuOge = { k: "menu.kesif", tr: "Keşif", enAd: "Discover", yol: "/kesif" };
const DUNYA: MenuOge = { k: "menu.dunya", tr: "Dünya", enAd: "World", yol: "/ulke", en: "/en/countries" };
const KOSE: MenuOge = { k: "menu.yazilar", tr: "Yazılar", enAd: "Essays", yol: "/kose", yalnizTr: true };

/** Üst çubukta her zaman görünen beş bölüm (ana sayfadaki sırayla). */
export const ANA_MENU: MenuOge[] = [LISTE, NABIZ, KESIF, DUNYA, KOSE];

/** "Menü" açılınca görünen tam liste; alt bilgide de aynısı. Mevsimlik ve tarihli sayfalar burada yok. */
export const TUM_MENU: MenuGrup[] = [
  {
    k: "menu.dinle",
    tr: "Dinle",
    enAd: "Listen",
    ogeler: [
      LISTE,
      NABIZ,
      KESIF,
      { k: "menu.fal", tr: "Bugün ne dinlesem?", enAd: "What should I listen to?", yol: "/fal", yalnizTr: true },
      DUNYA,
      { k: "menu.arsiv", tr: "Arşiv", enAd: "Archive", yol: "/arsiv", en: "/en/archive" },
      { k: "menu.harita", tr: "Canlı harita", enAd: "Live map", yol: "/harita", yalnizTr: true },
      { k: "menu.gunbatimi", tr: "Gün batımı", enAd: "Sunset", yol: "/gun-batimi", en: "/en/sunset" },
    ],
  },
  {
    k: "menu.rakamlar",
    tr: "Rakamlar",
    enAd: "Numbers",
    ogeler: [
      { k: "menu.aylik", tr: "Aylık rapor", enAd: "Monthly report", yol: "/endeks", yalnizTr: true },
      { k: "menu.haftalik", tr: "Haftalık rapor", enAd: "Weekly report", yol: "/rapor", yalnizTr: true },
      { k: "menu.gece3", tr: "Gece 3 listesi", enAd: "3 a.m. chart", yol: "/gece", yalnizTr: true },
      { k: "menu.rekorlar", tr: "Rekorlar", enAd: "Records", yol: "/rekorlar", yalnizTr: true },
      { k: "menu.tesadufler", tr: "Tesadüfler", enAd: "Coincidences", yol: "/tesadufler", en: "/en/same-time" },
    ],
  },
  {
    k: "menu.oku",
    tr: "Oku",
    enAd: "Read",
    ogeler: [
      KOSE,
    ],
  },
  {
    tr: "nowby.",
    enAd: "nowby.",
    ogeler: [
      { k: "menu.hakkinda", tr: "Hakkında", enAd: "About", yol: "/hakkinda" },
      { k: "menu.film", tr: "Film", enAd: "The film", yol: "/hakkinda#film" },
      { k: "menu.sitene", tr: "Sitene ekle", enAd: "Add to your site", yol: "/rozet", yalnizTr: true },
    ],
  },
];

/** yerel: "tr", "en" ya da 48 dilden biri. Türkçe dışındaki her dil İngilizce adreslere gider (varsa). */
export function ogeAdi(o: MenuOge, yerel: string) {
  if (yerel === "tr") return o.tr;
  const ad = ceviri(yerel, o.k);
  return o.yalnizTr ? `${ad} (TR)` : ad;
}

export function grupAdi(g: MenuGrup, yerel: string) {
  if (yerel === "tr" || !g.k) return g.tr;
  return ceviri(yerel, g.k);
}

export function ogeYolu(o: MenuOge, yerel: string) {
  return yerel !== "tr" && o.en ? o.en : o.yol;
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
