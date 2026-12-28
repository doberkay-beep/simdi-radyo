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

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <header className="mb-6">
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

          {/* Arşivde ara */}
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
        </header>

        {/* Arama sonuçları */}
        {araRows !== null && (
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
                  const when = `${pad(t.getDate())}.${pad(t.getMonth() + 1)} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
                  return (
                    <li key={i}>
                      <div className="flex items-center gap-3 border-b py-3" style={{ borderColor: "var(--line)" }}>
                        <span className="min-w-0 flex-1">
                          <Link prefetch={false}
                            href={`/parca/${parcaSlug(r.title || "")}`}
                            className="block truncate text-[15px] hover:underline"
                          >
                            <span className="font-semibold">{r.artist?.trim() || r.title}</span>
                            {r.artist && r.title && r.artist !== r.title && (
                              <span style={{ color: "var(--muted)" }}> — {r.title}</span>
                            )}
                          </Link>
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
        )}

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

        {ingilizce && status === "idle" && rows.length > 0 && (
          <input
            type="search"
            value={suz}
            onChange={(e) => setSuz(e.target.value)}
            placeholder="which station? type its name"
            aria-label="Filter by station name"
            className="field mb-2 w-full"
          />
        )}
        {ingilizce && status === "idle" && rows.length > 0 && gorunen.length === 0 && (
          <p style={{ color: "var(--muted)" }}>That station has no title for this minute, or it isn&apos;t in the archive.</p>
        )}

        {status === "idle" && (
          <ul className="flex flex-col">
            {gorunen.map((r) => {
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
      </div>
    </div>
  );
}
