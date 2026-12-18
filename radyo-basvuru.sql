-- nowby. "Radyonu ekle" başvuruları — TASLAK, UYGULANMADI (Berkay onayı gerekir)
-- Kayıtlar kamuya açık değil: RLS açık, politika yok; yalnız RPC yazar, Berkay SQL'den okur.
create table if not exists public.radyo_basvurular (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  radyo_adi text not null,
  web text,
  yayin_url text not null,
  eposta text not null,
  yetkili text,
  yer text,
  notlar text,
  onay boolean not null,
  durum text not null default 'yeni'  -- yeni | eklendi | uygun-degil
);
alter table public.radyo_basvurular enable row level security;

create or replace function public.radyo_basvuru_birak(
  p_radyo_adi text, p_web text, p_yayin_url text, p_eposta text,
  p_yetkili text, p_yer text, p_notlar text, p_onay boolean
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_onay is not true then raise exception 'onay gerekli'; end if;
  if length(trim(coalesce(p_radyo_adi,''))) not between 2 and 120 then raise exception 'radyo adı'; end if;
  if trim(coalesce(p_yayin_url,'')) !~* '^https?://' or length(p_yayin_url) > 500 then raise exception 'yayın adresi'; end if;
  if trim(coalesce(p_eposta,'')) !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(p_eposta) > 200 then raise exception 'e-posta'; end if;
  -- kaba spam freni: son 1 saatte 200'den fazla başvuru kabul etme
  if (select count(*) from radyo_basvurular where created_at > now() - interval '1 hour') > 200 then
    raise exception 'yoğunluk'; end if;
  insert into radyo_basvurular (radyo_adi, web, yayin_url, eposta, yetkili, yer, notlar, onay)
  values (trim(p_radyo_adi), left(trim(coalesce(p_web,'')),300), trim(p_yayin_url), lower(trim(p_eposta)),
          left(trim(coalesce(p_yetkili,'')),120), left(trim(coalesce(p_yer,'')),120), left(trim(coalesce(p_notlar,'')),1000), true);
end $$;
revoke all on function public.radyo_basvuru_birak(text,text,text,text,text,text,text,boolean) from public;
grant execute on function public.radyo_basvuru_birak(text,text,text,text,text,text,text,boolean) to anon, authenticated;
