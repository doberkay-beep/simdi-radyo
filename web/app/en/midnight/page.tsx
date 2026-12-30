import type { Metadata } from "next";
import GeceYarisi from "@/components/GeceYarisi";
import { geceYarisi, istekCoz } from "@/lib/gece-yarisi";
import { geceTarihi, KART_BOYUT } from "@/lib/gece-yarisi-kart";
import { yilinKareleri } from "@/lib/yilin-kareleri";
import "../../gece-yarisi.css";
import SayfaSema from "@/components/SayfaSema";

// English twin of /gece-yarisi.
export const dynamic = "force-dynamic";

type Q = { tarih?: string; yil?: string; simdi?: string; gorunum?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Q> }): Promise<Metadata> {
  const { tarih, deneme } = istekCoz(await searchParams);
  const yil = tarih.slice(0, 4);
  const gun = geceTarihi(tarih, "en");
  const description = deneme
    ? `One night, one time zone at a time: the song on air at local 00:00 on radio stations around the world. From Sydney to Los Angeles, the first minute of ${gun}.`
    : `New Year's Eve, one time zone at a time: the song on air at local 00:00 on radio stations around the world. From Sydney to Los Angeles, the first minute of ${yil}.`;
  return {
    title: deneme ? `What was playing at midnight? ${gun} | nowby.` : `What was playing at midnight? The songs that played us into ${yil} | nowby.`,
    description,
    openGraph: {
      type: "website",
      locale: "en_US",
      alternateLocale: ["tr_TR"],
      images: [{ url: `/en/midnight/kart?${deneme ? "tarih=" + tarih : "yil=" + yil}`, ...KART_BOYUT, type: "image/png", alt: deneme ? `What was playing at midnight? — nowby. ${gun}` : "What was playing at midnight? — nowby. on New Year's Eve" }],
    },
    alternates: { canonical: "/en/midnight", languages: { tr: "/gece-yarisi", en: "/en/midnight" } },
    robots: deneme ? { index: false } : undefined,
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const { tarih, simdi, deneme } = istekCoz(q);
  const [veri, { kareler }] = await Promise.all([geceYarisi(tarih, simdi), yilinKareleri()]);
  const sorgu = new URLSearchParams(Object.entries({ tarih: q.tarih, yil: q.yil }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <SayfaSema meta={generateMetadata({ searchParams })} />
      <GeceYarisi ilk={veri} dil="en" sorgu={sorgu} deneme={deneme} kareler={kareler} />
    </>
  );
}
