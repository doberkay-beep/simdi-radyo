import type { NextConfig } from "next";

// ŞİMDİ web: static export YOK — okuma API'si için sunucu gerekiyor.
// turbopack.root: bu klasörü kök say (üstteki kişisel site lockfile'ıyla karışmasın).
const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  // Yazı dosyaları değişmez: bir yıl önbellek. Dosya değişirse adı da değişmeli.
  async headers() {
    return [{ source: "/yazi/:dosya*.woff2", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  // Eski ad: necaliyor.co (ŞİMDİ) → nowby.co. Her yol karşılığına kalıcı yönlenir (308).
  async redirects() {
    const eskiAd = ["necaliyor.co", "www.necaliyor.co"].map((host) => ({
      source: "/:yol*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://nowby.co/:yol*",
      permanent: true,
    }));
    // 4 Ara 2026: web'de radyo çalınmaz; yalnız çalmak için var olan sayfalar uygulamalara yönlenir.
    // /uygulama tarayıcı sekmesinde App Store / Microsoft Store kartını gösterir (Store uygulamasında çalar kalır).
    // /canli: bütün radyoların gizli canlı listesi + çalar. /oyun/*: sesle oynanan oyunlar
    // (uygulamalardaki Günün Frekansı karnesi nowby.co/oyun/gunun-frekansi bağlantısını paylaşıyor; o da buraya düşer).
    const calarsiz = ["/canli", "/oyun", "/oyun/:yol*"].map((source) => ({
      source,
      destination: "/uygulama",
      permanent: true,
    }));
    // 16 Ara 2026: Aynı Anda + Senkron Defteri → Tesadüfler (tek sayfa, iki bölüm).
    const tesadufler = [
      { source: "/ayni-anda", destination: "/tesadufler#dunya", permanent: true },
      { source: "/senkron", destination: "/tesadufler#turkiye", permanent: true },
    ];
    return [...eskiAd, ...calarsiz, ...tesadufler];
  },
};

export default nextConfig;
