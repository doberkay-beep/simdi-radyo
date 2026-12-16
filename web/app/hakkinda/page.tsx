import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import DilToggle from "@/components/DilToggle";
import { gununDizesi } from "@/lib/sozler";
import { dilSunucu } from "@/lib/dil-sunucu";
import { IstasyonOner } from "@/components/GeriBildirim";
import { DESTEK_URL } from "@/lib/destek";

export async function generateMetadata(): Promise<Metadata> {
  const dil = await dilSunucu();
  const en = dil === "en";
  return {
    title: en ? "About — nowby." : "Hakkında — nowby.",
    description: en
      ? "Why does nowby exist? The small story of a writer's radio project."
      : "nowby neden var? Bir yazarın radyo girişiminin küçük hikâyesi.",
    alternates: { canonical: "/hakkinda" },
  };
}

export default async function Hakkinda() {
  const dil = await dilSunucu();
  const en = dil === "en";
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <header className="mb-10 flex items-end justify-between">
          <div>
            <h1 className="brand text-4xl font-bold tracking-tight">
              nowby. <span style={{ color: "var(--muted)" }}>· {en ? "about" : "hakkında"}</span>
            </h1>
          </div>
          <span className="flex items-center gap-3">
            <DilToggle />
            <ThemeToggle />
            <Link href="/" className="text-sm underline" style={{ color: "var(--muted)" }}>
              {en ? "← nowby" : "← nowby"}
            </Link>
          </span>
        </header>

        <p className="dize mb-8 text-lg">{gununDizesi()}</p>

        <div
          className="read flex flex-col gap-5 text-[18px] leading-relaxed"
          style={{ color: "var(--fg)" }}
        >
          {en ? (
            <>
              <p className="dropcap">
                <strong>nowby.</strong> grew out of a simple
                curiosity: what is playing on the radio <em>right now</em>? Instead of hopping
                between dozens of stations, I wanted to see what each one was playing on a
                single screen, live.
              </p>
              <p>
                I work with words. For a while now I&apos;ve been working with sounds too —
                this project is that curiosity turned into code. Stations from every corner of
                Türkiye — türkü, arabesk, classical, jazz, rock, pop, nostalgia — plus a
                handpicked set from around the world, all in one place. Tap a station; listen,
                and see the song playing at that very moment.
              </p>
              <p>
                There is also a permanent{" "}
                <Link href="/arsiv" className="underline" style={{ color: "var(--fg)" }}>archive</Link>:
                you can go back and ask &ldquo;what was playing at that hour last night?&rdquo;
                Because the moment a song plays matters — and so does remembering it.
              </p>
              <p style={{ color: "var(--muted)" }}>
                First words, now frequencies. If something is missing — a suggestion, a station
                request — I&apos;d love to hear it.
              </p>
            </>
          ) : (
            <>
              <p className="dropcap">
                <strong>nowby</strong>, basit bir merakın ürünü: şu anda radyoda ne çalıyor?
                Onlarca istasyonu tek tek gezmek yerine, hepsinin o an çaldığı parçayı tek bir
                ekranda, canlı görmek istedim.
              </p>
              <p>
                Yazıyla uğraşan biriyim. Kelimelerden sonra bir süredir seslerle de uğraşıyorum;
                bu proje o merakın koda dönüşmüş hâli. Türkiye&apos;nin dört bir yanından radyolar —
                türkü, arabesk, klasik, caz, rock, pop, nostalji — ve seçme birkaç yabancı, hepsi
                burada. Bir istasyona dokun; hem dinle, hem o an çalan parçayı gör.
              </p>
              <p>
                Bir de kalıcı bir <Link href="/arsiv" className="underline" style={{ color: "var(--fg)" }}>arşiv</Link>{" "}
                var: &ldquo;dün gece şu saatte ne çalıyordu?&rdquo; diye geriye dönüp bakabilirsin.
                Çünkü bir şarkının çaldığı an da, o anı hatırlamak da kıymetli.
              </p>
              <p style={{ color: "var(--muted)" }}>
                Önce kelimeler, şimdi frekanslar. Bir eksik, bir öneri, bir istasyon isteği olursa
                duymak isterim.
              </p>
            </>
          )}
        </div>

        {/* Gece Pencereleri — projenin animasyon tanıtım filmi (YouTube, çerezsiz gömme) */}
        <section id="film" className="mt-12 border-t pt-8" style={{ borderColor: "var(--line)" }}>
          <h2 className="brand text-2xl font-bold tracking-tight">
            {en ? "Night Windows" : "Gece Pencereleri"}{" "}
            <span className="text-base font-normal" style={{ color: "var(--muted)" }}>
              · {en ? "the film" : "film"}
            </span>
          </h2>
          <p className="epigraf mt-2 text-[15px]">
            {en
              ? "The city sleeps; frequencies don't. nowby's animated short — Istanbul to Seoul, all at once."
              : "Şehir uyur; frekanslar uyumaz. nowby'nin animasyon kısa filmi — İstanbul'dan Seul'e, aynı anda."}
          </p>
          <div
            className="mt-5 overflow-hidden rounded-2xl border"
            style={{ borderColor: "var(--line)", aspectRatio: "16 / 9" }}
          >
            <iframe
              src="https://www.youtube-nocookie.com/embed/a0WP9eqXzN0"
              title={en ? "nowby. — Night Windows (animated short)" : "nowby. — Gece Pencereleri (animasyon film)"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              className="h-full w-full"
              style={{ border: 0 }}
            />
          </div>
        </section>

        {/* Radyoların kendi sitelerinde nowby — yalnız doğrulanmış olanlar (Real Hardstyle: about sayfası, Radio Portals, 15 Ara) */}
        <section id="radyolar" className="mt-12 border-t pt-8" style={{ borderColor: "var(--line)" }}>
          <h2 className="brand text-2xl font-bold tracking-tight">
            {en ? "On stations' own sites" : "Radyoların kendi sitelerinde"}
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed" style={{ color: "var(--fg)" }}>
            {en
              ? "Real Hardstyle Radio lists nowby among the radio portals on its About page."
              : "Real Hardstyle Radio, kendi sitesinin Hakkında sayfasında nowby'ı radyo portalları arasında gösteriyor."}{" "}
            <a
              href="https://realhardstyle.com/about"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: "var(--muted)" }}
            >
              realhardstyle.com/about
            </a>
          </p>
        </section>

        {/* Topluluk: istasyon öner */}
        <div className="mt-12 border-t pt-6" style={{ borderColor: "var(--line)" }}>
          <IstasyonOner />
        </div>

        {/* Ayakta tut — DESTEK_URL doluyken görünür */}
        {DESTEK_URL && (
          <div className="mt-8 rounded-lg border px-4 py-3 text-sm" style={{ borderColor: "var(--line)" }}>
            <p style={{ color: "var(--fg)" }}>
              {en
                ? "nowby is free, ad-free and stays that way."
                : "nowby ücretsiz ve reklamsız; öyle de kalacak."}
            </p>
            <a
              href={DESTEK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-block underline"
              style={{ color: "var(--fg)" }}
            >
              {en ? "keep the frequency alive ♥" : "frekansı ayakta tut ♥"}
            </a>
          </div>
        )}

        <div className="mt-12 border-t pt-6 text-sm" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>
          <p>
            {en ? "Built by" : "Geliştiren:"}{" "}
            <a
              href="https://berkaydogan.co"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: "var(--fg)" }}
            >
              Berkay Doğan
            </a>{" "}
            {en ? "— a writer who occasionally turns his curiosities into code." : "— yazar. Meraklarını arada koda döküyor."}
          </p>
          <p className="mt-2">
            <Link href="/" className="underline" style={{ color: "var(--fg)" }}>
              nowby.co
            </Link>{" "}
            {en ? "— what's playing on the radio right now" : "— radyoda şu an ne çalıyor"}
          </p>
        </div>
      </div>
    </div>
  );
}
