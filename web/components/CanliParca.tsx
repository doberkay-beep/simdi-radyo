"use client";

import { useEffect, useRef, useState } from "react";
import { sarkiSlug } from "@/lib/seoslug";

// "Şu an çalıyor" kutusu — sunucudan gelen ilk değeri (DB, revalidate) gösterir,
// sonra /api/live'ı CANLI yoklar: sayfa açılınca gerçek çalan parçaya anında
// senkron olur ve dinlerken güncel kalır. Canlı yoklama null dönerse son bilinen
// değeri korur (kutuyu boşaltmaz).
type Live = { artist: string | null; title: string | null; rawTitle: string | null } | null;

function metin(l: Live): string | null {
  if (!l) return null;
  const a = l.artist?.trim() || null;
  const t = l.title?.trim() || null;
  if (a && t && a !== t) return `${a} — ${t}`;
  return t || l.rawTitle?.trim() || null;
}

export default function CanliParca({
  slug,
  initial,
  initialArtist = null,
  etiket,
  canliEtiket = "canlı",
  bosMetin,
  sanatciBagi = false,
}: {
  slug: string;
  initial: string | null;
  initialArtist?: string | null;
  etiket: string;
  canliEtiket?: string;
  bosMetin: string;
  /** Sanatçı sayfası yalnız Türkiye radyolarının sayımından doğar; öteki radyolarda ad bağlantısız yazılır (404 olmasın). */
  sanatciBagi?: boolean;
}) {
  const [track, setTrack] = useState<string | null>(initial);
  // Sanatçı adı ayrı tutulur → "şu an çalıyor"da sanatçı sayfasına bağlantı.
  const [artist, setArtist] = useState<string | null>(initialArtist?.trim() || null);
  const [canli, setCanli] = useState(false);

  useEffect(() => {
    let off = false;
    const load = () =>
      fetch(`/api/live/${slug}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (off) return;
          const t = metin(d.live ?? null);
          if (t) {
            setTrack(t);
            setCanli(true);
            const a = d.live?.artist?.trim() || null;
            setArtist(a && a !== d.live?.title?.trim() ? a : null);
          }
          // Anons, haber, reklam: şarkı yok. Öteki null'larda son bilinen değer korunur.
          if (!t && d.reason === "anons") {
            setTrack(null);
            setArtist(null);
          }
        })
        .catch(() => {});
    load();
    const id = setInterval(load, 15000);
    // Sekmeye geri dönünce anında tazele (kullanıcı geri geldiğinde senkron).
    const onVis = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      off = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [slug]);

  return (
    <div className="mt-8 rounded-xl border p-5" style={{ borderColor: "var(--line)" }}>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
        {etiket}
        {canli && (
          <span className="inline-flex items-center gap-1" style={{ color: "var(--glow)" }}>
            <span
              style={{ width: 6, height: 6, borderRadius: 999, background: "var(--glow)", display: "inline-block" }}
            />
            {canliEtiket}
          </span>
        )}
      </div>
      <div className="mt-1 text-2xl font-semibold">
        {sanatciBagi && track && artist && track.startsWith(`${artist} — `) ? (
          <>
            <a rel="nofollow" href={`/sanatci/${sarkiSlug(artist)}`} className="underline decoration-dotted underline-offset-4">
              {artist}
            </a>
            {track.slice(artist.length)}
          </>
        ) : (
          track ?? bosMetin
        )}
      </div>
    </div>
  );
}
