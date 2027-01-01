-- The student portal: class timetable, progress, notes, questions, quizzes and announcements.
-- (006 and 007 are kept free: Document 2 uses them for proof and for tutoring.)

create table public.live_classes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  starts_at timestamptz not null,
  minutes int not null default 60 check (minutes between 10 and 480),
  join_url text not null check (join_url ~ '^https://' and char_length(join_url) <= 500),
  cancelled boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.live_classes (starts_at);
create index on public.live_classes (course_id);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  body text not null default '' check (char_length(body) <= 2000),
  created_at timestamptz not null default now()
);

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index on public.lesson_progress (lesson_id);

create table public.lesson_notes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  body text not null check (char_length(body) <= 10000),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index on public.lesson_notes (lesson_id);

create table public.lesson_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 3 and 2000),
  answer text check (char_length(answer) between 1 and 4000),
  answered_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.lesson_questions (lesson_id, created_at);
create index on public.lesson_questions (user_id);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  prompt text not null check (char_length(prompt) between 1 and 1000),
  options text[] not null check (cardinality(options) between 2 and 6),
  correct int not null check (correct >= 1 and correct <= cardinality(options)),
  explanation text not null default '' check (char_length(explanation) <= 1000),
  created_at timestamptz not null default now()
);
create index on public.quiz_questions (lesson_id, created_at);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  score int not null,
  total int not null check (total > 0 and score between 0 and total),
  created_at timestamptz not null default now()
);
create index on public.quiz_attempts (user_id, lesson_id);
create index on public.quiz_attempts (lesson_id);

do $$ declare t text; begin
  foreach t in array array['live_classes','announcements','lesson_progress','lesson_notes','lesson_questions','quiz_questions','quiz_attempts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

grant select, insert (course_id, title, starts_at, minutes, join_url), update (cancelled) on public.live_classes to authenticated;
grant select, insert (title, body), delete on public.announcements to authenticated;
grant select, insert (lesson_id), delete on public.lesson_progress to authenticated;
grant select, insert (lesson_id, body, updated_at), update (body, updated_at), delete on public.lesson_notes to authenticated;
grant select (id), insert (lesson_id, body), update (answer, answered_at) on public.lesson_questions to authenticated;
-- The right answer and its explanation are left out on purpose: they come from the functions below.
grant select (id, lesson_id, prompt, options, created_at), insert (lesson_id, prompt, options, correct, explanation), delete on public.quiz_questions to authenticated;
grant select on public.quiz_attempts to authenticated;

create policy "Owner manages classes" on public.live_classes for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Members read classes of published courses" on public.live_classes for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.published));
create policy "Owner manages announcements" on public.announcements for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Members read announcements" on public.announcements for select to authenticated
  using ((select private.is_learning_member()));

-- A student keeps their own progress and notes, and only for lessons they can open. Notes stay private, even from the owner.
create policy "Students keep their own progress" on public.lesson_progress for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.course_lessons l where l.id = lesson_id));
create policy "Students keep their own notes" on public.lesson_notes for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.course_lessons l where l.id = lesson_id));

create policy "Members ask about lessons they can open" on public.lesson_questions for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.course_lessons l where l.id = lesson_id));
create policy "Owner answers questions" on public.lesson_questions for update to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Owner finds questions" on public.lesson_questions for select to authenticated
  using ((select private.is_learning_owner()));

create policy "Owner manages quizzes" on public.quiz_questions for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "Members read quizzes of lessons they can open" on public.quiz_questions for select to authenticated
  using (exists (select 1 from public.course_lessons l where l.id = lesson_id));
create policy "Students see their own marks" on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()));

-- May the person asking open this lesson? The functions below run with full rights, so they check for themselves.
create function private.can_open_lesson(lesson uuid) returns boolean
  language sql stable security definer set search_path = '' as
$$
  select private.is_learning_owner() or (private.is_learning_member() and exists (
    select 1 from public.course_lessons l join public.courses c on c.id = l.course_id where l.id = lesson and l.published and c.published))
$$;

-- Questions on a lesson: your own, and any that have been answered. Students never see who asked.
create function public.list_lesson_questions(lesson uuid)
  returns table (id uuid, body text, answer text, created_at timestamptz, mine boolean, asked_by text)
  language sql stable security definer set search_path = '' as
$$
  select q.id, q.body, q.answer, q.created_at, q.user_id = auth.uid(),
    case when private.is_learning_owner() then coalesce(p.full_name, 'A student') end
  from public.lesson_questions q left join public.profiles p on p.id = q.user_id
  where q.lesson_id = lesson and private.can_open_lesson(lesson)
    and (q.user_id = auth.uid() or q.answer is not null or private.is_learning_owner())
  order by q.created_at desc limit 200
$$;

create function public.list_open_questions()
  returns table (id uuid, body text, created_at timestamptz, asked_by text, lesson_title text, course_id uuid, lesson_id uuid)
  language sql stable security definer set search_path = '' as
$$
  select q.id, q.body, q.created_at, coalesce(p.full_name, 'A student'), l.title, l.course_id, l.id
  from public.lesson_questions q join public.course_lessons l on l.id = q.lesson_id left join public.profiles p on p.id = q.user_id
  where q.answer is null and private.is_learning_owner()
  order by q.created_at limit 200
$$;

create function public.list_quiz_answers(lesson uuid) returns table (id uuid, prompt text, options text[], correct int, explanation text)
  language sql stable security definer set search_path = '' as
$$
  select q.id, q.prompt, q.options, q.correct, q.explanation from public.quiz_questions q
  where q.lesson_id = lesson and private.is_learning_owner() order by q.created_at
$$;

-- Marks a quiz on the server and keeps the score. `answers` maps each question id to the option chosen, counting from 1.
create function public.mark_quiz(lesson uuid, answers jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as
$$
declare marked jsonb; points int; out_of int;
begin
  if auth.uid() is null or not private.can_open_lesson(lesson) then return null; end if;
  select jsonb_agg(jsonb_build_object('id', q.id, 'right', coalesce(answers ->> q.id::text, '') = q.correct::text, 'correct', q.correct, 'explanation', q.explanation) order by q.created_at),
    count(*) filter (where coalesce(answers ->> q.id::text, '') = q.correct::text), count(*)
    into marked, points, out_of from public.quiz_questions q where q.lesson_id = lesson;
  if out_of = 0 then return null; end if;
  insert into public.quiz_attempts (user_id, lesson_id, score, total) values (auth.uid(), lesson, points, out_of);
  return jsonb_build_object('score', points, 'total', out_of, 'questions', marked);
end
$$;

-- The owner's view of how each student is doing.
create function public.list_student_progress()
  returns table (full_name text, email text, joined_at timestamptz, lessons_done bigint, quiz_percent int, last_active timestamptz)
  language sql stable security definer set search_path = '' as
$$
  select p.full_name, u.email::text, m.joined_at, d.done, z.percent, greatest(d.at, z.at)
  from public.learning_members m
  join auth.users u on u.id = m.user_id
  left join public.profiles p on p.id = m.user_id
  cross join lateral (select count(*) as done, max(completed_at) as at from public.lesson_progress x where x.user_id = m.user_id) d
  cross join lateral (select round(100.0 * sum(score) / nullif(sum(total), 0))::int as percent, max(created_at) as at from public.quiz_attempts x where x.user_id = m.user_id) z
  where m.role = 'student' and private.is_learning_owner()
  order by m.joined_at desc limit 500
$$;

revoke execute on function private.can_open_lesson(uuid), public.list_lesson_questions(uuid), public.list_open_questions(),
  public.list_quiz_answers(uuid), public.mark_quiz(uuid, jsonb), public.list_student_progress() from public, anon;
grant execute on function private.can_open_lesson(uuid), public.list_lesson_questions(uuid), public.list_open_questions(),
  public.list_quiz_answers(uuid), public.mark_quiz(uuid, jsonb), public.list_student_progress() to authenticated;
