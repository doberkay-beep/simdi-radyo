import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import MagazaSayaci from "@/components/MagazaSayaci";
import RegisterSW from "@/components/RegisterSW";
import AltBilgi from "@/components/AltBilgi";
import SiteUst from "@/components/SiteUst";
import KasaBekcisi from "@/components/KasaBekcisi";
import BogazGok from "@/components/BogazGok";
import "./yazilar.css";
import "./globals.css";
import "./yeni-dil.css";
import "./bogaz.css";

// Yazılar: app/yazilar.css + public/yazi (proje içinden; next/font/google yok, çünkü derlemede Google'a ulaşılamayınca yayın düşüyordu).

export const metadata = {
  metadataBase: new URL("https://nowby.co"),
  // Kök manifest; /uygulama kendi manifestiyle ezer (app/uygulama/layout.tsx).
  manifest: "/manifest.webmanifest",
  title: "nowby. — radyoda şu an çalan şarkılar",
  // 17 Ara 2026: "seçili yabancı" eskidi; web ses çalmaz, dinlemek uygulamada.
  description:
    "Radyolarda şu an çalan şarkılar, canlı. Dinlemek için nowby. uygulaması: iPhone, iPad, Mac, Apple TV, Android ve Windows.",
  keywords: ["radyo", "canlı radyo", "şu an çalan", "Turkish radio", "now playing", "live radio"],
  alternates: {
    canonical: "/",
    languages: { "tr-TR": "/", "en": "/en", "x-default": "/en" },
  },
  // iPhone Safari'de üstte "nowby uygulaması" şeridi (17 Kas 2026). İzinli radyo sayfaları
  // aynı alanı app-argument ile ezer: dokununca o radyo çalar.
  itunes: { appId: "6825787056" },
  appleWebApp: {
    capable: true,
    title: "nowby.",
    statusBarStyle: "black-translucent" as const,
  },
  openGraph: {
    // Başlık ve açıklama burada yazılmaz: yazılırsa her sayfa (İngilizceler dahil) paylaşımda bunu gösterir. Boşken sayfanın kendi başlığı kullanılır.
    type: "website",
    locale: "tr_TR",
    alternateLocale: ["en_US"],
  },
};

export const viewport = {
  themeColor: "#0b1a2e",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {/* Tema seçimini boyamadan önce uygula (flaş olmasın). Dil de: html lang hep "tr"
            kalınca İngilizce metinde CSS uppercase "i"yi "İ" yapıyordu (PLAYİNG).
            /en ile başlayan adres her ziyaretçiye İngilizcedir. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('tema');if(t==='light')document.documentElement.dataset.theme='light'}catch(e){}try{var d=/^\\/en(\\/|$)/.test(location.pathname)?'en':localStorage.getItem('dil');if(!d)d=(navigator.language||'tr').toLowerCase().indexOf('tr')===0?'tr':(navigator.language||'en');document.documentElement.lang=d}catch(e){}`,
          }}
        />
      </head>
      <body>
        <BogazGok />
        <SiteUst />
        {children}
        <AltBilgi />
        {/* Zemine neredeyse görünmez doku — derinlik hissi. */}
        <div className="grain" aria-hidden />
        <RegisterSW />
        <KasaBekcisi />
        <MagazaSayaci />
        <Analytics />
      </body>
    </html>
  );
}
