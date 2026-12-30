import type { Metadata } from "next";
import GunBatimi from "@/components/GunBatimi";
import { gunBatimi, istekCoz } from "@/lib/gun-batimi";
import "../gece-yarisi.css";
import "../gun-batimi.css";
import SayfaSema from "@/components/SayfaSema";

// Gün batımı radyosu: o an yerel gün batımını yaşayan şehirlerin izinli radyoları ve çaldıkları şarkı.
export const dynamic = "force-dynamic";

type Q = { simdi?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Q> }): Promise<Metadata> {
  const { deneme } = istekCoz(await searchParams);
  return {
    title: "Gün batımı radyosu: şu an güneşin battığı şehirlerde ne çalıyor | nowby.",
    description:
      "Her an dünyada bir yerde güneş batıyor. Şu an gün batımını yaşayan şehirlerin radyoları, çaldıkları şarkı ve şehir şehir sıradaki gün batımı saatleri.",
    alternates: { canonical: "/gun-batimi", languages: { tr: "/gun-batimi", en: "/en/sunset" } },
    robots: deneme ? { index: false } : undefined,
  };
}

export default async function Sayfa({ searchParams }: { searchParams: Promise<Q> }) {
  const { simdi, deneme } = istekCoz(await searchParams);
  return (
    <>
      <SayfaSema meta={generateMetadata({ searchParams })} />
      <GunBatimi ilk={await gunBatimi(simdi, deneme)} dil="tr" />
    </>
  );
}
