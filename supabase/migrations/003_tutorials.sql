-- Tutorials: who is enrolled, the private join link, courses, lessons and their files.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Members. Nobody can write here from the app: students come in through join_tutorials(),
-- and the owner is set by hand in the Supabase SQL editor.
create table public.learning_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'owner')),
  joined_at timestamptz not null default now()
);

create function private.is_learning_owner() returns boolean
  language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.learning_members where user_id = auth.uid() and role = 'owner') $$;
create function private.is_learning_member() returns boolean
  language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.learning_members where user_id = auth.uid()) $$;

create table public.learning_join_links (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  max_uses int not null default 30 check (max_uses between 1 and 500),
  uses int not null default 0,
  active boolean not null default true,
  expires_at timestamptz not null default now() + interval '30 days',
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 1000),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  body text not null default '' check (char_length(body) <= 20000),
  video_url text check (video_url ~ '^https://' and char_length(video_url) <= 500),
  position int not null default 1 check (position between 1 and 999),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.course_lessons (course_id, position);

create table public.lesson_files (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  file_name text not null check (char_length(file_name) between 1 and 200),
  path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);
create index on public.lesson_files (lesson_id);

alter table public.learning_members enable row level security;
alter table public.learning_join_links enable row level security;
alter table public.courses enable row level security;
alter table public.course_lessons enable row level security;
alter table public.lesson_files enable row level security;

grant select on public.learning_members to authenticated;
grant select, insert (max_uses), update (active) on public.learning_join_links to authenticated;
grant select, insert (title, summary), update (title, summary, published, updated_at) on public.courses to authenticated;
grant select, insert (course_id, title, position), update (title, body, video_url, position, published, updated_at) on public.course_lessons to authenticated;
grant select, insert (lesson_id, file_name, path, mime_type, size_bytes), delete on public.lesson_files to authenticated;

create policy "Members see their own membership" on public.learning_members for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Owner manages join links" on public.learning_join_links for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Owner manages courses" on public.courses for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Owner manages lessons" on public.course_lessons for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Owner manages files" on public.lesson_files for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));

-- Each rule leans on the one above it: a lesson needs a course the reader may see, a file needs such a lesson.
create policy "Members read published courses" on public.courses for select to authenticated
  using (published and (select private.is_learning_member()));
create policy "Members read published lessons" on public.course_lessons for select to authenticated
  using (published and exists (select 1 from public.courses c where c.id = course_id and c.published));
create policy "Members read files of published lessons" on public.lesson_files for select to authenticated
  using (exists (select 1 from public.course_lessons l where l.id = lesson_id and l.published));

-- Joining. Signed-in people only; one wrong, used-up, expired or closed code gets a plain "false".
create function public.join_tutorials(join_code text) returns boolean
  language plpgsql security definer set search_path = '' as
$$
declare link_id uuid;
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.learning_members where user_id = auth.uid()) then return true; end if;
  update public.learning_join_links set uses = uses + 1
    where code = join_code and active and expires_at > now() and uses < max_uses
    returning id into link_id;
  if link_id is null then return false; end if;
  insert into public.learning_members (user_id) values (auth.uid());
  return true;
end
$$;

-- The owner's list of who has joined.
create function public.list_learning_students() returns table (full_name text, email text, joined_at timestamptz)
  language sql stable security definer set search_path = '' as
$$
  select p.full_name, u.email::text, m.joined_at
  from public.learning_members m join auth.users u on u.id = m.user_id left join public.profiles p on p.id = m.user_id
  where m.role = 'student' and private.is_learning_owner()
  order by m.joined_at desc limit 500
$$;

revoke execute on all functions in schema private from public, anon;
revoke execute on function public.join_tutorials(text), public.list_learning_students() from public, anon;
grant execute on all functions in schema private to authenticated;
grant execute on function public.join_tutorials(text), public.list_learning_students() to authenticated;

-- Files: a private store. 50 MB is the most the free plan allows for one file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('tutorials', 'tutorials', false, 52428800, array[
    'application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm', 'text/plain', 'application/zip',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);

create policy "Learning owner uploads tutorial files" on storage.objects for insert to authenticated
  with check (bucket_id = 'tutorials' and (select private.is_learning_owner()));
create policy "Learning owner removes tutorial files" on storage.objects for delete to authenticated
  using (bucket_id = 'tutorials' and (select private.is_learning_owner()));
create policy "Members open files of published lessons" on storage.objects for select to authenticated
  using (bucket_id = 'tutorials' and ((select private.is_learning_owner())
    or exists (select 1 from public.lesson_files f where f.path = objects.name)));
