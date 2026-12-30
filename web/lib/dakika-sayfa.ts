import type { Metadata } from "next";
import { dakika } from "./dakika";

type Dil = "tr" | "en";
export type DakikaParam = Promise<Record<string, string | string[] | undefined>>;

// Arama metni: "radyoda çalan şarkı" ailesi. Sayfa yılbaşı dışında da yaşar, başlıkta yıl yok.
const M = {
  tr: {
    t: "Mesaj geldiğinde radyoda hangi şarkı çalıyordu? | nowby.",
    d: "Mesajın gününü ve saatini yaz, o dakikada radyoda çalan şarkıyı bul ve sana yazan kişiye gönder. Ücretsiz, üyelik yok.",
    og: "Sana yazdığında radyoda ne çalıyordu?", alici: "Bana yazdığında radyoda bu çalıyordu", yol: "/o-dakika", l: "tr_TR",
  },
  en: {
    t: "What Song Was Playing on the Radio When They Texted You?",
    d: "Type the day and time of a message, find a song that was on the radio at that minute, and send it back. Free, no sign-up.",
    og: "What was on the radio when they texted you?", alici: "This was on the radio when you texted me", yol: "/en/that-minute", l: "en_US",
  },
};

export async function dakikaIlk(sp: DakikaParam) {
  const p = await sp;
  const at = typeof p.at === "string" ? p.at : null, slug = typeof p.r === "string" ? p.r : null;
  const sonuc = await dakika(at);
  return at && sonuc ? { at, slug, sonuc } : null;
}

export async function dakikaMeta(dil: Dil, sp: DakikaParam): Promise<Metadata> {
  const m = M[dil], ilk = await dakikaIlk(sp);
  const s = ilk?.sonuc.liste.find((x) => x.slug === ilk.slug) ?? ilk?.sonuc.liste[0];
  const kart = `/api/dakika/kart?dil=${dil}${s && ilk ? `&at=${ilk.at}&r=${s.slug}` : ""}`;
  const ogB = s ? m.alici : m.og, ogA = s ? `“${s.sarki}”, ${s.sanatci}. ${s.ad}` : m.d;
  return {
    title: m.t, description: m.d,
    alternates: { canonical: m.yol, languages: { tr: M.tr.yol, en: M.en.yol } },
    ...(s ? { robots: { index: false, follow: true } } : {}), // kişiye gönderilen bağlantılar dizine girmesin
    openGraph: { type: "website", locale: m.l, siteName: "nowby.", title: ogB, description: ogA, images: [{ url: kart, width: 1200, height: 630, alt: s ? `${m.alici}: ${s.sarki}, ${s.sanatci}` : m.og }] },
    twitter: { card: "summary_large_image", title: ogB, description: ogA, images: [kart] },
  };
}

/** 1–7 Ocak (İstanbul): başlık yılın ilk mesajını sorar. */
export const yilbasiHaftasi = (t = Date.now()) => { const d = new Date(t + 3 * 3600e3); return d.getUTCMonth() === 0 && d.getUTCDate() <= 7; };
