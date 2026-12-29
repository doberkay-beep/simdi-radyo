import type { Metadata } from "next";
import GeceYarisi from "@/components/GeceYarisi";
import { geceYarisi, istekCoz } from "@/lib/gece-yarisi";
import { geceTarihi, KART_BOYUT } from "@/lib/gece-yarisi-kart";
import { yilinKareleri } from "@/lib/yilin-kareleri";
import { yilaEk } from "@/lib/yil-ek";
import "../gece-yarisi.css";
import SayfaSema from "@/components/SayfaSema";

// Yılbaşı gecesi: her radyoda yerel 00:00'da çalan şarkı. Gece boyunca dolar, sonra arşiv olarak kalır.
export const dynamic = "force-dynamic";

type Q = { tarih?: string; yil?: string; simdi?: string; gorunum?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Q> }): Promise<Metadata> {
  const { tarih, deneme } = istekCoz(await searchParams);
  const yil = tarih.slice(0, 4);
  const gun = geceTarihi(tarih, "tr");
  const description = deneme
    ? `${gun} gecesi, saat dilimi saat dilimi: dünya radyolarında yerel saatle 00:00'da çalan şarkı. Sydney'den Los Angeles'a, yeni günün ilk dakikası.`
    : `Yılbaşı gecesi, saat dilimi saat dilimi: dünya radyolarında yerel saatle 00:00'da çalan şarkı. Sydney'den Los Angeles'a, yeni yılın ilk dakikası.`;
  return {
    title: deneme ? `Gece yarısı ne çalıyordu? ${gun} | nowby.` : `Gece yarısı ne çalıyordu? ${yilaEk(+yil)} hangi şarkıyla girdik | nowby.`,
    description,
    openGraph: {
      type: "website",
      locale: "tr_TR",
      alternateLocale: ["en_US"],
      images: [{ url: `/gece-yarisi/kart?${deneme ? "tarih=" + tarih : "yil=" + yil}`, ...KART_BOYUT, type: "image/png", alt: deneme ? `Gece yarısı ne çalıyordu? — nowby. ${gun}` : "Gece yarısı ne çalıyordu? — nowby. yılbaşı gecesi" }],
    },
    alternates: { canonical: "/gece-yarisi", languages: { tr: "/gece-yarisi", en: "/en/midnight" } },
    robots: deneme ? { index: false } : undefined,
  };
}

export default async function Sayfa({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const { tarih, simdi, deneme } = istekCoz(q);
  const [veri, { kareler }] = await Promise.all([geceYarisi(tarih, simdi), yilinKareleri()]);
  const sorgu = new URLSearchParams(Object.entries({ tarih: q.tarih, yil: q.yil }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <SayfaSema meta={generateMetadata({ searchParams })} />
      <GeceYarisi ilk={veri} dil="tr" sorgu={sorgu} deneme={deneme} kareler={kareler} />
    </>
  );
}
