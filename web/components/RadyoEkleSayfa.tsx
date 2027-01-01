import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import RadyoBasvuru from "@/components/RadyoBasvuru";

// Radyo sahibinin izin formu; iki dilde aynı sayfa (/radyonu-ekle ve /en/add-your-radio-station).
export default function RadyoEkleSayfa({ en = false }: { en?: boolean }) {
  const madde = en
    ? [
        "Listeners connect straight to your official stream. Audio never passes through my servers; your listener numbers stay yours.",
        "No ads, no account, and no audio is recorded. nowby. is free and earns nothing from your stream.",
        "The app shows the song playing on your station, read from your own stream.",
        "You can ask me to remove your station at any time; one line to hello@nowby.co is enough.",
      ]
    : [
        "Dinleyici doğrudan sizin resmî yayın adresinize bağlanır. Ses benim sunucumdan geçmez; dinleyici sayılarınız sizde kalır.",
        "Reklam yok, hesap yok; ses kaydedilmez. nowby. ücretsizdir ve yayınınızdan hiçbir gelir elde etmez.",
        "Uygulama, yayınınızda çalan şarkıyı kendi yayınınızdan okuyarak gösterir.",
        "Radyonuzu istediğiniz an kaldırabilirim; hello@nowby.co adresine tek satır yazmanız yeter.",
      ];
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }} lang={en ? "en" : "tr"}>
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <header className="mb-10 flex items-end justify-between">
          <h1 className="brand text-4xl font-bold tracking-tight">
            <Link href="/">nowby.</Link>{" "}
            <span style={{ color: "var(--muted)" }}>· {en ? "add your radio station" : "radyonu ekle"}</span>
          </h1>
          <span className="flex items-center gap-3">
            <Link href={en ? "/radyonu-ekle?dil=tr" : "/en/add-your-radio-station"} hrefLang={en ? "tr" : "en"} className="text-sm underline" style={{ color: "var(--muted)" }}>{en ? "Türkçe" : "English"}</Link>
            <ThemeToggle />
          </span>
        </header>

        <div className="read mb-10 flex flex-col gap-5 text-[18px] leading-relaxed" style={{ color: "var(--fg)" }}>
          <p>
            {en
              ? "Only stations that have given written permission can be played in the nowby. apps. If you run a radio station, you can give that permission here, in your own words, in a minute."
              : "nowby. uygulamalarında yalnız yazılı izin veren radyolar çalar. Bir radyonuz varsa bu izni burada, bir dakikada kendiniz verebilirsiniz."}
          </p>
          <ul className="flex flex-col gap-2 pl-5" style={{ listStyle: "disc" }}>
            {madde.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <p style={{ color: "var(--muted)" }}>
            {en
              ? "I check every application by hand: the stream must work and carry song information. Stations with religious programming are not added. A station that plays AI-made music is added only with a clear label."
              : "Her başvuruyu elle kontrol ediyorum: yayın çalışmalı ve şarkı bilgisi taşımalı. Dinî yayın yapan radyolar eklenmez. Yapay zekâyla yapılmış müzik çalan radyolar yalnız açık bir etiketle eklenir."}
          </p>
        </div>

        <RadyoBasvuru en={en} />

        <p className="mt-10 text-sm" style={{ color: "var(--muted)" }}>
          {en
            ? "What you send is used only to review this application, reply to you and keep a record of the permission. Details: "
            : "Gönderdiğiniz bilgiler yalnız başvuruyu incelemek, size cevap vermek ve iznin kaydını tutmak için kullanılır. Ayrıntı: "}
          <a href={en ? "https://www.berkaydogan.co/en/nowby/privacy" : "https://www.berkaydogan.co/nowby/gizlilik/"} className="underline">{en ? "privacy" : "gizlilik"}</a>
        </p>
      </div>
    </div>
  );
}
