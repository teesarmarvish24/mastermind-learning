-- Plans: Free, Basic and Premium Pro. Anyone with an account is on Free; the owner raises people to a higher plan.
-- Students have one plan for tutorials and another for Ansys training, because they are sold separately.
create type public.plan as enum ('free', 'basic', 'premium');
create type public.programme as enum ('learning', 'simulation', 'scaleup');

create table public.course_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  programme public.programme not null check (programme <> 'scaleup'),
  plan public.plan not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, programme)
);
-- People who joined before plans existed keep everything they had.
insert into public.course_access (user_id, programme, plan) select user_id, 'learning', 'premium' from public.learning_members where role = 'student';

alter table public.courses add column programme public.programme not null default 'learning' check (programme <> 'scaleup');
alter table public.course_lessons add column plan public.plan not null default 'basic', add column video_plan public.plan not null default 'basic' check (video_plan <> 'free');
alter table public.lesson_files add column plan public.plan not null default 'basic', add constraint videos_are_not_free check (plan <> 'free' or mime_type not like 'video/%');
alter table public.live_classes add column plan public.plan not null default 'basic';
alter table public.learning_join_links add column programme public.programme not null default 'learning' check (programme <> 'scaleup'), add column plan public.plan not null default 'basic';

-- The plan of the person asking. Null for a visitor, so every comparison with it fails.
create function private.my_plan(which public.programme) returns public.plan
  language sql stable security definer set search_path = '' as
$$
  select case when auth.uid() is null then null when private.is_learning_owner() then 'premium'::public.plan
    else coalesce((select plan from public.course_access where user_id = auth.uid() and programme = which), 'free') end
$$;
create function private.lesson_programme(lesson uuid) returns public.programme
  language sql stable security definer set search_path = '' as
$$ select c.programme from public.course_lessons l join public.courses c on c.id = l.course_id where l.id = lesson $$;
create or replace function private.can_open_lesson(lesson uuid) returns boolean
  language sql stable security definer set search_path = '' as
$$
  select private.is_learning_owner() or exists (select 1 from public.course_lessons l join public.courses c on c.id = l.course_id
    where l.id = lesson and l.published and c.published and l.plan <= private.my_plan(c.programme))
$$;

alter table public.course_access enable row level security;
revoke all on public.course_access from anon, authenticated;
grant select on public.course_access to authenticated;
create policy "People see their own plan" on public.course_access for select to authenticated using (user_id = (select auth.uid()));

grant insert (programme), update (programme) on public.courses to authenticated;
grant insert (plan, video_plan), update (plan, video_plan) on public.course_lessons to authenticated;
grant insert (plan), update (plan) on public.lesson_files to authenticated;
grant insert (plan) on public.live_classes to authenticated;
grant insert (programme, plan) on public.learning_join_links to authenticated;
-- The video address is left out on purpose: it comes from lesson_video(), which checks the plan.
revoke select on public.course_lessons from authenticated;
grant select (id, course_id, title, body, position, published, created_at, updated_at, plan, video_plan) on public.course_lessons to authenticated;

drop policy "Members read published courses" on public.courses;
create policy "Signed-in people read published courses" on public.courses for select to authenticated using (published);
drop policy "Members read published lessons" on public.course_lessons;
create policy "People read lessons in their plan" on public.course_lessons for select to authenticated
  using (published and exists (select 1 from public.courses c where c.id = course_id and c.published and course_lessons.plan <= private.my_plan(c.programme)));
drop policy "Members read files of published lessons" on public.lesson_files;
create policy "People read files in their plan" on public.lesson_files for select to authenticated
  using (private.can_open_lesson(lesson_id) and plan <= private.my_plan(private.lesson_programme(lesson_id)));
drop policy "Members read classes of published courses" on public.live_classes;
create policy "People read classes in their plan" on public.live_classes for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.published and live_classes.plan <= private.my_plan(c.programme)));
drop policy "Members read announcements" on public.announcements;
create policy "Signed-in people read announcements" on public.announcements for select to authenticated using (true);
-- Asking the tutor starts at Basic.
drop policy "Members ask about lessons they can open" on public.lesson_questions;
create policy "Basic and above ask about lessons they can open" on public.lesson_questions for insert to authenticated
  with check (user_id = (select auth.uid()) and private.can_open_lesson(lesson_id) and private.my_plan(private.lesson_programme(lesson_id)) >= 'basic');

create function public.lesson_video(lesson uuid) returns text
  language sql stable security definer set search_path = '' as
$$
  select l.video_url from public.course_lessons l join public.courses c on c.id = l.course_id
  where l.id = lesson and private.can_open_lesson(lesson) and (private.is_learning_owner() or l.video_plan <= private.my_plan(c.programme))
$$;

-- What a course holds, locked parts included: names and plans only, never the content or an address.
create function public.course_outline(only_course uuid default null)
  returns table (id uuid, course_id uuid, title text, "position" int, published boolean, plan public.plan, video_plan public.plan, has_video boolean, has_notes boolean, files bigint, open boolean)
  language sql stable security definer set search_path = '' as
$$
  select l.id, l.course_id, l.title, l.position, l.published, l.plan, l.video_plan,
    l.video_url is not null or exists (select 1 from public.lesson_files f where f.lesson_id = l.id and f.mime_type like 'video/%'),
    l.body <> '', (select count(*) from public.lesson_files f where f.lesson_id = l.id and f.mime_type not like 'video/%'),
    private.is_learning_owner() or l.plan <= private.my_plan(c.programme)
  from public.course_lessons l join public.courses c on c.id = l.course_id
  where auth.uid() is not null and (only_course is null or c.id = only_course) and ((l.published and c.published) or private.is_learning_owner())
  order by l.position, l.created_at
$$;
create function public.lesson_file_list(lesson uuid)
  returns table (id uuid, file_name text, mime_type text, size_bytes bigint, plan public.plan, open boolean)
  language sql stable security definer set search_path = '' as
$$
  select f.id, f.file_name, f.mime_type, f.size_bytes, f.plan, private.is_learning_owner() or f.plan <= private.my_plan(private.lesson_programme(lesson))
  from public.lesson_files f where f.lesson_id = lesson and private.can_open_lesson(lesson) order by f.created_at
$$;

-- A join link now gives a plan. It never lowers one, and a place is used only when something changes.
create or replace function public.join_tutorials(join_code text) returns boolean
  language plpgsql security definer set search_path = '' as
$$
declare link public.learning_join_links;
begin
  if auth.uid() is null then return false; end if;
  select * into link from public.learning_join_links where code = join_code and active and expires_at > now() for update;
  if link.id is null then return false; end if;
  if private.my_plan(link.programme) >= link.plan then return true; end if;
  if link.uses >= link.max_uses then return false; end if;
  update public.learning_join_links set uses = uses + 1 where id = link.id;
  insert into public.learning_members (user_id) values (auth.uid()) on conflict do nothing;
  insert into public.course_access (user_id, programme, plan) values (auth.uid(), link.programme, link.plan)
    on conflict (user_id, programme) do update set plan = excluded.plan, updated_at = now();
  return true;
end
$$;

-- Watch time. A page with a lesson open and in view reports in; the server decides how much that is worth.
create table public.lesson_time (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  seconds int not null default 0,
  last_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index on public.lesson_time (lesson_id);
alter table public.lesson_time enable row level security;
revoke all on public.lesson_time from anon, authenticated;
create function public.add_time(lesson uuid) returns void
  language plpgsql security definer set search_path = '' as
$$
begin
  if auth.uid() is null or not private.can_open_lesson(lesson) then return; end if;
  insert into public.lesson_time (user_id, lesson_id) values (auth.uid(), lesson)
    on conflict (user_id, lesson_id) do update set last_at = now(),
      seconds = public.lesson_time.seconds + case when now() - public.lesson_time.last_at between interval '15 seconds' and interval '90 seconds' then extract(epoch from now() - public.lesson_time.last_at)::int else 0 end
      where now() - public.lesson_time.last_at >= interval '15 seconds';
end
$$;

-- The owner's view of everyone who has an account.
drop function public.list_student_progress();
create function public.list_student_progress()
  returns table (user_id uuid, full_name text, email text, joined_at timestamptz, learning public.plan, simulation public.plan, lessons_done bigint, quiz_percent int, minutes int, last_active timestamptz)
  language sql stable security definer set search_path = '' as
$$
  select p.id, p.full_name, u.email::text, p.created_at,
    coalesce((select plan from public.course_access a where a.user_id = p.id and a.programme = 'learning'), 'free'),
    coalesce((select plan from public.course_access a where a.user_id = p.id and a.programme = 'simulation'), 'free'),
    d.done, z.percent, (coalesce(t.seconds, 0) / 60)::int, greatest(d.at, z.at, t.at)
  from public.profiles p join auth.users u on u.id = p.id
  cross join lateral (select count(*) as done, max(completed_at) as at from public.lesson_progress x where x.user_id = p.id) d
  cross join lateral (select round(100.0 * sum(score) / nullif(sum(total), 0))::int as percent, max(created_at) as at from public.quiz_attempts x where x.user_id = p.id) z
  cross join lateral (select sum(seconds) as seconds, max(last_at) as at from public.lesson_time x where x.user_id = p.id) t
  where private.is_learning_owner() and not exists (select 1 from public.learning_members m where m.user_id = p.id and m.role = 'owner')
  order by p.created_at desc limit 500
$$;

-- The three Ansys modules, as the Ansys site has them.
insert into public.courses (title, summary, programme, published) values
  ('FEA: Finite Element Analysis', 'Meshing strategy, boundary conditions, static and linear analysis, and reading the results in Ansys.', 'simulation', true),
  ('CFD: Computational Fluid Dynamics', 'Turbulence modelling, boundary layers and practical CFD work in Ansys Fluent.', 'simulation', true),
  ('Advanced FEA: Computational Solid Mechanics', 'Nonlinear materials, large deformation, contact, plasticity and getting a difficult run to converge.', 'simulation', true);

revoke execute on function private.my_plan(public.programme), private.lesson_programme(uuid), public.lesson_video(uuid), public.course_outline(uuid), public.lesson_file_list(uuid), public.add_time(uuid), public.list_student_progress() from public, anon;
grant execute on function private.my_plan(public.programme), private.lesson_programme(uuid), public.lesson_video(uuid), public.course_outline(uuid), public.lesson_file_list(uuid), public.add_time(uuid), public.list_student_progress() to authenticated;
