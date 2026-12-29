import type { Metadata } from "next";
import Archive from "@/components/Archive";
import SayfaSema from "@/components/SayfaSema";

// Arşivin İngilizce adresi: saatler okuyanın kendi saatiyle, paylaşılan bağlantı mutlak an (?at=…Z).
export const metadata: Metadata = {
  title: "What Song Was Playing on the Radio? Search by Day and Time | nowby.",
  description: "Heard a song on the radio and missed the name? Pick the day and the minute, find the station, and see which song it was playing.",
  alternates: { canonical: "/en/archive", languages: { tr: "/arsiv", en: "/en/archive" } },
  openGraph: {
    title: "What song was playing on the radio?",
    description: "Pick a day and a minute, and see which song each station was playing.",
    type: "website",
  },
};

export default function ArchivePageEn() {
  return (
    <>
      <SayfaSema meta={metadata} tur="CollectionPage" />
      <Archive ingilizce />
    </>
  );
}
