import type { Metadata } from "next";
import Archive from "@/components/Archive";
import { GUN_LISTESI } from "@/lib/gun-listesi";
import SayfaSema from "@/components/SayfaSema";

// Saatli bugün/dün listesi olan radyoların görünen adları.
const ADLAR: Record<string, string> = { "joy-turk": "JoyTürk", "show-radyo": "Show Radyo", "radyo-viva": "Radyo Viva", "max-fm": "Max FM" };
const GUN_RADYOLARI = GUN_LISTESI.filter((s) => ADLAR[s]).map((slug) => ({ slug, ad: ADLAR[slug] }));

export const metadata: Metadata = {
  title: "Dün Radyoda Çalan Şarkılar, Saat Saat | nowby.",
  description:
    "Dün ya da başka bir gün radyoda çalan şarkıyı bul. Günü ve saati seç, o anda radyolarda hangi şarkıların çaldığını gör.",
  alternates: { canonical: "/arsiv", languages: { tr: "/arsiv", en: "/en/archive" } },
  openGraph: {
    title: "Dün radyoda çalan şarkılar, saat saat | nowby.",
    description: "Günü ve saati seç, o anda radyolarda hangi şarkıların çaldığını gör.",
    type: "website",
  },
};

export default function ArsivPage() {
  return (
    <>
      <SayfaSema meta={metadata} tur="CollectionPage" />
      <Archive gunRadyolari={GUN_RADYOLARI} />
    </>
  );
}
