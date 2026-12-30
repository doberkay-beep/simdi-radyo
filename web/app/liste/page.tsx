import type { Metadata } from "next";
import Liste from "@/components/Liste";
import { ULKELER, doluUlkeler, type UlkeKodu } from "@/lib/ulkeler";
import SayfaSema from "@/components/SayfaSema";

// Başlık ve açıklama seçili ülkeye göre (/liste?ulke=jp); parametresiz sayfa Türkiye ve dünya için genel başlığı taşır.
const DOLU = doluUlkeler();

export async function generateMetadata({ searchParams }: PageProps<"/liste">): Promise<Metadata> {
  const u = (await searchParams).ulke;
  const k = typeof u === "string" ? u.toLowerCase() : "";

  if (k === "hepsi") {
    return {
      title: "nowby. Listesi — Dünyanın radyolarında en çok çalanlar",
      description: "Dünya radyolarının canlı yayın arşivinden sayım: bugün ve bu hafta dünyada en çok çalan şarkılar.",
      alternates: { canonical: "/liste?ulke=hepsi", languages: { tr: "/liste?ulke=hepsi", en: "/en/chart" } },
    };
  }
  if (k && k !== "tr" && (DOLU as string[]).includes(k)) {
    const ad = ULKELER[k as UlkeKodu].tr;
    return {
      title: `nowby. Listesi — ${ad} radyolarında en çok çalanlar`,
      description: `${ad} radyolarında gerçekte en çok çalan şarkılar: canlı yayın arşivinden saat saat sayım.`,
      alternates: { canonical: `/liste?ulke=${k}`, languages: { tr: `/liste?ulke=${k}`, en: `/en/chart?ulke=${k}` } },
    };
  }
  return {
    title: "nowby. Listesi — Türkiye'nin ve dünyanın radyolarında en çok çalanlar",
    description: "Radyolarda gerçekte en çok çalan şarkılar: Türkiye ve dünya radyolarının canlı yayın arşivinden saat saat sayım. Ülke seç, sanatçını ara: bu hafta kaç kez çaldı?",
    alternates: { canonical: "/liste", languages: { tr: "/liste", en: "/en/chart?ulke=tr" } },
  };
}

export default function Page({ searchParams }: PageProps<"/liste">) {
  return (
    <>
      <SayfaSema meta={generateMetadata({ searchParams } as PageProps<"/liste">)} tur="CollectionPage" />
      <Liste />
    </>
  );
}
