import type { Metadata } from "next";

/* Sayfa kimliği (schema.org): sayfanın türü + kırıntı yolu. Ad ve açıklama sayfanın kendi metadata'sından gelir;
   burada yeni metin yazılmaz. Radyo/ülke sayısı hiç yazılmaz. */

const SITE = "https://nowby.co";
type Tur = "WebPage" | "CollectionPage" | "AboutPage";

export default async function SayfaSema({ meta, tur = "WebPage", ust, yol: elleYol }: {
  meta: Metadata | Promise<Metadata>;
  tur?: Tur;
  ust?: { ad: string; yol: string };
  /** Başlığı elle verilen sayfalarda (veritabanını ikinci kez okumamak için) adres. */
  yol?: string;
}) {
  const m = await meta;
  const yol = elleYol ?? String(m.alternates?.canonical ?? "");
  const t = m.title;
  const ham = typeof t === "string" ? t : t && typeof t === "object" && "absolute" in t ? (t.absolute ?? "") : "";
  if (!yol || !ham) return null;
  const name = ham.replace(/\s*(\||—)\s*nowby\.$/, "");
  const url = SITE + yol;
  const en = yol.startsWith("/en/");
  const basamak = [{ ad: "nowby.", yol: "/" }, ...(ust ? [ust] : []), { ad: name, yol }];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": tur,
        "@id": `${url}#sayfa`,
        url,
        name,
        ...(m.description ? { description: m.description } : {}),
        inLanguage: en ? "en" : "tr",
        isPartOf: { "@type": "WebSite", url: `${SITE}/`, name: "nowby." },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: basamak.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.ad, item: SITE + b.yol })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
