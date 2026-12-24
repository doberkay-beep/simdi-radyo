import Link from "next/link";
import type { RgVeri } from "@/lib/radyo-gunu";
import type { GySatir } from "@/lib/gece-yarisi";
import { ULKELER, bayrakEmoji, type UlkeKodu } from "@/lib/ulkeler";
import { APP_STORE, PLAY_STORE } from "@/lib/magaza";

type Dil = "tr" | "en";

const M = {
  tr: {
    ust: "13 Şubat Dünya Radyo Günü", b1: "Aynı dakikada", b2: "dünya ne dinliyor?",
    giris: "Dünya Radyo Günü 13.02'de. Biz de o gün saat 13.02'ye bakıyoruz: aynı dakikada Los Angeles uyanıyor, İstanbul akşama hazırlanıyor, Sydney'de gece yarısı geçiyor. Radyolar o an ne çalıyorsa burada.",
    kalan: (n: number) => (n === 0 ? "Bugün" : `${n} gün kaldı`),
    tarih: (y: number) => `13 Şubat ${y}, İstanbul'da 16.02 (evrensel saatle 13.02)`,
    prova: (g: string) => `O güne kadar her gün prova: ${g}, evrensel saatle 13.02`, kayit: (g: string) => `${g}, evrensel saatle 13.02`,
    ertesi: "ertesi gün", dahasi: "Bu saatteki öteki radyolar", yok: "Arşiv şu an okunamadı. Birazdan yine dene.",
    s1: "Dünya Radyo Günü ne zaman?",
    c1: "Her yıl 13 Şubat'ta. UNESCO günü 2011'de ilan etti; tarih, Birleşmiş Milletler Radyosu'nun 1946'da kurulduğu gün.",
    s2: "Peki 6 Mayıs?",
    c2: "6 Mayıs Türkiye'nin radyo günü: düzenli yayın 6 Mayıs 1927'de İstanbul'da, Sirkeci'deki Büyük Postane'de başladı. 6 Mayıs 2027'de yüz yaşına giriyor.",
    dip: "Şarkılar radyoların kendi yayın bilgisinden. O dakikada çalan şarkı; bilgi yoksa sonraki üç dakikada başlayan ilk şarkı. Şarkısını göstermek istemeyen radyolar ve o an konuşma yayını yapanlar listede yok.",
    uyg: "Canlı dinlemek için nowby.", canli: "Şu an radyolarda →", obur: "English", oburHref: "/en/world-radio-day", ayar: "tr-TR",
  },
  en: {
    ust: "World Radio Day, 13 February", b1: "One minute", b2: "of world radio",
    giris: "World Radio Day falls on 13.02, so we look at 13:02. In that same minute Los Angeles is waking up, Istanbul is getting ready for the evening, and in Sydney it is just past midnight. Here is what the radio was playing.",
    kalan: (n: number) => (n === 0 ? "Today" : n === 1 ? "1 day to go" : `${n} days to go`),
    tarih: (y: number) => `13 February ${y}, 13:02 UTC (16:02 in Istanbul)`,
    prova: (g: string) => `Until then, a daily rehearsal: ${g}, 13:02 UTC`, kayit: (g: string) => `${g}, 13:02 UTC`,
    ertesi: "the next day", dahasi: "More stations at this hour", yok: "The archive couldn't be read just now. Try again shortly.",
    s1: "When is World Radio Day?",
    c1: "Every year on 13 February. UNESCO proclaimed it in 2011; the date marks the founding of United Nations Radio in 1946.",
    s2: "A second date, in Türkiye",
    c2: "Regular radio broadcasting in Türkiye began on 6 May 1927, at the Grand Post Office in Sirkeci, Istanbul. It turns one hundred on 6 May 2027.",
    dip: "Songs come from the stations' own broadcast data: the song on air at that minute or, if there was none, the first one that started in the next three minutes. Stations that prefer not to show their songs, and those that were talking, are left out.",
    uyg: "Listen live with nowby.", canli: "On the radio right now →", obur: "Türkçe", oburHref: "/dunya-radyo-gunu", ayar: "en-GB",
  },
};

const ulkeAdi = (u: string, dil: Dil) =>
  (ULKELER as Record<string, { tr: string; en: string }>)[u]?.[dil] ?? new Intl.DisplayNames([dil], { type: "region" }).of(u.toUpperCase()) ?? u;

function Satirlar({ s, dil }: { s: GySatir[]; dil: Dil }) {
  return (
    <ul className="gy-satirlar">
      {s.map((x) => (
        <li key={x.slug} className="gy-satir">
          <span className="gy-bayrak" role="img" aria-label={ulkeAdi(x.ulke, dil)}>{bayrakEmoji(x.ulke as UlkeKodu)}</span>
          <span className="gy-sarki"><b>{x.title}</b><span className="gy-sanatci">{x.artist}</span></span>
          <Link href={`/radyo/${x.slug}`} prefetch={false} className="gy-radyo">{x.ad}</Link>
        </li>
      ))}
    </ul>
  );
}

export default function RadyoGunu({ v, dil }: { v: RgVeri; dil: Dil }) {
  const m = M[dil];
  const gun = new Intl.DateTimeFormat(m.ayar, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${v.gun}T12:00:00Z`));
  return (
    <main className="gy" lang={dil}>
      <div className="gy-kap">
        <p className="gy-etiket"><Link href="/" className="nav-link">nowby.</Link> · {m.ust}</p>
        <h1 className="gy-baslik">{m.b1} <i>{m.b2}</i></h1>
        <p className="gy-giris">{m.giris}</p>

        <section className="gy-durum">
          {v.prova && <p className="gy-sayac">{m.kalan(v.kalanGun)}</p>}
          <p className="gy-kucuk">{m.tarih(v.yil)}</p>
        </section>

        <p className="gy-ozet" style={{ marginTop: 32 }}>{v.prova ? m.prova(gun) : m.kayit(gun)}</p>
        {!v.gruplar && <p className="gy-bekle">{m.yok}</p>}
        <ol className="gy-gruplar">
          {v.gruplar?.map((g) => {
            const ulke = new Map<string, string[]>();
            for (const y of g.yerler) { const [u, s] = y.split("|"); ulke.set(u, [...(ulke.get(u) ?? []), ...(s ? [s] : [])]); }
            return (
              <li key={`${g.saat}${g.ertesi}`} className="gy-grup">
                <header className="gy-grup-bas">
                  <p className="gy-saat">{dil === "en" ? g.saat.replace(".", ":") : g.saat}</p>
                  <div className="gy-grup-yer">
                    <p className="gy-yerler">{[...ulke].map(([u, s]) => ulkeAdi(u, dil) + (s.length ? ` (${s.join(", ")})` : "")).join(", ")}</p>
                    {g.ertesi && <p className="gy-kucuk">{m.ertesi}</p>}
                  </div>
                </header>
                <Satirlar s={g.satirlar} dil={dil} />
                {g.kalan.length > 0 && (
                  <details className="rg-dahasi"><summary>{m.dahasi}</summary><Satirlar s={g.kalan} dil={dil} /></details>
                )}
              </li>
            );
          })}
        </ol>

        <section className="rg-soru"><h2>{m.s1}</h2><p>{m.c1}</p><h2>{m.s2}</h2><p>{m.c2}</p></section>
        <p className="gy-giris">{m.uyg} <a href={APP_STORE} className="rg-bag">App Store</a> · <a href={PLAY_STORE} className="rg-bag">Google Play</a></p>
        <p className="gy-dipnot">{m.dip}</p>
        <p className="gy-etiket gy-son"><Link href="/nabiz" className="nav-link">{m.canli}</Link> · <Link href={m.oburHref} className="nav-link" hrefLang={dil === "tr" ? "en" : "tr"}>{m.obur}</Link></p>
      </div>
    </main>
  );
}
