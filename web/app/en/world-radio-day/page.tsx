import type { Metadata } from "next";
import RadyoGunu from "@/components/RadyoGunu";
import { radyoGunu } from "@/lib/radyo-gunu";
import "../../gece-yarisi.css";
import "../../radyo-gunu.css";
import SayfaSema from "@/components/SayfaSema";

// English twin of /dunya-radyo-gunu.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "World Radio Day: what the world's radio is playing, in one minute | nowby.",
  description: "World Radio Day is on 13 February. One minute, 13:02 UTC, on radio stations around the world: the songs on air from Los Angeles to Istanbul, Tokyo and Sydney.",
  alternates: { canonical: "/en/world-radio-day", languages: { tr: "/dunya-radyo-gunu", en: "/en/world-radio-day" } },
  openGraph: { type: "website", locale: "en_US", url: "/en/world-radio-day", siteName: "nowby.", title: "World Radio Day: one minute of world radio", description: "The songs on air around the world on 13 February, at 13:02 UTC." },
  twitter: { card: "summary_large_image", title: "World Radio Day: one minute of world radio", description: "The songs on air around the world on 13 February, at 13:02 UTC." },
};

export default async function Sayfa() {
  return (
    <>
      <SayfaSema meta={metadata} />
      <RadyoGunu v={await radyoGunu()} dil="en" />
    </>
  );
}
