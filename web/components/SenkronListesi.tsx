import Link from "next/link";
import { yayilma, trZaman, type SenkronKayit } from "@/lib/senkron";

// Türkiye içi tesadüfler (eski Senkron Defteri): aynı şarkı aynı dakika içinde iki ayrı Türk radyosunda.
export default function SenkronListesi({ defter, rekor }: { defter: SenkronKayit[]; rekor: SenkronKayit | null }) {
  const haftada = defter.filter((a) => Date.parse(a.son) > Date.now() - 7 * 864e5).length;
  return (
    <>
      <p className="mono mt-3 text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
        kural: aynı şarkı · aynı dakika içinde · en az 2 ayrı türk radyosu · son 7 günde {haftada} kez
      </p>

      {rekor && rekor.sayi >= 3 && (
        <Link prefetch={false} href={`/senkron/${rekor.id}`} className="senkron-bant press mt-6 block rounded-2xl border p-5">
          <span className="mono block text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--glow-hi)" }}>
            rekor · {rekor.sayi} radyo aynı anda
          </span>
          <span className="mt-1 block text-lg font-bold">{rekor.artist} — {rekor.title}</span>
          <span className="mt-0.5 block text-sm" style={{ color: "var(--muted)" }}>
            {trZaman(rekor.ilk)} · {yayilma(rekor)} · {rekor.istasyonlar.map((s) => s.name).join(", ")}
          </span>
        </Link>
      )}

      <ol className="mt-6 grid gap-2">
        {defter.map((a) => (
          <li key={a.id} className="min-w-0">
            <Link prefetch={false} href={`/senkron/${a.id}`} className="press flex min-w-0 items-baseline gap-3 rounded-xl border px-4 py-3" style={{ borderColor: "var(--line-hi)" }}>
              <span className="mono w-10 shrink-0 text-sm font-bold" style={{ color: "var(--glow-hi)" }}>×{a.sayi}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{a.artist} — {a.title}</span>
                <span className="block truncate text-xs" style={{ color: "var(--muted)" }}>
                  {trZaman(a.ilk)} · {a.istasyonlar.map((s) => s.name).join(" · ")}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {defter.length === 0 && (
          <p className="epigraf text-base">Henüz kayıt yok. Nadir olmasının güzelliği bu.</p>
        )}
      </ol>
    </>
  );
}
