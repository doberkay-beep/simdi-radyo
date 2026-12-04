import { json } from "@/lib/json";
import { gunBatimi, istekCoz, type GbVeri } from "@/lib/gun-batimi";

export const dynamic = "force-dynamic";

// GET /api/gun-batimi[?dil=tr|en] — gün batımındaki şehirlerin izinli radyoları + sıradaki gün batımları.
// Sayfa dakikada bir sorar; veri lib/now'ın önbellekli yolundan, CDN önbelleği 60 sn.
// `satirlar`: uygulamanın sunucu ekranındaki "sarkilar" bloğu için düz liste (dokununca o radyo çalar).
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const { simdi, deneme } = istekCoz({ simdi: q.get("simdi") });
  const dil = q.get("dil") === "en" ? "en" : "tr";
  const veri = await gunBatimi(simdi, deneme);
  return json({ ...veri, satirlar: satirlar(veri, dil) }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=60" } });
}

/** Her radyo bir satır: zaman = o şehrin yerel gün batımı saati; şarkı yoksa başlık radyonun adı. */
function satirlar(v: GbVeri, dil: "tr" | "en") {
  return v.simdikiler.flatMap((y) => {
    const zaman = new Intl.DateTimeFormat("en-GB", { timeZone: y.tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(Date.parse(y.batis));
    const sehir = y.sehir[dil];
    return y.radyolar.map((r) =>
      r.title
        ? { zaman, baslik: r.title, sanatci: r.artist ?? undefined, istasyon: `${r.ad} · ${sehir}`, slug: r.slug }
        : { zaman, baslik: r.ad, istasyon: sehir, slug: r.slug });
  });
}
