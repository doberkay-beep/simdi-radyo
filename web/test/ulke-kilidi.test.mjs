// node --test test/ulke-kilidi.test.mjs   (Node 22+ .ts dosyasını doğrudan okur)
import test from "node:test";
import assert from "node:assert/strict";
import { KURALLAR, GIZLI, gorunur, kilitAcikMi, dinleyiciUlkesi, radyoGorunur } from "../lib/ulke-kilidi.ts";
const K = { TR: "hepsi", GB: "yabanci" };
test("kapalı doğar", () => { assert.deepEqual(KURALLAR, {}); assert.equal(kilitAcikMi({}, {}), false); for (const u of ["TR", "GB", null]) assert.ok(gorunur("tr", u)); });
test("TR hepsi", () => { assert.ok(!gorunur("tr", "TR", K)); assert.ok(!gorunur("ie", "TR", K)); });
test("GB yalnız yerli", () => { assert.ok(gorunur("gb", "GB", K)); assert.ok(!gorunur("ie", "GB", K)); assert.ok(!gorunur(null, "GB", K)); });
test("öteki ülkeler ve bilinmeyen etkilenmez", () => { for (const u of ["DE", "IE", null]) assert.ok(gorunur("tr", u, K)); });
test("ülke başlığı", () => { assert.equal(dinleyiciUlkesi(new Request("https://x.y", { headers: { "x-vercel-ip-country": "tr" } })), "TR"); assert.equal(dinleyiciUlkesi(new Request("https://x.y")), null); });
test("Epic Pur yalnız Türkiye'de gizli", () => {
  assert.ok(kilitAcikMi());
  for (const s of Object.keys(GIZLI)) { assert.ok(!radyoGorunur(s, "de", "TR")); for (const u of ["DE", "GB", "US", null]) assert.ok(radyoGorunur(s, "de", u)); }
  for (const u of ["TR", "DE", null]) { assert.ok(radyoGorunur("best-hit", "tr", u)); assert.ok(radyoGorunur("kalx", "us", u)); }
});
