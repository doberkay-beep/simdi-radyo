import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ULKELER, ULKE_SLUG, ulkeSlugEn } from "@/lib/ulkeler";
import UlkeSayfasi, { ulkeBaslik } from "@/components/UlkeSayfasi";

// Ülke merkez sayfası (TR) — "Almanya radyoları canlı" gibi aramalar + atlas gezgini.
export const revalidate = 1800;

export function generateStaticParams() {
  // Derlemede üretme (DB yükü + 60 sn derleme sınırı); ilk ziyaretle üretilip önbellekte kalır.
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const kod = ULKE_SLUG[slug];
  if (!kod) return { title: "Ülke bulunamadı — nowby." };
  const u = ULKELER[kod];
  const baslik = ulkeBaslik(kod, "tr");
  return {
    title: `${baslik} — şu an ne çalıyor | nowby.`, // 17 Ara 2026: web ses çalmaz
    description: `${baslik}: seçme istasyonlarda şu an çalan şarkılar. Dinlemek için nowby. uygulaması.`,
    alternates: {
      canonical: `/ulke/${slug}`,
      languages: {
        "tr": `/ulke/${slug}`,
        "en": `/en/country/${ulkeSlugEn(kod)}`,
        "x-default": `/ulke/${slug}`,
      },
    },
    openGraph: { title: `${baslik} — canlı`, description: `${u.en} radio, live — now playing.`, type: "website" },
  };
}

export default async function UlkePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const kod = ULKE_SLUG[slug];
  if (!kod) notFound();
  return <UlkeSayfasi kod={kod} dil="tr" />;
}
