"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { parcaAdi } from "@/lib/cop";
import { suAnSarkisi, yilsiz } from "@/lib/su-an";

// Ana sayfa açılışında "Radyoda şu an ne çalıyor?" sorusunun cevabı: beş ülkeden beş radyo.
// İlk hâli sunucudan gelir; sekme görünürken 30 sn'de bir /api/now ile tazelenir (CDN önbellekli, veritabanına yük yok).
export type SuAnSatir = { slug: string; radyo: string; ulke: string; ulkeEn: string; sanatci: string; sarki: string };
type Ham = { slug: string; nowPlaying: { artist: string | null; title: string | null } | null };

export default function SuAn({ ilk, en }: { ilk: SuAnSatir[]; en: boolean }) {
  const [satirlar, setSatirlar] = useState(ilk);
  const adres = `/api/now?uygulama=1&s=${ilk.map((s) => s.slug).join(",")}`;

  useEffect(() => {
    if (!ilk.length) return;
    let iptal = false;
    async function tazele() {
      if (document.hidden) return;
      try {
        const r = await fetch(adres);
        if (!r.ok) return;
        const { stations } = (await r.json()) as { stations: Ham[] };
        const yeni = new Map(stations.map((s) => [s.slug, s.nowPlaying]));
        if (iptal) return;
        // Şarkı bilgisi o an yoksa (haber, anons) satır düşer; eski şarkı "şu an" diye gösterilmez.
        setSatirlar(ilk.flatMap((s) => {
          const c = yeni.get(s.slug);
          return suAnSarkisi(s.radyo, c) ? [{ ...s, sanatci: c.artist, sarki: yilsiz(parcaAdi(c.title)) }] : [];
        }));
      } catch { /* bağlantı yok: son görülen kalır */ }
    }
    tazele();
    const z = setInterval(tazele, 30_000);
    document.addEventListener("visibilitychange", tazele);
    return () => { iptal = true; clearInterval(z); document.removeEventListener("visibilitychange", tazele); };
  }, [adres, ilk]);

  if (!satirlar.length) return null;
  return (
    <div className="vt-suan">
      <p className="vt-suan-ad"><i aria-hidden />{en ? "Playing now" : "Şu an çalıyor"}</p>
      <ul>
        {satirlar.map((s) => (
          <li key={s.slug}>
            <Link href={`/radyo/${s.slug}`} prefetch={false}>
              <span className="sarki">{s.sarki}</span>
              <span className="kim">{s.sanatci}</span>
              <span className="yer">{s.radyo}, {en ? s.ulkeEn : s.ulke}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
