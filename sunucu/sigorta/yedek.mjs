// ŞİMDİ — hazine yedeği: plays arşivini ARTIMLI olarak yerel diske döker.
// Her gece: son yedeklenen id'den sonrasını çeker, aylık gzip JSONL'e ekler.
// Ayrıca stations + now_playing tam anlık görüntüsü alınır (14 gün). plays dosyaları kalıcıdır.
import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";

const env = Object.fromEntries(
  readFileSync("/opt/simdi-collector/.env.local", "utf8")
    .split("\n").filter((s) => s.includes("="))
    .map((s) => [s.slice(0, s.indexOf("=")), s.slice(s.indexOf("=") + 1).trim()]),
);
const sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const KOK = "/opt/simdi/sigorta/yedek";
mkdirSync(KOK, { recursive: true });
const log = (...a) => console.log(new Date().toISOString(), ...a);

// 1) plays — artımlı (id imleciyle, 1000'lik sayfalar).
const durumYolu = `${KOK}/imlec.json`;
let imlec = 0;
try { imlec = JSON.parse(readFileSync(durumYolu, "utf8")).sonId ?? 0; } catch { /* ilk koşu */ }

const ay = new Date().toISOString().slice(0, 7);
const dosya = `${KOK}/plays-${ay}.jsonl`;
let toplam = 0;
for (;;) {
  const { data, error } = await sb
    .from("plays").select("id, station_id, artist, title, raw_title, started_at")
    .gt("id", imlec).order("id", { ascending: true }).limit(1000);
  if (error) { log("! plays okunamadı:", error.message); process.exit(1); }
  if (!data?.length) break;
  appendFileSync(dosya, data.map((r) => JSON.stringify(r)).join("\n") + "\n");
  imlec = data[data.length - 1].id;
  toplam += data.length;
}
writeFileSync(durumYolu, JSON.stringify({ sonId: imlec, an: new Date().toISOString() }));

// Geçen ayın dosyası hâlâ gziplenmemişse mühürle.
for (const f of readdirSync(KOK)) {
  if (f.startsWith("plays-") && f.endsWith(".jsonl") && !f.includes(ay)) {
    execSync(`gzip -f ${KOK}/${f}`);
    log(`  🗜 mühürlendi: ${f}.gz`);
  }
}

// 2) stations + now_playing — tam anlık görüntü (küçük).
const gun = new Date().toISOString().slice(0, 10);
for (const tablo of ["stations", "now_playing"]) {
  const { data, error } = await sb.from(tablo).select("*").limit(10000);
  if (!error) writeFileSync(`${KOK}/${tablo}-${gun}.json`, JSON.stringify(data));
}
// Anlık görüntülerden 14 günden eskileri sil. plays arşivi ASLA silinmez (28 Kas 2026: kalıcı arşiv kararı).
const simdi = Date.now();
for (const f of readdirSync(KOK)) {
  const m = /-(\d{4}-\d{2}-\d{2})\.json$/.exec(f);
  if (m && simdi - Date.parse(m[1]) > 14 * 86400_000) unlinkSync(`${KOK}/${f}`);
}
log(`YEDEK TAMAM — ${toplam} yeni plays satırı (imleç ${imlec}); ${existsSync(dosya) ? dosya : "dosya yok"}`);
