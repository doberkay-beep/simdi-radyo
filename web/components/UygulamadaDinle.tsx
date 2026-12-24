"use client";

// 4 Ara 2026: web'de ses çalınmaz; dinlemek uygulamada. Sitedeki eski "dinle" düğmelerinin yerine bu gelir.
// Bağlantılar sitede zaten olanlar (Vitrin, AltBilgi): App Store, Google Play ve Microsoft Store.
// 23 Ara 2026: Android 16 Ara'dan beri Google Play'de herkese açık; bağlantısı buraya da eklendi. Ünlem yok.

import { useDil } from "@/lib/i18n";
import { APP_STORE, MS_STORE, PLAY_STORE } from "@/lib/magaza";


/** Tek düğme + altında küçük Windows bağlantısı. `kisa`: yalnız düğme (dar yerler için). */
export default function UygulamadaDinle({
  kisa = false,
  className = "",
}: {
  kisa?: boolean;
  className?: string;
}) {
  const { dil } = useDil();
  const en = dil === "en";
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      <a
        href={APP_STORE}
        target="_blank"
        rel="noopener"
        className="press inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold"
        style={{ background: "var(--fg)", color: "var(--bg)" }}
      >
        {en ? "Listen in the app" : "Uygulamada dinle"}
      </a>
      {!kisa && (
        <span className="text-sm" style={{ color: "var(--muted)" }}>
          iPhone, iPad, Mac, Apple TV ·{" "}
          <a href={PLAY_STORE} target="_blank" rel="noopener" className="underline" style={{ color: "var(--fg)" }}>
            Android
          </a>{" "}
          ·{" "}
          <a href={MS_STORE} target="_blank" rel="noopener" className="underline" style={{ color: "var(--fg)" }}>
            Windows
          </a>
        </span>
      )}
    </span>
  );
}

/** Büyük kart: oyun ve çalar sayfalarının yerine (ör. /uygulama tarayıcıda açılınca). */
export function UygulamadaDinleKart({ baslik, metin }: { baslik?: string; metin?: string }) {
  const { dil } = useDil();
  const en = dil === "en";
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      {/* Yalnız tarayıcı sekmesinde çizilir; Boğaz görünümünü açar. Windows uygulaması bu kartı görmez. */}
      <div className="bogaz-gok" aria-hidden />
      <p className="brand text-3xl font-bold tracking-tight">
        nowby<span style={{ color: "#e5382c" }}>.</span>
      </p>
      <h1 className="mt-6 text-xl font-semibold">
        {baslik ?? (en ? "Listening happens in the app" : "Dinlemek uygulamada")}
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
        {metin ??
          (en
            ? "nowby. no longer plays radio in the browser. Get the free app: no ads, no account."
            : "nowby. artık tarayıcıda radyo çalmıyor. Ücretsiz uygulamayı indir: reklamsız, hesapsız.")}
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        <a
          href={APP_STORE}
          target="_blank"
          rel="noopener"
          className="press inline-flex items-center rounded-full px-6 py-3 text-base font-semibold"
          style={{ background: "var(--fg)", color: "var(--bg)" }}
        >
          App Store: iPhone, iPad, Mac, Apple TV
        </a>
        <a href={PLAY_STORE} target="_blank" rel="noopener" className="underline" style={{ color: "var(--fg)" }}>
          {en ? "Android, on Google Play" : "Android için Google Play'de"}
        </a>
        <a href={MS_STORE} target="_blank" rel="noopener" className="underline" style={{ color: "var(--fg)" }}>
          {en ? "Windows, on the Microsoft Store" : "Windows için Microsoft Store'da"}
        </a>
        <a href="/" className="mt-4 text-sm underline" style={{ color: "var(--muted)" }}>
          ← nowby.co
        </a>
      </div>
    </div>
  );
}
