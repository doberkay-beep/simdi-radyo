import type { Metadata } from "next";
import GunBatimi from "@/components/GunBatimi";
import { gunBatimi, istekCoz } from "@/lib/gun-batimi";
import "../../gece-yarisi.css";
import "../../gun-batimi.css";
import SayfaSema from "@/components/SayfaSema";

// English twin of /gun-batimi.
export const dynamic = "force-dynamic";

type Q = { simdi?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Q> }): Promise<Metadata> {
  const { deneme } = istekCoz(await searchParams);
  return {
    title: "Sunset radio: what's playing where the sun is setting right now | nowby.",
    description:
      "At every moment the sun is setting somewhere. Radio stations in the cities at sunset right now, the songs they are playing, and the next sunsets.",
    alternates: { canonical: "/en/sunset", languages: { tr: "/gun-batimi", en: "/en/sunset" } },
    robots: deneme ? { index: false } : undefined,
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<Q> }) {
  const { simdi, deneme } = istekCoz(await searchParams);
  return (
    <>
      <SayfaSema meta={generateMetadata({ searchParams })} />
      <GunBatimi ilk={await gunBatimi(simdi, deneme)} dil="en" />
    </>
  );
}
