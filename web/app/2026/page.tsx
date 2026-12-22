import type { Metadata } from "next";
import Link from "next/link";
import veri from "@/lib/yil-2026.json";
import s from "./yil.module.css";

// YIL SONU LİSTESİ — donmuş veri: lib/yil-2026.json, çalma arşivinden yil-2026-betik/uret.py ile üretilir.
// Sıralama ölçüsü çalma sayısı değil, radyo × gün (döngüdeki tek kanal listeyi bozmasın).
// Kesintisiz kayıt 1 Ekim 2026'da başladı; metin "yılın tamamı" demez. Toplam radyo sayısı yazılmaz.
type Parca = { sanatci: string; sarki: string };

const SON = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${veri.son}T12:00:00Z`));
const BASLIK = "Radyolarda En Çok Çalan Şarkılar 2026 | nowby.";
const ACIKLAMA =
  "2026'nın son aylarında radyolarda en çok çalan şarkılar: Türkiye'de ve dünyada ilk 10, gecenin şarkıları, en çok ülkede çalanlar. Canlı yayın kayıtlarından.";

export const metadata: Metadata = {
  title: BASLIK,
  description: ACIKLAMA,
  alternates: { canonical: "/2026" },
  openGraph: { title: BASLIK, description: ACIKLAMA, type: "article", locale: "tr_TR", url: "/2026" },
};

function Ilk10({ id, baslik, liste }: { id: string; baslik: string; liste: Parca[] }) {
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

function Kisa({ liste }: { liste: Parca[] }) {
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

export default function Yil2026() {
  return (
    <main className={s.sayfa}>
      <header className={s.giris}>
        <p className={s.donem}>1 Ekim – {SON} 2026</p>
        <h1 className={s.h1}>Radyolarda en çok çalan şarkılar, 2026</h1>
        <p className={s.metin}>
          Radyoları gece gündüz dinledik, çalan her şarkıyı not ettik. Milyonlarca kayıt birikti. İçinden bunlar çıktı.
        </p>
      </header>

      <div className={s.ikili}>
        <Ilk10 id="turkiye" baslik="Türkiye’de ilk 10" liste={veri.turkiye} />
        <Ilk10 id="dunya" baslik="Dünyada ilk 10" liste={veri.dunya} />
      </div>

      <section className={s.bolum}>
        <h2 className={s.h2}>Zirvede kalan şarkı</h2>
        <p className={s.metin}>
          “Ara Beni” {veri.gunSayisi} günün {veri.birinciGun}’unda Türkiye’de günün en çok çalan şarkısıydı ya da birinciliği
          paylaştı. Kasım başından beri hiçbir hafta zirveyi bırakmadı.
        </p>
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>En çok çalan sanatçı: Sezen Aksu</h2>
        <p className={s.metin}>
          İlk 10’da şarkısı yok. Ama Türkiye’de başka hiçbir sanatçı bu kadar çok radyoda, bu kadar çok gün çalmadı. Ardından
          Tarkan ve Yıldız Tilbe geliyor.
        </p>
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>En çok ülkede çalanlar yeni değil</h2>
        <p className={s.metin}>Altı şarkı {veri.ulkeSayisi} ayrı ülkenin radyolarında çaldı. Hepsi 80’lerden.</p>
        <Kisa liste={veri.ulkeler} />
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>Gece yarısından sonra</h2>
        <p className={s.metin}>
          Bazı şarkılar geceyi bekliyor. Türkiye radyolarında bu üçünün çalmalarının yaklaşık yarısı, gece yarısı ile sabah beş
          arasına denk geldi. Bütün şarkıların ortalaması beşte bir.
        </p>
        <Kisa liste={veri.gece} />
      </section>

      <section className={s.bolum}>
        <h2 className={s.h2}>Yolda, eve doğru</h2>
        <p className={s.metin}>
          29 Kasım’da yıl sonu şarkıları bir günde iki katı radyoya çıktı. Aralık’ın ikinci haftasında dünya radyolarının birincisi
          Chris Rea oldu: “Driving Home for Christmas”.
        </p>
        <p className={s.metin}>
          Rea’yı 22 Aralık 2025’te kaybetmiştik. Gidişinin birinci yılında, yıl sonunun en çok çalan şarkısı onunki.
        </p>
      </section>

      <section className={s.yontem}>
        <h2>Nasıl saydık</h2>
        <ul>
          <li>Kesintisiz kayıt 1 Ekim 2026’da başladı. Bu yüzden liste yılın tamamını değil, son aylarını anlatıyor.</li>
          <li>Bir şarkının kaç radyoda, kaç ayrı gün çaldığına bakıyoruz. Aynı şarkıyı gün boyu döndüren tek bir kanal listeyi değiştiremez.</li>
          <li>Yalnız nowby’ın izlediği ve çalan şarkıyı bildiren radyolar sayılır. Bütün radyoların sayımı değildir.</li>
          <li>Anonslar ve kuşak tanıtımları çıkarıldı.</li>
          <li>Aylık rapor çalma sayısına bakar, bu yüzden sırası farklı olabilir.</li>
          <li>Gazeteciler kaynak göstererek kullanabilir: nowby.co</li>
        </ul>
        <p className={s.baglar}>
          <Link href="/liste">Bugünün listesi</Link>
          <Link href="/endeks">Aylık rapor</Link>
          <Link href="/gece">Gece 3 listesi</Link>
        </p>
      </section>
    </main>
  );
}
