// node --test test/ulke-kilidi.test.mjs   (Node 22+ .ts dosyasını doğrudan okur)
import test from "node:test";
import assert from "node:assert/strict";
import { KURALLAR, gorunur, kilitAcikMi, dinleyiciUlkesi } from "../lib/ulke-kilidi.ts";
const K = { TR: "hepsi", GB: "yabanci" };
test("kapalı doğar", () => { assert.deepEqual(KURALLAR, {}); assert.equal(kilitAcikMi(), false); for (const u of ["TR", "GB", null]) assert.ok(gorunur("tr", u)); });
test("TR hepsi", () => { assert.ok(!gorunur("tr", "TR", K)); assert.ok(!gorunur("ie", "TR", K)); });
test("GB yalnız yerli", () => { assert.ok(gorunur("gb", "GB", K)); assert.ok(!gorunur("ie", "GB", K)); assert.ok(!gorunur(null, "GB", K)); });
test("öteki ülkeler ve bilinmeyen etkilenmez", () => { for (const u of ["DE", "IE", null]) assert.ok(gorunur("tr", u, K)); });
test("ülke başlığı", () => { assert.equal(dinleyiciUlkesi(new Request("https://x.y", { headers: { "x-vercel-ip-country": "tr" } })), "TR"); assert.equal(dinleyiciUlkesi(new Request("https://x.y")), null); });
