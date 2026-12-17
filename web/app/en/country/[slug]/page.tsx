import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ULKELER, ULKE_SLUG_EN, ulkeSlug } from "@/lib/ulkeler";
import UlkeSayfasi, { ulkeBaslik } from "@/components/UlkeSayfasi";

// Country hub page (EN) — international long-tail: "germany radio live" etc.
export const revalidate = 1800;

export function generateStaticParams() {
  // Derlemede üretme (DB yükü + 60 sn derleme sınırı); ilk ziyaretle üretilip önbellekte kalır.
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const kod = ULKE_SLUG_EN[slug];
  if (!kod) return { title: "Country not found — nowby." };
  const u = ULKELER[kod];
  const baslik = ulkeBaslik(kod, "en");
  return {
    title: `${baslik} — now playing | nowby.`, // 17 Ara 2026: the web does not play audio
    description: `${baslik}: what's playing right now on hand-picked stations in ${u.en}. Listen in the nowby. app.`,
    alternates: {
      canonical: `/en/country/${slug}`,
      languages: {
        "tr": `/ulke/${ulkeSlug(kod)}`,
        "en": `/en/country/${slug}`,
        "x-default": `/ulke/${ulkeSlug(kod)}`,
      },
    },
    openGraph: { title: `${baslik} — live`, description: `${u.en} radio, live — now playing.`, type: "website" },
  };
}

export default async function CountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const kod = ULKE_SLUG_EN[slug];
  if (!kod) notFound();
  return <UlkeSayfasi kod={kod} dil="en" />;
}
