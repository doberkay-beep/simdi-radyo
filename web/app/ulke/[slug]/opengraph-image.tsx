import { ImageResponse } from "next/og";
import { GOK } from "@/lib/kart-ortak";
import { ULKELER, ULKE_SLUG, bayrakEmoji, ulkeIstasyonSluglari } from "@/lib/ulkeler";

// Ülke sayfası paylaşım kartı — bayrak + başlık + istasyon sayısı.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Ülke radyoları — nowby.";

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const kod = ULKE_SLUG[slug];
  const u = kod ? ULKELER[kod] : null;
  const baslik = !u ? "Dünya Atlası" : kod === "www" ? "İnternet Radyoları" : `${u.tr} Radyoları`;
  const adet = kod ? ulkeIstasyonSluglari(kod).length : 0;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%", width: "100%", display: "flex", flexDirection: "column",
          justifyContent: "space-between", backgroundColor: "#0b1a2e", color: "#eaf2f9",
          padding: "64px 80px", fontFamily: "sans-serif",
          backgroundImage: GOK,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>nowby<span style={{ color: "#e5382c" }}>.</span></div>
          <div style={{ display: "flex", fontSize: 24, color: "#c9d9e8" }}>nowby.co</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 120, lineHeight: 1 }}>{kod ? bayrakEmoji(kod) : ""}</div>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>{baslik}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, color: "#c9d9e8" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", width: 14, height: 14, borderRadius: 7, background: "#e5382c" }} />
            {adet > 0 ? `${adet} istasyon · canlı · şu an ne çalıyor` : "canlı · şu an ne çalıyor"}
          </div>
          <div style={{ display: "flex", color: "#eaf2f9" }}>dinle →</div>
        </div>
      </div>
    ),
    { ...size, emoji: "twemoji" }
  );
}
