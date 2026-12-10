-- =====================================================================
--  Lernplan der Klasse – Datenbank einrichten
--  In Supabase: SQL Editor → "New query" → diesen ganzen Text einfügen → "Run".
--  Das Skript darf mehrmals laufen (es überschreibt nichts, was schon da ist).
-- =====================================================================

-- ---------- Konten ----------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  username   text not null check (char_length(username) between 2 and 30),
  role       text not null default 'student' check (role in ('student', 'admin')),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower on public.profiles (lower(username));

-- Ist die angemeldete Person freigeschaltet? Ist sie Admin?
create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.approved from public.profiles p where p.id = auth.uid()), false)
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.approved and p.role = 'admin' from public.profiles p where p.id = auth.uid()), false)
$$;

-- Bei jeder Registrierung ein Profil anlegen.
-- Wer sich mit dem Benutzernamen "admin" registriert, wird automatisch Admin und ist sofort freigeschaltet.
-- Alle anderen warten, bis ein Admin sie freischaltet.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uname text;
  is_boss boolean;
begin
  uname := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), split_part(new.email, '@', 1)), 30);
  is_boss := lower(uname) = 'admin';
  insert into public.profiles (id, username, role, approved)
  values (new.id, uname, case when is_boss then 'admin' else 'student' end, is_boss);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Inhalte (nur Admins dürfen ändern) ------------------------
create table if not exists public.settings (
  key   text primary key,
  value text not null default ''
);

create table if not exists public.tests (
  id         uuid primary key default gen_random_uuid(),
  subject    text not null,
  kind       text not null default 'Test',
  title      text not null,
  date       date not null,
  topics     text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Lernmaterial zu einem Test: Video (Datei oder YouTube-Link), Bild oder Text
create table if not exists public.materials (
  id           uuid primary key default gen_random_uuid(),
  test_id      uuid not null references public.tests(id) on delete cascade,
  kind         text not null check (kind in ('video', 'bild', 'text')),
  title        text not null default '',
  body         text check (body is null or char_length(body) <= 20000),
  url          text,
  storage_path text,
  created_at   timestamptz not null default now()
);

create table if not exists public.quizzes (
  id         uuid primary key default gen_random_uuid(),
  test_id    uuid not null references public.tests(id) on delete cascade,
  title      text not null,
  questions  jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_results (
  id         uuid primary key default gen_random_uuid(),
  quiz_id    uuid not null references public.quizzes(id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  score      int not null,
  total      int not null,
  created_at timestamptz not null default now()
);

-- ---------- Forum ------------------------------------------------------
create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  subject    text not null default 'Allgemein',
  title      text not null check (char_length(title) between 1 and 150),
  body       text not null check (char_length(body) between 1 and 5000),
  author_id  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  parent_id  uuid references public.comments(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 3000),
  author_id  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.votes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  post_id    uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  value      smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  check ((post_id is null) <> (comment_id is null)),
  unique (user_id, post_id),
  unique (user_id, comment_id)
);

-- ---------- Zugriffsregeln (Row Level Security) ------------------------
alter table public.profiles enable row level security;
drop policy if exists profiles_lesen on public.profiles;
create policy profiles_lesen on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin() or (approved and public.is_approved()));
drop policy if exists profiles_admin_aendern on public.profiles;
create policy profiles_admin_aendern on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists profiles_admin_loeschen on public.profiles;
create policy profiles_admin_loeschen on public.profiles for delete to authenticated
  using (public.is_admin());

-- Tests, Material, Quiz, Einstellungen: alle Freigeschalteten lesen, nur Admins ändern
do $$
declare t text;
begin
  foreach t in array array['settings', 'tests', 'materials', 'quizzes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_lesen', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_approved())', t || '_lesen', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin', t);
  end loop;
end $$;

-- Forum: Freigeschaltete lesen und schreiben; eigene Beiträge ändern/löschen; Admins löschen alles
do $$
declare t text;
begin
  foreach t in array array['posts', 'comments'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_lesen', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_approved())', t || '_lesen', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_approved() and author_id = auth.uid())', t || '_schreiben', t);
    execute format('drop policy if exists %I on public.%I', t || '_aendern', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_approved() and author_id = auth.uid()) with check (author_id = auth.uid())', t || '_aendern', t);
    execute format('drop policy if exists %I on public.%I', t || '_loeschen', t);
    execute format('create policy %I on public.%I for delete to authenticated using (author_id = auth.uid() or public.is_admin())', t || '_loeschen', t);
  end loop;
end $$;

-- Abstimmungen: jeder nur seine eigenen
alter table public.votes enable row level security;
drop policy if exists votes_lesen on public.votes;
create policy votes_lesen on public.votes for select to authenticated using (public.is_approved());
drop policy if exists votes_schreiben on public.votes;
create policy votes_schreiben on public.votes for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists votes_aendern on public.votes;
create policy votes_aendern on public.votes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists votes_loeschen on public.votes;
create policy votes_loeschen on public.votes for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- Quiz-Ergebnisse: jeder sieht nur seine eigenen, Admins sehen alle
alter table public.quiz_results enable row level security;
drop policy if exists results_lesen on public.quiz_results;
create policy results_lesen on public.quiz_results for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists results_schreiben on public.quiz_results;
create policy results_schreiben on public.quiz_results for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists results_loeschen on public.quiz_results;
create policy results_loeschen on public.quiz_results for delete to authenticated using (public.is_admin());

-- ---------- Dateispeicher (Videos und Bilder) --------------------------
-- Privater Speicher: nur Freigeschaltete können Dateien ansehen, nur Admins hochladen und löschen.
-- (Weiter unten erweitert: PDF-Dateien und Hochladen für Uploader.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('material', 'material', false, 52428800,
        array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists material_lesen on storage.objects;
create policy material_lesen on storage.objects for select to authenticated
  using (bucket_id = 'material' and public.is_approved());
drop policy if exists material_hochladen on storage.objects;
create policy material_hochladen on storage.objects for insert to authenticated
  with check (bucket_id = 'material' and public.is_admin());
drop policy if exists material_loeschen on storage.objects;
create policy material_loeschen on storage.objects for delete to authenticated
  using (bucket_id = 'material' and public.is_admin());

-- ---------- Anzeigename (nur Admins ändern ihn) -------------------------
-- Der Anmeldename (username) bleibt immer gleich. Angezeigt wird display_name, falls gesetzt.
alter table public.profiles add column if not exists display_name text
  check (display_name is null or char_length(display_name) between 1 and 40);

-- ---------- Lernfortschritt ---------------------------------------------
-- Eine Zeile = "Diese Person hat dieses Material gelernt". Quiz-Fortschritt kommt aus quiz_results.
create table if not exists public.progress (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, material_id)
);
alter table public.progress enable row level security;
drop policy if exists progress_lesen on public.progress;
create policy progress_lesen on public.progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists progress_schreiben on public.progress;
create policy progress_schreiben on public.progress for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists progress_loeschen on public.progress;
create policy progress_loeschen on public.progress for delete to authenticated using (user_id = auth.uid());

-- ---------- KI: Tageslimit pro Person -----------------------------------
-- Nur die Funktion ki_anfrage() schreibt hier (keine Policies = kein direkter Zugriff).
create table if not exists public.ki_nutzung (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.ki_nutzung enable row level security;

-- Zählt eine KI-Anfrage. Ergebnis: verbleibende Anfragen (>= 0), -1 = nicht freigeschaltet, -2 = Limit erreicht.
create or replace function public.ki_anfrage() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  grenze constant integer := 30;
  n integer;
begin
  if not public.is_approved() then return -1; end if;
  select count(*) into n from public.ki_nutzung
   where user_id = auth.uid() and created_at > now() - interval '24 hours';
  if public.is_admin() then
    insert into public.ki_nutzung (user_id) values (auth.uid());
    return 99;
  end if;
  if n >= grenze then return -2; end if;
  insert into public.ki_nutzung (user_id) values (auth.uid());
  return grenze - n - 1;
end;
$$;
revoke execute on function public.ki_anfrage() from public, anon;
grant execute on function public.ki_anfrage() to authenticated;

-- ---------- Hochlade-Recht, HTML-Quiz und PDF-Notizen -------------------
-- Der Admin kann einzelnen Konten das Hochladen erlauben ("Uploader").
-- Uploader legen Tests an und fügen Material und Quiz hinzu, ändern und löschen aber nur ihre eigenen Sachen.
-- Alle anderen können nur ansehen, üben und im Forum schreiben.
alter table public.profiles add column if not exists can_upload boolean not null default false;

create or replace function public.darf_hochladen() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.approved and (p.role = 'admin' or p.can_upload) from public.profiles p where p.id = auth.uid()), false)
$$;

-- Wer hat es angelegt? (Bestehende Inhalte bleiben ohne Eintrag und gehören damit nur dem Admin.)
alter table public.tests     add column if not exists created_by uuid default auth.uid() references public.profiles(id) on delete set null;
alter table public.materials add column if not exists created_by uuid default auth.uid() references public.profiles(id) on delete set null;
alter table public.quizzes   add column if not exists created_by uuid default auth.uid() references public.profiles(id) on delete set null;

-- Neue Material-Arten: "pdf" (Notizen als PDF-Datei) und "html" (Quiz als HTML, bis 500 000 Zeichen)
alter table public.materials drop constraint if exists materials_kind_check;
alter table public.materials add constraint materials_kind_check
  check (kind in ('video', 'bild', 'text', 'pdf', 'html'));
alter table public.materials drop constraint if exists materials_body_check;
alter table public.materials add constraint materials_body_check
  check (body is null or char_length(body) <= case when kind = 'html' then 500000 else 20000 end);

do $$
declare t text;
begin
  foreach t in array array['tests', 'materials', 'quizzes'] loop
    execute format('drop policy if exists %I on public.%I', t || '_hochladen', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.darf_hochladen() and created_by = auth.uid())', t || '_hochladen', t);
    execute format('drop policy if exists %I on public.%I', t || '_eigene_aendern', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.darf_hochladen() and created_by = auth.uid()) with check (created_by = auth.uid())', t || '_eigene_aendern', t);
    execute format('drop policy if exists %I on public.%I', t || '_eigene_loeschen', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.darf_hochladen() and created_by = auth.uid())', t || '_eigene_loeschen', t);
  end loop;
end $$;

-- Dateispeicher: PDF erlauben; Uploader dürfen hochladen und ihre eigenen Dateien löschen.
update storage.buckets
   set allowed_mime_types = array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
 where id = 'material';
drop policy if exists material_hochladen on storage.objects;
create policy material_hochladen on storage.objects for insert to authenticated
  with check (bucket_id = 'material' and public.darf_hochladen());
drop policy if exists material_loeschen on storage.objects;
create policy material_loeschen on storage.objects for delete to authenticated
  using (bucket_id = 'material' and (public.is_admin() or (public.darf_hochladen() and owner_id = (select auth.uid())::text)));

-- Fertig. Als Nächstes: config.js ausfüllen und dich als "admin" registrieren (siehe ANLEITUNG.md).

-- ---------- Lernbereich: Themen, Lerninhalte, Lernstand, Forum-Bezug ----
-- Themen und Inhalte haben feste Text-IDs (z. B. "chemie-atombau.l1"), damit Fortschritt und Forum-Bezüge stabil bleiben.
create table if not exists public.themen (
  id          text primary key check (id ~ '^[a-z0-9][a-z0-9_.-]{0,79}$'),
  test_id     uuid not null references public.tests(id) on delete cascade,
  titel       text not null check (char_length(titel) between 1 and 120),
  farbe       text check (farbe is null or farbe ~ '^#[0-9a-fA-F]{6}$'),
  reihenfolge int not null default 0,
  created_by  uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.inhalte (
  id          text primary key check (id ~ '^[a-z0-9][a-z0-9_.-]{0,119}$'),
  test_id     uuid not null references public.tests(id) on delete cascade,
  thema_id    text references public.themen(id) on delete cascade,
  typ         text not null check (typ in ('lektion', 'aussage', 'frage', 'karte', 'video')),
  titel       text not null default '' check (char_length(titel) <= 200),
  text        text not null check (char_length(text) between 1 and 20000),
  daten       jsonb not null default '{}' check (octet_length(daten::text) < 20000),
  quelle      jsonb check (quelle is null or octet_length(quelle::text) < 2000),   -- {bezeichnung, stelle, link}
  auszug      text check (auszug is null or char_length(auszug) <= 5000),          -- Originaltext aus dem Material
  herkunft    text not null default 'material' check (herkunft in ('material', 'ki')),
  version     int not null default 1 check (version >= 1),
  reihenfolge int not null default 0,
  created_by  uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists inhalte_test_idx on public.inhalte (test_id);

do $$
declare t text;
begin
  foreach t in array array['themen', 'inhalte'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_lesen', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_approved())', t || '_lesen', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin', t);
    execute format('drop policy if exists %I on public.%I', t || '_hochladen', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.darf_hochladen() and created_by = auth.uid())', t || '_hochladen', t);
    execute format('drop policy if exists %I on public.%I', t || '_eigene_aendern', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.darf_hochladen() and created_by = auth.uid()) with check (created_by = auth.uid())', t || '_eigene_aendern', t);
    execute format('drop policy if exists %I on public.%I', t || '_eigene_loeschen', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.darf_hochladen() and created_by = auth.uid())', t || '_eigene_loeschen', t);
  end loop;
end $$;

-- Lernstand: eine Zeile pro Person und Test (Lektionen, Karteikarten, Antworten, Simulationen, Lerntage).
create table if not exists public.lernstand (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  test_id    uuid not null references public.tests(id) on delete cascade,
  daten      jsonb not null default '{}' check (octet_length(daten::text) < 300000),
  updated_at timestamptz not null default now(),
  unique (user_id, test_id)
);
alter table public.lernstand enable row level security;
drop policy if exists lernstand_lesen on public.lernstand;
create policy lernstand_lesen on public.lernstand for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists lernstand_schreiben on public.lernstand;
create policy lernstand_schreiben on public.lernstand for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists lernstand_aendern on public.lernstand;
create policy lernstand_aendern on public.lernstand for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Forum: Bezug auf einen Lerninhalt. Wird beim Posten festgehalten und kann danach nicht mehr geändert werden.
alter table public.posts add column if not exists bezug jsonb check (bezug is null or octet_length(bezug::text) < 20000);
alter table public.posts add column if not exists inhalt_id text check (inhalt_id is null or char_length(inhalt_id) <= 200);
create index if not exists posts_inhalt_idx on public.posts (inhalt_id);
create or replace function public.bezug_fest() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.bezug is distinct from old.bezug or new.inhalt_id is distinct from old.inhalt_id then
    raise exception 'Der Bezug eines Beitrags kann nicht geändert werden.';
  end if;
  return new;
end;
$$;
drop trigger if exists posts_bezug_fest on public.posts;
create trigger posts_bezug_fest before update on public.posts for each row execute function public.bezug_fest();

-- ---------- Mitteilungen aufs Handy (Web Push) ----------------------------
-- Ein Abo pro Gerät. "arten": tests (neue Tests und Material), forum (Beiträge und Antworten), erinnerung (vor Tests).
create table if not exists public.push_abos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  endpoint   text not null unique check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  p256dh     text not null check (char_length(p256dh) <= 200),
  auth       text not null check (char_length(auth) <= 100),
  arten      text[] not null default '{tests,forum,erinnerung}',
  created_at timestamptz not null default now()
);
alter table public.push_abos enable row level security;
drop policy if exists push_abos_lesen on public.push_abos;
create policy push_abos_lesen on public.push_abos for select to authenticated using (user_id = auth.uid());
drop policy if exists push_abos_schreiben on public.push_abos;
create policy push_abos_schreiben on public.push_abos for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists push_abos_aendern on public.push_abos;
create policy push_abos_aendern on public.push_abos for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists push_abos_loeschen on public.push_abos;
create policy push_abos_loeschen on public.push_abos for delete to authenticated using (user_id = auth.uid());

-- Damit jede Mitteilung nur einmal rausgeht. Nur die Funktion "push" (service role) schreibt hier, keine Policies.
create table if not exists public.push_log (
  schluessel text primary key,
  created_at timestamptz not null default now()
);
alter table public.push_log enable row level security;

-- Schlüssel für "push" liegen im Supabase Vault (verschlüsselt), nie in dieser Datei:
--   lernplan_vapid_public, lernplan_vapid_private, lernplan_cron
-- Einmal anlegen (im SQL Editor, Werte selbst einsetzen):
--   select vault.create_secret('<wert>', 'lernplan_vapid_private');
-- Nur die Funktion (service_role) darf sie lesen.
create or replace function public.push_geheimnis(n text) returns text
language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = n and n like 'lernplan\_%'
$$;
revoke all on function public.push_geheimnis(text) from public, anon, authenticated;
grant execute on function public.push_geheimnis(text) to service_role;

-- Tägliche Erinnerung vor Tests (16:07 UTC): pg_cron ruft die Funktion "push" auf.
-- Das Geheimnis kommt zur Laufzeit aus dem Vault, steht also auch nicht im Cron-Auftrag.
--   create extension if not exists pg_cron; create extension if not exists pg_net;
--   select cron.schedule('lernplan-erinnerung', '7 16 * * *', $$ select net.http_post(
--     url := 'https://<projekt-ref>.supabase.co/functions/v1/push',
--     headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
--       (select decrypted_secret from vault.decrypted_secrets where name = 'lernplan_cron')),
--     body := '{"art":"erinnerung"}'::jsonb) $$);

-- ---------- Fortschritt der Klasse ("Wie weit sind die anderen?") ---------
-- Nur eine kleine Zusammenfassung pro Person und Test. Der Lernstand selbst bleibt privat.
-- zeigen = false: nur man selbst (und der Admin) sieht die Zeile.
create table if not exists public.fortschritt (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  test_id    uuid not null references public.tests(id) on delete cascade,
  prozent    int  not null default 0 check (prozent between 0 and 100),
  lektionen  int  not null default 0 check (lektionen between 0 and 10000),
  karten     int  not null default 0 check (karten between 0 and 10000),
  serie      int  not null default 0 check (serie between 0 and 10000),
  serie_bis  date,
  zeigen     boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, test_id)
);
alter table public.fortschritt enable row level security;
drop policy if exists fortschritt_lesen on public.fortschritt;
create policy fortschritt_lesen on public.fortschritt for select to authenticated
  using (user_id = auth.uid() or public.is_admin() or (zeigen and public.is_approved()));
drop policy if exists fortschritt_schreiben on public.fortschritt;
create policy fortschritt_schreiben on public.fortschritt for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists fortschritt_aendern on public.fortschritt;
create policy fortschritt_aendern on public.fortschritt for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists fortschritt_loeschen on public.fortschritt;
create policy fortschritt_loeschen on public.fortschritt for delete to authenticated using (user_id = auth.uid());

-- ---------- Spiele als Lerninhalt (typ "spiel", Spieldaten in daten) ------
alter table public.inhalte drop constraint if exists inhalte_typ_check;
alter table public.inhalte add constraint inhalte_typ_check check (typ in ('lektion', 'aussage', 'frage', 'karte', 'video', 'spiel'));

-- ---------- Push an Admins, wenn ein neues Konto auf Freischaltung wartet ----------
-- Ruft die Funktion "push" mit { art: 'konto', id } auf. Das Geheimnis kommt aus dem Vault (lernplan_cron).
-- Fehler beim Senden dürfen die Registrierung nie blockieren.
create or replace function public.konto_push() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not new.approved then
    begin
      perform net.http_post(
        url := 'https://ugjehptseytjgztzqmfl.supabase.co/functions/v1/push',
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
          (select decrypted_secret from vault.decrypted_secrets where name = 'lernplan_cron')),
        body := jsonb_build_object('art', 'konto', 'id', new.id));
    exception when others then null;
    end;
  end if;
  return new;
end;
$$;
revoke all on function public.konto_push() from public, anon, authenticated;
drop trigger if exists konto_push on public.profiles;
create trigger konto_push after insert on public.profiles for each row execute function public.konto_push();

-- ---------- KI im Forum ------------------------------------------------------
-- KI-Antworten sind Kommentare mit ki = true. Nur die Edge Function "ki" (service_role) darf ki = true setzen.
alter table public.comments add column if not exists ki boolean not null default false;
create or replace function public.ki_kommentar_schutz() returns trigger
language plpgsql set search_path = '' as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' then new.ki := false; else new.ki := old.ki; end if;
  end if;
  return new;
end;
$$;
drop trigger if exists comments_ki_schutz on public.comments;
create trigger comments_ki_schutz before insert or update on public.comments for each row execute function public.ki_kommentar_schutz();

-- ---------- Gelesen-Stand (Glocke und Forum), geräteübergreifend ----------------
create table if not exists public.gelesen (
  user_id      uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  mitteilungen timestamptz,
  forum        timestamptz,
  updated_at   timestamptz not null default now()
);
alter table public.gelesen enable row level security;
drop policy if exists gelesen_lesen on public.gelesen;
create policy gelesen_lesen on public.gelesen for select to authenticated using (user_id = auth.uid());
drop policy if exists gelesen_schreiben on public.gelesen;
create policy gelesen_schreiben on public.gelesen for insert to authenticated with check (user_id = auth.uid());
drop policy if exists gelesen_aendern on public.gelesen;
create policy gelesen_aendern on public.gelesen for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- WebUntis: Tests, Schularbeiten und Hausaufgaben automatisch eintragen ----------
-- Zugangsdaten (Server, Schule, Benutzer, Schlüssel) liegen NUR im Vault als "lernplan_untis".
-- Ein Admin trägt sie im Dashboard ein (untis_setzen); der Schlüssel wird nie zurückgegeben.
alter table public.tests add column if not exists untis_id text;
create unique index if not exists tests_untis_id on public.tests (untis_id);

create table if not exists public.untis_status (
  id        int primary key default 1 check (id = 1),
  admin_id  uuid references public.profiles(id) on delete set null,
  server    text, schule text, benutzer text,
  letzter   timestamptz,
  ergebnis  text
);
alter table public.untis_status enable row level security;
drop policy if exists untis_status_lesen on public.untis_status;
create policy untis_status_lesen on public.untis_status for select to authenticated using (public.is_admin());

create or replace function public.untis_setzen(p_server text, p_schule text, p_benutzer text, p_schluessel text) returns void
language plpgsql security definer set search_path = '' as $$
declare s text; sid uuid;
begin
  if not public.is_admin() then raise exception 'Nur für Admins.'; end if;
  p_server := lower(trim(regexp_replace(coalesce(p_server, ''), '^https?://|/.*$', '', 'g')));
  if p_server !~ '^[a-z0-9.-]+\.webuntis\.com$' then raise exception 'Server muss auf .webuntis.com enden.'; end if;
  if coalesce(trim(p_schule), '') = '' or coalesce(trim(p_benutzer), '') = '' then raise exception 'Schule und Benutzer fehlen.'; end if;
  select id into sid from vault.secrets where name = 'lernplan_untis';
  if coalesce(trim(p_schluessel), '') = '' then
    if sid is null then raise exception 'Der Schlüssel fehlt.'; end if;
    select (decrypted_secret::jsonb ->> 'schluessel') into p_schluessel from vault.decrypted_secrets where id = sid;
  end if;
  s := jsonb_build_object('server', p_server, 'schule', trim(p_schule), 'benutzer', trim(p_benutzer),
    'schluessel', upper(regexp_replace(p_schluessel, '\s', '', 'g')))::text;
  if sid is null then perform vault.create_secret(s, 'lernplan_untis'); else perform vault.update_secret(sid, s); end if;
  insert into public.untis_status (id, admin_id, server, schule, benutzer) values (1, auth.uid(), p_server, trim(p_schule), trim(p_benutzer))
    on conflict (id) do update set admin_id = excluded.admin_id, server = excluded.server, schule = excluded.schule, benutzer = excluded.benutzer;
end;
$$;
revoke all on function public.untis_setzen(text, text, text, text) from public, anon;
grant execute on function public.untis_setzen(text, text, text, text) to authenticated;

create or replace function public.untis_loeschen() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Nur für Admins.'; end if;
  delete from vault.secrets where name = 'lernplan_untis';
  delete from public.untis_status;
end;
$$;
revoke all on function public.untis_loeschen() from public, anon;
grant execute on function public.untis_loeschen() to authenticated;
-- Abruf alle 3 Stunden (nur wenn Untis eingerichtet ist):
--   select cron.schedule('lernplan-untis', '17 */3 * * *', $$ select net.http_post(
--     url := 'https://<projekt-ref>.supabase.co/functions/v1/untis',
--     headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
--       (select decrypted_secret from vault.decrypted_secrets where name = 'lernplan_cron')),
--     body := '{}'::jsonb, timeout_milliseconds := 60000) where exists (select 1 from vault.secrets where name = 'lernplan_untis') $$);

-- Ferien und Feiertage aus WebUntis (nur die Funktion "untis" schreibt, alle Freigeschalteten lesen)
create table if not exists public.ferien (
  id       uuid primary key default gen_random_uuid(),
  untis_id text unique,
  name     text not null,
  von      date not null,
  bis      date not null
);
alter table public.ferien enable row level security;
drop policy if exists ferien_lesen on public.ferien;
create policy ferien_lesen on public.ferien for select to authenticated using (public.is_approved());

-- Statistik für Admins: KI-Fragen pro Tag (60 Tage) und pro Person. Nur Zahlen, keine Inhalte.
create or replace function public.ki_statistik() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'nur Admins'; end if;
  return jsonb_build_object(
    'tage', coalesce((select jsonb_object_agg(d, n) from (select to_char(created_at at time zone 'Europe/Vienna','YYYY-MM-DD') d, count(*) n from public.ki_nutzung where created_at > now() - interval '60 days' group by 1) x), '{}'::jsonb),
    'personen', coalesce((select jsonb_object_agg(user_id, n) from (select user_id, count(*) n from public.ki_nutzung where created_at > now() - interval '30 days' group by 1) y), '{}'::jsonb),
    'gesamt', (select count(*) from public.ki_nutzung));
end $$;
revoke execute on function public.ki_statistik() from public, anon;
grant execute on function public.ki_statistik() to authenticated;

-- ---------- Shorties: Lern-Clips zum Hochwischen ----------
-- sid = ID des Inhalts (Karte, Frage, Lektion mit Absatz). Likes sieht jeder, Gemerktes nur man selbst.
create table if not exists public.shorty_reaktion (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  sid        text not null check (char_length(sid) between 1 and 200),
  art        text not null check (art in ('like','merk')),
  test_id    uuid references public.tests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, sid, art)
);
alter table public.shorty_reaktion enable row level security;
drop policy if exists shorty_reaktion_lesen on public.shorty_reaktion;
create policy shorty_reaktion_lesen on public.shorty_reaktion for select to authenticated using (public.is_approved() and (art = 'like' or user_id = auth.uid()));
drop policy if exists shorty_reaktion_schreiben on public.shorty_reaktion;
create policy shorty_reaktion_schreiben on public.shorty_reaktion for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists shorty_reaktion_loeschen on public.shorty_reaktion;
create policy shorty_reaktion_loeschen on public.shorty_reaktion for delete to authenticated using (user_id = auth.uid());

create table if not exists public.shorty_kommentare (
  id         uuid primary key default gen_random_uuid(),
  sid        text not null check (char_length(sid) between 1 and 200),
  test_id    uuid references public.tests(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 1000),
  author_id  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.shorty_kommentare enable row level security;
drop policy if exists shorty_kommentare_lesen on public.shorty_kommentare;
create policy shorty_kommentare_lesen on public.shorty_kommentare for select to authenticated using (public.is_approved());
drop policy if exists shorty_kommentare_schreiben on public.shorty_kommentare;
create policy shorty_kommentare_schreiben on public.shorty_kommentare for insert to authenticated with check (public.is_approved() and author_id = auth.uid());
drop policy if exists shorty_kommentare_loeschen on public.shorty_kommentare;
create policy shorty_kommentare_loeschen on public.shorty_kommentare for delete to authenticated using (author_id = auth.uid() or public.is_admin());

-- ---------- Shorties-Videos: kurze Lernvideos zum Hochwischen (Art "shorty" im Lernmaterial) ----------
alter table public.materials drop constraint if exists materials_kind_check;
alter table public.materials add constraint materials_kind_check
  check (kind in ('video', 'bild', 'text', 'pdf', 'html', 'shorty'));
update storage.buckets
   set allowed_mime_types = array['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
 where id = 'material';

-- ---------- Notizen: eigene Notizen pro Test (nur für einen selbst sichtbar) ----------
create table if not exists public.notizen (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  test_id    uuid not null references public.tests(id) on delete cascade,
  thema_id   text,
  text       text not null check (char_length(text) between 1 and 8000),
  quelle     jsonb,
  wichtig    boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notizen_user_test on public.notizen(user_id, test_id);
alter table public.notizen enable row level security;
drop policy if exists notizen_lesen on public.notizen;
create policy notizen_lesen on public.notizen for select to authenticated using (user_id = auth.uid());
drop policy if exists notizen_schreiben on public.notizen;
create policy notizen_schreiben on public.notizen for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
drop policy if exists notizen_aendern on public.notizen;
create policy notizen_aendern on public.notizen for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists notizen_loeschen on public.notizen;
create policy notizen_loeschen on public.notizen for delete to authenticated using (user_id = auth.uid());

-- Übersichtsblatt pro Test (typ "blatt": was sicher kommt, auf einer Seite)
alter table public.inhalte drop constraint if exists inhalte_typ_check;
alter table public.inhalte add constraint inhalte_typ_check check (typ in ('lektion', 'aussage', 'frage', 'karte', 'video', 'spiel', 'blatt'));
