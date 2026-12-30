import type { Metadata } from "next";
import { redirect } from "next/navigation";
import RadyoEkleSayfa from "@/components/RadyoEkleSayfa";
import { dilSunucu } from "@/lib/dil-sunucu";
import SayfaSema from "@/components/SayfaSema";

export const metadata: Metadata = {
  title: "Radyo ekle: radyonu nowby.'a ekle",
  description: "Radyonuz mu var? nowby.'a ekleyin. Ücretsiz, reklamsız; dinleyici doğrudan sizin yayınınıza bağlanır.",
  alternates: { canonical: "/radyonu-ekle", languages: { tr: "/radyonu-ekle", en: "/en/add-your-radio-station" } },
};

// Tarayıcısı Türkçe olmayan İngilizce sayfaya gider; "Türkçe" bağlantısı (?dil=tr) burada kalır.
export default async function RadyonuEkle({ searchParams }: { searchParams: Promise<{ dil?: string }> }) {
  if ((await searchParams).dil !== "tr" && (await dilSunucu()) === "en") redirect("/en/add-your-radio-station");
  return (
    <>
      <SayfaSema meta={metadata} />
      <RadyoEkleSayfa />
    </>
  );
}
