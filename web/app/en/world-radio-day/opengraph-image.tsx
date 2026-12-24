import { radyoGunuKart } from "@/components/RadyoGunuKart";

export const alt = "World Radio Day, 13.02: one minute of world radio. nowby.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return radyoGunuKart("en");
}
