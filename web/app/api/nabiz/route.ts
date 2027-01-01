import { listeParcasi } from "@/lib/cop";
import { json } from "@/lib/json";
import { aktifIstasyonlar } from "@/lib/now";
import { getSupabase } from "@/lib/supabase";

// GET /api/nabiz — "Şu an radyoda" sayfası. 1 Oca 2027: sayfa "Türkiye" diyor, artık yalnız Türkiye radyoları sayılır
// (eskiden nabiz_top / nabiz_artists / nabiz_saat bütün dünyayı sayıyordu; radyo sayısı da gönderilmez).
// (1) ŞU AN: türlerin payı ve aynı parçayı çalan birden fazla radyo — /api/now ile aynı kaynak.
// (2) SON 24 SAAT ve YÜKSELEN: liste_araligi (/liste ile aynı sayım).
export const dynamic = "force-dynamic";

const duz = (t: string | null | undefined) =>
  (t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]/gu, "");
// Aynı yayıncının iki kanalı ("Best Hit", "Best Slow") tesadüf sayılmaz: adın ilk sözcüğü aynıysa tek radyo.
const ag = (ad: string) => duz(ad.replace(/^(radio|radyo)\s+/i, "").split(/\s+/)[0]);

type Satir = { artist: string; title: string; kez: number };

export async function GET() {
  const supabase = getSupabase();
  const turkiye = (await aktifIstasyonlar().catch(() => [])).filter((s) => s.country === "tr");

  // Radyonun kendi adı şarkı ya da sanatçı gibi sayılmasın.
  const adlar = new Set(turkiye.map((s) => duz(s.name)));
  const sarkiMi = (p: { title: string | null; artist: string | null }) =>
    !!p.title && !!p.artist && listeParcasi(p) && duz(p.artist) !== duz(p.title) && !adlar.has(duz(p.title)) && !adlar.has(duz(p.artist));

  const gruplar = new Map<string, { title: string; artist: string; stations: { slug: string; name: string; accentColor: string | null }[] }>();
  const turSay = new Map<string, number>();
  let calan = 0;
  for (const s of turkiye) {
    const np = s.nowPlaying;
    if (!np?.title) continue;
    if (s.genre) {
      const tur = s.genre === "türk sanat" ? "tsm" : s.genre; // aynı tür, iki yazım
      turSay.set(tur, (turSay.get(tur) || 0) + 1);
      calan++;
    }
    if (!sarkiMi(np)) continue;
    const k = `${duz(np.artist)}|${duz(np.title)}`;
    if (!gruplar.has(k)) gruplar.set(k, { title: np.title, artist: np.artist!, stations: [] });
    gruplar.get(k)!.stations.push({ slug: s.slug, name: s.name, accentColor: s.accentColor });
  }
  const moods = [...turSay.entries()].map(([tur, adet]) => ({ tur, oran: adet / calan })).sort((a, b) => b.oran - a.oran);
  const simultaneous = [...gruplar.values()]
    .filter((g) => new Set(g.stations.map((s) => ag(s.name))).size >= 2)
    .sort((a, b) => b.stations.length - a.stations.length)
    .slice(0, 12);

  const aralik = async (bas: number, son: number): Promise<Satir[]> => {
    const su = Date.now();
    const iso = (saat: number) => new Date(su - saat * 3600_000).toISOString();
    const { data } = await supabase.rpc("liste_araligi", { bastan: iso(bas), sona: iso(son), adet: 50 });
    return ((data ?? []) as Satir[]).filter(sarkiMi);
  };
  const bos = (): Satir[] => [];
  const [gun, son6, once6] = await Promise.all([aralik(24, 0).catch(bos), aralik(6, 0).catch(bos), aralik(12, 6).catch(bos)]);
  const todaySongs = gun.slice(0, 20).map((s) => ({ title: s.title, artist: s.artist, adet: Number(s.kez) }));
  const k = (s: Satir) => `${duz(s.artist)}|${duz(s.title)}`;
  const once = new Map(once6.map((s) => [k(s), Number(s.kez)]));
  // İki dilimde de listede olanlar; yalnız son dilimde görünen parçanın öncesi bilinmez, "0" yazılmaz.
  const trend = son6
    .map((s) => ({ title: s.title, artist: s.artist, son: Number(s.kez), onceki: once.get(k(s)) ?? 0 }))
    .filter((s) => s.onceki > 0 && s.son > s.onceki)
    .sort((a, b) => b.son - b.onceki - (a.son - a.onceki))
    .slice(0, 5);

  return json(
    { simultaneous, todaySongs, moods, trend },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } },
  );
}
