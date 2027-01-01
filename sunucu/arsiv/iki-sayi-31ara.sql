-- nowby: iki yanlış sayı (31 Ara 2026). Hetzner arşivi (nowby veritabanı), postgres ile. Kayıt silinmez, yalnız okuma işlevleri değişir.
-- 1) Arama: uygulama "son 3 haftada N kez" yazıyor, sarki_katalog.kez ise 15 Ağustos'tan beri bütün toplam (Ara Beni: 3375 yerine 1088).
--    Adaylar eskisi gibi toplam sayıyla seçilir; dönen kez, gunluk_sayim'deki son 21 günün toplamıdır.
-- 2) Rekorlar: istasyonların "imaging" kuşakları (ör. "RadioTEDU-Imaging — RadioTEDU Pop") şarkı sayılmaz.
begin;
CREATE OR REPLACE FUNCTION public.katalog_sarki_ara(q text)
 RETURNS TABLE(artist text, title text, aslug text, kez integer, son_gun date)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
  with aday as materialized (
    select k.anahtar, k.artist, k.title, k.aslug, k.kez as toplam, k.son_gun from sarki_katalog k
    where length(btrim(q)) >= 3 and k.ara like '%' || arama_metni(btrim(q)) || '%'
    order by k.kez desc limit 20
  ), bugun as (select (now() at time zone 'Europe/Istanbul')::date as g)
  select a.artist, a.title, a.aslug, coalesce(y.kez, 0)::int, a.son_gun
  from aday a
  left join lateral (
    select sum(t.kez) as kez from bugun, generate_series(0, 20) n
    join gunluk_sayim t on t.gun = (select g from bugun) - n and t.anahtar = a.anahtar
  ) y on true
  order by coalesce(y.kez, 0) desc, a.toplam desc
$function$;

CREATE OR REPLACE FUNCTION public.rekorlar_ham()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
with agg as materialized (
  select p.artist, p.title, p.station_id,
         ((p.started_at + interval '3 hours')::date) as gun,
         case
           when extract(hour from (p.started_at + interval '3 hours')) < 6 then 'gece'
           when extract(hour from (p.started_at + interval '3 hours')) < 10 then 'sabah'
           else 'gunduz'
         end as bant,
         count(*) as kez
  from plays p
  join stations s on s.id = p.station_id and s.band = 'tr'
  where p.started_at > now() - interval '30 days'
    and p.artist is not null and p.title is not null
    and lower(p.artist) <> lower(p.title)
    and lower(p.artist) <> lower(s.name)
    and lower(p.title)  <> lower(s.name)
    and p.artist !~* '(https?:|www\.|\.com|\.net|use http|<|radyosu|jingle|\yimaging\y|\yradyo\y)'
    and p.title  !~* '(https?:|www\.|\.com|\.net|use http|<|now playing|jingle|reklam|\yanons\y)'
    and p.title !~ '~' and p.artist !~ '~'
    and length(p.title) between 2 and 80
  group by 1, 2, 3, 4, 5
),
gun_rekoru as (
  select artist, title, to_char(gun, 'YYYY-MM-DD') as gun, sum(kez)::int as kez
  from agg group by artist, title, agg.gun
  having count(distinct station_id) >= 2
  order by sum(kez) desc limit 1
),
gece_krali as (
  select artist, title, sum(kez)::int as kez
  from agg where bant = 'gece' group by 1, 2
  having count(distinct station_id) >= 2
  order by 3 desc limit 1
),
sabah_sampiyonu as (
  select artist, title, sum(kez)::int as kez
  from agg where bant = 'sabah' group by 1, 2
  having count(distinct station_id) >= 2
  order by 3 desc limit 1
),
genis_yayilim as (
  select artist, title, count(distinct station_id)::int as istasyon
  from agg group by 1, 2 order by 3 desc, sum(kez) desc limit 1
),
sadik_iliski as (
  select a.artist, a.title, s.name as istasyon, sum(a.kez)::int as kez
  from agg a join stations s on s.id = a.station_id
  where a.artist in (
    select artist from agg group by artist having count(distinct station_id) >= 2
  )
  group by 1, 2, 3 order by 4 desc limit 1
),
arsiv as (
  select (select reltuples::bigint from pg_class where relname = 'plays') as toplam,
         (select min(started_at) from plays) as ilk
)
select json_build_object(
  'gunRekoru',       (select row_to_json(g) from gun_rekoru g),
  'geceKrali',       (select row_to_json(g) from gece_krali g),
  'sabahSampiyonu',  (select row_to_json(s) from sabah_sampiyonu s),
  'genisYayilim',    (select row_to_json(y) from genis_yayilim y),
  'sadikIliski',     (select row_to_json(s) from sadik_iliski s),
  'arsiv',           (select row_to_json(a) from arsiv a)
);
$function$
;
commit;
