import type { Metadata } from "next";
import RadyoGunu from "@/components/RadyoGunu";
import { radyoGunu } from "@/lib/radyo-gunu";
import "../gece-yarisi.css";
import "../radyo-gunu.css";

// 13 Şubat Dünya Radyo Günü: aynı dakikada dünya radyoları.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Dünya Radyo Günü ne zaman? 13 Şubat'ta radyolarda ne çalıyor | nowby.",
  description: "Dünya Radyo Günü 13 Şubat'ta. Aynı dakikada, saat 13.02'de dünya radyolarında çalan şarkılar: Los Angeles'tan İstanbul'a, Tokyo'dan Sydney'e.",
  alternates: { canonical: "/dunya-radyo-gunu", languages: { tr: "/dunya-radyo-gunu", en: "/en/world-radio-day" } },
};

export default async function Sayfa() {
  return <RadyoGunu v={await radyoGunu()} dil="tr" />;
}
