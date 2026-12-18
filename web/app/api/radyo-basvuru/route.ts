import { getSupabase } from "@/lib/supabase";
import { json } from "@/lib/json";
import { rateLimit, istemciKimlik } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// POST /api/radyo-basvuru — radyo sahibinin kendi başvurusu (yazılı izin formun içinde)
export async function POST(request: Request) {
  if (!rateLimit(`rb:${istemciKimlik(request)}`, 3, 10 * 60000)) {
    return json({ error: "çok hızlı — biraz bekle" }, { status: 429 });
  }
  let b: Record<string, unknown> = {};
  try {
    b = await request.json();
  } catch {
    return json({ error: "gövde okunamadı" }, { status: 400 });
  }
  const s = (k: string) => String(b?.[k] ?? "").trim();
  // bal küpü: botlar doldurur, insanlar görmez
  if (s("site_adi")) return json({ ok: true });
  if (b?.onay !== true) return json({ error: "onay gerekli" }, { status: 400 });

  const supabase = getSupabase();
  const { error } = await supabase.rpc("radyo_basvuru_birak", {
    p_radyo_adi: s("radyo_adi"),
    p_web: s("web"),
    p_yayin_url: s("yayin_url"),
    p_eposta: s("eposta"),
    p_yetkili: s("yetkili"),
    p_yer: s("yer"),
    p_notlar: s("notlar"),
    p_onay: true,
  });
  if (error) return json({ error: "gönderilemedi" }, { status: 400 });
  return json({ ok: true });
}
