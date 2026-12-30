import type { Metadata } from "next";
import AyniAnda from "@/components/AyniAnda";
import { dunyaAnlari } from "@/lib/dunyaAnlari";
import SayfaSema from "@/components/SayfaSema";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Coincidences — the same song, on different continents, within minutes | nowby.",
  description: "When unconnected radio stations on different continents play the same song within the same few minutes, nowby records the moment. The world's coincidences.",
  alternates: { canonical: "/en/same-time", languages: { tr: "/tesadufler", en: "/en/same-time" } },
};

export default async function Page() {
  return (
    <>
      <SayfaSema meta={metadata} />
      <AyniAnda anlar={await dunyaAnlari(60)} dil="en" />
    </>
  );
}
