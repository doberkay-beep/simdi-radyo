import UygulamaKabugu from "@/components/UygulamaKabugu";
import UygulamaKapisi from "@/components/UygulamaKapisi";
import { aktifIstasyonlar } from "@/lib/now";

// İlk boya için izinli radyolar sunucuda; canlı akış istemcide /api/now?uygulama=1 ile sürer.
// 4 Ara 2026: çalar yalnız kurulu uygulama penceresinde (Microsoft Store); tarayıcı sekmesinde
// uygulamaları gösteren kart çıkar (bkz. UygulamaKapisi).
export const revalidate = 30;

export default async function UygulamaSayfasi() {
  const ilk = await aktifIstasyonlar({ uygulama: true, onbellekli: true }).catch(() => []);
  return (
    <UygulamaKapisi>
      <UygulamaKabugu ilkIstasyonlar={ilk} />
    </UygulamaKapisi>
  );
}
