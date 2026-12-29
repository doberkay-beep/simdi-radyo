"use client";

import { useState } from "react";

/* Radyo sahibinin kendi başvuru formu. İzin cümlesi formun içinde; kutu işaretlenmeden gönderilmez.
   Kayıtlar kimseye gösterilmez; Berkay SQL'den okur, her başvuruyu elle kontrol eder. */

const METIN = {
  tr: {
    radyo_adi: "Radyonun adı",
    web: "Web sitesi",
    yayin_url: "Yayın adresi (stream URL)",
    yayinIpucu: "Dinleyicinin bağlanacağı resmî adres. https olursa daha iyi.",
    eposta: "İletişim e-postası",
    yetkili: "Adınız ve göreviniz",
    yer: "Şehir, ülke",
    notlar: "Not (birden çok kanalınız varsa adlarını ve adreslerini buraya yazabilirsiniz)",
    onay:
      "Bu radyonun sahibi ya da yetkilisiyim. nowby. uygulamalarında ve nowby.co'da resmî yayın adresimizin ve yayındaki şarkı bilgisinin gösterilmesine, şarkı bilgisinin çaldığı gün ve saatle birlikte arşivde saklanmasına izin veriyorum. Ses kaydedilmez. İzni istediğim zaman hello@nowby.co adresine yazarak geri alabilirim.",
    gonder: "Başvuruyu gönder",
    gonderiliyor: "Gönderiliyor…",
    tesekkur: "Teşekkürler. Başvurunuzu aldım; yayını dinleyip kontrol ettikten sonra size e-postayla yazacağım.",
    hata: "Gönderilemedi. Alanları kontrol edip yeniden deneyin ya da hello@nowby.co adresine yazın.",
    zorunlu: "zorunlu",
  },
  en: {
    radyo_adi: "Station name",
    web: "Website",
    yayin_url: "Stream URL",
    yayinIpucu: "The official address listeners will connect to. https is preferred.",
    eposta: "Contact email",
    yetkili: "Your name and role",
    yer: "City, country",
    notlar: "Note (if you run several channels, list their names and stream URLs here)",
    onay:
      "I own or represent this station. I allow nowby. apps and nowby.co to show our official stream and the song information in it, and to keep that song information in the archive with the day and time it played. No audio is recorded. I can withdraw this permission at any time by writing to hello@nowby.co.",
    gonder: "Send application",
    gonderiliyor: "Sending…",
    tesekkur: "Thank you. I have your application; I will listen to the stream, check it, and write to you by email.",
    hata: "Could not send. Please check the fields and try again, or write to hello@nowby.co.",
    zorunlu: "required",
  },
};

type Alan = "radyo_adi" | "web" | "yayin_url" | "eposta" | "yetkili" | "yer" | "notlar";

export default function RadyoBasvuru({ en }: { en: boolean }) {
  const m = en ? METIN.en : METIN.tr;
  const [v, setV] = useState<Record<Alan, string>>({
    radyo_adi: "", web: "", yayin_url: "", eposta: "", yetkili: "", yer: "", notlar: "",
  });
  const [onay, setOnay] = useState(false);
  const [tuzak, setTuzak] = useState("");
  const [durum, setDurum] = useState<"bos" | "gonderiliyor" | "gitti" | "hata">("bos");

  const hazir =
    onay && v.radyo_adi.trim().length >= 2 && /^https?:\/\//i.test(v.yayin_url.trim()) && /\S+@\S+\.\S+/.test(v.eposta);

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    if (!hazir) return;
    setDurum("gonderiliyor");
    try {
      const r = await fetch("/api/radyo-basvuru", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, onay: true, site_adi: tuzak }),
      });
      if (!r.ok) throw new Error();
      setDurum("gitti");
    } catch {
      setDurum("hata");
    }
  }

  if (durum === "gitti") {
    return <p className="text-[17px] leading-relaxed" style={{ color: "var(--fg)" }}>{m.tesekkur}</p>;
  }

  const kutu = "w-full rounded-md border px-3 py-2 text-[15px]";
  const stil = { background: "transparent", borderColor: "var(--line)", color: "var(--fg)" };
  const alan = (k: Alan, zorunlu = false, tip = "text") => (
    <label className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide" style={{ color: "var(--muted)" }}>
        {m[k]}{zorunlu && <span> · {m.zorunlu}</span>}
      </span>
      {k === "notlar" ? (
        <textarea rows={3} maxLength={1000} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className={kutu} style={stil} />
      ) : (
        <input type={tip} required={zorunlu} maxLength={k === "yayin_url" ? 500 : 200} value={v[k]}
          onChange={(e) => { setV({ ...v, [k]: e.target.value }); if (durum === "hata") setDurum("bos"); }}
          className={kutu} style={stil} />
      )}
      {k === "yayin_url" && <span className="text-xs" style={{ color: "var(--muted)" }}>{m.yayinIpucu}</span>}
    </label>
  );

  return (
    <form onSubmit={gonder} className="flex flex-col gap-4">
      {alan("radyo_adi", true)}
      {alan("web", false, "url")}
      {alan("yayin_url", true, "url")}
      {alan("eposta", true, "email")}
      {alan("yetkili")}
      {alan("yer")}
      {alan("notlar")}
      <input aria-hidden tabIndex={-1} autoComplete="off" value={tuzak} onChange={(e) => setTuzak(e.target.value)}
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }} name="site_adi" />
      <label className="flex items-start gap-3 text-[15px] leading-relaxed" style={{ color: "var(--fg)" }}>
        <input type="checkbox" checked={onay} onChange={(e) => setOnay(e.target.checked)} className="mt-1.5" required />
        <span>{m.onay}</span>
      </label>
      <button type="submit" disabled={!hazir || durum === "gonderiliyor"}
        className="press self-start rounded-md px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
        style={{ background: "var(--fg)", color: "var(--bg)" }}>
        {durum === "gonderiliyor" ? m.gonderiliyor : m.gonder}
      </button>
      {durum === "hata" && <p className="text-sm" style={{ color: "var(--muted)" }}>{m.hata}</p>}
    </form>
  );
}
