-- En Uzun Gece · nowby uygulaması (1.1+), sürüm gerektirmez: uygulama_icerik satırları.
-- CANLIYA UYGULANMADI. Önce gun-batimi dalı yayına girmeli (uç /api/gun-batimi `satirlar` alanı);
-- sonra Berkay'ın onayıyla Supabase (nowby, uiouzizblrkojmsqvbjk) SQL'inde çalıştırılır.
-- Metinler sitedeki onaylı gün batımı metinlerinden (components/GunBatimi.tsx).

-- 1) Özel ekran: şu an güneşin battığı şehirlerin radyoları (dokununca çalar). Bitişi yok: gün batımı her gün var.
insert into uygulama_icerik (id, tur, baslangic, bitis, yayinda, sira, veri) values (
  'gun-batimi', 'ekran', null, null, true, 0,
  '{
    "baslik": {"tr": "Gün batımı radyosu", "en": "Sunset radio"},
    "bloklar": [
      {"tur": "baslik", "yazi": {"tr": "Gün batımı radyosu", "en": "Sunset radio"}},
      {"tur": "metin", "yazi": {"tr": "Her an dünyada bir yerde güneş batıyor. Şu an gün batımını yaşayan şehirlerin radyoları ve tam bu dakika çaldıkları şarkı.",
                                 "en": "At every moment the sun is setting somewhere in the world. The radio stations of the cities watching the sunset right now, and the song each is playing this very minute."}},
      {"tur": "gerisayim", "an": "2026-12-21T14:39:00Z",
       "yazi": {"tr": "21 Aralık · yılın en uzun gecesi. İstanbul''da güneş 17:39''da batıyor.", "en": "21 December · the longest night of the year. The sun sets over Istanbul at 17:39."}},
      {"tur": "sarkilar", "baslik": {"tr": "Şu an güneşin battığı yerler", "en": "Where the sun is setting now"},
       "kaynak": {"tr": "/api/gun-batimi?dil=tr", "en": "/api/gun-batimi?dil=en"}, "alan": "satirlar"},
      {"tur": "metin", "yazi": {"tr": "Liste boşsa şu an radyosu olan bir şehirde gün batımı yok. Saat, her şehrin yerel gün batımı.",
                                 "en": "If the list is empty, no city with a station is at sunset right now. The time is each city''s local sunset."}},
      {"tur": "dugme", "yazi": {"tr": "Sıradaki gün batımları", "en": "Next sunsets"},
       "hedef": {"tr": "https://nowby.co/gun-batimi", "en": "https://nowby.co/en/sunset"}}
    ]
  }'::jsonb);

-- 2) Ana sayfa kartı: 21 Ara 00:00 → 22 Ara 08:26 (İstanbul).
insert into uygulama_icerik (id, tur, baslangic, bitis, yayinda, sira, veri) values (
  'en-uzun-gece-kart', 'kart', '2026-12-20T21:00:00Z', '2026-12-22T05:26:00Z', true, 0,
  '{
    "baslik": {"tr": "Yılın en uzun gecesi", "en": "The longest night of the year"},
    "metin": {"tr": "Bu akşam 17:39''da İstanbul''da güneş batıyor. Güneş battıkça şehir şehir o anın radyoları.",
              "en": "Tonight at 17:39 the sun sets over Istanbul. As it sets, city by city, the stations of that moment."},
    "dugme": {"tr": "Aç", "en": "Open"},
    "hedef": "nowby://ekran/gun-batimi",
    "simge": "sunset",
    "gerisayim": "2026-12-21T14:39:00Z",
    "kapatilabilir": true
  }'::jsonb);

-- 3) KARAR BERKAY'DA: menüde kalıcı madde (21 Ara'dan sonra da gün batımı radyosu).
-- insert into uygulama_icerik (id, tur, baslangic, bitis, yayinda, sira, veri) values (
--   'gun-batimi-menu', 'menu', '2026-12-20T21:00:00Z', null, true, 0,
--   '{"baslik": {"tr": "Gün batımı radyosu", "en": "Sunset radio"},
--     "alt": {"tr": "Şu an güneşin battığı şehirlerin radyoları", "en": "Stations where the sun is setting now"},
--     "hedef": "nowby://ekran/gun-batimi", "simge": "sunset"}'::jsonb);
