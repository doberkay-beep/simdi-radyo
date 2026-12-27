// Yayından bozuk gelen harfleri düzeltir (27 Ara 2026). collector/src/harf.mjs ile AYNI kural; biri değişirse öteki de.
// 1) HTML varlıkları: "Simon &amp; Garfunkel", "Ain&#039;t", "G&ouml;k&ccedil;eada"
// 2) UTF-8'i Latin-1 / Windows-1252 diye okunmuş adlar: "MÃ©lissa" → "Mélissa"
// 3) Türkçe harfi Batı Avrupa harfi diye gelen radyolar: "Barýþ" → "Barış".
//    ý/þ/ð İzlandaca ve Çekçede gerçek harftir ("Sigurður"), bu yüzden yalnız gözle doğrulanmış slug'lar.
export const TURKCE_1254 = new Set(["radyo-ilef", "halk-radyo", "turku-radyo", "fakir-fm"]);

const VARLIK: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", bull: "•",
  ouml: "ö", Ouml: "Ö", uuml: "ü", Uuml: "Ü", ccedil: "ç", Ccedil: "Ç", auml: "ä", Auml: "Ä",
  eacute: "é", Eacute: "É", egrave: "è", ecirc: "ê", agrave: "à", aacute: "á", acirc: "â", atilde: "ã",
  iacute: "í", icirc: "î", oacute: "ó", ocirc: "ô", otilde: "õ", uacute: "ú", ucirc: "û",
  ntilde: "ñ", Ntilde: "Ñ", szlig: "ß", aring: "å", Aring: "Å", oslash: "ø", Oslash: "Ø", aelig: "æ", AElig: "Æ",
};
// Windows-1252'nin 0x80–0x9F arası: harften bayta.
const CP1252 = new Map<string, number>([..."€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ"].map((h, i): [string, number] => [
  h, [0x80, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x8b, 0x8c, 0x8e, 0x91, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9e, 0x9f][i],
]));
const BAYTTAN = new Map<number, string>([...CP1252].map(([h, b]): [number, string] => [b, h]));
const nokta = (n: number, m: string) => BAYTTAN.get(n) ?? (n >= 32 && !(n >= 0x7f && n < 0xa0) && n < 0x110000 && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m);
const varlikCoz = (s: string) =>
  s
    .replace(/&#(\d{2,7});/g, (m, n) => nokta(+n, m))
    .replace(/&#x([0-9a-f]{2,6});/gi, (m, h) => nokta(parseInt(h, 16), m))
    .replace(/&([a-z]{2,8});/gi, (m, a) => VARLIK[a] ?? m);

const IZ = /[\u00c2-\u00f4][\u0080-\u00bf€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/;
function ciftKodlama(s: string): string {
  if (!IZ.test(s)) return s;
  const bayt: number[] = [];
  for (const h of s) {
    const k = h.codePointAt(0)!;
    if (k < 256) bayt.push(k);
    else if (CP1252.has(h)) bayt.push(CP1252.get(h)!);
    else return s; // başka alfabeden harf var: bütünü bozuk değil, dokunma
  }
  const d = Buffer.from(bayt).toString("utf8");
  return d.includes("\ufffd") ? s : d;
}

const TURKCE: Record<string, string> = { "ý": "ı", "þ": "ş", "ð": "ğ", "Ý": "İ", "Þ": "Ş", "Ð": "Ğ" };

export function harfDuzelt(ham: string | null | undefined, slug = ""): string {
  if (!ham) return ham ?? "";
  let s = ham;
  if (s.includes("&")) { s = varlikCoz(s); if (/&(amp|#\d+|quot|apos);/.test(s)) s = varlikCoz(s); } // "&amp;amp;"
  s = ciftKodlama(s);
  if (TURKCE_1254.has(slug)) s = s.replace(/[ýþðÝÞÐ]/g, (h) => TURKCE[h]);
  return s;
}
