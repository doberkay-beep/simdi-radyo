import { aktifIstasyonlar } from "./now";
import { istasyonDilimi } from "./gece-yarisi";
import { ULKELER } from "./ulkeler";
import { gunBatimlari } from "./gunes";
import { listeParcasi } from "./cop";

const ALAN_ADI = /\b[\w-]+\.(at|ch|com|net|org|fm|it|de|fr|es|nl|uk|co|tr|radio|ca|ie)\b/i;

/* GÜN BATIMI RADYOSU — her an dünyada bir yerde güneş batıyor. O an yerel gün batımını
 * yaşayan (±25 dk) şehirlerin izinli radyoları ve çaldıkları şarkı; altta sıradaki gün batımları.
 *
 * Yük: yeni sorgu yok. Radyolar ve şu an çalan lib/now'daki önbellekli yoldan gelir
 * (liste örnek başına 10 dk, şu an çalan Hetzner'deki anlık dosyadan, 30 sn). Yalnız
 * uygulamada izinli radyolar (app_izinli); meta_gizli radyolarda şarkı gelmez (now.ts boş bırakır).
 * Gün batımı lib/gunes.ts'de NOAA formülüyle hesaplanır.
 */

export const PENCERE_DK = 25;

/* Konum tablosu: saat dilimi → o dilimin şehri. Veritabanında koordinat yok; radyonun yeri
 * ülkesinin SAAT_DILIMI şehri (lib/ulkeler.ts), istisna dilimlerde (saat-dilimi-veri.json:
 * Los Angeles, Chicago, Adelaide, Melbourne, Hobart) o şehir. lt/mk: gece-yarisi EK_DILIM. */
export const KONUM: Record<string, { enlem: number; boylam: number; tr: string; en: string }> = {
  "Europe/Istanbul": { enlem: 41.01, boylam: 28.98, tr: "İstanbul", en: "Istanbul" },
  "Europe/Berlin": { enlem: 52.52, boylam: 13.405, tr: "Berlin", en: "Berlin" },
  "Europe/Paris": { enlem: 48.857, boylam: 2.352, tr: "Paris", en: "Paris" },
  "Europe/London": { enlem: 51.507, boylam: -0.128, tr: "Londra", en: "London" },
  "America/New_York": { enlem: 40.713, boylam: -74.006, tr: "New York", en: "New York" },
  "Europe/Rome": { enlem: 41.903, boylam: 12.496, tr: "Roma", en: "Rome" },
  "Europe/Madrid": { enlem: 40.417, boylam: -3.704, tr: "Madrid", en: "Madrid" },
  "Europe/Amsterdam": { enlem: 52.37, boylam: 4.895, tr: "Amsterdam", en: "Amsterdam" },
  "Europe/Brussels": { enlem: 50.85, boylam: 4.352, tr: "Brüksel", en: "Brussels" },
  "Europe/Zurich": { enlem: 47.377, boylam: 8.541, tr: "Zürih", en: "Zurich" },
  "Europe/Vienna": { enlem: 48.208, boylam: 16.373, tr: "Viyana", en: "Vienna" },
  "Europe/Lisbon": { enlem: 38.722, boylam: -9.139, tr: "Lizbon", en: "Lisbon" },
  "Europe/Athens": { enlem: 37.984, boylam: 23.728, tr: "Atina", en: "Athens" },
  "Europe/Stockholm": { enlem: 59.329, boylam: 18.069, tr: "Stockholm", en: "Stockholm" },
  "Europe/Oslo": { enlem: 59.914, boylam: 10.752, tr: "Oslo", en: "Oslo" },
  "Europe/Copenhagen": { enlem: 55.676, boylam: 12.568, tr: "Kopenhag", en: "Copenhagen" },
  "Europe/Helsinki": { enlem: 60.17, boylam: 24.938, tr: "Helsinki", en: "Helsinki" },
  "Europe/Dublin": { enlem: 53.35, boylam: -6.26, tr: "Dublin", en: "Dublin" },
  "Europe/Warsaw": { enlem: 52.23, boylam: 21.012, tr: "Varşova", en: "Warsaw" },
  "Europe/Prague": { enlem: 50.076, boylam: 14.438, tr: "Prag", en: "Prague" },
  "Europe/Budapest": { enlem: 47.498, boylam: 19.04, tr: "Budapeşte", en: "Budapest" },
  "Europe/Bucharest": { enlem: 44.427, boylam: 26.103, tr: "Bükreş", en: "Bucharest" },
  "Asia/Tokyo": { enlem: 35.676, boylam: 139.65, tr: "Tokyo", en: "Tokyo" },
  "Asia/Seoul": { enlem: 37.567, boylam: 126.978, tr: "Seul", en: "Seoul" },
  "Asia/Kolkata": { enlem: 22.573, boylam: 88.364, tr: "Kalküta", en: "Kolkata" },
  "America/Sao_Paulo": { enlem: -23.551, boylam: -46.633, tr: "São Paulo", en: "São Paulo" },
  "America/Argentina/Buenos_Aires": { enlem: -34.604, boylam: -58.382, tr: "Buenos Aires", en: "Buenos Aires" },
  "America/Mexico_City": { enlem: 19.433, boylam: -99.133, tr: "Meksiko", en: "Mexico City" },
  "America/Toronto": { enlem: 43.653, boylam: -79.383, tr: "Toronto", en: "Toronto" },
  "Australia/Sydney": { enlem: -33.869, boylam: 151.209, tr: "Sidney", en: "Sydney" },
  "Africa/Johannesburg": { enlem: -26.204, boylam: 28.047, tr: "Johannesburg", en: "Johannesburg" },
  "Europe/Moscow": { enlem: 55.756, boylam: 37.617, tr: "Moskova", en: "Moscow" },
  "Europe/Kyiv": { enlem: 50.45, boylam: 30.523, tr: "Kiev", en: "Kyiv" },
  "Europe/Belgrade": { enlem: 44.787, boylam: 20.457, tr: "Belgrad", en: "Belgrade" },
  "Europe/Zagreb": { enlem: 45.815, boylam: 15.982, tr: "Zagreb", en: "Zagreb" },
  "Europe/Sofia": { enlem: 42.698, boylam: 23.322, tr: "Sofya", en: "Sofia" },
  "Atlantic/Reykjavik": { enlem: 64.147, boylam: -21.942, tr: "Reykjavik", en: "Reykjavik" },
  "Asia/Shanghai": { enlem: 31.23, boylam: 121.474, tr: "Şanghay", en: "Shanghai" },
  "Asia/Almaty": { enlem: 43.238, boylam: 76.946, tr: "Almatı", en: "Almaty" },
  "Asia/Jakarta": { enlem: -6.208, boylam: 106.846, tr: "Cakarta", en: "Jakarta" },
  "Asia/Bangkok": { enlem: 13.756, boylam: 100.502, tr: "Bangkok", en: "Bangkok" },
  "Asia/Ho_Chi_Minh": { enlem: 10.823, boylam: 106.63, tr: "Ho Chi Minh Kenti", en: "Ho Chi Minh City" },
  "Asia/Manila": { enlem: 14.6, boylam: 120.984, tr: "Manila", en: "Manila" },
  "America/Santiago": { enlem: -33.449, boylam: -70.669, tr: "Santiago", en: "Santiago" },
  "America/Bogota": { enlem: 4.711, boylam: -74.072, tr: "Bogota", en: "Bogotá" },
  "America/Lima": { enlem: -12.046, boylam: -77.043, tr: "Lima", en: "Lima" },
  "Africa/Casablanca": { enlem: 33.573, boylam: -7.59, tr: "Kazablanka", en: "Casablanca" },
  "Africa/Cairo": { enlem: 30.044, boylam: 31.236, tr: "Kahire", en: "Cairo" },
  "Asia/Dubai": { enlem: 25.205, boylam: 55.271, tr: "Dubai", en: "Dubai" },
  "Africa/Lagos": { enlem: 6.524, boylam: 3.379, tr: "Lagos", en: "Lagos" },
  "Africa/Nairobi": { enlem: -1.286, boylam: 36.817, tr: "Nairobi", en: "Nairobi" },
  // İstisna dilimler (saat-dilimi-veri.json)
  "America/Los_Angeles": { enlem: 34.052, boylam: -118.244, tr: "Los Angeles", en: "Los Angeles" },
  "America/Chicago": { enlem: 41.878, boylam: -87.63, tr: "Chicago", en: "Chicago" },
  "Australia/Adelaide": { enlem: -34.929, boylam: 138.601, tr: "Adelaide", en: "Adelaide" },
  "Australia/Melbourne": { enlem: -37.814, boylam: 144.963, tr: "Melbourne", en: "Melbourne" },
  "Australia/Hobart": { enlem: -42.882, boylam: 147.327, tr: "Hobart", en: "Hobart" },
  // Listede başkentte olmayan iki ülke (gece-yarisi EK_DILIM)
  "Europe/Vilnius": { enlem: 54.687, boylam: 25.28, tr: "Vilnius", en: "Vilnius" },
  "Europe/Skopje": { enlem: 41.998, boylam: 21.425, tr: "Üsküp", en: "Skopje" },
  "America/Edmonton": { enlem: 51.045, boylam: -114.072, tr: "Calgary", en: "Calgary" },
  "Europe/Riga": { enlem: 56.95, boylam: 24.106, tr: "Riga", en: "Riga" },
  "Europe/Luxembourg": { enlem: 49.612, boylam: 6.13, tr: "Lüksemburg", en: "Luxembourg" },
};

export type GbRadyo = { slug: string; ad: string; artist: string | null; title: string | null };

export type GbYer = {
  tz: string;
  ulke: string;
  sehir: { tr: string; en: string };
  batis: string; // gün batımı anı (UTC ISO)
};

export type GbSimdi = GbYer & { radyolar: GbRadyo[] };

export type GbVeri = {
  simdi: string;
  deneme: boolean; // saat kaydırılmış (yalnız yerel geliştirme): şarkılar yine şu anın yayınından
  okunamadi: boolean;
  simdikiler: GbSimdi[]; // gün batımına ±25 dk olan yerler, en yeni batan üstte
  siradakiler: GbYer[]; // önümüzdeki 24 saatte gün batımı, yer başına bir kez
  ozelGun: { istanbulBatis: string } | null; // 21 Aralık 2026 (İstanbul tarihi)
};

const OZEL_GUN = "2026-12-21";

function istanbulTarihi(t: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
}

function sira(u: string): number {
  return (ULKELER as Record<string, { sira: number }>)[u]?.sira ?? 80;
}

export async function gunBatimi(simdi = Date.now(), deneme = false): Promise<GbVeri> {
  let istasyonlar: Awaited<ReturnType<typeof aktifIstasyonlar>> = [];
  let okunamadi = false;
  try {
    istasyonlar = await aktifIstasyonlar({ uygulama: true, onbellekli: true });
  } catch (e) {
    console.warn("gün batımı: radyolar okunamadı:", (e as Error).message);
    okunamadi = true;
  }

  // Radyolar saat dilimine (= yer) göre toplanır.
  const yerler = new Map<string, { ulke: string; radyolar: GbRadyo[] }>();
  for (const s of istasyonlar) {
    const tz = istasyonDilimi(s.slug);
    if (!tz || !KONUM[tz]) continue;
    let y = yerler.get(tz);
    if (!y) yerler.set(tz, (y = { ulke: s.country, radyolar: [] }));
    const np = s.nowPlaying;
    // Yayın dolgusu ("FM4 Soundpark | fm4.orf.at", reklam kuşakları) şarkı gibi görünmesin.
    const dolgu = np && (!listeParcasi(np) || ALAN_ADI.test(`${np.artist ?? ""} ${np.title ?? np.rawTitle ?? ""}`));
    y.radyolar.push({
      slug: s.slug,
      ad: s.name,
      artist: dolgu ? null : np?.artist ?? null,
      title: dolgu ? null : np?.title ?? np?.rawTitle ?? null,
    });
  }

  const pencere = PENCERE_DK * 60000;
  const simdikiler: GbSimdi[] = [];
  const siradakiler: GbYer[] = [];
  for (const [tz, y] of yerler) {
    const k = KONUM[tz];
    const temel = { tz, ulke: y.ulke, sehir: { tr: k.tr, en: k.en } };
    const batislar = gunBatimlari(simdi - pencere, simdi + 864e5, k.enlem, k.boylam);
    const yakin = batislar.find((b) => Math.abs(b - simdi) <= pencere);
    if (yakin !== undefined) {
      const radyolar = [...y.radyolar].sort((a, b) => Number(!a.title) - Number(!b.title) || a.ad.localeCompare(b.ad));
      simdikiler.push({ ...temel, batis: new Date(yakin).toISOString(), radyolar });
    }
    // Şu an gün batımında olan yer çizelgede yarına yeniden yazılmaz.
    const sonraki = yakin === undefined ? batislar.find((b) => b > simdi + pencere) : undefined;
    if (sonraki !== undefined) siradakiler.push({ ...temel, batis: new Date(sonraki).toISOString() });
  }
  simdikiler.sort((a, b) => Date.parse(a.batis) - Date.parse(b.batis) || sira(a.ulke) - sira(b.ulke));
  siradakiler.sort((a, b) => Date.parse(a.batis) - Date.parse(b.batis) || sira(a.ulke) - sira(b.ulke));

  let ozelGun: GbVeri["ozelGun"] = null;
  if (istanbulTarihi(simdi) === OZEL_GUN) {
    const ist = KONUM["Europe/Istanbul"];
    const b = gunBatimlari(Date.UTC(2026, 11, 21), Date.UTC(2026, 11, 22), ist.enlem, ist.boylam)[0];
    ozelGun = { istanbulBatis: new Date(b).toISOString() };
  }

  return { simdi: new Date(simdi).toISOString(), deneme, okunamadi, simdikiler, siradakiler, ozelGun };
}

/** ?simdi= yalnız yerel geliştirmede saati kaydırır (gece-yarisi istekCoz deseni). */
export function istekCoz(p: { simdi?: string | null }) {
  let simdi = Date.now();
  let deneme = false;
  if (process.env.NODE_ENV !== "production" && p.simdi && !Number.isNaN(Date.parse(p.simdi))) {
    simdi = Date.parse(p.simdi);
    deneme = true;
  }
  return { simdi, deneme };
}
