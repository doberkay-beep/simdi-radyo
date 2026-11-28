// ŞİMDİ — sağlık nöbeti (10 dk'da bir): dört yaşam belirtisi (4: gecelik yedek).
// 1) now_playing tazeliği (toplayıcı yazıyor mu?)  2) site ayakta mı?
// 3) disk dolmuyor mu?  Sorunda: ALARM dosyası + ntfy.sh/simdi-nabiz push
// (Berkay telefona ntfy uygulamasıyla abone olabilir; ben de okuyabilirim).
import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";

const env = Object.fromEntries(
  readFileSync("/opt/simdi-collector/.env.local", "utf8")
    .split("\n").filter((s) => s.includes("="))
    .map((s) => [s.slice(0, s.indexOf("=")), s.slice(s.indexOf("=") + 1).trim()]),
);
const sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const sorunlar = [];

// 1) Tazelik: en yeni now_playing 6 dk'dan eskiyse toplayıcı aksıyor demektir.
try {
  const { data } = await sb.from("now_playing").select("updated_at")
    .order("updated_at", { ascending: false }).limit(1);
  const yas = (Date.now() - Date.parse(data?.[0]?.updated_at ?? 0)) / 1000;
  if (yas > 360) sorunlar.push(`toplayıcı bayat: en yeni kayıt ${Math.round(yas / 60)} dk önce`);
} catch (e) {
  sorunlar.push(`Supabase okunamadı: ${e?.message}`);
}

// 2) Site: ana sayfa 200 dönmeli.
try {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 10000);
  const r = await fetch("https://necaliyor.co", { signal: c.signal });
  clearTimeout(t);
  if (!r.ok) sorunlar.push(`site ${r.status} döndü`);
} catch {
  sorunlar.push("site ulaşılamıyor");
}

// 3) Disk: %90 üstü tehlike.
try {
  const yuzde = Number(execSync("df / --output=pcent | tail -1").toString().replace(/[%\s]/g, ""));
  if (yuzde >= 90) sorunlar.push(`disk %${yuzde} dolu`);
} catch { /* yok say */ }

// 4) Yedek: gecelik plays yedeği 36 saattir imleç yazmadıysa durmuş demektir (28 Kas 2026).
try {
  const an = JSON.parse(readFileSync("/opt/simdi/sigorta/yedek/imlec.json", "utf8")).an;
  const saat = (Date.now() - Date.parse(an)) / 3600_000;
  if (!(saat <= 36)) sorunlar.push(`yedek bayat: son yedek ${Math.round(saat)} saat önce`);
} catch {
  sorunlar.push("yedek imleci okunamadı");
}

const ALARM = "/opt/simdi/sigorta/ALARM.txt";
if (sorunlar.length) {
  const mesaj = sorunlar.join(" · ");
  writeFileSync(ALARM, `${new Date().toISOString()}\n${mesaj}\n`);
  // ntfy push — kısa, hassas veri yok. Arka arkaya spam olmasın: saatte en çok 1.
  const kilit = "/opt/simdi/sigorta/.son-ntfy";
  let son = 0; try { son = Number(readFileSync(kilit, "utf8")); } catch { /* ilk */ }
  if (Date.now() - son > 3600_000) {
    try {
      await fetch("https://ntfy.sh/simdi-nabiz-889cf2", {
        method: "POST", body: `📻 ŞİMDİ ALARM: ${mesaj}`,
        headers: { Title: "SIMDI saglik", Priority: "high", Tags: "rotating_light" },
      });
      writeFileSync(kilit, String(Date.now()));
    } catch { /* yok say */ }
  }
  console.log("ALARM:", mesaj);
} else {
  try { rmSync(ALARM); } catch { /* zaten yok */ }
  console.log("sağlıklı ✓");
}
