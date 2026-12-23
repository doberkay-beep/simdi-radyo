import { dilimle, type Dilim, type GunParcasi } from "@/lib/gun-listesi";
import type { Dil } from "@/lib/i18n-core";

const DILIM: Record<Dilim["ad"], { tr: string; en: string; saat: string }> = {
  gece: { tr: "Gece", en: "Night", saat: "00.00–06.00" },
  sabah: { tr: "Sabah", en: "Morning", saat: "06.00–12.00" },
  ogleden: { tr: "Öğleden sonra", en: "Afternoon", saat: "12.00–18.00" },
  aksam: { tr: "Akşam", en: "Evening", saat: "18.00–24.00" },
};

/** Bir günün saatli listesi. Tarayıcı kodu gerektirmez: <details>; kapalı dilimler de sayfanın metninde durur. */
export default function GunListesi({ id, baslik, gun, parcalar, dil, acik }: {
  id: string; baslik: string; gun: string; parcalar: GunParcasi[]; dil: Dil; acik: boolean;
}) {
  if (parcalar.length === 0) return null;
  const en = dil === "en";
  const tarih = new Intl.DateTimeFormat(en ? "en-GB" : "tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" })
    .format(new Date(`${gun}T12:00:00Z`));
  return (
    <section className="gun-liste" id={id}>
      <h2>{baslik}</h2>
      <p className="gun-tarih">
        {tarih} · {en ? `${parcalar.length} plays, Istanbul time` : `${parcalar.length} kayıt`}
      </p>
      {dilimle(parcalar).map((d, i) => (
        <details key={d.ad} open={acik && i === 0}>
          <summary>
            <span>{DILIM[d.ad][dil]}</span>
            <span className="gun-aralik">{DILIM[d.ad].saat}</span>
          </summary>
          <ol>
            {d.parcalar.map((p) => (
              <li key={p.at}>
                <time dateTime={p.at}>{p.saat}</time>
                <span>
                  <b>{p.title}</b>
                  {p.artist ? <i>{p.artist}</i> : null}
                </span>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}
