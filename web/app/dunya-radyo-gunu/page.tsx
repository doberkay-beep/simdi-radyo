import type { Metadata } from "next";
import RadyoGunu from "@/components/RadyoGunu";
import { radyoGunu } from "@/lib/radyo-gunu";
import "../gece-yarisi.css";
import "../radyo-gunu.css";
import SayfaSema from "@/components/SayfaSema";

// 13 Şubat Dünya Radyo Günü: aynı dakikada dünya radyoları.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Dünya Radyo Günü ne zaman? 13 Şubat'ta radyolarda ne çalıyor | nowby.",
  description: "Dünya Radyo Günü 13 Şubat'ta. Aynı dakikada, saat 13.02'de dünya radyolarında çalan şarkılar: Los Angeles'tan İstanbul'a, Tokyo'dan Sydney'e.",
  alternates: { canonical: "/dunya-radyo-gunu", languages: { tr: "/dunya-radyo-gunu", en: "/en/world-radio-day" } },
  openGraph: { type: "website", locale: "tr_TR", url: "/dunya-radyo-gunu", siteName: "nowby.", title: "Dünya Radyo Günü: aynı dakikada dünya ne dinliyor?", description: "13 Şubat'ta, saat 13.02'de dünya radyolarında çalan şarkılar." },
  twitter: { card: "summary_large_image", title: "Dünya Radyo Günü: aynı dakikada dünya ne dinliyor?", description: "13 Şubat'ta, saat 13.02'de dünya radyolarında çalan şarkılar." },
};

export default async function Sayfa() {
  return (
    <>
      <SayfaSema meta={metadata} />
      <RadyoGunu v={await radyoGunu()} dil="tr" />
    </>
  );
}
