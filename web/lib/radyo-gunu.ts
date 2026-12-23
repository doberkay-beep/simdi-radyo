import { anSatirlari, guncelYil, istasyonDilimi, type GySatir } from "./gece-yarisi";
import { ULKELER } from "./ulkeler";

/* DÜNYA RADYO GÜNÜ — 13.02 günü, saat 13.02 (evrensel saat): bütün radyolarda aynı dakika.
 * Gün gelene kadar her günün 13.02'si prova olarak görünür; 13 Şubat'ın dakikası arşivde kalır. */

const HAZIR_DK = 6;
const GUN = 86400000;

export type RgGrup = { saat: string; ertesi: boolean; yerler: string[]; satirlar: GySatir[]; kalan: GySatir[] };
export type RgVeri = { yil: number; gun: string; prova: boolean; kalanGun: number; gruplar: RgGrup[] | null };

const an = (gun: string) => `${gun}T13:02:00.000Z`;

function yerel(tz: string, t: number) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return { gun: `${p.year}-${p.month}-${p.day}`, saat: `${p.hour}.${p.minute}` };
}

// Şarkı olmayan yayın bilgisi: reklam arası, haber/hava, radyonun kendi adı.
const DEGIL = /station will continue|adwtag|\badss?\b|radar musical|nachrichten|\bstiri\b|\bnews\b|haberler|megamix|[a-z]\.radio\b/i;
const duz = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]/gu, "");
const kacis = (s: string) => s.replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
function sarkiMi(x: GySatir): boolean {
  if (!x.title || !x.artist || DEGIL.test(`${x.title} ${x.artist}`)) return false;
  const ad = duz(x.ad), a = duz(x.artist), b = duz(x.title);
  const kendi = (s: string) => s.length > 3 && (ad.includes(s) || s.includes(ad));
  return !(kendi(a) || kendi(b));
}

const sira = (u: string) => (ULKELER as Record<string, { sira: number }>)[u]?.sira ?? 80;

/** Önce her ülkeden bir radyo, sonra ikinciler: kalabalık ülke listeyi tek başına doldurmasın. */
function karisik(s: GySatir[]): GySatir[] {
  const m = new Map<string, GySatir[]>();
  for (const x of [...s].sort((a, b) => sira(a.ulke) - sira(b.ulke) || a.ad.localeCompare(b.ad, "tr"))) {
    const l = m.get(x.ulke) ?? [];
    l.push(x);
    m.set(x.ulke, l);
  }
  const out: GySatir[] = [];
  for (let i = 0; out.length < s.length; i++) for (const l of m.values()) if (l[i]) out.push(l[i]);
  return out;
}

export async function radyoGunu(simdi = Date.now()): Promise<RgVeri> {
  const yil = guncelYil(simdi);
  const buyukGun = `${yil}-02-13`;
  const hedef = Date.parse(an(buyukGun));
  const prova = simdi < hedef + HAZIR_DK * 60000;
  let gun = buyukGun;
  if (prova) {
    gun = new Date(simdi).toISOString().slice(0, 10);
    if (simdi < Date.parse(an(gun)) + HAZIR_DK * 60000) gun = new Date(simdi - GUN).toISOString().slice(0, 10);
  }
  const bugun = new Date(simdi + 3 * 3600000).toISOString().slice(0, 10); // İstanbul günü
  const kalanGun = Math.max(0, Math.round((Date.parse(buyukGun) - Date.parse(bugun)) / GUN));
  try {
    const t = Date.parse(an(gun));
    const m = new Map<string, { saat: string; ertesi: boolean; s: GySatir[] }>();
    for (const x of await anSatirlari(an(gun))) {
      if (!sarkiMi(x)) continue; // yalnız sanatçısı ve adı belli şarkılar
      const y = yerel(istasyonDilimi(x.slug)!, t);
      const k = `${y.gun} ${y.saat}`;
      const g = m.get(k) ?? { saat: y.saat, ertesi: y.gun !== gun, s: [] };
      g.s.push({ ...x, title: kacis(x.title!), artist: kacis(x.artist!) });
      m.set(k, g);
    }
    const gruplar = [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([, g]) => {
      const s = karisik(g.s);
      const n = Math.max(6, new Set(s.map((x) => x.ulke)).size);
      return { saat: g.saat, ertesi: g.ertesi, yerler: [...new Set(s.map((x) => `${x.ulke}|${x.sehir ?? ""}`))], satirlar: s.slice(0, n), kalan: s.slice(n) };
    });
    return { yil, gun, prova, kalanGun, gruplar };
  } catch (e) {
    console.warn("radyo günü okunamadı:", (e as Error).message);
    return { yil, gun, prova, kalanGun, gruplar: null };
  }
}
