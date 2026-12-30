import { json } from "@/lib/json";
import { dakika } from "@/lib/dakika";
import { rateLimit, istemciKimlik } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// GET /api/dakika?at=2027-01-01T00:07Z — o dakikada izinli bir radyoda çalan şarkı (ve yedekleri).
export async function GET(request: Request) {
  if (!rateLimit(`dk:${istemciKimlik(request)}`, 40, 60000)) return json({ error: "çok hızlı" }, { status: 429 });
  const s = await dakika(new URL(request.url).searchParams.get("at"));
  if (!s) return json({ error: "an okunamadı" }, { status: 400 });
  // Geçmiş dakika değişmez; bir radyo izni geri çekerse bir saat içinde düşer.
  return json(s, { headers: { "Cache-Control": s.durum === "hazir" ? "public, s-maxage=3600" : "no-store" } });
}
