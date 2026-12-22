"use client";

import { usePathname } from "next/navigation";
import { preload } from "react-dom";

// İlk ekranda görünen yazılar önden istenir ki başlık sonradan yer değiştirmesin.
const ONDEN = ["libre-caslon-display-latin", "libre-caslon-display-latin-ext", "libre-franklin-latin", "libre-franklin-latin-ext", "bodoni-moda-ad-latin"];

// Boğaz göğü: sayfanın üstündeki gradyan şerit. Bu öğe varsa app/bogaz.css devreye girer
// (html:root:has(.bogaz-gok)). Gömme kutuları (/embed) başkalarının sitesinde, /uygulama Windows
// uygulamasının içinde görünür; ikisinde de yok, eski görünümleri aynen kalır.
export default function BogazGok() {
  const yol = usePathname();
  if (yol?.startsWith("/embed") || yol?.startsWith("/uygulama")) return null;
  for (const y of ONDEN) preload(`/yazi/${y}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return <div className="bogaz-gok" aria-hidden />;
}
