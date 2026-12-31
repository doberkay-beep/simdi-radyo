import { unstable_cache } from "next/cache";
import { getSupabase } from "@/lib/supabase";

// 23 Ara 2026: hangi radyoda şarkı bilgisi var? Radyo sayfası (başlık, noindex) ve site haritası aynı ölçütü kullanır.
// Ölçüt now_playing: hiç satırı olmayan ya da 30 gündür güncellenmeyen radyoda gösterecek şarkı yok.
// (gunluk_istasyon ölçüt OLAMAZ: yalnız Türkiye radyolarını tutar, 300'den fazla dolu sayfa boş sanılırdı.)
// 30 gün bilerek uzun: toplayıcı birkaç gün dursa bile hiçbir sayfa Google'dan düşmez.
const ESIK_GUN = 30;

// Şarkı bilgisi yok ama eski sitede (necaliyor.co) en çok aranan sayfalardandı (Search Console, 1 Eki–27 Kas 2026).
// Google adres taşımasını bitirene kadar dizine açık kalır; başlıkları çalan şarkı vaat etmez.
export const ACIK_KALAN: readonly string[] = [
  "trt-radyo-1", "ntv-radyo", "kafa-radyo", "trt-radyo-haber", "haberturk-radyo", "kral-pop", "slow-turk", "lig-radyo",
];

async function sarkiliIdler(): Promise<number[]> {
  const sinir = new Date(Date.now() - ESIK_GUN * 86400_000).toISOString();
  const idler: number[] = [];
  for (let bas = 0; ; bas += 1000) {
    const { data, error } = await getSupabase()
      .from("now_playing")
      .select("station_id")
      .gte("updated_at", sinir)
      .order("station_id")
      .range(bas, bas + 999);
    if (error) throw new Error(error.message); // hata önbelleğe yazılmasın
    idler.push(...(data ?? []).map((r: { station_id: number }) => r.station_id));
    if ((data ?? []).length < 1000) break;
  }
  // Beklenmedik ölçüde az satır: veri sorunu say, kimseyi dizinden çıkarma.
  if (idler.length < 100) throw new Error(`şarkılı radyo sayısı şüpheli: ${idler.length}`);
  return idler;
}

const sarkiliIdlerC = unstable_cache(sarkiliIdler, ["sarkili-radyolar-2"], { revalidate: 21600 });

/** Şarkı bilgisi olan radyoların kimlikleri; okunamazsa null (o zaman hiçbir sayfa boş sayılmaz). */
export async function sarkiliRadyolar(): Promise<Set<number> | null> {
  try {
    return new Set(await sarkiliIdlerC());
  } catch (e) {
    console.warn("şarkılı radyolar okunamadı:", (e as Error).message);
    return null;
  }
}
