"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDil, yerelOku } from "@/lib/i18n";
import { ANA_MENU, TUM_MENU, grupAdi, ogeAdi, ogeEtkin, ogeYolu } from "@/lib/menu";
import { ceviri } from "@/lib/i18n";

// Her iç sayfanın üstündeki ortak menü (16 Ara 2026). Ana sayfa vitrini kendi başlığında
// <BolumMenusu /> kullanır; gömme (/embed), mağaza kabuğu (/uygulama) ve tam ekran harita bunu göstermez.
// Dil kuralı: adres /en ile başlıyorsa İngilizce, değilse ziyaretçinin seçtiği dil.

/** Menünün dili: adres /en ile başlıyorsa İngilizce, değilse ziyaretçinin seçtiği yerel dil (tr, en ya da 48 dilden biri). */
export function useMenuDili() {
  const yol = usePathname();
  const { yerel } = useDil();
  return yol === "/en" || yol?.startsWith("/en/") ? "en" : yerel;
}

/** Beş bölüm + "Menü" açılır listesi. Telefonda beş bölüm gizlenir, Menü kalır. */
export function BolumMenusu({ ekler }: { ekler?: React.ReactNode }) {
  const yol = usePathname();
  const yerel = useMenuDili();
  const t = (k: string) => ceviri(yerel, k);
  const ac = useRef<HTMLDetailsElement>(null);

  // Bir bağlantıya basınca ya da sayfa değişince menü kapansın.
  useEffect(() => {
    if (ac.current) ac.current.open = false;
  }, [yol]);

  useEffect(() => {
    function kapat(e: MouseEvent | KeyboardEvent) {
      const d = ac.current;
      if (!d?.open) return;
      if (e instanceof KeyboardEvent) {
        if (e.key === "Escape") {
          d.open = false;
          d.querySelector("summary")?.focus();
        }
        return;
      }
      if (!d.contains(e.target as Node)) d.open = false;
    }
    document.addEventListener("click", kapat);
    document.addEventListener("keydown", kapat);
    return () => {
      document.removeEventListener("click", kapat);
      document.removeEventListener("keydown", kapat);
    };
  }, []);

  return (
    <nav className="sm-nav" aria-label={t("menu.bolumler")}>
      {ANA_MENU.map((o) => (
        <Link
          key={o.yol}
          href={ogeYolu(o, yerel)}
          className="sm-bolum"
          aria-current={ogeEtkin(o, yol) ? "page" : undefined}
        >
          {ogeAdi({ ...o, yalnizTr: false }, yerel)}
        </Link>
      ))}
      <details className="sm-daha" ref={ac}>
        <summary aria-label={t("menu.tumu")}>
          {t("menu.menu")}
          <span aria-hidden="true" className="sm-ok">▾</span>
        </summary>
        <div className="sm-panel">
          {TUM_MENU.map((g) => (
            <div key={g.tr} className="sm-grup">
              <p className="sm-grup-ad">{grupAdi(g, yerel)}</p>
              <ul>
                {g.ogeler.map((o) => (
                  <li key={o.yol}>
                    <Link href={ogeYolu(o, yerel)} aria-current={ogeEtkin(o, yol) ? "page" : undefined}>
                      {ogeAdi(o, yerel)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
      {ekler}
    </nav>
  );
}

const GIZLI = ["/embed", "/uygulama", "/harita"];

export default function SiteUst() {
  const yol = usePathname();
  const yerel = useMenuDili();
  const [uygulamaIci, setUygulamaIci] = useState(false);

  // Sayfalar arası geçişte <html lang> adresle birlikte değişsin (ilk açılışta layout'taki betik koyar).
  useEffect(() => {
    document.documentElement.lang = yol === "/en" || yol?.startsWith("/en/") ? "en" : yerelOku();
  }, [yol]);

  // iPhone/Mac uygulaması bazı site sayfalarını kendi içinde açıyor (WKWebView). Orada
  // uygulamanın kendi menüsü var; site menüsü görünmesin. WKWebView'ın kimliğinde "Safari/" geçmez.
  useEffect(() => {
    const ua = navigator.userAgent;
    setUygulamaIci(/iPhone|iPad|Macintosh/.test(ua) && !/Safari\//.test(ua));
  }, []);

  // Vercel ana sayfayı arka planda yenilerken adres "/index" gelebiliyor; o zaman menü iki kez çıkıyordu (22 Ara 2026).
  if (!yol || ["/", "/index", "/en", "/en/index"].includes(yol) || GIZLI.some((g) => yol === g || yol.startsWith(g + "/"))) return null;
  if (uygulamaIci) return null;

  return (
    <div className="sm-ust">
      <div className="sm-kap">
        <Link href={yol.startsWith("/en/") ? "/en" : "/"} className="sm-logo" aria-label="nowby.">
          nowby<b>.</b>
        </Link>
        <BolumMenusu />
      </div>
    </div>
  );
}
