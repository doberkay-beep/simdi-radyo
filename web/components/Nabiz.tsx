"use client";

import { useEffect, useState } from "react";
import { gercekParca, temizMetin } from "@/lib/cop";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import DilToggle from "./DilToggle";
import { useDil, turAdi } from "@/lib/i18n";
import { parcaSlug } from "@/lib/parca";

type Sim = {
  title: string;
  artist: string | null;
  stations: { slug: string; name: string; accentColor: string | null }[];
};
type Song = { title: string; artist: string | null; adet: number };
type Mood = { tur: string; oran: number };
type Trend = { title: string; artist: string | null; son: number; onceki: number };
type Data = {
  simultaneous: Sim[];
  todaySongs: Song[];
  moods?: Mood[];
  trend?: Trend[];
};

// Tür → renk (ruh halini görselleştirmek için).
const TUR_RENK: Record<string, string> = {
  haber: "#4a6fa5",
  arabesk: "#9c5f7c",
  caz: "#b98a4a",
  türkü: "#7d9a5a",
  nostalji: "#8a7ab0",
  rock: "#c6503a",
  klasik: "#6a86b8",
  elektronik: "#4a90d6",
  "türkçe pop": "#c65a8a",
  pop: "#e04a7a",
  alternatif: "#5f8f8a",
  tsm: "#b0708a",
  metal: "#8a5a5a",
};

function ara(q: string) {
  return encodeURIComponent(q);
}

export default function Nabiz() {
  const { t, dil } = useDil();
  const [data, setData] = useState<Data | null>(null);

  // Türleri beş duyguya topla — "Türkiye şu an %X hüzünlü" manşeti.
  const duygu = (() => {
    const moods = data?.moods;
    if (!moods || !moods.length) return null;
    const DUYGULAR: { ad: { tr: string; en: string }; renk: string; desen: RegExp }[] = [
      { ad: { tr: "hüzünlü", en: "melancholic" }, renk: "#b06a3c", desen: /arabesk|slow|nostalji|damar/ },
      { ad: { tr: "enerjik", en: "energetic" }, renk: "var(--glow)", desen: /pop|dance|electronic|hit|rap/ },
      { ad: { tr: "sakin", en: "calm" }, renk: "#5b8a72", desen: /klasik|caz|jazz|chill|lounge|akustik/ },
      { ad: { tr: "isyanda", en: "rebellious" }, renk: "#8a4fbf", desen: /rock|alternative|metal/ },
      { ad: { tr: "memlekette", en: "homesick" }, renk: "#c9a24b", desen: /türkü|turku|folk|halk/ },
    ];
    const toplamlar = DUYGULAR.map((d) => ({
      ...d,
      pay: moods.filter((m) => d.desen.test(m.tur)).reduce((a, m) => a + m.oran, 0),
      turler: moods
        .filter((m) => d.desen.test(m.tur))
        .slice(0, 2)
        .map((m) => turAdi(dil, m.tur))
        .join(dil === "en" ? " and " : " ve "),
    }));
    const bas = toplamlar.sort((a, b) => b.pay - a.pay)[0];
    if (!bas || !bas.pay) return null;
    return {
      ad: dil === "en" ? bas.ad.en : bas.ad.tr,
      renk: bas.renk,
      yuzde: Math.round(bas.pay * 100),
      turler: bas.turler,
    };
  })();
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const r = await fetch("/api/nabiz", { cache: "no-store" });
        const d = await r.json();
        if (!cancelled) {
          setData(d);
          setStatus("idle");
        }
      } catch {
        if (!cancelled) setStatus((s) => (s === "loading" ? "error" : "idle"));
      }
    };
    load();
    const id = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const top = data?.simultaneous?.find((s) => temizMetin(s.title) && (!s.artist || temizMetin(s.artist)));
  const maxSong = data?.todaySongs?.[0]?.adet ?? 1;

  return (
    <div className="spread min-h-screen" style={{ ["--accent" as string]: "var(--glow)" }}>
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <header className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="dial text-5xl uppercase tracking-[0.02em]" style={{ fontWeight: 500 }}>
              {t("nabiz.baslik1")} <span style={{ color: "var(--muted)" }}>{t("nabiz.baslik2")}</span>
            </h1>
            <p className="epigraf mt-2 text-[15px]">{t("nabiz.alt")}</p>
          </div>
          <span className="flex items-center gap-3">
            <DilToggle />
            <ThemeToggle />
          </span>
        </header>

        {/* Bant seçici — Nabız aktif */}
        <nav className="bandsel mb-6" aria-label="bant">
          <Link href="/ulke" data-on="0">{t("home.dunya")}<span className="sub">{t("home.atlas")}</span></Link>
          <Link href="/nabiz" data-on="1" aria-current="page">{t("nav.nabiz")}<span className="sub">{t("nav.canli")}</span></Link>
        </nav>

        {/* TÜRKİYE ŞU AN — türlerin duygulara toplanmış manşeti */}
        {duygu && (
          <div
            className="surf fade-in mb-6 p-6 text-center"
            style={{ borderColor: "var(--line)", background: "transparent" }}
          >
            <div className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--muted)" }}>
              {dil === "en" ? "TÜRKİYE, RIGHT NOW" : "TÜRKİYE ŞU AN"}
            </div>
            <div className="mt-2 text-5xl font-bold tracking-tight" style={{ color: "var(--fg)" }}>
              {dil === "en" ? `${duygu.yuzde}%` : `%${duygu.yuzde}`} {duygu.ad}
            </div>
            <p className="epigraf mt-3 text-sm">
              {dil === "en"
                ? `because the radio is playing ${duygu.turler}`
                : `çünkü radyolarda ${duygu.turler} çalıyor`}
            </p>
          </div>
        )}

        {/* Canlı vurgu */}
        {top && (
          <div
            className="surf fade-in mb-8 p-5"
            style={{ borderColor: "var(--line)", background: "transparent" }}
          >
            <div className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              {dil === "en"
                ? `on ${top.stations.length} stations at once, right now`
                : `şu an tam ${top.stations.length} istasyonda birden`}
            </div>
            <div className="mt-1 text-2xl font-semibold">
              {top.artist && top.artist !== top.title ? `${top.artist} — ${top.title}` : top.title}
            </div>
          </div>
        )}

        {/* Türkiye'nin ruh hali — şu an çalan türlerin dağılımı */}
        {data && data.moods && data.moods.length > 0 && (
          <section className="mb-10">
            <h2 className="mono mb-3 text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
              {t("nabiz.ruhHali")}
            </h2>
            {/* Tek çubukta oranlı şerit */}
            <div className="tur-bar flex h-3 w-full overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
              {data.moods.map((m) => (
                <div
                  key={m.tur}
                  title={turAdi(dil, m.tur)}
                  style={{ width: `${m.oran * 100}%`, background: TUR_RENK[m.tur] || "var(--accent)" }}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
              {data.moods.filter((m) => m.oran >= 0.01).map((m) => (
                <span key={m.tur} className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: TUR_RENK[m.tur] || "var(--accent)" }} />
                  <span>{turAdi(dil, m.tur)}</span>
                  <span style={{ color: "var(--muted)" }}>{Math.round(m.oran * 100)}%</span>
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Yükselen — son 6 saatte önceki 6 saate göre artanlar */}
        {data && data.trend && data.trend.length > 0 && (
          <section className="mb-10">
            <h2 className="mono mb-3 text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
              {t("nabiz.yukselen")}
            </h2>
            <ul className="flex flex-col gap-2">
              {data.trend.filter(gercekParca).map((it, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="text-sm" style={{ color: "var(--accent)" }}>
                    ↑
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px]">
                    <span className="font-semibold">{it.artist ?? it.title}</span>
                    {it.artist && it.artist !== it.title && (
                      <span style={{ color: "var(--muted)" }}> — {it.title}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums" style={{ color: "var(--muted)" }}>
                    {it.onceki} → {it.son}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {status === "loading" && <p className="epigraf">{t("nabiz.olculuyor")}</p>}
        {status === "error" && (
          <p style={{ color: "var(--muted)" }}>{t("nabiz.okunamadi")}</p>
        )}

        {/* Şu an eşzamanlı */}
        {data && data.simultaneous.length > 0 && (
          <section className="mb-10">
            <h2 className="mono mb-3 text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
              {t("nabiz.eszamanli")}
            </h2>
            <ul className="flex flex-col gap-3">
              {data.simultaneous.filter((s) => temizMetin(s.title) && (!s.artist || temizMetin(s.artist))).map((g, i) => (
                <li key={i} className="surf p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-[17px] font-semibold">
                      {g.artist && g.artist !== g.title ? `${g.artist} — ${g.title}` : g.title}
                    </span>
                    <span className="shrink-0 text-sm font-semibold" style={{ color: "var(--accent)" }}>
                      ×{g.stations.length}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {g.stations.map((s) => (
                      <Link prefetch={false}
                        key={s.slug}
                        href={`/radyo/${s.slug}`}
                        className="rounded-full border px-2.5 py-0.5 text-xs"
                        style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Son 24 saatte en çok çalan parçalar */}
        {data && data.todaySongs.length > 0 && (
          <section className="mb-10">
            <h2 className="mono mb-3 text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
              {t("nabiz.enCok")}
            </h2>
            <ol className="flex flex-col gap-2">
              {data.todaySongs.filter(gercekParca).map((s, i) => {
                const q = ara(`${s.artist ?? ""} ${s.title}`.trim());
                return (
                  <li key={i} className="flex items-center gap-3">
                    <span
                      className="w-6 shrink-0 text-right text-sm tabular-nums"
                      style={{ color: "var(--muted)" }}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link prefetch={false} href={`/arsiv?q=${encodeURIComponent(parcaSlug(s.title).replace(/-/g, " "))}`} className="block truncate text-[15px] hover:underline">
                        <span className="font-semibold">{s.artist ?? s.title}</span>
                        {s.artist && s.artist !== s.title && (
                          <span style={{ color: "var(--muted)" }}> — {s.title}</span>
                        )}
                      </Link>
                      <span
                        className="mt-1 block h-1 rounded-full"
                        style={{
                          width: `${Math.max(6, (s.adet / maxSong) * 100)}%`,
                          background: "var(--accent)",
                        }}
                      />
                    </span>
                    <a
                      href={`https://open.spotify.com/search/${q}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-xs underline"
                      style={{ color: "var(--muted)" }}
                    >
                      ▶
                    </a>
                    <span className="w-8 shrink-0 text-right text-xs tabular-nums" style={{ color: "var(--muted)" }}>
                      {s.adet}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* Arşiv fonksiyonları henüz kurulmadıysa ipucu */}
        {data && data.todaySongs.length === 0 && data.simultaneous.length === 0 && status === "idle" && (
          <p className="epigraf">{t("nabiz.topluyor")}</p>
        )}
      </div>
    </div>
  );
}
