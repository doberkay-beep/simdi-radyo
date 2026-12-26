"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TUM_MENU, grupAdi, ogeAdi, ogeYolu } from "@/lib/menu";
import { ceviri } from "@/lib/i18n";
import { useMenuDili } from "@/components/SiteUst";

// Site-geneli künye — her sayfanın altında. nowby'nin bir yazar projesi
// olduğunu söyler ve berkaydogan.co'ya (aynı kişi → funnel + entity) bağlar.
// rel="me": iki siteyi aynı kişinin sahiplendiğini arama motorlarına bildirir.
// Gömme (/embed) sayfalarında gösterilmez — rozet iframe'i temiz kalsın.
export default function AltBilgi() {
  const yol = usePathname();
  const yerel = useMenuDili();
  const en = yerel !== "tr";
  // Mağaza kabuğunda (/uygulama) da yok: oradan site sayfalarına bağlantı verilmez.
  if (yol?.startsWith("/embed") || yol?.startsWith("/uygulama")) return null;

  return (
    <footer className="mx-auto max-w-2xl px-5 pb-16 pt-4 text-sm" style={{ color: "var(--muted)" }}>
      <div className="border-t pt-6" style={{ borderColor: "var(--line)" }}>
        <p>
          <span className="brand font-bold" style={{ color: "var(--fg)" }}>
            nowby.
          </span>{" "}
          — {en ? "a radio project by the writer " : "bir yazarın radyo projesi · "}
          <a
            href="https://berkaydogan.co"
            target="_blank"
            rel="me noopener"
            className="underline"
            style={{ color: "var(--fg)" }}
          >
            Berkay Doğan
          </a>
        </p>
        {/* Site haritası — üst menüyle aynı kaynak (lib/menu.ts), aynı adlar, aynı gruplar. */}
        <nav aria-label={ceviri(yerel, "menu.sitehar")} className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {TUM_MENU.map((g) => (
            <div key={g.tr}>
              <p className="mb-1.5 text-[11px] uppercase tracking-[0.12em]">{grupAdi(g, yerel)}</p>
              <ul className="space-y-1">
                {g.ogeler.map((o) => (
                  <li key={o.yol}>
                    <Link href={ogeYolu(o, yerel)} className="hover:underline" style={{ color: "var(--fg)" }}>
                      {ogeAdi(o, yerel)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="mt-2" style={{ color: "var(--muted)" }}>
          {en ? "Words first, then frequencies." : "Önce kelimeler, sonra frekanslar."}
        </p>
        {/* Uygulama — 17 Kas 2026 (Berkay): App Store bağlantısı her sayfanın altında. 16 Ara: Android de Google Play'de. */}
        <p className="mt-3">
          <a
            href="https://apps.apple.com/app/id6825787056"
            target="_blank"
            rel="noopener"
            className="underline"
            style={{ color: "var(--fg)" }}
          >
            {en ? "Get nowby. on the App Store" : "nowby. App Store'da"}
          </a>{" "}
          — {en ? "for iPhone, Mac and Apple TV, free, no ads. " : "iPhone, Mac ve Apple TV için, ücretsiz, reklamsız. "}
          {/* 20 Kas 2026: Windows Microsoft Store'da (9PFGNB14G620). */}
          <a
            href="https://apps.microsoft.com/detail/9PFGNB14G620"
            target="_blank"
            rel="noopener"
            className="underline"
            style={{ color: "var(--fg)" }}
          >
            {en ? "For Windows, on the Microsoft Store" : "Windows için Microsoft Store'da"}
          </a>
          {en ? ". " : ". "}
          {/* 16 Ara 2026: Android Google Play'de (co.nowby.app). */}
          <a
            href="https://play.google.com/store/apps/details?id=co.nowby.app"
            target="_blank"
            rel="noopener"
            className="underline"
            style={{ color: "var(--fg)" }}
          >
            {en ? "For Android, on Google Play" : "Android için Google Play'de"}
          </a>
          .
        </p>
        {/* Hak sahipleri için — 27 Eki (Berkay onayladı): aktarma yok, istenen radyo aynı gün çıkar */}
        <p className="mt-4 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <span className="kicker mr-2" style={{ color: "var(--fg)" }}>{en ? "For rights holders" : "Hak sahipleri için"}</span>
          {en
            ? "nowby does not record or relay broadcasts; it connects listeners directly to each station's own official stream. If you would rather your station not be listed, write to "
            : "nowby yayınları kaydetmez ve aktarmaz; dinleyiciyi radyonun kendi resmî yayınına bağlar. Radyonuzun burada olmasını istemiyorsanız "}
          <a href="mailto:hello@berkaydogan.co" className="underline" style={{ color: "var(--fg)" }}>hello@berkaydogan.co</a>
          {en ? " and we will remove it the same day." : " adresine yazın, aynı gün kaldırırız."}
        </p>
        {/* 27 Ara 2026: form 18 Ara'dan beri yayındaydı ama hiçbir yerden bağlı değildi. */}
        <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <span className="kicker mr-2" style={{ color: "var(--fg)" }}>{en ? "For radio stations" : "Radyolar için"}</span>
          {en ? "Run a radio station? " : "Bir radyonuz mu var? "}
          <Link href={en ? "/en/add-your-radio-station" : "/radyonu-ekle"} className="underline" style={{ color: "var(--fg)" }}>{en ? "Add it to nowby." : "nowby.'a ekleyin"}</Link>
        </p>
      </div>
    </footer>
  );
}
