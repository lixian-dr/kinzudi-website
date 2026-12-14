-- =====================================================================
--  KINZUDI SECONDARY SCHOOL — Database ya website (Supabase)
--  Imewekwa NDANI ya mradi wa Teacher Hub (lab-ledgers), kwa hiyo walimu
--  wanatumia akaunti zile zile. Kila kitu cha website kina kiambishi "web_"
--  ili kisiguse majedwali wala functions za STS, Matokeo, Lab Ledgers n.k.
--  Faili hili ni salama kuendeshwa zaidi ya mara moja.
-- =====================================================================
--  ROLE 5 za website (hazihusiani na role za Teacher Hub):
--   super_admin  Msimamizi Mkuu  : kila kitu, watumiaji na role zao
--   approver     Mkuu wa Shule   : kuidhinisha/kukataa machapisho, kurasa, nyaraka
--   editor       Mhariri         : kuandika na kuhariri machapisho yote, kuyatuma kwa idhini
--   academic     Taaluma         : kupakia nyaraka; kuandika rasimu za machapisho
--   contributor  Mchangiaji      : kuandika rasimu zake tu na kuzituma kwa idhini
--  Hakuna kinachochapishwa hadharani bila super_admin au approver.
-- =====================================================================

do $$ begin create type public.web_role as enum ('super_admin','approver','editor','academic','contributor');
exception when duplicate_object then null; end $$;
do $$ begin create type public.web_post_status as enum ('draft','pending','published','rejected');
exception when duplicate_object then null; end $$;
do $$ begin create type public.web_post_kind as enum ('habari','tangazo');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- WAFANYAKAZI WA WEBSITE — akaunti za Teacher Hub zilizopewa role ya website
-- ---------------------------------------------------------------------
create table if not exists public.web_staff (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  role       public.web_role not null,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.web_my_role() returns public.web_role
language sql stable security definer set search_path = public as $$
  select role from public.web_staff where user_id = auth.uid() and active
$$;

create or replace function public.web_has_role(roles public.web_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.web_my_role() = any(roles), false)
$$;

-- Orodha ya akaunti zote (kwa Msimamizi Mkuu tu) ili awape role
create or replace function public.web_list_users()
returns table (id uuid, email text, full_name text)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.web_has_role(array['super_admin']::public.web_role[]) then
    raise exception 'Msimamizi Mkuu pekee';
  end if;
  return query
    select u.id, u.email::text, coalesce(s.full_name, u.raw_user_meta_data->>'full_name', '')::text
    from auth.users u left join public.web_staff s on s.user_id = u.id
    order by u.email;
end $$;
revoke all on function public.web_list_users() from public, anon;
grant execute on function public.web_list_users() to authenticated;

-- ---------------------------------------------------------------------
-- MACHAPISHO (habari na matangazo)
-- ---------------------------------------------------------------------
create table if not exists public.web_posts (
  id           uuid primary key default gen_random_uuid(),
  kind         public.web_post_kind not null default 'habari',
  title        text not null check (length(title) between 3 and 200),
  summary      text,
  body         text not null default '',
  image_url    text,
  status       public.web_post_status not null default 'draft',
  review_note  text,
  author_id    uuid references auth.users(id) on delete set null,
  approved_by  uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists web_posts_public_idx on public.web_posts (status, kind, published_at desc);

create or replace function public.web_posts_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare anaidhinisha boolean := public.web_has_role(array['super_admin','approver']::public.web_role[]);
begin
  if tg_op = 'INSERT' then new.author_id := auth.uid(); else new.author_id := old.author_id; end if;
  if not anaidhinisha then
    if tg_op = 'UPDATE' and old.status = 'published' then
      new.status := 'pending';
    elsif new.status in ('published','rejected') then
      raise exception 'Huna ruhusa ya kuidhinisha au kukataa chapisho';
    end if;
  end if;
  if new.status = 'published' then
    if tg_op = 'INSERT' or old.status is distinct from 'published' then
      new.published_at := now(); new.approved_by := auth.uid();
    end if;
  else
    new.published_at := null; new.approved_by := null;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists web_posts_guard on public.web_posts;
create trigger web_posts_guard before insert or update on public.web_posts
  for each row execute function public.web_posts_guard();

-- ---------------------------------------------------------------------
-- NYARAKA (downloads)
-- ---------------------------------------------------------------------
create table if not exists public.web_documents (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  category    text not null default 'Nyingine',
  file_url    text not null,
  file_path   text,
  published   boolean not null default true,
  uploaded_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- VIPANDE VYA KURASA (maandishi na picha)
-- ---------------------------------------------------------------------
create table if not exists public.web_page_blocks (
  key        text primary key,
  label      text not null,
  page       text not null,
  body       text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create or replace function public.web_blocks_touch() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.updated_by := auth.uid(); new.updated_at := now(); return new; end $$;
drop trigger if exists web_blocks_touch on public.web_page_blocks;
create trigger web_blocks_touch before update on public.web_page_blocks
  for each row execute function public.web_blocks_touch();

insert into public.web_page_blocks (key, label, page) values
  ('kauli_mbiu',         'Kauli mbiu',                         'Mwanzo'),
  ('karibu_utangulizi',  'Maelezo chini ya kichwa kikuu',      'Mwanzo'),
  ('mwanzo_kuhusu',      'Kuhusu shule kwa ufupi',             'Mwanzo'),
  ('takwimu_wanafunzi',  'Idadi ya wanafunzi',                 'Mwanzo'),
  ('takwimu_walimu',     'Idadi ya walimu',                    'Mwanzo'),
  ('takwimu_mwaka',      'Mwaka ilipoanzishwa',                'Mwanzo'),
  ('takwimu_madarasa',   'Vidato (mfano: I – IV)',             'Mwanzo'),
  ('takwimu_ufaulu',     'Ufaulu wa NECTA (mfano: 92%)',       'Mwanzo'),
  ('neno_mkuu',          'Neno la Mkuu wa Shule',              'Mwanzo'),
  ('mkuu_jina',          'Jina la Mkuu wa Shule',              'Mwanzo'),
  ('kuhusu_historia',    'Historia ya shule',                  'Kuhusu'),
  ('kuhusu_dira',        'Dira',                               'Kuhusu'),
  ('kuhusu_dhamira',     'Dhamira',                            'Kuhusu'),
  ('kuhusu_maadili',     'Maadili ya msingi',                  'Kuhusu'),
  ('kuhusu_uongozi',     'Uongozi wa shule',                   'Kuhusu'),
  ('taaluma_masomo',     'Masomo yanayofundishwa',             'Taaluma'),
  ('taaluma_matokeo',    'Muhtasari wa matokeo ya NECTA',      'Taaluma'),
  ('udahili_kidato1',    'Kujiunga Kidato cha Kwanza',         'Udahili'),
  ('udahili_uhamisho',   'Uhamisho na mahitaji mengine',       'Udahili'),
  ('mawasiliano_saa',    'Saa za ofisi',                       'Mawasiliano'),
  ('picha_bango',        'Bango kuu: picha ya 1',              'Picha'),
  ('picha_bango_2',      'Bango kuu: picha ya 2',              'Picha'),
  ('picha_bango_3',      'Bango kuu: picha ya 3',              'Picha'),
  ('picha_bango_4',      'Bango kuu: picha ya 4',              'Picha'),
  ('picha_kuhusu',       'Picha ya majengo ya shule',          'Picha'),
  ('picha_mkuu',         'Picha ya Mkuu wa Shule',             'Picha'),
  ('picha_maabara',      'Maabara',                            'Picha'),
  ('picha_maktaba',      'Maktaba',                            'Picha'),
  ('picha_michezo',      'Michezo',                            'Picha'),
  ('picha_mahafali',     'Mahafali',                           'Picha')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- KUMBUKUMBU
-- ---------------------------------------------------------------------
create table if not exists public.web_audit_log (
  id bigserial primary key, at timestamptz not null default now(),
  actor uuid, actor_email text, action text not null, table_name text not null,
  record_id text, details jsonb
);
create or replace function public.web_log_change() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare rec jsonb; barua text;
begin
  rec := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  select email into barua from auth.users where id = auth.uid();
  insert into public.web_audit_log (actor, actor_email, action, table_name, record_id, details)
  values (auth.uid(), barua, tg_op, tg_table_name, coalesce(rec->>'id', rec->>'key', rec->>'user_id'),
          jsonb_strip_nulls(jsonb_build_object(
            'title', coalesce(rec->>'title', rec->>'label', rec->>'email'),
            'status', rec->>'status', 'role', rec->>'role', 'active', rec->>'active')));
  return null;
end $$;
drop trigger if exists web_log_posts on public.web_posts;
create trigger web_log_posts after insert or update or delete on public.web_posts for each row execute function public.web_log_change();
drop trigger if exists web_log_documents on public.web_documents;
create trigger web_log_documents after insert or update or delete on public.web_documents for each row execute function public.web_log_change();
drop trigger if exists web_log_blocks on public.web_page_blocks;
create trigger web_log_blocks after update on public.web_page_blocks for each row execute function public.web_log_change();
drop trigger if exists web_log_staff on public.web_staff;
create trigger web_log_staff after insert or update or delete on public.web_staff for each row execute function public.web_log_change();

-- =====================================================================
--  ULINZI (Row Level Security)
-- =====================================================================
alter table public.web_staff       enable row level security;
alter table public.web_posts       enable row level security;
alter table public.web_documents   enable row level security;
alter table public.web_page_blocks enable row level security;
alter table public.web_audit_log   enable row level security;

drop policy if exists "web_staff: soma" on public.web_staff;
create policy "web_staff: soma" on public.web_staff for select to authenticated
  using (user_id = auth.uid() or public.web_has_role(array['super_admin','approver','editor']::public.web_role[]));
drop policy if exists "web_staff: super_admin" on public.web_staff;
create policy "web_staff: super_admin" on public.web_staff for all to authenticated
  using (public.web_has_role(array['super_admin']::public.web_role[]))
  with check (public.web_has_role(array['super_admin']::public.web_role[]));

drop policy if exists "web_posts: umma" on public.web_posts;
create policy "web_posts: umma" on public.web_posts for select to anon using (status = 'published');
drop policy if exists "web_posts: soma" on public.web_posts;
create policy "web_posts: soma" on public.web_posts for select to authenticated
  using (status = 'published'
    or public.web_has_role(array['super_admin','approver','editor']::public.web_role[])
    or (author_id = auth.uid() and public.web_my_role() is not null));
drop policy if exists "web_posts: andika" on public.web_posts;
create policy "web_posts: andika" on public.web_posts for insert to authenticated
  with check (public.web_my_role() is not null);
drop policy if exists "web_posts: hariri" on public.web_posts;
create policy "web_posts: hariri" on public.web_posts for update to authenticated
  using (public.web_has_role(array['super_admin','approver','editor']::public.web_role[])
    or (author_id = auth.uid() and public.web_my_role() is not null and status in ('draft','pending','rejected')))
  with check (public.web_has_role(array['super_admin','approver','editor']::public.web_role[])
    or (author_id = auth.uid() and public.web_my_role() is not null));
drop policy if exists "web_posts: futa" on public.web_posts;
create policy "web_posts: futa" on public.web_posts for delete to authenticated
  using (public.web_has_role(array['super_admin','approver']::public.web_role[])
    or (author_id = auth.uid() and public.web_my_role() is not null and status <> 'published'));

drop policy if exists "web_documents: umma" on public.web_documents;
create policy "web_documents: umma" on public.web_documents for select to anon using (published);
drop policy if exists "web_documents: soma" on public.web_documents;
create policy "web_documents: soma" on public.web_documents for select to authenticated
  using (published or public.web_my_role() is not null);
drop policy if exists "web_documents: simamia" on public.web_documents;
create policy "web_documents: simamia" on public.web_documents for all to authenticated
  using (public.web_has_role(array['super_admin','approver','academic']::public.web_role[]))
  with check (public.web_has_role(array['super_admin','approver','academic']::public.web_role[]));

drop policy if exists "web_blocks: soma" on public.web_page_blocks;
create policy "web_blocks: soma" on public.web_page_blocks for select to anon, authenticated using (true);
drop policy if exists "web_blocks: hariri" on public.web_page_blocks;
create policy "web_blocks: hariri" on public.web_page_blocks for update to authenticated
  using (public.web_has_role(array['super_admin','approver']::public.web_role[]))
  with check (public.web_has_role(array['super_admin','approver']::public.web_role[]));

drop policy if exists "web_audit: soma" on public.web_audit_log;
create policy "web_audit: soma" on public.web_audit_log for select to authenticated
  using (public.web_has_role(array['super_admin','approver']::public.web_role[]));

-- =====================================================================
--  HIFADHI YA PICHA NA NYARAKA (bucket "web-media")
-- =====================================================================
insert into storage.buckets (id, name, public) values ('web-media', 'web-media', true)
on conflict (id) do nothing;
drop policy if exists "web-media: soma" on storage.objects;
create policy "web-media: soma" on storage.objects for select to authenticated using (bucket_id = 'web-media');
drop policy if exists "web-media: pakia" on storage.objects;
create policy "web-media: pakia" on storage.objects for insert to authenticated
  with check (bucket_id = 'web-media' and public.web_my_role() is not null);
drop policy if exists "web-media: futa" on storage.objects;
create policy "web-media: futa" on storage.objects for delete to authenticated
  using (bucket_id = 'web-media' and public.web_has_role(array['super_admin','approver','academic','editor']::public.web_role[]));

-- =====================================================================
--  MSIMAMIZI MKUU WA KWANZA (badilisha barua pepe ukihitaji):
--    insert into public.web_staff (user_id, email, full_name, role)
--    select id, email, coalesce(raw_user_meta_data->>'full_name',''), 'super_admin'
--    from auth.users where email = 'barua@yako.com'
--    on conflict (user_id) do update set role = 'super_admin', active = true;
-- =====================================================================
