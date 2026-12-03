import { json } from "@/lib/json";
import { gunBatimi, istekCoz } from "@/lib/gun-batimi";

export const dynamic = "force-dynamic";

// GET /api/gun-batimi — gün batımındaki şehirlerin izinli radyoları + sıradaki gün batımları.
// Sayfa dakikada bir sorar; veri lib/now'ın önbellekli yolundan, CDN önbelleği 60 sn.
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const { simdi, deneme } = istekCoz({ simdi: q.get("simdi") });
  const veri = await gunBatimi(simdi, deneme);
  return json(veri, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=60" } });
}
