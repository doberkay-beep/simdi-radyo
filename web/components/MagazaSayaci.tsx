"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

// 23 Ara 2026: mağaza düğmelerine kaç kez basıldığını sayar. Tek dinleyici sitedeki bütün mağaza bağlantılarını görür.
// Yalnız iki bilgi gider: hangi mağaza, sayfanın neresinden. Hangi sayfada olduğunu Vercel zaten yolla kaydeder.
// Çerez yok, kimlik yok. Sayılan dokunuştur, indirme değil.
const MAGAZA: Record<string, string> = {
  "apps.apple.com": "App Store",
  "play.google.com": "Google Play",
  "apps.microsoft.com": "Microsoft Store",
};

export default function MagazaSayaci() {
  useEffect(() => {
    const bas = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      const magaza = a && MAGAZA[a.hostname];
      if (!a || !magaza) return;
      const yer = a.closest<HTMLElement>("[data-yer]")?.dataset.yer ?? (a.closest("footer") ? "altbilgi" : "sayfa");
      track("magaza_tikla", { magaza, yer });
    };
    document.addEventListener("click", bas, true);
    document.addEventListener("auxclick", bas, true);
    return () => {
      document.removeEventListener("click", bas, true);
      document.removeEventListener("auxclick", bas, true);
    };
  }, []);
  return null;
}
