// Çalıştır: node --test src/harf.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { harfDuzelt as h } from "./harf.mjs";
const esit = (ad, v) => test(ad, () => v.forEach(([a, b, s]) => assert.equal(h(a, s), b)));
esit("HTML varlıkları", [["Simon &amp; Garfunkel - El Condor Pasa", "Simon & Garfunkel - El Condor Pasa"], ["Ain&#039;t That", "Ain't That"], ["Let&#8217;s Go", "Let’s Go"], ["Yakt&#305;n Beni", "Yaktın Beni"], ["C&#146;est", "C’est"], ["A &amp;amp; B", "A & B"], ["G&ouml;k&ccedil;eada", "Gökçeada"]]);
esit("çift kodlama", [["MÃ©lissa Laveaux - Kouzen", "Mélissa Laveaux - Kouzen"], ["IZA - PesadÃ£o", "IZA - Pesadão"], ["Dizzy Mandjeku, AlÃ© KumÃ¡ - Nazinalapi Ndayi", "Dizzy Mandjeku, Alé Kumá - Nazinalapi Ndayi"], ["Donâ€™t Stop", "Don’t Stop"], ["CALIFORNIA DREAMINÂ´", "CALIFORNIA DREAMIN´"]]);
esit("Türkçe radyo", [["Barýþ Manço - Gül Pembe", "Barış Manço - Gül Pembe", "radyo-ilef"], ["Ýnadý Býrak", "İnadı Bırak", "fakir-fm"], ["Kazım Koyuncu - Kazým Koyuncu-Þevval Sam", "Kazım Koyuncu - Kazım Koyuncu-Şevval Sam", "turku-radyo"]]);
esit("doğru adlara dokunmaz", ["Gunnar Gunnarsson, Sigurður Flosason - Hinsta kveðja", "ŽENTOUR - Utajený světadíl", "Barış Manço - Dağlar Dağlar", "Beyoncé - Halo", "Sezen Aksu & Uzay Heparı", "Trịnh Thăng Bình", "大野雄二 - The Gift!", "R&B; Soul", "Ólöf Arnalds", "Mark & Kris", "ÂME - Rej", "SÃO PAULO - Rio", "Åland – Ö"].map((x) => [x, x, "kiyi-caz"]));
test("boş", () => { assert.equal(h(""), ""); assert.equal(h(null), ""); });
