import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Paylaşım kartlarının (sanatçı rozeti, istasyon rozeti, senkron kartı)
// ortak dili: boyutlar, kor paleti, fontlar.

export const BOYUT = {
  post: { w: 1080, h: 1350 },
  story: { w: 1080, h: 1920 },
  og: { w: 1200, h: 630 },
} as const;
export type Boyut = keyof typeof BOYUT;

export function boyutAl(req: Request): Boyut {
  const b = new URL(req.url).searchParams.get("boyut");
  return b === "story" || b === "og" ? b : "post";
}

export const RENK = {
  zemin1: "#0b1a2e", zemin2: "#0b1a2e", kor: "#5cc7ce", sicak: "#5cc7ce",
  metin: "#eaf2f9", soluk: "#a9bfd6", cizgi: "#24384f",
};

export const GOK = "linear-gradient(180deg, #06101c 0%, #0b1a2e 45%, #153d66 84%, #1c5673 100%)";

export const kes = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + "…" : t);

export async function fontlar() {
  const [baslik, yazi] = await Promise.all([
    readFile(join(process.cwd(), "assets/BodoniModa-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Newsreader-Italic.ttf")),
  ]);
  return [
    { name: "Baslik", data: baslik, weight: 400 as const, style: "normal" as const },
    { name: "Govde", data: yazi, weight: 400 as const, style: "normal" as const },
    { name: "Siir", data: yazi, weight: 400 as const, style: "italic" as const },
  ];
}

// Story güvenli alanı: Instagram üstte ~250 px (ad, ilerleme çubuğu), altta ~420 px
// (yanıt kutusu, bağlantı etiketi) kendi arayüzünü çizer — içerik bunların dışında kalır.
export const STORY_DOLGU = "250px 90px 420px";

export const KART_ONBELLEK = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };

export function zemin(_og: boolean) {
  // Boğaz göğü: üstte lacivert, altta mavi (berkaydogan.co açılışı).
  return { backgroundColor: RENK.zemin2, backgroundImage: GOK };
}
