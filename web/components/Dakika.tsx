"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { DakikaSarki, DakikaSonuc } from "@/lib/dakika";
import { ULKELER } from "@/lib/ulkeler";

type Dil = "tr" | "en";
export type DakikaIlk = { at: string; slug: string | null; sonuc: DakikaSonuc } | null;

const M = {
  tr: {
    ayar: "tr-TR",
    baslik: "Sana yazdığında radyoda ne çalıyordu?",
    baslikYil: "Yılın ilk mesajı sana kaçta geldi?",
    giris: "Mesajın saatine bak, buraya yaz. O dakikada bir radyoda çalan şarkıyı bulalım, sen de ona geri gönder.",
    yazdi: "Sana yazdığı an", gun: "Gün", saat: "Saat", bul: "Şarkıyı bul", araniyor: "Radyolara bakılıyor",
    calan: "O sırada çalan şarkı", ornek: "Örnek", dun: "dün", gonder: "Ona gönder", kopya: "Kopyalandı", baska: "Başka bir radyo", dinle: "Bu radyo şimdi ne çalıyor?",
    aliciBaslik: "Sen yazdığında radyoda bu çalıyordu.", aliciAn: "Bana yazdığın an", kendin: "Sen de birine gönder", kendinYil: "Peki sana ilk kim yazdı?",
    aliciGiris: "Biri mesajının saatine baktı ve o dakikada çalan şarkıyı sana gönderdi.",
    paylas: (s: DakikaSarki) => `Bana yazdığında radyoda bu çalıyordu: “${s.sarki}”, ${s.sanatci}`,
    durum: {
      bos: "Bu dakikada temiz bir şarkı adı bulamadık. Bir dakika önce ya da sonrasını dene.",
      erken: "Arşivimiz 15 Ağustos 2026'da başlıyor. Daha yeni bir mesaj seç.",
      bekle: "Bu dakika arşive daha girmedi. Beş dakika sonra yeniden dene.",
      okunamadi: "Arşive şu an ulaşamadık. Birazdan yeniden dene.",
      eksik: "Önce günü ve saati seç.",
    },
    not: "Mesajını görmüyoruz, yalnız saatini soruyoruz. Saat, telefonunun saatiyle. Şarkı adını radyonun kendisi bildirir, bir iki dakika şaşabilir. Arşiv 15 Ağustos 2026'da başlar; ekimden önceki bazı günler eksiktir.",
    arsiv: "O dakikadaki bütün radyolar", arsivYol: "/arsiv", obur: "English", oburYol: "/en/that-minute", yol: "/o-dakika",
  },
  en: {
    ayar: "en-GB",
    baslik: "What was on the radio when they texted you?",
    baslikYil: "When did your first text of the year arrive?",
    giris: "Check the time on the message and type it here. We'll find a song a radio station was playing at that minute. Then send it back to them.",
    yazdi: "When they texted you", gun: "Day", saat: "Time", bul: "Find the song", araniyor: "Checking the stations",
    calan: "On the radio at that minute", ornek: "For example", dun: "yesterday", gonder: "Send it back", kopya: "Copied", baska: "Another station", dinle: "What is this station playing now?",
    aliciBaslik: "This was on the radio when you texted.", aliciAn: "When you texted me", kendin: "Send one yourself", kendinYil: "And who texted you first?",
    aliciGiris: "Someone looked at the time on your message and sent you the song that was playing at that minute.",
    paylas: (s: DakikaSarki) => `This was on the radio when you texted me: “${s.sarki}” by ${s.sanatci}`,
    durum: {
      bos: "We couldn't find a clear song title for this minute. Try a minute earlier or later.",
      erken: "Our archive starts on 15 August 2026. Pick a more recent message.",
      bekle: "This minute isn't in the archive yet. Try again in five minutes.",
      okunamadi: "We can't reach the archive right now. Try again shortly.",
      eksik: "Choose the day and the time first.",
    },
    not: "We never see your message; we only ask what time it arrived. Times are in your own time zone. Song titles come from the stations and can be a minute or two off. The archive starts on 15 August 2026; some days before October are missing.",
    arsiv: "Every station at that minute", arsivYol: "/en/archive", obur: "Türkçe", oburYol: "/o-dakika", yol: "/en/that-minute",
  },
};

const pad = (n: number) => String(n).padStart(2, "0");
const yerelGun = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const yerelSaat = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const saatYaz = (d: Date, dil: Dil) => yerelSaat(d).replace(":", dil === "tr" ? "." : ":");
const ulkeAdi = (u: string | null, dil: Dil) => (u ? (ULKELER as Record<string, { tr: string; en: string }>)[u]?.[dil] ?? null : null);

export default function Dakika({ dil, yilbasi, ilk }: { dil: Dil; yilbasi: boolean; ilk: DakikaIlk }) {
  const m = M[dil];
  // Bağlantıyla gelen kişi: mesajı yazan odur, karşısında yalnız şarkı durur.
  const gelen = ilk?.sonuc.durum === "hazir" ? ilk : null;
  const [alici, setAlici] = useState(!!gelen);
  const [gun, setGun] = useState("");
  const [saat, setSaat] = useState("");
  const [an, setAn] = useState<string | null>(gelen?.at ?? null);
  const [liste, setListe] = useState<DakikaSarki[]>(gelen?.sonuc.liste ?? []);
  const [sira, setSira] = useState(() => Math.max(0, (gelen?.sonuc.liste ?? []).findIndex((x) => x.slug === gelen?.slug)));
  const [durum, setDurum] = useState<"yok" | "araniyor" | "hazir" | keyof typeof m.durum>(gelen ? "hazir" : "yok");
  const [kopya, setKopya] = useState(false);
  const [anYazi, setAnYazi] = useState("");
  const [bugun, setBugun] = useState("");
  // Form boşken sayfa ne yaptığını gerçek bir şarkıyla gösterir.
  const [ornek, setOrnek] = useState<{ s: DakikaSarki; ne: string } | null>(null);
  const istek = useRef(0);
  const cevap = useRef<HTMLDivElement>(null);
  const s = durum === "hazir" ? liste[sira] : undefined;

  useEffect(() => {
    // Saat dilimi yalnız tarayıcıda bilinir.
    const simdi = new Date();
    setBugun(yerelGun(simdi));
    setGun(yilbasi ? `${simdi.getFullYear()}-01-01` : yerelGun(simdi));
    if (gelen) setAnYazi(`${new Intl.DateTimeFormat(m.ayar, { day: "numeric", month: "long", year: "numeric" }).format(new Date(gelen.at))}, ${saatYaz(new Date(gelen.at), dil)}`);
    let iptal = false;
    (async () => {
      const yil = new Date(simdi.getFullYear(), 0, 1, 0, 7);
      const dun = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() - 1, 22, 14);
      const t = yilbasi && simdi.getTime() - yil.getTime() > 6 * 60e3 ? yil : dun;
      const d: DakikaSonuc | null = await fetch(`/api/dakika?at=${t.toISOString().slice(0, 16)}Z`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (iptal || !d?.liste?.length) return;
      const gunAdi = t === dun ? m.dun : new Intl.DateTimeFormat(m.ayar, { day: "numeric", month: "long" }).format(t);
      setOrnek({ s: d.liste[0], ne: `${m.ornek}: ${gunAdi}, ${saatYaz(t, dil)}` });
    })();
    return () => { iptal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function bul(e: React.FormEvent) {
    e.preventDefault();
    const t = new Date(`${gun}T${saat}`);
    if (!gun || !saat || Number.isNaN(t.getTime())) { setDurum("eksik"); return; }
    const at = `${t.toISOString().slice(0, 16)}Z`;
    const no = ++istek.current;
    setAn(at); setDurum("araniyor"); setKopya(false);
    // Cevap telefonda görünür yerde açılsın.
    requestAnimationFrame(() => cevap.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    try {
      const [r] = await Promise.all([fetch(`/api/dakika?at=${at}`), new Promise((c) => setTimeout(c, 700))]);
      const d: DakikaSonuc = await r.json();
      if (no !== istek.current) return;
      setListe(d.liste ?? []); setSira(0);
      setDurum(r.ok ? d.durum : "okunamadi");
    } catch {
      if (no === istek.current) setDurum("okunamadi");
    }
  }

  async function gonder() {
    if (!s || !an) return;
    const url = `${location.origin}${m.yol}?at=${an}&r=${s.slug}`;
    const metin = `${m.paylas(s)}\n${url}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ text: metin }); return; } catch (h) { if ((h as Error).name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(metin); } catch {
      const ta = document.createElement("textarea");
      ta.value = metin; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setKopya(true); setTimeout(() => setKopya(false), 2400);
  }

  function kendinDene() {
    setAlici(false); setDurum("yok"); setListe([]); setAn(null);
    window.history.replaceState(null, "", m.yol);
    window.scrollTo({ top: 0 });
  }

  const balon = (x: DakikaSarki, ne: string, sinif = "") => (
    <div className={`dk-balon dk-sarki${sinif}`} key={x.slug + ne + an}>
      <p className="dk-ne">{ne}</p>
      <p className="dk-ad">{x.sarki}</p>
      <p className="dk-kim">{x.sanatci}</p>
      <p className="dk-yer">{[x.ad, ulkeAdi(x.ulke, dil)].filter(Boolean).join(", ")}</p>
    </div>
  );
  const sarkiBalonu = s && balon(s, m.calan);

  return (
    <main className="dk" lang={dil}>
      <div className="dk-kap">
        <h1>{alici ? m.aliciBaslik : yilbasi ? m.baslikYil : m.baslik}</h1>
        <p className="dk-giris">{alici ? m.aliciGiris : m.giris}</p>

        {alici ? (
          <div className="dk-yazisma alici">
            <div className="dk-balon dk-mesaj"><p className="dk-ne">{m.aliciAn}</p><p className="dk-an">{anYazi || "\u00a0"}</p></div>
            {sarkiBalonu}
            <div className="dk-isler">
              <button type="button" className="dk-dugme" onClick={kendinDene}>{yilbasi ? m.kendinYil : m.kendin}</button>
              {s && <Link className="dk-bag" prefetch={false} href={`/radyo/${s.slug}`}>{m.dinle}</Link>}
            </div>
          </div>
        ) : (
          <div className="dk-yazisma">
            <form className="dk-balon dk-mesaj" onSubmit={bul}>
              <p className="dk-ne" id="dk-yazdi">{m.yazdi}</p>
              <div className="dk-alanlar" role="group" aria-labelledby="dk-yazdi">
                <label><span>{m.saat}</span><input type="time" className="dk-saat" value={saat} onChange={(e) => setSaat(e.target.value)} required /></label>
                <label><span>{m.gun}</span><input type="date" value={gun} min="2026-08-15" max={bugun || undefined} onChange={(e) => setGun(e.target.value)} required /></label>
              </div>
              <button type="submit" className="dk-dugme" disabled={durum === "araniyor"}>{m.bul}</button>
            </form>
            <div className="dk-cevap" ref={cevap} aria-live="polite">
              {durum === "araniyor" && <div className="dk-balon dk-sarki dk-bekle" role="status" aria-label={m.araniyor}><i /><i /><i /></div>}
              {durum === "yok" && ornek && balon(ornek.s, ornek.ne, " ornek")}
              {sarkiBalonu}
              {s && (
                <div className="dk-isler">
                  <button type="button" className="dk-dugme" onClick={gonder}>{kopya ? m.kopya : m.gonder}</button>
                  {liste.length > 1 && <button type="button" className="dk-bag" onClick={() => { setSira((i) => (i + 1) % liste.length); setKopya(false); }}>{m.baska}</button>}
                </div>
              )}
              {durum in m.durum && <p className="dk-durum">{m.durum[durum as keyof typeof m.durum]}</p>}
            </div>
          </div>
        )}

        <p className="dk-not">{m.not}</p>
        <p className="dk-son">
          <Link prefetch={false} href={an ? `${m.arsivYol}${dil === "en" ? `?at=${an}` : `?t=${new Date(Date.parse(an) + 3 * 3600e3).toISOString().slice(0, 16)}`}` : m.arsivYol}>{m.arsiv}</Link>
          <Link prefetch={false} href={m.oburYol} hrefLang={dil === "tr" ? "en" : "tr"}>{m.obur}</Link>
        </p>
      </div>
    </main>
  );
}
