-- 4 Ara logoları · CANLIYA UYGULANMADI. logolar-4ara dalı yayına girdikten SONRA, Berkay onayıyla (nowby DB).
update stations set logo_url = 'https://nowby.co/logolar/' || slug || '.png'
 where slug in ('damar-turk-fm','gozde-fm','romantik-ses-isparta','romantik-ses-sakarya') and (logo_url is null or logo_url = '');
