import Nabiz from "@/components/Nabiz";
import SayfaSema from "@/components/SayfaSema";

export const metadata = {
  title: "Şu an radyoda — Türkiye'de şu an en çok çalanlar | nowby.",
  description:
    "Şu an Türkiye'deki radyolarda en çok ne çalıyor? Aynı anda birden fazla istasyonda çalan parçalar ve son 24 saatin en çok çalanları — canlı.",
  alternates: { canonical: "/nabiz" },
};

export default function Page() {
  return (
    <>
      <SayfaSema meta={metadata} />
      <Nabiz />
    </>
  );
}
