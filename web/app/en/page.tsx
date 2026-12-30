import type { Metadata } from "next";
import Vitrin from "@/components/Vitrin";
import { aktifIstasyonlar } from "@/lib/now";
import { suAnSec } from "@/lib/vitrin-su-an";
import "../vitrin.css";

// 30 Ara 2026: İngilizce giriş. "/" sunucudan hep Türkçe çıktığı için arama motorları İngilizcesini hiç görmüyordu;
// ziyaretçinin tarayıcısına göre değişmez, hep İngilizcedir.
export const revalidate = 300;

const BASLIK = "What song is playing on the radio right now? — nowby.";
const ACIKLAMA = "See what radio stations around the world are playing this very minute, or go back and find the song you just heard. Free, no ads, no account.";

export const metadata: Metadata = {
  title: BASLIK,
  description: ACIKLAMA,
  alternates: { canonical: "/en", languages: { "tr-TR": "/", en: "/en", "x-default": "/en" } },
  openGraph: { type: "website", locale: "en_US", url: "/en", title: BASLIK, description: ACIKLAMA },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: BASLIK,
  url: "https://nowby.co/en",
  inLanguage: "en",
  description: ACIKLAMA,
  isPartOf: { "@type": "WebSite", name: "nowby.", url: "https://nowby.co" },
  creator: { "@type": "Person", name: "Berkay Doğan", url: "https://berkaydogan.co" },
};

export default async function HomeEn() {
  const izinli = await aktifIstasyonlar({ uygulama: true, onbellekli: true }).catch(() => []);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Vitrin suAn={suAnSec(izinli, "en")} sabit="en" />
    </>
  );
}
