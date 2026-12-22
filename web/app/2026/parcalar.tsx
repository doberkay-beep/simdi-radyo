import s from "./yil.module.css";

// /2026 ve /en/2026 ortak liste parçaları.
export type Parca = { sanatci: string; sarki: string };

export function Ilk10({ id, baslik, liste }: { id: string; baslik: string; liste: Parca[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={s.h2}>{baslik}</h2>
      <ol className={s.liste}>
        {liste.map((p, i) => (
          <li key={p.sanatci + p.sarki} className={i === 0 ? s.birinci : undefined}>
            <span className={s.sira} aria-hidden>{i + 1}</span>
            <span>
              <span className={s.sarki}>{p.sarki}</span>
              <span className={s.sanatci}>{p.sanatci}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Kisa({ liste }: { liste: Parca[] }) {
  return (
    <ul className={s.kisa}>
      {liste.map((p) => (
        <li key={p.sanatci + p.sarki}>
          <span className={s.sarki}>{p.sarki}</span>
          <span className={s.sanatci}>{p.sanatci}</span>
        </li>
      ))}
    </ul>
  );
}
