import { unstable_cache } from "next/cache";
import { getSupabase } from "@/lib/supabase";
import { epostali, listeParcasi } from "@/lib/cop";

// 23 Ara 2026 denemesi: radyo sayfasında saatli "bugün / dün çalan şarkılar".
// Önce yalnız hem şarkı bilgisi hem yayın izni olan dört radyo. Yeni adres açılmaz; liste radyo sayfasının içinde.
export const GUN_LISTESI: readonly string[] = ["joy-turk", "show-radyo", "radyo-viva", "max-fm"];

export type GunParcasi = { artist: string | null; title: string; at: string; saat: string };
export type Dilim = { ad: "gece" | "sabah" | "ogleden" | "aksam"; parcalar: GunParcasi[] };

const TR_FARK = 3 * 3600_000; // Türkiye yıl boyu UTC+3
/** Türkiye takviminde gün (YYYY-AA-GG); geri: kaç gün önce. */
export function trGun(geri = 0, simdi = Date.now()): string {
  return new Date(simdi + TR_FARK - geri * 86400_000).toISOString().slice(0, 10);
}
export function trSaat(iso: string): string {
  return new Date(Date.parse(iso) + TR_FARK).toISOString().slice(11, 16);
}

// Şarkı olmayan program kuşakları (dört radyonun 4 günlük kaydında görülenler).
const KUSAK = /^(dj talk|news|viva mix)$/i;
const KUSAK_BASLIK = /(^|\s)(top\s?\d+|haberleri)$/i;

type Ham = { artist: string | null; title: string | null; raw_title: string | null; started_at: string };

export function gunSuz(ham: Ham[]): GunParcasi[] {
  const out: GunParcasi[] = [];
  let onceki = "";
  for (const p of ham) {
    const title = p.title?.trim();
    const artist = p.artist?.trim() || null;
    if (!title || epostali(p.artist, p.title, p.raw_title) || !listeParcasi(p)) continue;
    if (KUSAK.test(artist ?? "") || KUSAK_BASLIK.test(title)) continue;
    // Yayın yalnız tek söz gönderdiyse ("Crush"), o çoğu kez geçiş anıdır: şarkı satırı sayılmaz.
    if (artist === title && p.raw_title?.trim() === title) continue;
    const anahtar = `${artist}|${title}`.toLocaleLowerCase("tr");
    if (anahtar === onceki) continue;
    onceki = anahtar;
    out.push({ artist: artist === title ? null : artist, title, at: p.started_at, saat: trSaat(p.started_at) });
  }
  return out;
}

// `kova` önbellek anahtarına girer: ziyaret seyrekken bayat liste gösterilmesin diye her 5 dakikada yeni anahtar.
async function oku(slug: string, gun: string, kova: number): Promise<GunParcasi[]> {
  void kova;
  const supa = getSupabase();
  const { data: st } = await supa.from("stations").select("id").eq("slug", slug).maybeSingle();
  if (!st) return [];
  const bas = Date.parse(`${gun}T00:00:00+03:00`);
  const { data, error } = await supa
    .from("plays")
    .select("artist, title, raw_title, started_at")
    .eq("station_id", (st as { id: number }).id)
    .gte("started_at", new Date(bas).toISOString())
    .lt("started_at", new Date(bas + 86400_000).toISOString())
    .order("started_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return gunSuz((data ?? []) as Ham[]);
}
const okuC = unstable_cache(oku, ["radyo-gun-listesi"], { revalidate: 86400 });

const SIRA: Dilim["ad"][] = ["aksam", "ogleden", "sabah", "gece"];
export function dilimle(l: GunParcasi[]): Dilim[] {
  const ad = (s: string): Dilim["ad"] => {
    const h = Number(s.slice(0, 2));
    return h < 6 ? "gece" : h < 12 ? "sabah" : h < 18 ? "ogleden" : "aksam";
  };
  return SIRA.map((d) => ({ ad: d, parcalar: l.filter((p) => ad(p.saat) === d) })).filter((d) => d.parcalar.length > 0);
}

export async function gunListesi(slug: string, geri: 0 | 1): Promise<{ gun: string; parcalar: GunParcasi[] }> {
  const gun = trGun(geri);
  try {
    const kova = geri === 0 ? Math.floor(Date.now() / 300_000) : 0;
    return { gun, parcalar: await okuC(slug, gun, kova) };
  } catch (e) {
    console.warn("gün listesi okunamadı:", slug, (e as Error).message);
    return { gun, parcalar: [] };
  }
}
