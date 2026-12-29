import FrekansFali from "@/components/FrekansFali";
import SayfaSema from "@/components/SayfaSema";

export const metadata = {
  title: "Bugün ne dinlesem? Ruh hâline göre radyo | nowby.",
  description:
    "Bu gece nasılsın? Söyle; sana yayımlanmış bir dize ve bir radyo frekansı düşsün. Kartını al, falını paylaş — nowby'nin frekans falı.",
  alternates: { canonical: "/fal" },
};

export default function Page() {
  return (
    <>
      <SayfaSema meta={metadata} />
      <FrekansFali />
    </>
  );
}
