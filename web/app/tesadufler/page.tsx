import type { Metadata } from "next";
import { DunyaListesi } from "@/components/AyniAnda";
import SenkronListesi from "@/components/SenkronListesi";
import { dunyaAnlari } from "@/lib/dunyaAnlari";
import { senkronDefteri, senkronRekoru } from "@/lib/senkron";
import SayfaSema from "@/components/SayfaSema";

// Tesadüfler (16 Ara 2026, Berkay): eski "Aynı Anda" (kıtalar arası) ile "Senkron Defteri" (Türkiye içi)
// tek sayfada. /ayni-anda ve /senkron buraya 308 ile gelir (next.config). Tek tek senkron anları /senkron/[id]'de kalır.
export const revalidate = 120;

export const metadata: Metadata = {
  title: "Tesadüfler — aynı şarkı, aynı anda, birbirinden habersiz radyolarda | nowby.",
  description:
    "Radyolar birbirini duymaz. Ama bazen aynı şarkı, aynı dakikalarda, birbirinden habersiz radyolarda çalar: Türkiye'de ve farklı kıtalarda. nowby o anları kaydediyor.",
  alternates: { canonical: "/tesadufler", languages: { tr: "/tesadufler", en: "/en/same-time" } },
};

export default async function Sayfa() {
  const [anlar, defter, rekor] = await Promise.all([dunyaAnlari(60), senkronDefteri(40), senkronRekoru()]);
  return (
    <main className="mx-auto max-w-2xl px-5 py-10" lang="tr">
      <SayfaSema meta={metadata} tur="CollectionPage" />
      <h1 className="brand text-4xl font-bold leading-tight">Tesadüfler</h1>
      <p className="epigraf mt-3 text-base">
        Radyolar birbirini duymaz. Her biri kendi listesini, kendi saatini çalar. Ama bazen aynı şarkı,
        aynı dakikalarda, birbirinden habersiz radyolarda çalar. Kimse anlaşmamıştır; bir liste de, bir
        algoritma da değil. O anlar burada kayıtlı.
      </p>

      <section id="turkiye" className="mt-12 scroll-mt-6">
        <h2 className="brand text-2xl font-bold">Türkiye&apos;de</h2>
        <p className="epigraf mt-1 text-[15px]">aynı şarkı, aynı dakika içinde, iki ayrı radyoda.</p>
        <SenkronListesi defter={defter} rekor={rekor} />
      </section>

      <section id="dunya" className="mt-14 scroll-mt-6">
        <h2 className="brand text-2xl font-bold">Dünyada</h2>
        <p className="epigraf mt-1 text-[15px]">aynı şarkı, birkaç dakika içinde, farklı kıtalarda.</p>
        <DunyaListesi anlar={anlar} dil="tr" />
      </section>
    </main>
  );
}
