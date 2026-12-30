import type { Metadata } from "next";
import RadyoEkleSayfa from "@/components/RadyoEkleSayfa";
import SayfaSema from "@/components/SayfaSema";

// English twin of /radyonu-ekle.
export const metadata: Metadata = {
  title: "Add your radio station to nowby. | Free, no ads",
  description: "Run a radio station? Add your radio station to nowby. in a minute. Free, no ads, and listeners connect straight to your own stream.",
  alternates: { canonical: "/en/add-your-radio-station", languages: { tr: "/radyonu-ekle", en: "/en/add-your-radio-station" } },
};

export default function Page() {
  return (
    <>
      <SayfaSema meta={metadata} />
      <RadyoEkleSayfa en />
    </>
  );
}
