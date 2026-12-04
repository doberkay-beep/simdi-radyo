"use client";

// 4 Ara 2026: /uygulama iki iş görüyor. Microsoft Store uygulaması bu adresi kurulu pencere olarak açar
// (manifest display: standalone) ve orada çalar aynen kalır. Sıradan bir tarayıcı sekmesinde
// (display-mode: browser) ise radyo çalınmaz; yerine uygulamaları gösteren kart gelir.
// Karar verilene kadar hiçbir şey çizilmez; tarayıcı display-mode'u bilmiyorsa çalar gösterilir
// (Store uygulamasını bozma riskine girmemek için).

import { useEffect, useState, type ReactNode } from "react";
import { UygulamadaDinleKart } from "./UygulamadaDinle";

export default function UygulamaKapisi({ children }: { children: ReactNode }) {
  const [mod, setMod] = useState<"?" | "kabuk" | "kart">("?");
  useEffect(() => {
    let tarayici = false;
    try {
      tarayici = typeof window.matchMedia === "function" && window.matchMedia("(display-mode: browser)").matches;
    } catch {
      tarayici = false;
    }
    setMod(tarayici ? "kart" : "kabuk");
  }, []);
  if (mod === "?") return null;
  if (mod === "kart") return <UygulamadaDinleKart />;
  return <>{children}</>;
}
