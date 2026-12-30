import { ARANAN_SANATCILAR, DOLGU_SLUG } from "@/lib/cop";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { sarkiSlug } from "@/lib/seoslug";
import { adDuzelt } from "@/lib/rapor";
import SanatciTakipDugme from "@/components/SanatciTakipDugme";
import RozetPaylas from "@/components/RozetPaylas";

// Sanatçı sayfası — "X radyoda ne kadar çalınıyor?" aramasının cevabı.
// ISR: saatte bir tazelenir; veri plays arşivinden (sanatci_ozet RPC).
export const revalidate = 21600; // 6 saat — sanatci_ozet/trend/benzer ağır (21 Eki 2026)

type Ozet = {
  ad: string;
  kez7: number;
  kez30: number;
  istasyonSay: number;
  sarkilar: { title: string; slug: string; kez: number }[];
  istasyonlar: { name: string; slug: string; kez: number }[];
  sonlar: { title: string; name: string; slug: string; started_at: string }[];
  suan: { name: string; slug: string; title: string | null }[] | null;
};

type Trend = { gunler: { gun: string; kez: number }[]; hafta_sira: number | null; hafta_kez: number | null; hafta_sanatci: number };

// Günlük sayım tablosundan trend (sanatci-trend.sql). Yoksa sayfa trendsiz çalışır.
async function trendAl(slug: string): Promise<Trend | null> {
  try {
    const { data, error } = await getSupabase().rpc("sanatci_trend", { p_slug: slug });
    return error ? null : ((data as Trend | null) ?? null);
  } catch {
    return null;
  }
}

// Aynı şarkının yazım varyantları ("Ara Beni" / "ARA BENİ") aynı slug'a düşer:
// tek satırda topla, en çok sayılan yazımı göster.
function sarkilariBirlestir(liste: Ozet["sarkilar"]): Ozet["sarkilar"] {
  const g = new Map<string, { title: string; slug: string; kez: number; enIyi: number }>();
  for (const s of liste) {
    const v = g.get(s.slug);
    if (!v) g.set(s.slug, { ...s, enIyi: s.kez });
    else {
      v.kez += s.kez;
      if (s.kez > v.enIyi) { v.title = s.title; v.enIyi = s.kez; }
    }
  }
  return [...g.values()].sort((a, b) => b.kez - a.kez).map(({ title, slug, kez }) => ({ title, slug, kez }));
}

async function ozetAl(slug: string): Promise<Ozet | null> {
  const { data } = await getSupabase().rpc("sanatci_ozet", { p_slug: slug });
  const o = (data as Ozet | null) ?? null;
  return o ? { ...o, ad: adDuzelt(o.ad), sarkilar: sarkilariBirlestir(o.sarkilar ?? []) } : null;
}

type Benzer = { slug: string; ad: string; ortak: number };

// "Bu radyolarda bunlar da çalıyor" — sanatçı sayfalarını birbirine bağlar (sanatci-benzer.sql).
// Fonksiyon yoksa ya da hata verirse blok hiç görünmez.
async function benzerAl(slug: string): Promise<Benzer[]> {
  try {
    const { data, error } = await getSupabase().rpc("sanatci_benzer", { p_slug: slug });
    if (error) return [];
    return ((data as Benzer[] | null) ?? []).filter((b) => b.slug && b.ad).map((b) => ({ ...b, ad: adDuzelt(b.ad) }));
  } catch {
    return [];
  }
}

// Günlük özet tablosu 1 Ekim 2026'da başladı: 30 gün dolana dek "30 gün" yerine başlangıç tarihi.
const OZET_BASLANGIC = Date.parse("2026-10-01T00:00:00+03:00");
const otuzGunEtiketi = () => (Date.now() - OZET_BASLANGIC < 30 * 864e5 ? "1 Ekim'den beri" : "son 30 günde");

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const o = await ozetAl(slug);
  if (!o) return { title: "Sanatçı bulunamadı | nowby." };
  if (DOLGU_SLUG.test(slug)) return { title: `${o.ad} | nowby.`, robots: { index: false, follow: false } };
  // 1 Ara 2026: sanatçı sayfalarının hepsi dizin dışı (Search Console: ~2.000 sayfa "tarandı, dizine eklenmedi";
  // tarama payı radyo, izin ve liste sayfalarına kalsın). Bağlantıları izlenir; sayfa ziyaretçi için aynen durur.
  const enCok = o.sarkilar[0];
  const haftaVar = o.kez7 > 0;
  return {
    // İnsanlar "X şarkıları", "X <şarkı adı>" diye arıyor; başlık bunu ve canlı sayıyı taşır.
    title: `${o.ad} şarkıları radyoda — ${haftaVar ? `bu hafta ${o.kez7}` : `${o.kez30}`} kez | nowby.`,
    description: `${enCok ? `Radyoda en çok çalan ${o.ad} şarkısı "${enCok.title}" (${enCok.kez} kez). ` : ""}Son 7 günde Türkiye radyolarında ${o.kez7} kez çaldı (${otuzGunEtiketi()} ${o.kez30} kez, ${o.istasyonSay} istasyon)${o.istasyonlar.length ? `; en çok ${o.istasyonlar.slice(0, 3).map((s) => s.name).join(", ")}` : ""}. Canlı sayım.`,
    alternates: { canonical: `/sanatci/${slug}` },
    // Aranan sanatçılar (ARANAN_SANATCILAR) dizinde kalır; geri kalanı dizin dışı.
    robots: ARANAN_SANATCILAR.includes(slug) ? { index: true, follow: true } : { index: false, follow: true },
    // Link paylaşılınca önizleme = sanatçının radyo rozeti.
    openGraph: {
      title: `${o.ad} — Türkiye radyolarında ${o.kez7 || o.kez30} kez`,
      images: [{ url: `/sanatci/${slug}/rozet?boyut=og`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [`/sanatci/${slug}/rozet?boyut=og`] },
  };
}

function nezaman(t: string): string {
  const dk = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 60000));
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} saat önce`;
  return `${Math.floor(sa / 24)} gün önce`;
}

export default async function Sayfa({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [o, trend, benzerler] = await Promise.all([ozetAl(slug), trendAl(slug), benzerAl(slug)]);
  if (!o) notFound();

  const enCok = o.sarkilar[0];
  // Her sayfaya kendine özgü, veriden kurulan bir paragraf (Google için özgün metin).
  const ozetCumle = [
    o.kez7 > 0
      ? `${o.ad} son 7 günde Türkiye radyolarında ${o.kez7} kez çaldı.`
      : `${o.ad} ${otuzGunEtiketi()} Türkiye radyolarında ${o.kez30} kez çaldı.`,
    enCok ? `Radyoda en çok çalan ${o.ad} şarkısı "${enCok.title}" (${enCok.kez} kez).` : "",
    o.istasyonlar.length >= 2
      ? `En çok ${o.istasyonlar.slice(0, 3).map((s) => s.name).join(", ")} çaldı; toplam ${o.istasyonSay} istasyon.`
      : "",
  ].filter(Boolean).join(" ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "MusicGroup", name: o.ad, url: `https://nowby.co/sanatci/${slug}` },
      {
        // "X radyoda kaç kez çaldı?" aramalarına doğrudan cevap
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `${o.ad} radyoda kaç kez çaldı?`,
            acceptedAnswer: { "@type": "Answer", text: `nowby'nin canlı sayımına göre ${o.ad} son 7 günde Türkiye radyolarında ${o.kez7} kez, ${otuzGunEtiketi()} ${o.kez30} kez çaldı (${o.istasyonSay} istasyon).` },
          },
          ...(enCok
            ? [{
                "@type": "Question",
                name: `Radyoda en çok çalan ${o.ad} şarkısı hangisi?`,
                acceptedAnswer: { "@type": "Answer", text: `${otuzGunEtiketi() === "son 30 günde" ? "Son 30 günde" : "1 Ekim'den beri"} radyoda en çok çalan ${o.ad} şarkısı "${enCok.title}" (${enCok.kez} kez).` },
              }]
            : []),
          ...(o.istasyonlar.length
            ? [{
                "@type": "Question",
                name: `${o.ad} hangi radyolarda çalıyor?`,
                acceptedAnswer: { "@type": "Answer", text: `${o.ad} şarkılarını en çok çalan radyolar: ${o.istasyonlar.slice(0, 5).map((s) => `${s.name} (${s.kez} kez)`).join(", ")}. Toplam ${o.istasyonSay} istasyonda çaldı.` },
              }]
            : []),
        ],
      },
    ],
  };
  const gunMax = Math.max(1, ...(trend?.gunler ?? []).map((g) => g.kez));

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <header className="mb-8">
          <p className="mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>
            radyo sayacı · canlı arşivden
          </p>
          <h1 className="brand mt-1 text-4xl font-bold tracking-tight">{o.ad}</h1>
          <p className="epigraf mt-2 text-[15px]">Türkiye radyolarında ne kadar çalınıyor — gerçek sayım.</p>
          <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>{ozetCumle}</p>
          <SanatciTakipDugme ad={o.ad} />
        </header>

        {/* Şu an çalıyor mu? */}
        {o.suan && o.suan.length > 0 && (
          <div className="mb-6 rounded-2xl border p-5" style={{ borderColor: "var(--accent, #e5382c)" }}>
            <p className="text-sm font-semibold">
              Şu an çalıyor:{" "}
              {o.suan.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && " · "}
                  <Link prefetch={false} href={`/radyo/${s.slug}`} className="underline">{s.name}</Link>
                  {s.title ? ` (${s.title})` : ""}
                </span>
              ))}
            </p>
          </div>
        )}

        {/* Sayılar */}
        <div className="mb-8 grid grid-cols-3 gap-3">
          {[
            { n: o.kez7, e: "son 7 günde" },
            { n: o.kez30, e: otuzGunEtiketi() },
            { n: o.istasyonSay, e: "istasyonda" },
          ].map((k) => (
            <div key={k.e} className="rounded-2xl border p-4 text-center" style={{ borderColor: "var(--line)" }}>
              <p className="text-3xl font-bold tabular-nums">{k.n}</p>
              <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{k.e === "istasyonda" ? k.e : k.e === "1 Ekim'den beri" ? `kez · ${k.e}` : `kez ${k.e}`}</p>
            </div>
          ))}
        </div>

        {/* Bu hafta raporda + son 30 gün grafiği (günlük sayım tablosundan) */}
        {trend && (trend.hafta_sira || trend.gunler.length > 1) && (
          <section className="mb-8 rounded-2xl border p-5" style={{ borderColor: "var(--line)" }}>
            {trend.hafta_sira && (
              <Link prefetch={false} href="/rapor" className="mb-4 flex items-baseline justify-between gap-3">
                <span className="text-sm">
                  Bu hafta <strong>Türkiye Radyo Raporu</strong>'nda{" "}
                  <strong style={{ color: "var(--glow-hi)" }}>{trend.hafta_sira}. sırada</strong>
                  <span style={{ color: "var(--muted)" }}> · {trend.hafta_sanatci} sanatçı arasında</span>
                </span>
                <span className="mono shrink-0 text-[10px] uppercase tracking-[0.16em]" style={{ color: "var(--glow-hi)" }}>rapor →</span>
              </Link>
            )}
            {trend.gunler.length > 1 && (
              <>
                <p className="mono mb-2 text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>son 30 gün · günlük çalma</p>
                <div className="flex h-24 items-end gap-[3px]" role="img" aria-label={`${o.ad} son 30 günde günlük çalma grafiği`}>
                  {trend.gunler.map((g) => (
                    <span
                      key={g.gun}
                      title={`${g.gun}: ${g.kez} kez`}
                      className="flex-1 rounded-t-sm"
                      style={{ height: `${Math.max(4, (g.kez / gunMax) * 100)}%`, background: "linear-gradient(180deg, var(--glow-hi), var(--glow))", opacity: 0.85 }}
                    />
                  ))}
                </div>
                <div className="mono mt-1 flex justify-between text-[10px]" style={{ color: "var(--faint)" }}>
                  <span>{trend.gunler[0].gun.slice(8, 10)}.{trend.gunler[0].gun.slice(5, 7)}</span>
                  <span>bugün</span>
                </div>
              </>
            )}
          </section>
        )}

        {/* 📣 Radyo rozeti — sanatçı/menajer/hayran paylaşsın */}
        {(o.kez7 > 0 || o.kez30 > 0) && (
          <RozetPaylas
            taban={`/sanatci/${slug}/rozet`}
            dosyaAdi={`nowby-${slug}`}
            etiket="radyo rozeti"
            baslik="Sanatçısı, menajeri ya da hayranı mısın? Bunu paylaş."
            aciklama={`Anket değil, gerçek sayım: ${o.ad} ${o.kez7 > 0 ? "son 7 günde" : "son 30 günde"} Türkiye radyolarında ${o.kez7 > 0 ? o.kez7 : o.kez30} kez çaldı. Rozet her saat tazelenir.`}
            metin={`${o.ad} ${o.kez7 > 0 ? "son 7 günde" : "son 30 günde"} Türkiye radyolarında ${o.kez7 > 0 ? o.kez7 : o.kez30} kez çaldı Gerçek sayım: https://nowby.co/sanatci/${slug}`}
          />
        )}

        {/* En çok çalınan şarkıları */}
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          en çok çalınan şarkıları
        </h2>
        <ol className="mb-8">
          {o.sarkilar.map((s, i) => (
            <li key={s.slug} className="flex items-baseline gap-3 border-b py-2.5" style={{ borderColor: "var(--line)" }}>
              <span className="mono w-6 text-right text-sm tabular-nums" style={{ color: "var(--muted)" }}>{i + 1}</span>
              <Link prefetch={false} href={`/sarki/${slug}--${s.slug}`} className="min-w-0 flex-1 truncate font-semibold underline-offset-2 hover:underline">
                {s.title}
              </Link>
              <span className="mono text-xs tabular-nums" style={{ color: "var(--muted)" }}>{s.kez} kez</span>
            </li>
          ))}
        </ol>

        {/* En çok çaldıran istasyonlar */}
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          en çok çaldıran istasyonlar
        </h2>
        <div className="mb-8 flex flex-wrap gap-2">
          {o.istasyonlar.map((s) => (
            <Link prefetch={false} key={s.slug} href={`/radyo/${s.slug}`} className="press rounded-full border px-3 py-1.5 text-sm" style={{ borderColor: "var(--line)" }}>
              {s.name} <span style={{ color: "var(--muted)" }}>· {s.kez}</span>
            </Link>
          ))}
        </div>

        {/* Son çalınmalar */}
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          son çalınmalar
        </h2>
        <ul className="mb-10">
          {o.sonlar.map((s, i) => (
            <li key={i} className="flex items-baseline gap-3 border-b py-2.5 text-sm" style={{ borderColor: "var(--line)" }}>
              <span className="min-w-0 flex-1 truncate">
                <strong>{s.title}</strong>
                <span style={{ color: "var(--muted)" }}> — {s.name}</span>
              </span>
              <span className="mono shrink-0 text-xs" style={{ color: "var(--muted)" }}>{nezaman(s.started_at)}</span>
            </li>
          ))}
        </ul>

        {/* Bu radyolarda bunlar da çalıyor — sanatçı sayfaları arasında iç bağlantı ağı */}
        {benzerler.length > 0 && (
          <>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              bu radyolarda bunlar da çalıyor
            </h2>
            <div className="mb-10 flex flex-wrap gap-2">
              {benzerler.map((b) => (
                <Link prefetch={false} key={b.slug} href={`/sanatci/${b.slug}`} className="press rounded-full border px-3 py-1.5 text-sm" style={{ borderColor: "var(--line)" }}>
                  {b.ad}
                </Link>
              ))}
            </div>
          </>
        )}

        {/* CTA'lar */}
        <div className="rounded-2xl border p-5" style={{ borderColor: "var(--line)" }}>
          <p className="text-sm">
            <strong>{o.ad}</strong> bir radyoda çalmaya başladığı an haber almak ister misin?
          </p>
          <SanatciTakipDugme ad={o.ad} />
          <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
            Haftanın tam listesi: <Link href="/liste" className="underline">nowby. Listesi →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
