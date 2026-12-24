import { radyoGunuKart } from "@/components/RadyoGunuKart";

export const alt = "Dünya Radyo Günü, 13.02: aynı dakikada dünya ne dinliyor? nowby.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return radyoGunuKart("tr");
}
