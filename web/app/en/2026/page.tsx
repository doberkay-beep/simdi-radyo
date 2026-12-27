import type { Metadata } from "next";
import Link from "next/link";
import veri from "@/lib/yil-2026.json";
import { Ilk10, Kisa, type Parca } from "../../2026/parcalar";
import s from "../../2026/yil.module.css";

// English twin of /2026; same frozen data (lib/yil-2026.json). World list first.
const SON = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${veri.son}T12:00:00Z`));
const BASLIK = "Most Played Songs on Radio 2026 | nowby.";
const ACIKLAMA =
  "The most played songs on radio in the last months of 2026: the world top 10, Turkey's top 10, the songs heard in the most countries. Counted from live broadcasts.";

export const metadata: Metadata = {
  title: BASLIK,
  description: ACIKLAMA,
  alternates: { canonical: "/en/2026", languages: { tr: "/2026", en: "/en/2026" } },
  openGraph: { title: BASLIK, description: ACIKLAMA, type: "article", locale: "en_US", url: "/en/2026" },
};

const en = (l: Parca[]) => l.map((p) => ({ ...p, sanatci: p.sanatci.replace(" ve ", " and ") }));

export default function Year2026() {
  return (
    <main className={s.sayfa} lang="en">
      <header className={s.giris}>
        <p className={s.donem}>1 October – {SON} 2026</p>
        <h1 className={s.h1}>The most played songs on radio, 2026</h1>
        <p className={s.metin}>
          We listened to the radio day and night and wrote down every song. Millions of plays later, this is what we found.
        </p>
      </header>

      <div className={s.ikili}>
        <Ilk10 id="world" baslik="World top 10" liste={en(veri.dunya)} />
        <Ilk10 id="turkey" baslik="Turkey’s top 10" liste={en(veri.turkiye)} />
      </div>

      <section className={s.bolum}>
        <h2 className={s.h2}>The songs heard in the most countries are not new</h2>
        <p className={s.metin}>Counting oldies stations too, here are six of the songs heard on radio in the most countries. All of them are from the 80s. Leave the oldies stations out and today’s songs take over.</p>
        <Kisa liste={veri.ulkeler} />
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>On the road, heading home</h2>
        <p className={s.metin}>
          On 29 November, the end-of-year songs reached twice as many stations in a single day. By the second week of December, the
          most played song on the world stations we follow was Chris Rea’s “Driving Home for Christmas”.
        </p>
        <p className={s.metin}>
          We lost Rea on 22 December 2025. One year on, the song playing most as the year ends is his.
        </p>
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>In Turkey, one song held the top</h2>
        <p className={s.metin}>
          Hadise’s “Ara Beni” (“Call Me”) was the most played song of the day, or tied for it, on {veri.birinciGun} of {veri.gunSayisi} days. It
          has not lost a single week since the start of November.
        </p>
        <p className={s.metin}>
          The most played artist was Sezen Aksu. She has no song in the top 10, yet no other artist was heard on so many stations
          on so many days in Turkey.
        </p>
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>After midnight</h2>
        <p className={s.metin}>
          Some songs wait for the night. On Turkish radio, more than half of all plays of these three came between midnight and five in
          the morning. The average for all songs is one in five.
        </p>
        <Kisa liste={veri.gece} />
      </section>

      <section className={s.yontem}>
        <h2>How we counted</h2>
        <ul>
          <li>Continuous recording began on 1 October 2026, so this list covers the last months of the year, not all of it.</li>
          <li>We look at how many stations played a song, and on how many different days. One channel looping a song all day cannot change the list.</li>
          <li>It covers only the stations nowby. follows that report what they are playing. It is not a count of all radio.</li>
          <li>Announcements and programme idents were removed.</li>
          <li>Journalists are welcome to use it with credit: nowby.co</li>
        </ul>
        <p className={s.baglar}>
          <Link href="/en/chart">Today’s chart</Link>
          <Link href="/en/midnight">What was playing at midnight?</Link>
          <Link href="/2026" lang="tr" hrefLang="tr">Türkçe</Link>
        </p>
      </section>
    </main>
  );
}
