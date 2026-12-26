import { geceYarisiKarti } from "@/lib/gece-yarisi-kart";
import { istekCoz } from "@/lib/gece-yarisi";

// Paylaşım görseli. opengraph-image dosyası ?tarih= göremiyordu, sıradan gecelerde de yılbaşı yazıyordu.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const { tarih, deneme } = istekCoz({ tarih: q.get("tarih"), yil: q.get("yil") });
  const kart = await geceYarisiKarti("tr", deneme ? tarih : undefined, +tarih.slice(0, 4));
  kart.headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400");
  return kart;
}
