"use client";

import { usePathname } from "next/navigation";

// Boğaz göğü: sayfanın üstündeki gradyan şerit. Bu öğe varsa app/bogaz.css devreye girer
// (html:root:has(.bogaz-gok)). Gömme kutuları (/embed) başkalarının sitesinde, /uygulama Windows
// uygulamasının içinde görünür; ikisinde de yok, eski görünümleri aynen kalır.
export default function BogazGok() {
  const yol = usePathname();
  if (yol?.startsWith("/embed") || yol?.startsWith("/uygulama")) return null;
  return <div className="bogaz-gok" aria-hidden />;
}
