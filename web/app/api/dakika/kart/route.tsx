import { ImageResponse } from "next/og";
import { fontlar, kes, KART_ONBELLEK } from "@/lib/kart-ortak";
import { dakika } from "@/lib/dakika";

export const dynamic = "force-dynamic";

const M = {
  tr: { soru: "Sana yazdığında", soru2: "radyoda ne çalıyordu?", cevap: "Bana yazdığında radyoda bu çalıyordu" },
  en: { soru: "What was on the radio", soru2: "when they texted you?", cevap: "This was on the radio when you texted me" },
};

// GET /api/dakika/kart?dil=tr[&at=…Z&r=slug] — mesajda görünen kart (1200×630). Saat yazmaz: okuyanın saat dilimi bilinmez.
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const m = M[p.get("dil") === "en" ? "en" : "tr"];
  const d = await dakika(p.get("at"));
  const s = d?.liste.find((x) => x.slug === p.get("r")) ?? d?.liste[0];
  const govde = s ? (
    <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-end", backgroundColor: "#245f92", borderRadius: "56px 56px 12px 56px", padding: "46px 60px 50px", maxWidth: 1000 }}>
      <div style={{ display: "flex", fontFamily: "Govde", fontSize: 34, color: "#dbe9f5" }}>{m.cevap}</div>
      <div style={{ display: "flex", fontSize: s.sarki.length > 26 ? 64 : 88, lineHeight: 1.08, marginTop: 18 }}>{kes(s.sarki, 48)}</div>
      <div style={{ display: "flex", fontFamily: "Govde", fontSize: 40, marginTop: 16 }}>{kes(s.sanatci, 44)}</div>
      <div style={{ display: "flex", fontFamily: "Govde", fontSize: 30, color: "#dbe9f5", marginTop: 26 }}>{s.ad}</div>
    </div>
  ) : (
    <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1.08, letterSpacing: -2 }}><span>{m.soru}</span><span>{m.soru2}</span></div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "52px 64px", color: "#eaf2f9", fontFamily: "Baslik", backgroundColor: "#0b1a2e", backgroundImage: "linear-gradient(180deg, #06101c 0%, #0b1a2e 45%, #153d66 84%, #1c5673 100%)" }}>
        <div style={{ display: "flex", fontSize: 46 }}>nowby<span style={{ color: "#e5382c" }}>.</span></div>
        {govde}
      </div>
    ),
    { width: 1200, height: 630, fonts: await fontlar(), headers: KART_ONBELLEK },
  );
}
