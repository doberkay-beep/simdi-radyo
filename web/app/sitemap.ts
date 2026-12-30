import type { MetadataRoute } from "next";
import { getSupabase } from "@/lib/supabase";
import { DENEMELER } from "@/lib/denemeler";
import { TURLER } from "@/lib/turler";
import { doluUlkeler, ulkeSlug, ulkeSlugEn } from "@/lib/ulkeler";
import { endeksAylari } from "@/lib/endeks";
import { haftalar } from "@/lib/rapor";
import { ARANAN_SANATCILAR } from "@/lib/cop";
import { ACIK_KALAN, sarkiliRadyolar } from "@/lib/sarki-verisi";

// Aktif istasyonları da haritaya koy → Google her radyonun sayfasını indeksler.
export const revalidate = 3600;

const BASE = "https://nowby.co";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let slugs: string[] = [];
  try {
    const supa = getSupabase();
    const [{ data }, sarkili] = await Promise.all([
      supa.from("stations").select("id, slug, app_izinli").eq("is_active", true),
      sarkiliRadyolar(),
    ]);
    // 23 Ara 2026: şarkı bilgisi olmayan ve uygulamada da çalmayan radyo sayfası noindex; haritaya da girmez.
    slugs = ((data ?? []) as { id: number; slug: string; app_izinli: boolean | null }[])
      .filter((r) => r.app_izinli === true || !sarkili || sarkili.has(r.id) || ACIK_KALAN.includes(r.slug))
      .map((r) => r.slug);
  } catch {
    // veritabanı okunamazsa sadece sabit sayfalar
  }

  return [
    { url: BASE, changeFrequency: "hourly", priority: 1 },
    { url: `${BASE}/kesif`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/endeks`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/rapor`, changeFrequency: "daily", priority: 0.9 },
    ...haftalar().slice(1).map((h) => ({ url: `${BASE}/rapor/${h}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...endeksAylari().map((ay) => ({
      url: `${BASE}/endeks/${ay}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: `${BASE}/2026`, changeFrequency: "yearly", priority: 0.9 },
    { url: `${BASE}/rekorlar`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/tesadufler`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/10-kasim`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE}/gece-yarisi`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${BASE}/gece`, changeFrequency: "daily", priority: 0.7 },
    // Gün batımı radyosu — yayın Berkay onayıyla.
    { url: `${BASE}/gun-batimi`, changeFrequency: "hourly", priority: 0.6 },
    { url: `${BASE}/dunya-radyo-gunu`, changeFrequency: "daily", priority: 0.6 },
    ...TURLER.map((t) => ({
      url: `${BASE}/tur/${t.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    { url: `${BASE}/ulke`, changeFrequency: "weekly", priority: 0.8 },
    ...doluUlkeler().map((k) => ({
      url: `${BASE}/ulke/${ulkeSlug(k)}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    { url: `${BASE}/en`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE}/en/countries`, changeFrequency: "weekly", priority: 0.7 },
    ...doluUlkeler().map((k) => ({
      url: `${BASE}/en/country/${ulkeSlugEn(k)}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    { url: `${BASE}/kose`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${BASE}/fal`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/harita`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/liste`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${BASE}/en/chart`, changeFrequency: "hourly", priority: 0.7 },
    { url: `${BASE}/en/same-time`, changeFrequency: "daily", priority: 0.6 },
    { url: `${BASE}/en/midnight`, changeFrequency: "yearly", priority: 0.5 },
    // Sunset radio — yayın Berkay onayıyla.
    { url: `${BASE}/en/2026`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${BASE}/en/sunset`, changeFrequency: "hourly", priority: 0.5 },
    { url: `${BASE}/en/world-radio-day`, changeFrequency: "daily", priority: 0.6 },
    // 1 Ara 2026: sanatçı sayfaları haritadan çıktı (noindex); 8 Ara: yalnız aranan sanatçılar geri girer.
    ...ARANAN_SANATCILAR.map((slug) => ({
      url: `${BASE}/sanatci/${slug}`,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
    ...DENEMELER.map((d) => ({
      url: `${BASE}/kose/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    { url: `${BASE}/nabiz`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${BASE}/arsiv`, changeFrequency: "daily", priority: 0.5 },
    { url: `${BASE}/en/archive`, changeFrequency: "daily", priority: 0.5 },
    { url: `${BASE}/o-dakika`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/en/that-minute`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/rozet`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/hakkinda`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/radyonu-ekle`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/en/add-your-radio-station`, changeFrequency: "monthly", priority: 0.5 },
    ...slugs.map((slug) => ({
      url: `${BASE}/radyo/${slug}`,
      changeFrequency: "hourly" as const,
      priority: 0.7,
    })),
  ];
}
