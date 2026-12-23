import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { GOK } from "@/lib/kart-ortak";

// Dünya Radyo Günü paylaşım görseli: 13.02 hem gün hem saat. Saatler 13 Şubat 13.02 UTC'nin yerel karşılığı.
export const boyut = { width: 1200, height: 630 };

const M = {
  tr: { ust: "Dünya Radyo Günü", alt: "Aynı dakikada dünya ne dinliyor?", ayrac: ".", yerler: [["Los Angeles", "05", "02"], ["İstanbul", "16", "02"], ["Tokyo", "22", "02"], ["Sydney", "00", "02"]] },
  en: { ust: "World Radio Day", alt: "One minute of world radio", ayrac: ":", yerler: [["Los Angeles", "05", "02"], ["Istanbul", "16", "02"], ["Tokyo", "22", "02"], ["Sydney", "00", "02"]] },
} as const;

export async function radyoGunuKart(dil: "tr" | "en") {
  const m = M[dil];
  const [baslik, yazi] = await Promise.all([
    readFile(join(process.cwd(), "assets/BodoniModa-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Newsreader-Italic.ttf")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "52px 72px 50px", backgroundColor: "#0b1a2e", backgroundImage: GOK, color: "#eaf2f9", fontFamily: "Baslik" }}>
        <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ display: "flex", fontSize: 46 }}>{m.ust}</div>
          <div style={{ display: "flex", fontSize: 46 }}>nowby<span style={{ color: "#e5382c" }}>.</span></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 250, lineHeight: 1, letterSpacing: -6 }}>
            13<span style={{ color: "#e5382c" }}>.</span>02
          </div>
          <div style={{ display: "flex", fontFamily: "Yazi", fontSize: 42, color: "#c9d9e8", marginTop: 18 }}>{m.alt}</div>
        </div>
        <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
          {m.yerler.map(([yer, s, d]) => (
            <div key={yer} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 240 }}>
              <div style={{ display: "flex", fontSize: 48, lineHeight: 1 }}>{`${s}${m.ayrac}${d}`}</div>
              <div style={{ display: "flex", fontFamily: "Yazi", fontSize: 28, color: "#c9d9e8", marginTop: 10 }}>{yer}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...boyut, fonts: [
      { name: "Baslik", data: baslik, weight: 400, style: "normal" },
      { name: "Yazi", data: yazi, weight: 400, style: "normal" },
    ] },
  );
}
