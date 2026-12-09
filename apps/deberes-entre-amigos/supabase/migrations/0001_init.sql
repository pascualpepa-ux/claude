-- ============================================================================
-- Deberes entre amigos — migración inicial
-- Tablas, Row Level Security, funciones (RPC), vistas y Storage.
-- Pegala entera en Supabase → SQL Editor → Run (o usá `supabase db push`).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Tipos
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.subject as enum (
    'matematicas', 'lengua', 'ingles', 'historia', 'fisica',
    'quimica', 'biologia', 'geografia', 'otra'
  );
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Tablas
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default '' check (char_length(name) <= 40),
  avatar      text not null default '🙂' check (char_length(avatar) between 1 and 16),
  created_at  timestamptz not null default now()
);

create table if not exists public.groups (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(trim(name)) between 1 and 40),
  invite_code  text not null unique check (invite_code ~ '^[A-Z]{6}$'),
  created_by   uuid not null references public.profiles (id) on delete cascade,
  created_at   timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id   uuid not null references public.groups (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists group_members_user_idx on public.group_members (user_id);

create table if not exists public.questions (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.groups (id) on delete cascade,
  author_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  subject     public.subject not null,
  title       text not null check (char_length(trim(title)) between 3 and 120),
  body        text not null check (char_length(trim(body)) between 1 and 4000),
  stuck_on    text not null check (char_length(trim(stuck_on)) between 1 and 1000),
  image_path  text,
  created_at  timestamptz not null default now()
);
create index if not exists questions_group_idx on public.questions (group_id, created_at desc);

create table if not exists public.answers (
  id           uuid primary key default gen_random_uuid(),
  question_id  uuid not null references public.questions (id) on delete cascade,
  author_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- Regla de oro: mínimo 80 caracteres, para explicar el razonamiento y no pasar solo el resultado.
  body         text not null check (char_length(trim(body)) between 80 and 5000),
  created_at   timestamptz not null default now()
);
create index if not exists answers_question_idx on public.answers (question_id);
create index if not exists answers_author_idx on public.answers (author_id);

create table if not exists public.votes (
  answer_id   uuid not null references public.answers (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (answer_id, user_id)   -- un 👍 por persona y por explicación
);
create index if not exists votes_user_idx on public.votes (user_id);

-- ----------------------------------------------------------------------------
-- Funciones auxiliares para RLS (security definer: leen sin pasar por RLS,
-- así las policies no se llaman a sí mismas en bucle)
-- ----------------------------------------------------------------------------
create or replace function public.is_group_member(gid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.group_members
    where group_id = gid and user_id = auth.uid()
  );
$$;

create or replace function public.question_group(qid uuid)
returns uuid
language sql stable security definer set search_path = public
as $$
  select group_id from public.questions where id = qid;
$$;

create or replace function public.answer_group(aid uuid)
returns uuid
language sql stable security definer set search_path = public
as $$
  select q.group_id
  from public.answers a join public.questions q on q.id = a.question_id
  where a.id = aid;
$$;

-- ¿El usuario actual comparte algún grupo con `uid`? (para ver nombre y avatar de los compañeros)
create or replace function public.shares_group_with(uid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1
    from public.group_members mine
    join public.group_members theirs on theirs.group_id = mine.group_id
    where mine.user_id = auth.uid() and theirs.user_id = uid
  );
$$;

-- Para Storage: la ruta es "{group_id}/{archivo}". Si la carpeta no es un uuid, no es miembro.
create or replace function public.is_group_member_path(object_name text)
returns boolean
language plpgsql stable security definer set search_path = public
as $$
declare
  gid uuid;
begin
  begin
    gid := split_part(object_name, '/', 1)::uuid;
  exception when others then
    return false;
  end;
  return public.is_group_member(gid);
end;
$$;

-- ----------------------------------------------------------------------------
-- Triggers
-- ----------------------------------------------------------------------------

-- Crea el perfil automáticamente cuando alguien se registra.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, left(split_part(coalesce(new.email, ''), '@', 1), 40))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- No se puede votar la explicación propia.
create or replace function public.prevent_self_vote()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if exists (
    select 1 from public.answers
    where id = new.answer_id and author_id = new.user_id
  ) then
    raise exception 'No podés votar tu propia explicación' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists votes_no_self_vote on public.votes;
create trigger votes_no_self_vote
  before insert on public.votes
  for each row execute function public.prevent_self_vote();

-- ----------------------------------------------------------------------------
-- RPC: crear grupo y unirse con código
-- ----------------------------------------------------------------------------

-- Crea el grupo con un código de 6 letras único y suma al creador como miembro.
create or replace function public.create_group(p_name text)
returns public.groups
language plpgsql security definer set search_path = public
as $$
declare
  -- Sin I ni O para que no se confundan con 1 y 0 al dictarlo.
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_code  text;
  v_group public.groups;
  i int;
begin
  if auth.uid() is null then
    raise exception 'Tenés que iniciar sesión' using errcode = '28000';
  end if;
  if char_length(trim(coalesce(p_name, ''))) not between 1 and 40 then
    raise exception 'El nombre del grupo tiene que tener entre 1 y 40 caracteres' using errcode = 'P0001';
  end if;

  loop
    v_code := '';
    for i in 1..6 loop
      v_code := v_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.groups where invite_code = v_code);
  end loop;

  insert into public.groups (name, invite_code, created_by)
  values (trim(p_name), v_code, auth.uid())
  returning * into v_group;

  insert into public.group_members (group_id, user_id) values (v_group.id, auth.uid());
  return v_group;
end;
$$;

-- Une al usuario actual al grupo del código. Devuelve el id del grupo.
create or replace function public.join_group(p_code text)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_group_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Tenés que iniciar sesión' using errcode = '28000';
  end if;

  select id into v_group_id
  from public.groups
  where invite_code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g'));

  if v_group_id is null then
    raise exception 'No existe ningún grupo con ese código' using errcode = 'P0002';
  end if;

  insert into public.group_members (group_id, user_id)
  values (v_group_id, auth.uid())
  on conflict do nothing;

  return v_group_id;
end;
$$;

revoke all on function public.create_group(text) from public, anon;
revoke all on function public.join_group(text)   from public, anon;
grant execute on function public.create_group(text) to authenticated;
grant execute on function public.join_group(text)   to authenticated;

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.groups        enable row level security;
alter table public.group_members enable row level security;
alter table public.questions     enable row level security;
alter table public.answers       enable row level security;
alter table public.votes         enable row level security;

-- profiles: me veo a mí y a mis compañeros de grupo; solo edito lo mío.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_group_with(id));

drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- groups: solo los miembros lo ven. Se crean con create_group(); el creador puede renombrar o borrar.
drop policy if exists "groups_select" on public.groups;
create policy "groups_select" on public.groups for select to authenticated
  using (public.is_group_member(id));

drop policy if exists "groups_update" on public.groups;
create policy "groups_update" on public.groups for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());

drop policy if exists "groups_delete" on public.groups;
create policy "groups_delete" on public.groups for delete to authenticated
  using (created_by = auth.uid());

-- group_members: veo los miembros de mis grupos. Se entra con join_group(); uno puede irse solo.
drop policy if exists "members_select" on public.group_members;
create policy "members_select" on public.group_members for select to authenticated
  using (public.is_group_member(group_id));

drop policy if exists "members_delete_self" on public.group_members;
create policy "members_delete_self" on public.group_members for delete to authenticated
  using (user_id = auth.uid());

-- questions: leer y publicar solo en mis grupos; editar/borrar solo las mías.
drop policy if exists "questions_select" on public.questions;
create policy "questions_select" on public.questions for select to authenticated
  using (public.is_group_member(group_id));

drop policy if exists "questions_insert" on public.questions;
create policy "questions_insert" on public.questions for insert to authenticated
  with check (author_id = auth.uid() and public.is_group_member(group_id));

drop policy if exists "questions_update" on public.questions;
create policy "questions_update" on public.questions for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid() and public.is_group_member(group_id));

drop policy if exists "questions_delete" on public.questions;
create policy "questions_delete" on public.questions for delete to authenticated
  using (author_id = auth.uid());

-- answers: igual que questions, mirando el grupo de la pregunta.
drop policy if exists "answers_select" on public.answers;
create policy "answers_select" on public.answers for select to authenticated
  using (public.is_group_member(public.question_group(question_id)));

drop policy if exists "answers_insert" on public.answers;
create policy "answers_insert" on public.answers for insert to authenticated
  with check (author_id = auth.uid() and public.is_group_member(public.question_group(question_id)));

drop policy if exists "answers_update" on public.answers;
create policy "answers_update" on public.answers for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid() and public.is_group_member(public.question_group(question_id)));

drop policy if exists "answers_delete" on public.answers;
create policy "answers_delete" on public.answers for delete to authenticated
  using (author_id = auth.uid());

-- votes: veo los votos de mis grupos; voto como yo mismo en mis grupos; quito solo mis votos.
drop policy if exists "votes_select" on public.votes;
create policy "votes_select" on public.votes for select to authenticated
  using (public.is_group_member(public.answer_group(answer_id)));

drop policy if exists "votes_insert" on public.votes;
create policy "votes_insert" on public.votes for insert to authenticated
  with check (user_id = auth.uid() and public.is_group_member(public.answer_group(answer_id)));

drop policy if exists "votes_delete" on public.votes;
create policy "votes_delete" on public.votes for delete to authenticated
  using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- Vistas (security_invoker: respetan la RLS de quien consulta)
-- ----------------------------------------------------------------------------

-- Preguntas con cantidad de explicaciones (para el filtro "sin responder").
create or replace view public.question_list
with (security_invoker = true) as
select
  q.*,
  p.name   as author_name,
  p.avatar as author_avatar,
  (select count(*) from public.answers a where a.question_id = q.id)::int as answers_count
from public.questions q
left join public.profiles p on p.id = q.author_id;

-- Explicaciones con sus 👍 y si yo ya voté.
create or replace view public.answer_scores
with (security_invoker = true) as
select
  a.*,
  p.name   as author_name,
  p.avatar as author_avatar,
  (select count(*) from public.votes v where v.answer_id = a.id)::int as votes_count,
  exists (select 1 from public.votes v where v.answer_id = a.id and v.user_id = auth.uid()) as voted_by_me
from public.answers a
left join public.profiles p on p.id = a.author_id;

-- Ranking: 1 punto por cada 👍 recibido en explicaciones dentro del grupo.
create or replace view public.group_ranking
with (security_invoker = true) as
select
  m.group_id,
  m.user_id,
  p.name,
  p.avatar,
  coalesce((
    select count(*)
    from public.votes v
    join public.answers a   on a.id = v.answer_id
    join public.questions q on q.id = a.question_id
    where q.group_id = m.group_id and a.author_id = m.user_id
  ), 0)::int as points,
  coalesce((
    select count(*)
    from public.answers a
    join public.questions q on q.id = a.question_id
    where q.group_id = m.group_id and a.author_id = m.user_id
  ), 0)::int as answers_count
from public.group_members m
join public.profiles p on p.id = m.user_id;

grant select on public.question_list, public.answer_scores, public.group_ranking to authenticated;

-- ----------------------------------------------------------------------------
-- Storage: fotos de los ejercicios (bucket privado, carpeta = id del grupo)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-images', 'question-images', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do nothing;

drop policy if exists "question_images_select" on storage.objects;
create policy "question_images_select" on storage.objects for select to authenticated
  using (bucket_id = 'question-images' and public.is_group_member_path(name));

drop policy if exists "question_images_insert" on storage.objects;
create policy "question_images_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'question-images' and public.is_group_member_path(name));

drop policy if exists "question_images_delete" on storage.objects;
create policy "question_images_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'question-images' and owner_id = auth.uid()::text);
