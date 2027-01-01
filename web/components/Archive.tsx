"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import DilToggle from "./DilToggle";
import { ceviri, useDil } from "@/lib/i18n";
import { parcaSlug } from "@/lib/parca";

type Row = {
  slug: string;
  name: string;
  accentColor: string | null;
  artist: string | null;
  title: string | null;
  rawTitle: string | null;
  startedAt: string;
  ulke?: string | null;
};

const pad = (n: number) => String(n).padStart(2, "0");
// Arşivin ilk günü. "1 yıl önce" düğmesi, arşiv bir yaşına girince (15 Ağustos 2027) kendiliğinden görünür.
const ILK_GUN = "2026-08-15";
const TR_SAAT = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

const YEREL_SAAT = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

// Sunucu günü ve saati Türkiye saatiyle bekler (yaz saati yok, hep UTC+3). Türkçe sayfa da öyle gösterir;
// İngilizce sayfada (yerelSaat) seçilen ve görünen her saat okuyanın kendi saatidir, istekte Türkiye'ye çevrilir.
const TR_FARK = 3 * 3600e3;
const gunSaat = (d: Date, yerelSaat: boolean): [string, string] => {
  if (yerelSaat) return [`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, `${pad(d.getHours())}:${pad(d.getMinutes())}`];
  const s = new Date(d.getTime() + TR_FARK).toISOString();
  return [s.slice(0, 10), s.slice(11, 16)];
};
const anaCevir = (d: string, t: string, yerelSaat: boolean) => new Date(yerelSaat ? `${d}T${t || "00:00"}` : `${d}T${t || "00:00"}:00+03:00`);

const EN_ILK = 12;
// Site temasında .chip çerçevesizdir; yan yana duran kısa düğmeler düz yazı sanılmasın diye ince alt çizgi.
const EN_DUGME = { textDecorationLine: "underline", textDecorationThickness: 1, textUnderlineOffset: 6, textDecorationColor: "color-mix(in srgb, var(--fg) 35%, transparent)" } as const;

const DEFAULT_ACCENT = "#6b7280";

function readableOn(hex: string): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#0a0a0b" : "#ffffff";
}

type AraRow = { artist: string | null; title: string | null; startedAt: string; slug: string | null; name: string; accentColor: string | null };

export default function Archive({ gunRadyolari = [], ingilizce = false }: { gunRadyolari?: { slug: string; ad: string }[]; ingilizce?: boolean }) {
  const secili = useDil();
  const t = ingilizce ? (k: string) => ceviri("en", k) : secili.t;
  const [dilim, setDilim] = useState("");
  const [suz, setSuz] = useState("");
  const [hepsi, setHepsi] = useState(false); // İngilizce sayfada liste önce kısa gelir
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "empty" | "error">("loading");
  // Arşiv araması
  const [q, setQ] = useState("");
  const [araRows, setAraRows] = useState<AraRow[] | null>(null);
  const [araStatus, setAraStatus] = useState<"idle" | "loading" | "empty">("idle");

  async function araYap(term: string) {
    const t = term.trim();
    if (t.length < 3) {
      setAraRows(null);
      setAraStatus("idle");
      return;
    }
    setAraStatus("loading");
    try {
      const res = await fetch(`/api/ara?q=${encodeURIComponent(t)}`, { cache: "no-store" });
      const data = await res.json();
      const list: AraRow[] = data.rows ?? [];
      setAraRows(list);
      setAraStatus(list.length ? "idle" : "empty");
    } catch {
      setAraRows([]);
      setAraStatus("empty");
    }
  }

  async function fetchArchive(d: string, t: string) {
    if (!d) return;
    const an = anaCevir(d, t, ingilizce);
    if (Number.isNaN(an.getTime())) return;
    const [trGun, trSaat] = gunSaat(an, false);
    setStatus("loading");
    try {
      const res = await fetch(`/api/archive?date=${trGun}&time=${trSaat}${ingilizce ? "&dunya=1" : ""}`, { cache: "no-store" });
      const data = await res.json();
      if (data.error) {
        setStatus("error");
        return;
      }
      const list: Row[] = data.stations ?? [];
      setRows(list);
      setStatus(list.length ? "idle" : "empty");
      // An paylaşılabilir olsun: URL bu ânı taşır (kopyala → arkadaşın aynı âna ışınlanır).
      try {
        window.history.replaceState(null, "", ingilizce ? `/en/archive?at=${an.toISOString().slice(0, 16)}Z` : `/arsiv?t=${d}T${t}`);
      } catch {
        // yok say
      }
    } catch {
      setStatus("error");
    }
  }

  // "O anın kaseti" — görünen ânı metin olarak kopyala/paylaş.
  const [kasetKopyalandi, setKasetKopyalandi] = useState(false);
  async function kasetPaylas() {
    const an = anaCevir(date, time, ingilizce);
    const baslikTarih = new Intl.DateTimeFormat(ingilizce ? "en-GB" : "tr-TR", {
      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
      ...(ingilizce ? { timeZoneName: "short" as const } : { timeZone: "Europe/Istanbul" }),
    }).format(an);
    const satirlar = gorunen
      .filter((r) => r.artist || r.title)
      .slice(0, 12)
      .map((r) => `${r.name}: ${[r.artist, r.title].filter(Boolean).join(" — ")}`);
    const metin = ingilizce
      ? `${baslikTarih}. On the radio at that moment:\n\n${satirlar.join("\n")}\n\nhttps://nowby.co/en/archive?at=${an.toISOString().slice(0, 16)}Z`
      : `⏳ ${baslikTarih} — o anda radyoda çalanlar:\n\n${satirlar.join("\n")}\n\nBu âna ışınlan: nowby.co/arsiv?t=${date}T${time}`;
    // Paylaşım sayfası olan cihazlarda (mobil) yerel paylaşım; masaüstünde kopya.
    if (navigator.share && window.matchMedia("(max-width: 639px)").matches) {
      try {
        await navigator.share({ text: metin });
        setKasetKopyalandi(true);
        setTimeout(() => setKasetKopyalandi(false), 2200);
        return;
      } catch {
        // paylaşım iptal — kopyalamaya düş
      }
    }
    try {
      await navigator.clipboard.writeText(metin);
    } catch {
      // İzin vermeyen tarayıcılar için eski-usul kopya.
      const ta = document.createElement("textarea");
      ta.value = metin;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } finally {
        ta.remove();
      }
    }
    setKasetKopyalandi(true);
    setTimeout(() => setKasetKopyalandi(false), 2200);
  }

  // Geçmişte bir güne atla (gün cinsinden geriye). 0 = şimdi.
  function gecmiseGit(gunGeri: number) {
    const d = new Date();
    if (gunGeri > 0) d.setDate(d.getDate() - gunGeri);
    const [ds, ts] = gunSaat(d, ingilizce);
    setDate(ds);
    setTime(ts);
    fetchArchive(ds, ts);
  }

  // İngilizce sayfa: tam dakikayı hatırlamayan için beşer dakika geri/ileri.
  function kaydir(dakika: number) {
    const an = anaCevir(date, time, ingilizce);
    if (Number.isNaN(an.getTime())) return;
    const yeni = new Date(Math.min(an.getTime() + dakika * 60e3, Date.now()));
    const [ds, ts] = gunSaat(yeni, ingilizce);
    setDate(ds);
    setTime(ts);
    fetchArchive(ds, ts);
  }

  // İngilizce arama sonucu: o şarkının çaldığı dakikaya ve radyoya götürür.
  function sonucaGit(r: AraRow) {
    const [ds, ts] = gunSaat(new Date(Date.parse(r.startedAt) + 60e3), ingilizce);
    setDate(ds);
    setTime(ts);
    setSuz(r.name);
    fetchArchive(ds, ts);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  // Zaman makinesi: belirli bir âna ışınlan (gün geriye + istenirse sabit saat).
  function isinlan(gunGeri: number, saat?: string) {
    const d = new Date();
    d.setDate(d.getDate() - gunGeri);
    const [ds, simdiki] = gunSaat(d, ingilizce);
    const ts = saat ?? simdiki;
    setDate(ds);
    setTime(ts);
    fetchArchive(ds, ts);
  }

  // İlk açılış: URL bir ân taşıyorsa (?t=YYYY-MM-DDTHH:MM) oraya ışınlan;
  // yoksa "şu an"ı göster.
  useEffect(() => {
    let d: string, t: string;
    const p = new URLSearchParams(window.location.search).get("t") || "";
    const es = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(p);
    const mutlak = new Date(new URLSearchParams(window.location.search).get("at") || NaN);
    if (ingilizce) setDilim(Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " "));
    if (ingilizce && !Number.isNaN(mutlak.getTime())) {
      [d, t] = gunSaat(mutlak, true);
    } else if (es) {
      [, d, t] = es;
    } else {
      [d, t] = gunSaat(new Date(), ingilizce);
    }
    setDate(d);
    setTime(t);
    fetchArchive(d, t);
    // ?q=… ile gelindiyse (ör. eski /parca/* adresleri) aramayı da başlat.
    const aranan = (new URLSearchParams(window.location.search).get("q") || "").trim();
    if (aranan) { setQ(aranan); araYap(aranan); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aranan = suz.trim().toLocaleLowerCase("tr");
  const gorunen = aranan ? rows.filter((r) => r.name.toLocaleLowerCase("tr").includes(aranan)) : rows;
  const kisa = ingilizce && !aranan && !hepsi && gorunen.length > EN_ILK;
  const secilenAn = date ? anaCevir(date, time, ingilizce) : null;
  const anYazi = secilenAn && !Number.isNaN(secilenAn.getTime())
    ? new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(secilenAn)
    : "";

  // Arşivde şarkı/sanatçı arama: Türkçede başlıkta, İngilizcede listenin altında.
  const aramaFormu = (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          araYap(q);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (!e.target.value.trim()) {
              setAraRows(null);
              setAraStatus("idle");
            }
          }}
          placeholder={t("arsiv.ara")}
          className="field flex-1"
        />
        <button type="submit" className="chip">
          {t("arsiv.araBtn")}
        </button>
      </form>
  );

  const aramaSonuc = araRows !== null && (
          <section className="mb-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
&quot;{q}&quot; {t("arsiv.icinArsiv")}
              </h2>
              <button
                onClick={() => {
                  setQ("");
                  setAraRows(null);
                  setAraStatus("idle");
                }}
                className="text-xs underline"
                style={{ color: "var(--muted)" }}
              >
                {t("arsiv.temizle")}
              </button>
            </div>
            {araStatus === "loading" && <p style={{ color: "var(--muted)" }}>{t("durum.aranıyor")}</p>}
            {araStatus === "empty" && (
              <p style={{ color: "var(--muted)" }}>{t("arsiv.aramaBos")}</p>
            )}
            {araStatus === "idle" && araRows.length > 0 && (
              <ul className="flex flex-col">
                {araRows.map((r, i) => {
                  const c = "var(--muted)";
                  const t = new Date(r.startedAt);
                  const when = ingilizce
                    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(t)
                    : `${pad(t.getDate())}.${pad(t.getMonth() + 1)} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
                  return (
                    <li key={i}>
                      <div className="flex items-center gap-3 border-b py-3" style={{ borderColor: "var(--line)" }}>
                        <span className="min-w-0 flex-1">
                          {ingilizce ? (
                            <button type="button" onClick={() => sonucaGit(r)} className="block w-full truncate text-left text-[15px] hover:underline">
                            <span className="font-semibold">{r.artist?.trim() || r.title}</span>
                            {r.artist && r.title && r.artist !== r.title && (
                              <span style={{ color: "var(--muted)" }}> — {r.title}</span>
                            )}
                            </button>
                          ) : (
                            <Link prefetch={false} href={`/parca/${parcaSlug(r.title || "")}`} className="block truncate text-[15px] hover:underline">
                            <span className="font-semibold">{r.artist?.trim() || r.title}</span>
                            {r.artist && r.title && r.artist !== r.title && (
                              <span style={{ color: "var(--muted)" }}> — {r.title}</span>
                            )}
                            </Link>
                          )}
                          <span className="mt-0.5 block truncate text-xs" style={{ color: "var(--muted)" }}>
                            {r.slug ? (
                              <Link prefetch={false} href={`/radyo/${r.slug}`} className="hover:underline" style={{ color: c }}>
                                {r.name}
                              </Link>
                            ) : (
                              <span style={{ color: c }}>{r.name}</span>
                            )}{" "}
                            · {when}
                          </span>
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }} lang={ingilizce ? "en" : undefined}>
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        {ingilizce && (
          <header className="mb-8">
            <div className="flex items-start justify-between gap-4">
              <h1 className="brand text-4xl font-bold tracking-tight">What song was playing on the radio?</h1>
              <ThemeToggle />
            </div>
            <p className="mt-3 text-base" style={{ color: "var(--muted)" }}>
              Pick the day and the time you heard it, then find the station.
            </p>

            <form
              className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                fetchArchive(date, time);
              }}
            >
              <label className="text-xs" style={{ color: "var(--muted)" }}>
                <span className="mb-1 block">Day</span>
                <input
                  type="date" value={date} min={ILK_GUN} onChange={(e) => setDate(e.target.value)}
                  className="rounded-md border px-3 py-2 text-base"
                  style={{ background: "transparent", borderColor: "var(--line)", color: "var(--fg)" }}
                />
              </label>
              <label className="text-xs" style={{ color: "var(--muted)" }}>
                <span className="mb-1 block">Time</span>
                <input
                  type="time" value={time} onChange={(e) => setTime(e.target.value)}
                  className="rounded-md border px-3 py-2 text-base"
                  style={{ background: "transparent", borderColor: "var(--line)", color: "var(--fg)" }}
                />
              </label>
              <button type="submit" className="chip chip-solid" data-on="1">Show</button>
            </form>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <button type="button" onClick={() => gecmiseGit(0)} style={EN_DUGME} className="chip">now</button>
              <button type="button" onClick={() => isinlan(0, "07:30")} style={EN_DUGME} className="chip">this morning 7:30</button>
              <button type="button" onClick={() => isinlan(1, "21:00")} style={EN_DUGME} className="chip">yesterday 9 pm</button>
              <button type="button" onClick={() => isinlan(7)} style={EN_DUGME} className="chip">a week ago</button>
            </div>

            <label className="mt-5 block text-xs" style={{ color: "var(--muted)" }}>
              <span className="mb-1 block">Station</span>
              <input
                type="search" value={suz} onChange={(e) => setSuz(e.target.value)}
                placeholder="type its name" className="field w-full"
              />
            </label>
          </header>
        )}

        {!ingilizce && <header className="mb-6">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="brand text-4xl font-bold tracking-tight">
                nowby. <span style={{ color: "var(--muted)" }}>· {t("arsiv.sozcuk")}</span>
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                {ingilizce ? "What was playing on the radio? Pick a day and a minute." : t("arsiv.alt")}
              </p>
            </div>
            <span className="flex items-center gap-3">
              {!ingilizce && <DilToggle />}
              <ThemeToggle />
            </span>
          </div>

          {/* Zaman makinesi — tek dokunuşla bir âna ışınlan */}
          <div className="mt-6">
            <div className="mb-2 text-xs uppercase tracking-[0.25em]" style={{ color: "var(--muted)" }}>
              {t("arsiv.zaman")}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { e: t("arsiv.zamanDunGece"), g: 1, s: "02:00" },
                { e: t("arsiv.zamanDunAksam"), g: 1, s: "21:00" },
                { e: t("arsiv.zamanSabah"), g: 0, s: "07:30" },
                { e: t("arsiv.zamanHafta"), g: 7, s: undefined },
              ].map((z) => (
                <button key={z.e} onClick={() => isinlan(z.g, z.s)} className="chip">
                  {z.e}
                </button>
              ))}
            </div>
          </div>

          {/* Tarih + saat seçici */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={date}
              min={ILK_GUN}
              aria-label={t("arsiv.tarih")}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-md border px-3 py-2 text-sm"
              style={{ background: "transparent", borderColor: "var(--line)", color: "var(--fg)" }}
            />
            <input
              type="time"
              value={time}
              aria-label={t("arsiv.saat")}
              onChange={(e) => setTime(e.target.value)}
              className="rounded-md border px-3 py-2 text-sm"
              style={{ background: "transparent", borderColor: "var(--line)", color: "var(--fg)" }}
            />
            <button
              onClick={() => fetchArchive(date, time)}
              className="chip chip-solid"
              data-on="1"
            >
              {t("arsiv.goster")}
            </button>
            {/* O anın kaseti — ânı metin+link olarak paylaş */}
            {status === "idle" && rows.length > 0 && (
              <button onClick={kasetPaylas} className="press hap-marka text-xs">
                {kasetKopyalandi ? t("arsiv.kopyalandi") : t("arsiv.paylas")}
              </button>
            )}
          </div>
          <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
            {ingilizce ? `Times are in your own time zone${dilim ? ` (${dilim})` : ""}. The archive starts on 15 August 2026; some days before October are missing. Titles are what each station reported; some report none.` : t("arsiv.saatNot")}
          </p>

          {/* Geçmişte bugün — hızlı sıçrama */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
              {t("arsiv.gecmiste")}:
            </span>
            {(
              [
                [1, t("arsiv.dun")],
                [7, t("arsiv.haftaOnce")],
                [30, t("arsiv.ayOnce")],
                [365, t("arsiv.yilOnce")],
              ] as const
            ).filter(([g]) => g < 365 || Date.now() - Date.parse(ILK_GUN) > 365 * 864e5).map(([g, label]) => (
              <button key={g} onClick={() => gecmiseGit(g)} className="chip">
                {label}
              </button>
            ))}
            <button onClick={() => gecmiseGit(0)} className="chip">
              {t("arsiv.simdiye")}
            </button>
          </div>

          {/* Saatli bugün/dün listesi olan radyolar */}
          {gunRadyolari.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
                {t("arsiv.dunListe")}:
              </span>
              {gunRadyolari.map((r) => (
                <Link key={r.slug} prefetch={false} href={`/radyo/${r.slug}#dun`} className="chip">
                  {r.ad}
                </Link>
              ))}
            </div>
          )}

          {aramaFormu}
        </header>}

        {!ingilizce && aramaSonuc}

        {status === "loading" && <p style={{ color: "var(--muted)" }}>{t("durum.yukleniyor")}</p>}
        {status === "error" && (
          <p style={{ color: "var(--muted)" }}>
            {t("arsiv.hata")}
          </p>
        )}
        {status === "empty" && (
          <p style={{ color: "var(--muted)" }}>
            {t("arsiv.bos")}
          </p>
        )}

        {ingilizce && anYazi && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg" aria-live="polite">{anYazi}</h2>
            <span className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" onClick={() => kaydir(-5)} style={EN_DUGME} className="chip">5 min earlier</button>
              <button type="button" onClick={() => kaydir(5)} style={EN_DUGME} className="chip">5 min later</button>
              {status === "idle" && rows.length > 0 && (
                <button type="button" onClick={kasetPaylas} style={EN_DUGME} className="chip">{kasetKopyalandi ? t("arsiv.kopyalandi") : "share"}</button>
              )}
            </span>
          </div>
        )}
        {ingilizce && status === "idle" && rows.length > 0 && gorunen.length === 0 && (
          <p style={{ color: "var(--muted)" }}>That station gave no title for this minute, or it isn&apos;t in the archive. Try five minutes earlier or later.</p>
        )}

        {status === "idle" && (
          <ul className="flex flex-col">
            {(kisa ? gorunen.slice(0, EN_ILK) : gorunen).map((r) => {
              const c = "var(--muted)";
              const artist = r.artist?.trim() || null;
              const title = r.title?.trim() || null;
              const same = artist && title && artist === title;
              const clock = (ingilizce ? YEREL_SAAT : TR_SAAT).format(new Date(r.startedAt)); // sayfadaki öteki saatlerle aynı dilim
              return (
                <li key={r.slug}>
                  <div
                    className="flex items-center gap-4 border-b py-4"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                      style={{
                        border: "1px solid var(--line)",
                        color: "var(--fg)",
                      }}
                    >
                      {r.name.trim().charAt(0).toLocaleUpperCase("tr")}
                    </span>
                    <span className="min-w-0 flex-1">
                      {same ? (
                        <span className="block truncate text-[17px] font-semibold">{title}</span>
                      ) : (
                        <span className="block truncate text-[17px]">
                          <span className="font-semibold">{artist ?? title ?? "—"}</span>
                          {artist && title && (
                            <span style={{ color: "var(--muted)" }}> — {title}</span>
                          )}
                        </span>
                      )}
                      <span
                        className="mt-0.5 block truncate text-xs"
                        style={{ color: "var(--muted)" }}
                      >
                        <span style={{ color: c }}>{r.name}</span>{r.ulke ? ` · ${r.ulke}` : ""} · {t("arsiv.basladi")} {clock}
                      </span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {kisa && status === "idle" && (
          <button type="button" onClick={() => setHepsi(true)} style={EN_DUGME} className="chip mt-5">Show all stations</button>
        )}

        {ingilizce && (
          <>
            <section className="mt-14">
              <h2 className="brand text-2xl font-bold">Know the song, not the station?</h2>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>Search the archive to see where and when it was played.</p>
              {aramaFormu}
              <div className="mt-6">{aramaSonuc}</div>
            </section>

            <section className="mt-14 text-base leading-relaxed">
              <h2 className="brand text-2xl font-bold">How to find a song you heard on the radio</h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5">
                <li>Choose the day and the time. An approximate time is fine.</li>
                <li>Type the station&apos;s name. If you don&apos;t remember it, look through the list.</li>
                <li>Not the right song? Go five minutes earlier or later.</li>
              </ol>
              <h2 className="brand mt-12 text-2xl font-bold">What the archive can and can&apos;t tell you</h2>
              <p className="mt-4">
                Times are in your own time zone{dilim ? ` (${dilim})` : ""}. The archive starts on 15 August 2026, and some days before October are missing.
              </p>
              <p className="mt-3">
                Titles are what each station reported, and some stations report none. No audio is recorded. If your station isn&apos;t here, look for a recently played list on its own website.
              </p>
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                <Link href="/en" className="underline">What is playing right now</Link>
                <Link href="/en/that-minute" className="underline">What was on when they texted you</Link>
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
