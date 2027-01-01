import CanliHarita from "@/components/CanliHarita";
import SayfaSema from "@/components/SayfaSema";

export const metadata = {
  title: "Canlı Harita — dünyada şu an çalan radyolar | nowby.",
  description:
    "Dünya bir gece göğü, her radyo bir ışık: şu an ne çalıyorsa haritada, şarkı değiştiği an haritada parlıyor. Tam ekran yap, arkaya bırak.",
  alternates: { canonical: "/harita" },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ embed?: string }> }) {
  const p = await searchParams;
  return (
    <>
      <SayfaSema meta={metadata} />
      <CanliHarita embed={p.embed === "1"} />
    </>
  );
}
