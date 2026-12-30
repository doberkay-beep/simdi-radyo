"use client";

// Ana sayfa vitrini — 19 Kas 2026 (Berkay onayı). nowby. artık beş Apple platformunda;
// 20 Kas: Windows Microsoft Store'da; Android yolda. Bütün radyoların canlı listesi gizli /canli adresinde çalışır.
// Uygulamalar yalnız yazılı izinli radyoları gösterir.
// 4 Ara 2026: web'de radyo çalınmaz (web çalar bölümü ve "Web'de dinle" kalktı); dinlemek uygulamada.
// Ünlem yok; 16 Ara 2026: Android Google Play'de, bağlantı verilir.

import Link from "next/link";
import { BolumMenusu } from "@/components/SiteUst";
import { dilYaz, useDil } from "@/lib/i18n";
import DilToggle from "@/components/DilToggle";
import ThemeToggle from "@/components/ThemeToggle";
import SuAn, { type SuAnSatir } from "@/components/SuAn";

const APP_STORE = "https://apps.apple.com/app/id6825787056";
const MS_STORE = "https://apps.microsoft.com/detail/9PFGNB14G620";
const PLAY_STORE = "https://play.google.com/store/apps/details?id=co.nowby.app";
const IZIN_MAIL = "mailto:hello@berkaydogan.co?subject=nowby.%20izin";
const KALDIR_MAIL = "mailto:hello@berkaydogan.co?subject=nowby.%20kald%C4%B1rma%20iste%C4%9Fi";

type Durum = "var" | "yakin";
type Cihaz = { ad: string; tr: string; en: string; durum: Durum; trD: string; enD: string; href?: string; ikon: React.ReactNode; burada?: boolean };

const ikon = (d: React.ReactNode) => (
  <svg viewBox="0 0 32 32" aria-hidden>
    {d}
  </svg>
);

const CIHAZLAR: Cihaz[] = [
  { ad: "iPhone", tr: "Canlı liste, widget, Sürüş modu, alarm.", en: "Live list, widget, driving mode, alarm.", durum: "var", trD: "App Store'da", enD: "On the App Store", href: APP_STORE,
    ikon: ikon(<><rect x="9" y="3" width="14" height="26" rx="3" /><line x1="14" y1="25.5" x2="18" y2="25.5" /></>) },
  { ad: "iPad", tr: "Kenar çubuğu ve şarkı kartlarıyla geniş düzen.", en: "A wide layout with a sidebar and song cards.", durum: "var", trD: "App Store'da", enD: "On the App Store", href: APP_STORE,
    ikon: ikon(<><rect x="5" y="3" width="22" height="26" rx="2.5" /><circle cx="16" cy="26" r=".8" /></>) },
  { ad: "Mac", tr: "Çalışırken yanında; altta boydan boya çalar.", en: "Beside your work, with a full-width player.", durum: "var", trD: "App Store'da", enD: "On the App Store", href: APP_STORE,
    ikon: ikon(<><rect x="5" y="6" width="22" height="15" rx="1.5" /><path d="M2 24h28l-2 2.5H4z" /></>) },
  { ad: "Apple TV", tr: "Salonun radyosu; şarkı kartları büyük ekranda.", en: "The living-room radio, song cards on the big screen.", durum: "var", trD: "App Store'da", enD: "On the App Store", href: APP_STORE,
    ikon: ikon(<><rect x="3" y="6" width="26" height="16" rx="1.5" /><line x1="11" y1="26" x2="21" y2="26" /></>) },
  { ad: "Apple Watch", tr: "Bileğinde radyo; kadranda günün 1 numarası.", en: "Radio on your wrist; today's number one on the face.", durum: "var", trD: "iPhone ile gelir", enD: "Comes with iPhone", href: APP_STORE,
    ikon: ikon(<><rect x="9" y="8" width="14" height="16" rx="4" /><path d="M12 8l1-5h6l1 5M12 24l1 5h6l1-5" /></>) },
  { ad: "Windows", tr: "Microsoft Store'dan, bilgisayarına kurulan nowby.", en: "nowby. for your PC, from the Microsoft Store.", durum: "var", trD: "Microsoft Store'da", enD: "On the Microsoft Store", href: MS_STORE,
    ikon: ikon(<path d="M4 7l10-1.5v10H4zM16 5.2L28 3.5v12H16zM4 17.5h10v9.8L4 26zM16 17.5h12v11L16 26.8z" />) },
  { ad: "Android", tr: "Telefon, tablet ve Android TV için.", en: "For phones, tablets and Android TV.", durum: "var", trD: "Google Play'de", enD: "On Google Play", href: PLAY_STORE,
    ikon: ikon(<><rect x="8" y="9" width="16" height="17" rx="2" /><path d="M11 9a5 5 0 0 1 10 0M12 4l2 3M20 4l-2 3" /></>) },
  { ad: "CarPlay", tr: "Arabada: şimdi çalanlar ve favorilerin; dokun, dinle.", en: "In the car: what's playing now and your favorites; tap and listen.", durum: "var", trD: "App Store'da", enD: "On the App Store", href: APP_STORE,
    ikon: ikon(<><path d="M5 20l2.5-7.5A3 3 0 0 1 10.3 10.5h11.4a3 3 0 0 1 2.8 2l2.5 7.5" /><rect x="3" y="20" width="26" height="6" rx="2" /><circle cx="9" cy="23" r="1.2" /><circle cx="23" cy="23" r="1.2" /></>) },
];

const OZELLIKLER = [
  { tr: ["Sürüş modu", "Arabada dev düğmeler; ekran kapanmaz, tek dokunuşla radyo değişir."], en: ["Driving mode", "Big buttons in the car; the screen stays on, one tap changes the station."], yer: "iPhone" },
  { tr: ["Radyo alarmı", "Sabah sevdiğin radyoyla uyan; ses yavaş yavaş açılır."], en: ["Radio alarm", "Wake up to your station; the volume rises slowly."], yer: "iPhone · iPad" },
  { tr: ["Av Defteri", "Radyoda yakaladığın şarkıları topla, sanatçıları izle."], en: ["Catch log", "Collect the songs you catch on the radio and follow artists."], yer: "iPhone · iPad · Mac" },
  { tr: ["Frekansım", "Bu ay ne dinledin? Ay sonunda sana özel bir karne."], en: ["My frequency", "What did you listen to this month? A report card just for you."], yer: "iPhone · iPad · Mac" },
  { tr: ["Birlikte dinle", "Bir oda aç, arkadaşına gönder; aynı radyoyu aynı anda dinleyin."], en: ["Listen together", "Open a room, send it to a friend, hear the same station at the same moment."], yer: "iPhone · iPad · Mac" },
  { tr: ["Bileğinde, kadranında", "Apple Watch'ta radyo, kadranda günün 1 numarası; ana ekranda widget."], en: ["On your wrist", "Radio on Apple Watch, today's number one on the face, a widget on the home screen."], yer: "Apple Watch · widget" },
  { tr: ["Widget ve Canlı Etkinlik", "Favori radyolarında ne çalıyor, uygulamayı açmadan gör ve dinle; çalan şarkı kilit ekranında ve Dinamik Ada'da."], en: ["Widgets and Live Activity", "See what's playing on your favourite stations and listen without opening the app; the song on your Lock Screen and in the Dynamic Island."], yer: "iPhone" },
  { tr: ["Bugün nasılsın?", "Sakin, enerjik, hüzünlü, odak ya da neşeli: ruh haline uyan, şu an çalan radyolar."], en: ["How are you today?", "Calm, energetic, melancholic, focus or cheerful: stations playing right now that fit your mood."], yer: "iPhone" },
  { tr: ["Siri ile", "\"nowby'da Radyo Eksen'i aç\", \"nowby'da ne çalıyor?\", \"nowby'da şarkıyı yakala\"."], en: ["With Siri", "\"Play KEXP on nowby\", \"What's playing on nowby?\", \"Catch this song in nowby\"."], yer: "iPhone · Siri" },
];

// Açılıştaki mevsimlik satır; tarihe göre kendiliğinden değişir (24 Ara 2026):
// 15 Kasım – 17 Ocak yılbaşı · 18 Ocak – 20 Şubat Dünya Radyo Günü (13 Şubat'ta "Bugün") · öteki günler boş.
type Duyuru = { tr: string; en: string; trBag: string; enBag: string; trHref: string; enHref: string };
function mevsimDuyurusu(t = new Date()): Duyuru | null {
  const g = (t.getMonth() + 1) * 100 + t.getDate();
  if (g >= 1115 || g <= 117)
    return { tr: "Yılbaşı gecesi: ", en: "New Year's Eve: ", trBag: "Gece yarısı ne çalıyordu?", enBag: "What was playing at midnight?", trHref: "/gece-yarisi", enHref: "/en/midnight" };
  if (g <= 220)
    return {
      tr: g === 213 ? "Bugün Dünya Radyo Günü: " : g < 213 ? "13 Şubat Dünya Radyo Günü: " : "Dünya Radyo Günü: ",
      en: g === 213 ? "Today is World Radio Day: " : g < 213 ? "World Radio Day, 13 February: " : "World Radio Day: ",
      trBag: "Aynı dakikada dünya ne dinliyor?", enBag: "One minute of world radio", trHref: "/dunya-radyo-gunu", enHref: "/en/world-radio-day",
    };
  return null;
}

/** sabit="en": /en girişi; dil ziyaretçiye göre değişmez, TR düğmesi Türkçe ana sayfaya götürür. */
export default function Vitrin({ suAn, sabit }: { suAn: SuAnSatir[]; sabit?: "en" }) {
  const { dil } = useDil();
  const en = sabit === "en" || dil === "en";
  const duyuru = mevsimDuyurusu();

  return (
    <main className="vt" lang={sabit}>
      {/* Gök: açılış (berkaydogan.co ana sayfasıyla aynı kurgu); aşağıdaki sayfa onun üstüne biner. */}
      <div className="vt-ufuk">
      <div className="vt-kap">
        <header className="vt-ust">
          <Link href={sabit ? "/en" : "/"} className="vt-logo" aria-label="nowby.">
            nowby<b>.</b>
          </Link>
          <BolumMenusu
            ekler={
              <span className="vt-ayar">
                {sabit ? (
                  <Link href="/" lang="tr" hrefLang="tr" onClick={() => dilYaz("tr")} aria-label="Türkçe" className="press rounded-full border px-2 py-0.5 text-xs font-semibold" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>
                    TR
                  </Link>
                ) : (
                  <DilToggle />
                )}
                <ThemeToggle />
              </span>
            }
          />
        </header>

        {/* AÇILIŞ */}
        <section className="vt-acilis">
          <div>
          <h1>{en ? "What is playing on the radio right now?" : "Radyoda şu\u00a0an ne\u00a0çalıyor?"}</h1>
          <p className="vt-giris">
            {en
              ? "nowby. shows what stations are playing this very minute and lets you listen with one tap. On iPhone, iPad, Mac, Apple TV, Apple Watch, Windows and Android; free, no ads, no account."
              : "nowby. radyolarda tam bu dakika ne çaldığını gösterir, tek dokunuşla dinletir. iPhone, iPad, Mac, Apple TV, Apple Watch, Windows ve Android'de; ücretsiz, reklamsız, hesapsız."}
          </p>
          <div className="vt-dugmeler">
            <a className="vt-dugme dolu" href={APP_STORE}>
              {en ? "Download on the App Store" : "App Store'dan indir"}
              <span className="vt-ok" aria-hidden><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
            </a>
            <a className="vt-dugme bos" href={MS_STORE}>
              Microsoft Store
            </a>
            <a className="vt-dugme bos" href={PLAY_STORE}>
              Google Play
            </a>
          </div>
          {sabit && (
            <Link className="vt-duyuru" href="/en/that-minute">
              <span className="nokta" aria-hidden="true" />
              Missed a song? <i>Go back to that minute</i> →
            </Link>
          )}
          {duyuru && (
            <Link className="vt-duyuru" href={en ? duyuru.enHref : duyuru.trHref}>
              <span className="nokta" aria-hidden="true" />
              {en ? duyuru.en : duyuru.tr}
              <i>{en ? duyuru.enBag : duyuru.trBag}</i> →
            </Link>
          )}
          </div>
          <SuAn ilk={suAn} en={en} />
        </section>
      </div>
      </div>

      <div className="vt-yaprak">
      <div className="vt-kap">
        {/* 01 · HER EKRANDA */}
        <section className="vt-bolum" id="uygulamalar">
          <h2>
            {en ? "The same frequency, " : "Her ekranda "}
            <i>{en ? "on every screen." : "aynı frekans."}</i>
          </h2>
          <p className="vt-giris">
            {en
              ? "nowby. is in your pocket, on your desk, on your wrist and in your living room. The apps are free, have no ads and need no account; your favorites follow you across Apple devices through iCloud."
              : "nowby. artık cebinde, masanda, bileğinde ve salonunda. Uygulamalar ücretsiz, reklamsız ve hesap istemez; favorilerin iCloud ile bütün Apple cihazlarında seninle gelir."}
          </p>
          <div className="vt-cihazlar">
            {CIHAZLAR.map((c) => {
              const ic = (
                <>
                  {c.ikon}
                  <span className="ad">{c.ad}</span>
                  <span className="ne">{en ? c.en : c.tr}</span>
                  <span className={`durum ${c.durum}`}>{en ? c.enD : c.trD}</span>
                </>
              );
              const sinif = `vt-cihaz${c.burada ? " burada" : ""}${c.href ? "" : " pasif"}`;
              return c.href ? (
                <a key={c.ad} className={sinif} href={c.href}>
                  {ic}
                </a>
              ) : (
                <div key={c.ad} className={sinif}>
                  {ic}
                </div>
              );
            })}
          </div>
        </section>

        {/* ARABADA — CarPlay (19 Kas 2026: iOS 1.0.3 ile App Store'da) */}
        <section className="vt-bolum vt-araba">
          <h2>
            {en ? "The same frequency, " : "Yol boyunca "}
            <i>{en ? "all the way." : "aynı frekans."}</i>
          </h2>
          <p className="vt-giris">
            {en
              ? "nowby. is now on CarPlay: what stations are playing right now and your favorites, on the car screen. Tap a station and it plays. No typing, eyes stay on the road."
              : "nowby. artık CarPlay'de: radyolarda şu an çalanlar ve favorilerin, araba ekranında. Bir radyoya dokun, çalsın. Yazı yok, göz yolda kalır."}
          </p>
          <div className="vt-araba-gorseller">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/carplay/carplay-simdi.jpg" alt={en ? "nowby. on CarPlay: playing now" : "nowby. CarPlay'de: şimdi çalanlar"} width={1400} height={845} loading="lazy" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/carplay/carplay-favoriler.jpg" alt={en ? "nowby. on CarPlay: favorites" : "nowby. CarPlay'de: favoriler"} width={1400} height={845} loading="lazy" />
          </div>
        </section>

        {/* 02 · YALNIZ UYGULAMADA */}
        <section className="vt-bolum">
          <h2>
            {en ? "What the website " : "Sitede olmayan "}
            <i>{en ? "does not have." : "şeyler."}</i>
          </h2>
          <p className="vt-giris">
            {en
              ? "These live only in the apps, because they need a phone, a watch or a car."
              : "Bunlar yalnız uygulamada, çünkü bir telefona, bir saate ya da bir arabaya ihtiyaç duyuyorlar."}
          </p>
          <div className="vt-ozellikler">
            {OZELLIKLER.map((o, i) => (
              <div className="vt-oz" key={o.yer + i}>
                <h3>{(en ? o.en : o.tr)[0]}</h3>
                <p>{(en ? o.en : o.tr)[1]}</p>
                <div className="yer">{o.yer}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 03 · RADYOLAR İÇİN */}
        <section className="vt-bolum vt-radyolar">
          <div>
            <h2>{en ? "Are you a station?" : "Bir radyo musunuz?"}</h2>
            <p className="vt-giris">
              {en
                ? "nowby. does not record or relay broadcasts; it sends listeners to the station's own official stream. Only stations that have given written permission appear in the apps."
                : "nowby. yayınları kaydetmez ve aktarmaz; dinleyiciyi radyonun kendi resmî yayınına götürür. Uygulamalarda yalnız yazılı izin veren radyolar yer alır."}
            </p>
            {/* 18 Ara 2026: yalnız İngilizce yüzde; Berkay 17 Ara kararı (ORF + Latvijas Radio, "partner" denmez). */}
            {en && <p className="vt-giris">Public broadcasters too: with permission from ORF and Latvijas Radio.</p>}
          </div>
          <div className="vt-liste3">
            <a href={sabit ? "/en/add-your-radio-station" : IZIN_MAIL}>
              <div>
                <b>{en ? "Be in the apps" : "Uygulamada yer alın"}</b>
                <span>{sabit ? "Give your permission in a short form. Every application is checked by hand." : en ? "Give permission in a one-line email; you are added the same day." : "Tek satırlık bir e-postayla izin verin; aynı gün eklenir."}</span>
              </div>
              <span className="vt-ok" aria-hidden><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
            </a>
            <Link href="/rozet">
              <div>
                <b>{en ? "Badge and now-playing box" : "Rozet ve şu an çalan kutusu"}</b>
                <span>{en ? "Put them on your own website." : "Kendi sitenize koyun: rozet ve radyonuzda o an çalan şarkı."}</span>
              </div>
              <span className="vt-ok" aria-hidden><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
            </Link>
            <a href={KALDIR_MAIL}>
              <div>
                <b>{en ? "Removal request" : "Kaldırılma isteği"}</b>
                <span>{en ? "If you would rather not be listed, write to us; we remove it the same day." : "Listede olmak istemiyorsanız yazın; aynı gün kaldırırız."}</span>
              </div>
              <span className="vt-ok" aria-hidden><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
            </a>
          </div>
        </section>
      </div>
      </div>
    </main>
  );
}
