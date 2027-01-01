"use client";

import { useEffect, useState } from "react";

/** İngilizce sayfada kayıt saati: ziyaretçinin kendi saatiyle ("1 Jan, 09:20"). Türkçe sayfa Türkiye saatini sunucuda yazar. */
export default function KayitSaati({ iso }: { iso: string }) {
  const [v, setV] = useState("");
  useEffect(() => {
    setV(new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)));
  }, [iso]);
  return <time dateTime={iso}>{v || "\u00a0"}</time>;
}
