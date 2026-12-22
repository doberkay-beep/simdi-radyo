import type { ReactNode } from "react";
import { Newsreader, Bodoni_Moda, Libre_Caslon_Display, Libre_Caslon_Text, Libre_Franklin } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import RegisterSW from "@/components/RegisterSW";
import AltBilgi from "@/components/AltBilgi";
import SiteUst from "@/components/SiteUst";
import KasaBekcisi from "@/components/KasaBekcisi";
import BogazGok from "@/components/BogazGok";
import "./globals.css";
import "./yeni-dil.css";
import "./bogaz.css";

// Newsreader artık yalnız gömme kutularında (/embed); site yazıları aşağıda.
const yazi = Newsreader({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-yazi",
  display: "swap",
  preload: false,
});

// Bodoni: nowby. adı (berkaydogan.co kuralı: Bodoni yalnız uygulama adlarında).
const baslik = Bodoni_Moda({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-baslik",
  display: "swap",
  preload: false,
});

// Boğaz (22 Ara 2026): berkaydogan.co ile aynı üç yazı; app/bogaz.css bağlar.
const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: "500", variable: "--font-bodoni", display: "swap" });
const manset = Libre_Caslon_Display({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-manset", display: "swap" });
const metin = Libre_Caslon_Text({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-metin", display: "swap" });
const kunye = Libre_Franklin({ subsets: ["latin", "latin-ext"], weight: ["400", "600"], variable: "--font-etiket", display: "swap" });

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
    languages: { "tr-TR": "/", "en": "/", "x-default": "/" },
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
    title: "nowby. — radyoda şu an çalan şarkılar",
    description:
      "Radyolarda şu an çalan şarkılar, canlı. Dinlemek için nowby. uygulaması.",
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
    <html lang="tr" className={`${yazi.variable} ${baslik.variable} ${bodoni.variable} ${manset.variable} ${metin.variable} ${kunye.variable}`} suppressHydrationWarning>
      <head>
        {/* Tema seçimini boyamadan önce uygula (flaş olmasın). Dil de: html lang hep "tr"
            kalınca İngilizce metinde CSS uppercase "i"yi "İ" yapıyordu (PLAYİNG). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('tema');if(t==='light')document.documentElement.dataset.theme='light'}catch(e){}try{var d=localStorage.getItem('dil');if(!d)d=(navigator.language||'tr').toLowerCase().indexOf('tr')===0?'tr':(navigator.language||'en');document.documentElement.lang=d}catch(e){}`,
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
        <Analytics />
      </body>
    </html>
  );
}
