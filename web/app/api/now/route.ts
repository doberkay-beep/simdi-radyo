import { json } from "@/lib/json";
import { aktifIstasyonlar } from "@/lib/now";
import { dinleyiciUlkesi, kilitAcikMi, radyoGorunur, ULKE_BASLIGI } from "@/lib/ulke-kilidi";

// Canlı veri okur → istek anında çalışır. Cache'i CDN başlığıyla veriyoruz.
export const dynamic = "force-dynamic";

// GET /api/now — tüm aktif istasyonlar + şu an çalan parça. "Şu an çalan" Hetzner'deki anlık dosyadan (lib/now), 3 sn cache.
// ?uygulama=1 — App Store uygulamaları: yalnız izinli radyolar (sorgu dizesi CDN önbellek anahtarına dahil).
export async function GET(req: Request) {
  try {
    const uygulama = new URL(req.url).searchParams.get("uygulama") === "1";
    // ?s=slug1,slug2 — yalnız bu radyolar (gece yarısı "Yılın on iki karesi" hapı gibi küçük istemciler için).
    const secili = new URL(req.url).searchParams.get("s");
    const kume = secili ? new Set(secili.split(",").slice(0, 20)) : null;
    const tum = await aktifIstasyonlar({ uygulama });
    // Ülke kilidi yalnız uygulama listesinde (site ses çalmaz). Kapalıyken yanıt ve önbellek aynen kalır.
    const kilit = uygulama && kilitAcikMi();
    const ulke = kilit ? dinleyiciUlkesi(req) : null;
    const stations = tum.filter((s) => (!kume || kume.has(s.slug)) && (!kilit || radyoGorunur(s.slug, s.country, ulke)));
    return json(
      { stations },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3, stale-while-revalidate=5",
          // CDN her ülkeye kendi listesini saklasın.
          ...(kilit ? { Vary: ULKE_BASLIGI } : {}),
        },
      },
    );
  } catch (e) {
    return json({ error: (e as Error).message }, { status: 500 });
  }
}
