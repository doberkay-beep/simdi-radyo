import KayitSaati from "@/components/KayitSaati";
import { GIZLI } from "@/lib/ulke-kilidi";
import { ULKELER, istasyonUlkesi } from "@/lib/ulkeler";
import { epostali, karneSuz, yayinNotu } from "@/lib/cop";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import { getSupabase } from "@/lib/supabase";
import UygulamadaDinle from "@/components/UygulamadaDinle";
import StationPlayer from "@/components/StationPlayer";
import { APP_STORE } from "@/lib/magaza";
import CanliParca from "@/components/CanliParca";
import Notlar from "@/components/Notlar";
import { YanlisSarki } from "@/components/GeriBildirim";
import { istasyonKendiSozu, istasyonTanimi } from "@/lib/istasyon-tanim";
import EmbedKopya from "@/components/EmbedKopya";
import RozetPaylas from "@/components/RozetPaylas";
import DilToggle from "@/components/DilToggle";
import { TUR_EPIGRAF } from "@/lib/sozler";
import { dilSunucu } from "@/lib/dil-sunucu";
import { ceviri, turAdi } from "@/lib/i18n-core";
import { turSlug } from "@/lib/turler";
import { parcaSlug } from "@/lib/parca";
import { ACIK_KALAN, sarkiliRadyolar } from "@/lib/sarki-verisi";
import { GUN_LISTESI, gunListesi } from "@/lib/gun-listesi";
import GunListesi from "@/components/GunListesi";

// Her istasyona kendi SEO sayfası ("X Radyo canlı dinle"). 4 Ara 2026: sayfada ses çalınmaz,
// "Uygulamada dinle" düğmesi uygulamalara götürür (StationPlayer).
export const revalidate = 3600; // 1 saat — istasyon_ozet ağır (7 Eki, 21 Eki 2026)

const DEFAULT_ACCENT = "#6b7280";

type Station = {
  id: number;
  app_izinli?: boolean | null;
  slug: string;
  name: string;
  city: string | null;
  frequency: string | null;
  accent_color: string | null;
  genre: string | null;
  homepage: string | null;
  meta_gizli?: boolean;
  logo_url?: string | null;
  band?: string | null;
};

async function getStation(slug: string): Promise<Station | null> {
  try {
    const supa = getSupabase();
    const { data } = await supa
      .from("stations")
      .select("id, slug, name, city, frequency, accent_color, genre, homepage, meta_gizli, logo_url, app_izinli, band")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    return (data as Station) ?? null;
  } catch {
    return null;
  }
}

type Benzer = { slug: string; name: string; city: string | null; frequency: string | null; accent_color: string | null; band: string | null; ortak?: number };

async function getSimilar(slug: string, genre: string | null): Promise<Benzer[]> {
  const supa = getSupabase();
  // Benzerlik motoru (benzerler RPC, ortak şarkılara göre Jaccard) ~36 sn sürüyor ve 8 sn sınırında
  // düşüp disk bütçesini harcıyordu (21 Eki 2026). Önbellek tablosu gelene dek tür eşi kullanılır.
  if (!genre) return [];
  try {
    const { data } = await supa
      .from("stations")
      .select("id, slug, name, city, frequency, accent_color, band, app_izinli")
      .eq("genre", genre)
      .eq("is_active", true)
      .order("id", { ascending: true });
    const hepsi = (data ?? []) as (Benzer & { id: number; app_izinli: boolean | null })[];
    // 1 Oca 2027: önce aynı ülkenin radyoları, sonra uygulamada dinlenebilenler. Sıra radyonun kendi yerinden
    // başlar; yoksa aynı türdeki bütün sayfalar hep aynı yedi radyoyu gösteriyordu.
    const yer = Math.max(0, hepsi.findIndex((s) => s.slug === slug));
    const sirali = [...hepsi.slice(yer), ...hepsi.slice(0, yer)].filter((s) => s.slug !== slug && !GIZLI[s.slug]);
    const ulke = istasyonUlkesi(slug);
    const puan = (s: (typeof hepsi)[number]) => (istasyonUlkesi(s.slug) === ulke ? 0 : 2) + (s.app_izinli ? 0 : 1);
    return sirali.sort((a, b) => puan(a) - puan(b)).slice(0, 7);
  } catch {
    return [];
  }
}

// Haftalık karne (istasyon rozeti için) — istasyon_ozet RPC.
async function getKarne(slug: string): Promise<{ kez7: number; farkliSarki: number; sarki: { artist: string; title: string } | null } | null> {
  try {
    const { data } = await getSupabase().rpc("istasyon_ozet", { p_slug: slug });
    return karneSuz((data as { kez7: number; farkliSarki: number; sarki: { artist: string; title: string } | null } | null) ?? null);
  } catch {
    return null;
  }
}

// İstasyonun "kişiliği" — arşivde en çok çaldığı sanatçılar.
async function getTopArtists(slug: string): Promise<{ artist: string; adet: number }[]> {
  try {
    const supa = getSupabase();
    const { data: st } = await supa.from("stations").select("id").eq("slug", slug).maybeSingle();
    if (!st) return [];
    const { data } = await supa
      .from("plays")
      .select("artist, title")
      .eq("station_id", (st as { id: number }).id)
      .order("started_at", { ascending: false })
      .limit(500);
    const say = new Map<string, number>();
    for (const p of (data ?? []) as { artist: string | null; title: string | null }[]) {
      const a = p.artist?.trim();
      if (!a || a.length < 2 || a === p.title) continue;
      say.set(a, (say.get(a) || 0) + 1);
    }
    return [...say.entries()]
      .map(([artist, adet]) => ({ artist, adet }))
      .filter((x) => x.adet >= 2)
      .sort((a, b) => b.adet - a.adet)
      .slice(0, 6);
  } catch {
    return [];
  }
}

// İstasyonun "son çalınanlar" akışı — arşivi görünür kılar (taze + benzersiz
// içerik; rakip agregatörlerde yok). Tekrar eden parçalar /parca sayfasına
// iç link alır (yalnızca sayfası KESİN olanlar → kırık link yok).
type SonCalan = { title: string; artist: string | null; pslug: string; at: string; linkli: boolean };
async function getRecentPlays(slug: string): Promise<SonCalan[]> {
  try {
    const supa = getSupabase();
    const { data: st } = await supa.from("stations").select("id, name").eq("slug", slug).maybeSingle();
    if (!st) return [];
    const { data } = await supa
      .from("plays")
      .select("artist, title, raw_title, started_at")
      .eq("station_id", (st as { id: number }).id)
      .order("started_at", { ascending: false })
      .limit(60);
    const ham = ((data ?? []) as { artist: string | null; title: string | null; raw_title: string | null; started_at: string }[])
      .filter((p) => !epostali(p.artist, p.title, p.raw_title) && !yayinNotu(p, (st as { name: string }).name));
    // parca slug'a göre pencere içi sayım — 2+ ise /parca sayfası kesin var.
    const say = new Map<string, number>();
    for (const p of ham) {
      const t = (p.title || p.raw_title || "").trim();
      const ps = parcaSlug(t);
      if (ps) say.set(ps, (say.get(ps) || 0) + 1);
    }
    const out: SonCalan[] = [];
    let oncekiPs = "";
    for (const p of ham) {
      const t = (p.title || p.raw_title || "").trim();
      if (!t) continue;
      const ps = parcaSlug(t);
      if (!ps || ps === oncekiPs) continue; // ardışık tekrarı ele
      oncekiPs = ps;
      out.push({
        title: t,
        artist: p.artist?.trim() && p.artist.trim() !== t ? p.artist.trim() : null,
        pslug: ps,
        at: p.started_at,
        linkli: (say.get(ps) || 0) >= 2,
      });
      if (out.length >= 14) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function getNowPlaying(slug: string) {
  try {
    const supa = getSupabase();
    const { data: st } = await supa.from("stations").select("id, name").eq("slug", slug).maybeSingle();
    if (!st) return null;
    const { data } = await supa
      .from("now_playing")
      .select("artist, title, raw_title")
      .eq("station_id", (st as { id: number }).id)
      .maybeSingle();
    const np = (data as { artist: string | null; title: string | null; raw_title: string | null }) ?? null;
    return np && yayinNotu(np, (st as { name: string }).name) ? null : np; // jenerik, haber, reklam: şarkı değil
  } catch {
    return null;
  }
}

/** Bu sayfada gösterecek şarkı var mı? Radyo listeyi gizletmişse de yok sayılır. Okunamazsa "var" kabul edilir. */
async function sarkiVar(s: Station): Promise<boolean> {
  if (s.meta_gizli === true) return false;
  const l = await sarkiliRadyolar();
  return !l || l.has(s.id);
}

function trackText(np: { artist: string | null; title: string | null; raw_title: string | null } | null): string | null {
  if (!np) return null;
  const a = np.artist?.trim() || null;
  const t = np.title?.trim() || null;
  if (a && t && a !== t) return `${a} — ${t}`;
  return t || np.raw_title || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = await getStationC(slug);
  const dil = await dilSunucu();
  const en = dil === "en";
  if (!s) return { title: en ? "Station not found — nowby." : "İstasyon bulunamadı — nowby." };
  const bits = [s.frequency, s.city].filter(Boolean).join(" · ");
  // 8 Ara 2026: yalnız uygulamada olan (app_izinli) radyolar "Canlı Dinle" der. Diğerleri web'de de
  // uygulamada da çalmaz; onların başlığı insanların aradığı öteki biçimi taşır: "frekans", "şu an çalan şarkı".
  // Kanıt (Google otomatik tamamlama, 8 Ara): "kafa radyo canlı dinle", "kafa radyo frekans",
  // "habertürk radyo frekans", "radyo 7 şu an çalan şarkı", "radyoda şu an ne çalıyor".
  const izinli = s.app_izinli === true;
  const yer = bits ? ` (${bits})` : "";
  // 17 Ara 2026: arama açıklamasında anlık şarkı adı yok. Yayın akışından gelen ham başlıklar
  // ("…-lyrics (BULMP3.NET)" gibi) arama sonucuna düşüyordu; Google zaten eski hâlini gösterir.
  // Şarkı sayfanın kendisinde canlı kalır.
  // 23 Ara 2026: şarkı bilgisi olmayan sayfa "çalan şarkı" vaat etmez; uygulamada da yoksa dizine girmez.
  // Dört radyoda saatli bugün/dün listesi var. Kanıt (Google otomatik tamamlama, 23 Ara): "show radyo bugün çalan
  // şarkılar", "joy türk te bugün çalan şarkılar", "radyo viva bugün çalan şarkılar", "max fm de bugün çalan şarkılar".
  const sarkili = await sarkiVar(s);
  const gunlu = GUN_LISTESI.includes(slug);
  const desc = !sarkili
    ? en
      ? izinli ? `Listen to ${s.name}${yer} live in the nowby. app.` : `${s.name}${yer}: station details and official site.`
      : izinli ? `${s.name}${yer} nowby. uygulamasında canlı dinle.` : `${s.name}${yer}: radyo bilgileri ve resmî sitesi.`
    : gunlu
    ? en
      ? `Songs played on ${s.name}${yer} today and yesterday, with times. Listen live in the nowby. app.`
      : `${s.name}${yer} bugün ve dün çalan şarkılar, saat saat. Uygulamada canlı dinle.`
    : en
    ? izinli
      ? `Listen to ${s.name}${yer} live in the nowby. app — see what's playing right now.`
      : `${s.name}${yer}: what's playing now, frequency, recent plays and most played artists.`
    : izinli
      ? `${s.name}${yer} nowby. uygulamasında canlı dinle, şu an çalan şarkıyı gör.`
      : `${s.name}${yer}: şu an çalan şarkı, frekans, son çalanlar ve en çok çalan sanatçılar.`;
  return {
    ...(!sarkili && !izinli && !ACIK_KALAN.includes(slug) ? { robots: { index: false, follow: true } } : {}),
    title: !sarkili
      ? izinli
        ? en ? `${s.name} Live | nowby.` : `${s.name} Canlı Dinle | nowby.`
        : `${s.name} | nowby.`
      : gunlu
      ? en
        ? `${s.name} — Songs Played Today and Yesterday | nowby.`
        : `${s.name} Bugün Çalan Şarkılar, Canlı Dinle | nowby.`
      : en
      ? izinli
        ? `${s.name} Live — What's Playing Now | nowby.`
        : s.frequency
          ? `${s.name} — What's Playing Now, Frequency | nowby.`
          : `${s.name} — What's Playing Now, Recent Plays | nowby.`
      : izinli
        ? `${s.name} Canlı Dinle — Şu An Çalan Şarkı | nowby.`
        : s.frequency
          ? `${s.name} Frekans ve Şu An Çalan Şarkı | nowby.`
          : `${s.name} Şu An Çalan Şarkı ve Son Çalanlar | nowby.`,
    description: desc,
    alternates: { canonical: `/radyo/${slug}` },
    openGraph: {
      title: izinli ? (en ? `${s.name} — listen live` : `${s.name} — canlı dinle`) : sarkili ? (en ? `${s.name} — what's playing now` : `${s.name} — şu an çalan`) : s.name,
      description: desc,
      type: "music.radio_station",
      images: [{ url: `/api/kart/${slug}`, width: 1200, height: 630, alt: `${s.name} — şimdi çalıyor` }],
    },
    twitter: { card: "summary_large_image", images: [`/api/kart/${slug}`] },
    // iPhone Safari'de "Uygulamada aç" şeridi: yalnız izinli radyolar; dokununca bu radyoyu çalar.
    ...(s.app_izinli ? { itunes: { appId: "6825787056", appArgument: `nowby://cal/${slug}` } } : {}),
  };
}

// Sayfa dil çerezi okuduğu için dinamik (her ziyarette çalışır). Ağır sorgular
// bu yüzden veri katmanında önbelleklenir (7 Eki 2026 Disk IO kesintisi).
const getStationC = unstable_cache(getStation, ["radyo-istasyon-2"], { revalidate: 600 });
const getNowPlayingC = unstable_cache(getNowPlaying, ["radyo-calan-2"], { revalidate: 30 });
const getSimilarC = unstable_cache(getSimilar, ["radyo-benzer-2"], { revalidate: 21600 });
const getTopArtistsC = unstable_cache(getTopArtists, ["radyo-sanatci"], { revalidate: 3600 });
const getRecentPlaysC = unstable_cache(getRecentPlays, ["radyo-son-2"], { revalidate: 300 });
const getKarneC = unstable_cache(getKarne, ["radyo-karne-3"], { revalidate: 3600 });

export default async function StationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getStationC(slug);
  if (!s) notFound();
  // meta_gizli: radyo şu an çalan / geçmişin gösterilmesini istemedi (Vanilla Radio koşulu, 28 Eki).
  const gizli = s.meta_gizli === true;
  const sarkili = await sarkiVar(s);
  const np = !sarkili ? null : await getNowPlayingC(slug);
  const track = trackText(np);
  const accent = s.accent_color || DEFAULT_ACCENT;
  const gunlu = sarkili && GUN_LISTESI.includes(slug);
  const [bugun, dun] = gunlu ? await Promise.all([gunListesi(slug, 0), gunListesi(slug, 1)]) : [null, null];
  const gunListesiVar = !!(bugun?.parcalar.length || dun?.parcalar.length);
  const [similar, topArtists, recent, karne] = await Promise.all([
    getSimilarC(slug, s.genre),
    gizli ? Promise.resolve([]) : getTopArtistsC(slug),
    !sarkili ? Promise.resolve([]) : getRecentPlaysC(slug),
    gizli ? Promise.resolve(null) : getKarneC(slug),
  ]);
  const dil = await dilSunucu();
  const T = (k: string) => ceviri(dil, k);
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const saat = (iso: string) => {
    // 23 Ara 2026: sunucu UTC çalışır; saatler Türkiye'ye göre 3 saat geri görünüyordu.
    const d = new Date(Date.parse(iso) + 3 * 3600_000);
    return `${pad2(d.getUTCDate())}.${pad2(d.getUTCMonth() + 1)} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RadioStation",
        "@id": `https://nowby.co/radyo/${slug}#station`,
        name: s.name,
        url: `https://nowby.co/radyo/${slug}`,
        ...(s.genre ? { genre: s.genre } : {}),
        ...(s.city ? { areaServed: s.city } : {}),
        ...(s.homepage ? { sameAs: s.homepage } : {}),
        ...(track
          ? {
              subjectOf: {
                "@type": "BroadcastEvent",
                name: `${s.name} — şu an çalıyor`,
                isLiveBroadcast: true,
                ...(track ? { description: track } : {}),
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "nowby.", item: "https://nowby.co" },
          { "@type": "ListItem", position: 2, name: s.name, item: `https://nowby.co/radyo/${slug}` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <header className="ust-cubuk radyo-ust flex items-center justify-end">
          <span className="flex items-center gap-3">
            <DilToggle />
          </span>
        </header>

        {/* Resmî logo + site — radyonun istediği gibi net ve değiştirilmeden */}
        {s.logo_url ? (
          <div className="mb-6 flex items-center gap-4">
            <img src={s.logo_url} alt={`${s.name} logo`} width={96} height={96} className="h-24 w-24 shrink-0 rounded-2xl bg-white object-contain p-1" />
            {s.homepage ? (
              <a href={s.homepage} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--fg)" }}>
                {T("radyo.resmiSite")} {s.homepage.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </a>
            ) : null}
          </div>
        ) : null}

        {/* Sahne: ilk ekranın tamamı bu radyo */}
        <section className="radyo-sahne">
          <p className="radyo-kunye">
            {[s.frequency && /^[\d.]+$/.test(s.frequency) ? `${s.frequency} FM` : s.frequency, turAdi(dil, s.genre), s.city].filter(Boolean).join(" · ") || T("radyo.canliRadyo")}
          </p>
          <h1 className={s.name.length > 26 ? "radyo-ad enuzun" : s.name.length > 13 ? "radyo-ad uzun" : "radyo-ad"}>{s.name}</h1>
          {istasyonTanimi(slug, dil) && <p className="radyo-tanim">{istasyonTanimi(slug, dil)}</p>}
          {istasyonKendiSozu(slug) && <p className="radyo-tanim" lang={istasyonKendiSozu(slug)!.dil}>“{istasyonKendiSozu(slug)!.metin}”</p>}
          {sarkili && <div className="radyo-calan">
            <CanliParca slug={slug} initial={track} initialArtist={np?.artist ?? null} etiket={T("radyo.simdiCaliyor")} canliEtiket={T("radyo.canli")} bosMetin={T("radyo.canliYayin")} sanatciBagi={s.band === "tr"} />
          </div>}
          <div data-yer="radyo-ust"><StationPlayer slug={slug} name={s.name} accent="#3fb8c0" izinli={s.app_izinli === true} resmiSite={s.homepage ?? null} /></div>
          {sarkili && <div className="radyo-yanlis"><YanlisSarki slug={slug} /></div>}
        </section>

        {gunListesiVar && bugun && dun && (
          <div className="gun-kap">
            {bugun.parcalar.length > 0 && dun.parcalar.length > 0 && (
              <nav className="gun-gec" aria-label={dil === "en" ? "Day" : "Gün"}>
                <a href="#bugun">{dil === "en" ? "Today" : "Bugün"}</a>
                <a href="#dun">{dil === "en" ? "Yesterday" : "Dün"}</a>
              </nav>
            )}
            <GunListesi id="bugun" dil={dil} gun={bugun.gun} parcalar={bugun.parcalar} acik
              baslik={dil === "en" ? `Songs played on ${s.name} today` : `${s.name} bugün çalan şarkılar`} />
            <aside className="gun-cagri" data-yer="gun-listesi">
              <p>
                {dil === "en"
                  ? `Don't miss the next one: listen to ${s.name} live and see the song's name as it plays.`
                  : `Sıradaki şarkıyı kaçırma: ${s.name} yayınını canlı dinle, şarkının adını çalarken gör.`}
              </p>
              <UygulamadaDinle />
            </aside>
            <GunListesi id="dun" dil={dil} gun={dun.gun} parcalar={dun.parcalar} acik={bugun.parcalar.length === 0}
              baslik={dil === "en" ? `Songs played on ${s.name} yesterday` : `${s.name} dün çalan şarkılar`} />
            <p className="gun-not">
              {dil === "en"
                ? "The list comes from the station's own broadcast data. Some songs may be missing."
                : "Liste radyonun kendi yayın bilgisinden gelir. Arada eksik şarkı olabilir."}
            </p>
          </div>
        )}

        {turSlug(s.genre) && (
          <Link
            href={`/tur/${turSlug(s.genre)}`}
            className="mb-2 inline-block text-sm underline"
            style={{ color: "var(--fg)" }}
          >
            {dil === "en" ? `all ${turAdi(dil, s.genre)} stations →` : `tüm ${s.genre} radyoları →`}
          </Link>
        )}

        {/* Defter — birinci sınıf: oynatıcının hemen altında, göz önünde */}
        <Notlar slug={slug} accent="var(--glow)" />

        {/* 📻 İstasyon rozeti — radyonun haftalık karnesi (radyolar kendi hesaplarında paylaşsın) */}
        {/* Şarkı bilgisini ayrı yayınlamayan radyoda sayım yanıltır ("2 farklı şarkı"): karne çıkmaz. */}
        {karne && karne.kez7 >= 100 && (
          <div className="mt-8">
            <RozetPaylas
              taban={`/radyo/${slug}/rozet`}
              dosyaAdi={`nowby-${slug}-karne`}
              etiket={dil === "en" ? "Weekly report" : "Haftalık karne"}
              baslik={dil === "en" ? `${s.name} played ${karne.farkliSarki.toLocaleString("en-GB")} different songs in the last 7 days.` : `${s.name} son 7 günde ${karne.farkliSarki.toLocaleString("tr-TR")} farklı şarkı çaldı.`}
              aciklama={dil === "en" ? `Work in radio or listen to this station? Share the report.${karne.sarki ? ` Most played: “${karne.sarki.title}” — ${karne.sarki.artist}.` : ""}` : `Radyoda çalışıyor musun, dinleyicisi misin? Karneyi paylaş.${karne.sarki ? ` En sevdiği şarkı: “${karne.sarki.title}” — ${karne.sarki.artist}.` : ""}`}
              metin={dil === "en" ? `${s.name} played ${karne.farkliSarki.toLocaleString("en-GB")} different songs in the last 7 days${karne.sarki ? `; most played “${karne.sarki.title}” (${karne.sarki.artist})` : ""}. https://nowby.co/radyo/${slug}` : `${s.name} son 7 günde ${karne.farkliSarki.toLocaleString("tr-TR")} farklı şarkı çaldı${karne.sarki ? `; en sevdiği “${karne.sarki.title}” (${karne.sarki.artist})` : ""}. Haftalık karne: https://nowby.co/radyo/${slug}`}
            />
          </div>
        )}

        {!gunListesiVar && recent.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              {dil === "en" ? "recently played" : "son çalınanlar"}
            </h2>
            <ul className="flex flex-col">
              {recent.map((r, i) => {
                const ad = r.artist ? `${r.artist} — ${r.title}` : r.title;
                return (
                  <li
                    key={`${r.pslug}-${i}`}
                    className="flex items-center justify-between gap-3 border-b py-2.5 text-sm"
                    style={{ borderColor: "var(--line)" }}
                  >
                    {r.linkli ? (
                      <Link prefetch={false} href={`/arsiv?q=${encodeURIComponent(r.pslug.replace(/-/g, " "))}`} className="min-w-0 flex-1 truncate underline" style={{ color: "var(--fg)" }}>
                        {ad}
                      </Link>
                    ) : (
                      <span className="min-w-0 flex-1 truncate" style={{ color: "var(--fg)" }}>
                        {ad}
                      </span>
                    )}
                    <span className="shrink-0 tabular-nums text-xs" style={{ color: "var(--muted)" }}>
                      {dil === "en" ? <KayitSaati iso={r.at} /> : saat(r.at)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="epigraf mt-3 text-sm">
              {dil === "en"
                ? `Every "now" on ${s.name} is written to a permanent archive.`
                : `${s.name}'de çalan her "şimdi" kalıcı arşive yazılır.`}
            </p>
          </section>
        )}

        {topArtists.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              {dil === "en" ? `most played artists on ${s.name}` : `${s.name} en çok kimi çalıyor?`}
            </h2>
            <div className="flex flex-wrap gap-2">
              {topArtists.map((a) => (
                <span
                  key={a.artist}
                  className="text-sm"
                  style={{
                    borderColor: "var(--line)",
                    fontSize: `${Math.max(0.8, Math.min(1.3, 0.8 + (a.adet / topArtists[0].adet) * 0.5))}rem`,
                  }}
                >
                  {a.artist} <span style={{ color: "var(--muted)" }}>{a.adet}</span>
                </span>
              ))}
            </div>
          </section>
        )}

        {sarkili && <EmbedKopya slug={slug} name={s.name} />}

        {/* Türkçe yazılmış dizeler: çevrilmez, İngilizce sayfada çıkmaz. */}
        {dil !== "en" && s.genre && TUR_EPIGRAF[s.genre] && (
          <p className="epigraf mt-8 text-base">{TUR_EPIGRAF[s.genre]}</p>
        )}

        {similar.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              {T("radyo.benzer")}
            </h2>
            <div className="flex flex-col">
              {similar.map((o) => {
                return (
                  <Link prefetch={false}
                    key={o.slug}
                    href={`/radyo/${o.slug}`}
                    className="press flex items-center gap-3 border-b py-3"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                      style={{ background: "var(--bg2)", color: "var(--fg)" }}
                    >
                      {o.name.trim().charAt(0).toLocaleUpperCase("tr")}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold">{o.name}</span>
                      <span className="block truncate text-xs" style={{ color: "var(--muted)" }}>
                        {o.ortak
                          ? dil === "en" ? `${o.ortak} songs in common this month` : `bu ay ${o.ortak} ortak şarkı`
                          : (o.band === "int" ? o.city : o.frequency) || ULKELER[istasyonUlkesi(o.slug)][dil]}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <div data-yer="radyo-alt" className="read mt-8 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            {s.app_izinli === true ? (
              dil === "en" ? (
                <>
                  Listen to <strong style={{ color: "var(--fg)" }}>{s.name}</strong> live in the{" "}
                  <a href={APP_STORE} target="_blank" rel="noopener" className="underline" style={{ color: "var(--fg)" }}>
                    nowby. app
                  </a>
                  {sarkili ? " and see what's playing right now here." : "."}
                </>
              ) : (
                <>
                  <strong style={{ color: "var(--fg)" }}>{s.name}</strong> yayınını{" "}
                  <a href={APP_STORE} target="_blank" rel="noopener" className="underline" style={{ color: "var(--fg)" }}>
                    nowby. uygulamasında
                  </a>{" "}
                  canlı dinleyebilir{sarkili ? ", o an çalan parçayı burada görebilirsin." : "sin."}
                </>
              )
            ) : dil === "en" ? (
              <>
                {sarkili ? <>See what <strong style={{ color: "var(--fg)" }}>{s.name}</strong> is playing right now.</> : <>We can&apos;t show what <strong style={{ color: "var(--fg)" }}>{s.name}</strong> is playing.</>} This station isn&apos;t in the nowby. app yet{s.homepage ? "; you can listen on its official site." : "."}
              </>
            ) : (
              <>
                <strong style={{ color: "var(--fg)" }}>{s.name}</strong> yayınında {sarkili ? "o an çalan parçayı burada görebilirsin." : "çalan şarkıları gösteremiyoruz."} Bu radyo henüz nowby. uygulamasında yok{s.homepage ? "; yayını resmî sitesinden dinleyebilirsin." : "."}
              </>
            )}
            {s.homepage ? (
              <>
                {" "}
                {T("radyo.resmiSite")}{" "}
                <a href={s.homepage} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--fg)" }}>
                  {s.homepage.replace(/^https?:\/\//, "")}
                </a>
              </>
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}
