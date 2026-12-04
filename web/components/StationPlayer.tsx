"use client";

import { useEffect, useRef, useState } from "react";
import KartModal from "./KartModal";
import { useDil } from "@/lib/i18n";
import UygulamadaDinle from "./UygulamadaDinle";
import { dinleyiciKatil, type CanliKanal } from "@/lib/canli";

// İstasyon sayfasının düğme satırı. 4 Ara 2026: web'de ses çalınmaz; "Canlı Dinle" yerine
// "Uygulamada dinle" (App Store / Microsoft Store). Kalp, kart ve paylaş aynen kalır.
export default function StationPlayer({
  slug,
  name,
  accent,
}: {
  slug: string;
  name?: string;
  accent: string;
}) {
  const { t } = useDil();
  const [copied, setCopied] = useState(false);
  const [kartAcik, setKartAcik] = useState(false);
  const [kalp, setKalp] = useState<number | null>(null);
  const kalpBekle = useRef(0);
  const kanalRef = useRef<CanliKanal | null>(null);

  // Canlı kanal: kalpler aynı sayfadaki herkese gider.
  useEffect(() => {
    const kanal = dinleyiciKatil(slug, {});
    kanalRef.current = kanal;
    return () => {
      kanal.ayril();
      kanalRef.current = null;
    };
  }, [slug]);

  useEffect(() => {
    let off = false;
    fetch("/api/kalp", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => !off && d.kalpler && setKalp(Number(d.kalpler[slug] || 0)))
      .catch(() => {});
    return () => {
      off = true;
    };
  }, [slug]);

  function kalpAt() {
    const t = Date.now();
    if (t - kalpBekle.current < 1200) return;
    kalpBekle.current = t;
    kanalRef.current?.kalpYolla();
    setKalp((k) => (k ?? 0) + 1);
    fetch("/api/kalp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    })
      .then((r) => r.json())
      .then((d) => typeof d.toplam === "number" && setKalp(d.toplam))
      .catch(() => {});
  }

  async function share() {
    const url = `https://nowby.co/radyo/${slug}`;
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }
    } catch {
      // iptal edildi
    }
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <UygulamadaDinle accent={accent} />
      <button
        onClick={kalpAt}
        aria-label={t("player.kalpGonder")}
        className="chip ml-auto"
        style={kalp ? { color: "var(--glow)" } : undefined}
      >
        ♥ {kalp ?? ""}
      </button>
      <button onClick={() => setKartAcik(true)} className="chip">
        {t("player.kart")}
      </button>
      <button onClick={share} className="chip">
        {copied ? t("player.kopyalandi") : t("player.paylas")}
      </button>
      {kartAcik && (
        <KartModal slug={slug} name={name ?? "nowby."} accent={accent} onClose={() => setKartAcik(false)} />
      )}
    </div>
  );
}
