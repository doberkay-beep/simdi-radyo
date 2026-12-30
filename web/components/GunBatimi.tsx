"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { GbVeri, GbYer } from "@/lib/gun-batimi";
import { ULKELER, bayrakEmoji, type UlkeKodu } from "@/lib/ulkeler";

type Dil = "tr" | "en";

const METIN = {
  tr: {
    ust: "her an bir yerde",
    baslik: "Gün batımı radyosu",
    giris:
      "Her an dünyada bir yerde güneş batıyor. Şu an gün batımını yaşayan şehirlerin radyoları ve tam bu dakika çaldıkları şarkı.",
    ozelEtiket: "21 Aralık · yılın en uzun gecesi",
    ozelOnce:
      "Kuzey yarımkürede yılın en uzun gecesi, bir de Berkay Doğan'ın doğum günü. Bu akşam 17:39'da İstanbul'da güneş batarken hereby'nin Açık Hava Edebiyat Müzesi açılıyor.",
    ozelSonra:
      "Kuzey yarımkürede yılın en uzun gecesi, bir de Berkay Doğan'ın doğum günü. Bu akşam 17:39'da İstanbul'da güneş batarken hereby'nin Açık Hava Edebiyat Müzesi açıldı.",
    muzeBag: "Müzeye git →",
    simdiBaslik: "Şu an güneşin battığı yerler",
    batiyor: (dk: number) => (dk > 0 ? `güneş ${dk} dk sonra batıyor` : dk < 0 ? `güneş ${-dk} dk önce battı` : "güneş şimdi batıyor"),
    yerel: "yerel gün batımı",
    bos: "Şu an radyosu olan bir şehirde gün batımı yok. Sıradaki aşağıda.",
    okunamadi: "Radyolar şu an okunamadı; birazdan yine dene.",
    sarkiYok: "şarkı bilgisi yok",
    siradaki: "Sıradaki gün batımları",
    sonra: (dk: number) => (dk < 60 ? `${dk} dk sonra` : `${Math.floor(dk / 60)} sa ${dk % 60} dk sonra`),
    dipnot:
      "Gün batımı, her radyonun saat dilimindeki şehre göre hesaplanır (Türkiye'de İstanbul, Almanya'da Berlin gibi). Gün batımından 25 dakika önce ile 25 dakika sonrası arasındaki şehirler listede. Yalnız yayın izni veren radyolar; şarkıyı göstermek istemeyen radyolarda şarkı yazmaz.",
    deneme: "Deneme saati: şarkılar şu anki yayından.",
    canli: "Şu an radyolarda →",
    canliHref: "/nabiz",
    hepsi: "Hepsini göster",
    obur: "English",
    oburHref: "/en/sunset",
  },
  en: {
    ust: "always somewhere",
    baslik: "Sunset radio",
    giris:
      "At every moment the sun is setting somewhere in the world. The radio stations of the cities watching the sunset right now, and the song each is playing this very minute.",
    ozelEtiket: "21 December · the longest night of the year",
    ozelOnce:
      "The longest night of the year in the northern hemisphere, and Berkay Doğan's birthday. Tonight at 17:39, as the sun sets over Istanbul, hereby's Open-Air Literature Museum opens.",
    ozelSonra:
      "The longest night of the year in the northern hemisphere, and Berkay Doğan's birthday. Tonight at 17:39, as the sun set over Istanbul, hereby's Open-Air Literature Museum opened.",
    muzeBag: "Visit the museum →",
    simdiBaslik: "Where the sun is setting now",
    batiyor: (dk: number) => (dk > 0 ? `sun sets in ${dk} min` : dk < 0 ? `sun set ${-dk} min ago` : "the sun is setting now"),
    yerel: "local sunset",
    bos: "No city with a station is at sunset right now. The next ones are below.",
    okunamadi: "The stations couldn't be read just now; try again shortly.",
    sarkiYok: "no song info",
    siradaki: "Next sunsets",
    sonra: (dk: number) => (dk < 60 ? `in ${dk} min` : `in ${Math.floor(dk / 60)} h ${dk % 60} min`),
    dipnot:
      "Sunset is calculated for the city of each station's time zone (Istanbul for Turkey, Berlin for Germany, and so on). Cities between 25 minutes before and 25 minutes after sunset are listed. Only stations that gave permission; stations that prefer not to show their songs appear without one.",
    deneme: "Test clock: songs are from the current broadcast.",
    canli: "On the radio right now →",
    canliHref: "/nabiz",
    hepsi: "Show all",
    obur: "Türkçe",
    oburHref: "/gun-batimi",
  },
};

function ulkeAdi(u: string, dil: Dil): string {
  const k = (ULKELER as Record<string, { tr: string; en: string }>)[u];
  if (k) return k[dil];
  try {
    return new Intl.DisplayNames([dil], { type: "region" }).of(u.toUpperCase()) ?? u.toUpperCase();
  } catch {
    return u.toUpperCase();
  }
}
const bayrak = (u: string) => (u === "www" ? "" : bayrakEmoji(u as UlkeKodu));

function yerelSaat(iso: string, tz: string) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date(Math.round(Date.parse(iso) / 60000) * 60000)); // en yakın dakika (İstanbul 17:38:47 → 17:39)
}

const KISA = 10; // kalabalık şehirlerde ilk on radyo, gerisi düğmeyle

const dakika = (ms: number) => Math.round(ms / 60000);

function YerAdi({ y, dil }: { y: GbYer; dil: Dil }) {
  return (
    <>
      <span aria-hidden="true">{bayrak(y.ulke)}</span> {y.sehir[dil]}
      <span className="gb-ulke"> · {ulkeAdi(y.ulke, dil)}</span>
    </>
  );
}

export default function GunBatimi({ ilk, dil }: { ilk: GbVeri; dil: Dil }) {
  const m = METIN[dil];
  const [veri, setVeri] = useState(ilk);
  // Sunucu saati kaydırılmışsa (yerel sınama) istemci saati de aynı farkla ilerler.
  const [fark] = useState(() => Date.parse(ilk.simdi) - Date.now());
  const [simdi, setSimdi] = useState(() => Date.parse(ilk.simdi));

  useEffect(() => {
    const t = setInterval(() => setSimdi(Date.now() + fark), 15_000);
    return () => clearInterval(t);
  }, [fark]);

  // Dakikada bir tazele (CDN önbelleği yükü tek isteğe indirir).
  useEffect(() => {
    let iptal = false;
    const sor = async () => {
      try {
        const q = new URLSearchParams();
        if (fark !== 0) q.set("simdi", new Date(Date.now() + fark).toISOString());
        const r = await fetch(`/api/gun-batimi${q.size ? `?${q}` : ""}`);
        if (r.ok && !iptal) setVeri(await r.json());
      } catch { /* sonraki turda */ }
    };
    const t = setInterval(sor, 60_000);
    return () => { iptal = true; clearInterval(t); };
  }, [fark]);

  const [acik, setAcik] = useState<Set<string>>(() => new Set());
  const siradakiler = veri.siradakiler.filter((y) => Date.parse(y.batis) > simdi);
  const ozel = veri.ozelGun;

  return (
    <main className="gy gb" lang={dil}>
      <div className="gy-kap">
        {ozel && (
          <aside className="gb-bant" aria-label={m.ozelEtiket}>
            <p className="gy-etiket">{m.ozelEtiket}</p>
            <p>{simdi < Date.parse(ozel.istanbulBatis) ? m.ozelOnce : m.ozelSonra}</p>
            <p><a href="https://www.berkaydogan.co/hereby/muze" className="nav-link">{m.muzeBag}</a></p>
          </aside>
        )}

        <p className="gy-etiket">
          <Link href="/" className="nav-link">nowby.</Link> · {m.ust} ·{" "}
          <Link href={m.oburHref} className="nav-link" hrefLang={dil === "tr" ? "en" : "tr"}>{m.obur}</Link>
        </p>
        <h1 className="gy-baslik">{m.baslik}</h1>
        <p className="gy-giris">{m.giris}</p>
        {veri.deneme && <p className="gy-kucuk">{m.deneme}</p>}

        <section className="gy-durum" aria-live="polite">
          <p className="gy-etiket"><span className="gy-nokta" aria-hidden="true" />{m.simdiBaslik}</p>
          {veri.okunamadi && <p className="gy-bekle">{m.okunamadi}</p>}
          {!veri.okunamadi && veri.simdikiler.length === 0 && <p className="gy-bekle">{m.bos}</p>}
          {veri.simdikiler.length > 0 && (
            <p className="gy-yerler-buyuk">
              {veri.simdikiler.map((y) => (
                <span key={y.tz}><span aria-hidden="true">{bayrak(y.ulke)}</span> {y.sehir[dil]}</span>
              ))}
            </p>
          )}
        </section>

        <ol className="gy-gruplar">
          {veri.simdikiler.map((y) => (
            <li key={y.tz} className="gy-grup simdi">
              <header className="gy-grup-bas">
                <p className="gy-saat">{yerelSaat(y.batis, y.tz)}</p>
                <div className="gy-grup-yer">
                  <p className="gy-yerler"><YerAdi y={y} dil={dil} /></p>
                  <p className="gy-kucuk">
                    {m.yerel} · {m.batiyor(dakika(Date.parse(y.batis) - simdi))}
                  </p>
                </div>
              </header>
              <ul className="gy-satirlar">
                {(acik.has(y.tz) ? y.radyolar : y.radyolar.slice(0, KISA)).map((r) => (
                  <li key={r.slug} className="gy-satir">
                    <span className="gy-bayrak" aria-hidden="true">{bayrak(y.ulke)}</span>
                    <span className="gy-sarki">
                      {r.title ? (
                        <>
                          <b>{r.title}</b>
                          {r.artist && <span className="gy-sanatci">{r.artist}</span>}
                        </>
                      ) : (
                        <span className="gy-sanatci gb-yok">{m.sarkiYok}</span>
                      )}
                    </span>
                    <Link prefetch={false} href={`/radyo/${r.slug}`} className="gy-radyo">{r.ad}</Link>
                  </li>
                ))}
              </ul>
              {y.radyolar.length > KISA && !acik.has(y.tz) && (
                <button type="button" className="gb-hepsi" onClick={() => setAcik((a) => new Set(a).add(y.tz))}>{m.hepsi}</button>
              )}
            </li>
          ))}
        </ol>

        {siradakiler.length > 0 && (
          <section className="gb-sira">
            <h2 className="gy-etiket">{m.siradaki}</h2>
            <ol className="gb-cizelge">
              {siradakiler.map((y) => (
                <li key={y.tz} className="gb-cizelge-satir">
                  <span className="gb-sonra">{m.sonra(dakika(Date.parse(y.batis) - simdi))}</span>
                  <span className="gb-yer"><YerAdi y={y} dil={dil} /></span>
                  <span className="gb-yerel">{yerelSaat(y.batis, y.tz)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="gy-dipnot">{m.dipnot}</p>
        <p className="gy-etiket gy-son">
          <Link href={m.canliHref} className="nav-link">{m.canli}</Link>
        </p>
      </div>
    </main>
  );
}
