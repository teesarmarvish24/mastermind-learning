-- Assessments, brought over from the Ansys site: they open and close on set dates, and mix choices (marked at once)
-- with written answers (marked by the tutor). Each person sends one answer paper.
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  plan public.plan not null default 'basic',
  opens_at timestamptz,
  closes_at timestamptz,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check (closes_at is null or opens_at is null or closes_at > opens_at)
);
create index on public.assessments (course_id);
create table public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  prompt text not null check (char_length(prompt) between 1 and 2000),
  options text[] check (cardinality(options) between 2 and 6),
  correct int check (correct between 1 and cardinality(options)),
  points int not null default 1 check (points between 1 and 100),
  created_at timestamptz not null default now(),
  check ((options is null) = (correct is null))
);
create index on public.assessment_questions (assessment_id, created_at);
create table public.assessment_papers (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  sent_at timestamptz not null default now(),
  marked_at timestamptz,
  unique (assessment_id, user_id)
);
create index on public.assessment_papers (user_id);
create table public.assessment_answers (
  paper_id uuid not null references public.assessment_papers(id) on delete cascade,
  question_id uuid not null references public.assessment_questions(id) on delete cascade,
  choice int,
  written text check (char_length(written) <= 8000),
  points int check (points >= 0),
  primary key (paper_id, question_id)
);
create index on public.assessment_answers (question_id);

do $$ declare t text; begin
  foreach t in array array['assessments','assessment_questions','assessment_papers','assessment_answers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
grant select, insert (course_id, title), update (title, description, plan, opens_at, closes_at, published), delete on public.assessments to authenticated;
-- The right answer is never readable here. Papers and answers are reached only through the functions below.
grant select (id, assessment_id, prompt, options, points, created_at), insert (assessment_id, prompt, options, correct, points), delete on public.assessment_questions to authenticated;

create policy "Owner manages assessments" on public.assessments for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "People see assessments in their plan" on public.assessments for select to authenticated
  using (published and exists (select 1 from public.courses c where c.id = course_id and c.published and assessments.plan <= private.my_plan(c.programme)));

create function private.assessment_open(which uuid) returns boolean
  language sql stable security definer set search_path = '' as
$$
  select exists (select 1 from public.assessments a join public.courses c on c.id = a.course_id
    where a.id = which and a.published and c.published and a.plan <= private.my_plan(c.programme)
      and coalesce(a.opens_at <= now(), true) and coalesce(a.closes_at > now(), true))
$$;
create policy "Owner manages assessment questions" on public.assessment_questions for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "People read questions while an assessment is open" on public.assessment_questions for select to authenticated
  using (private.assessment_open(assessment_id));

-- Takes a paper once, while the assessment is open. Answers map a question id to {"choice": 2} or {"written": "…"}.
create function public.send_paper(which uuid, answers jsonb) returns boolean
  language plpgsql security definer set search_path = '' as
$$
declare paper uuid;
begin
  if auth.uid() is null or not private.assessment_open(which) or pg_column_size(answers) > 200000 then return false; end if;
  insert into public.assessment_papers (assessment_id, user_id) values (which, auth.uid()) on conflict do nothing returning id into paper;
  if paper is null then return false; end if;
  insert into public.assessment_answers (paper_id, question_id, choice, written, points)
    select paper, q.id,
      case when q.options is not null and answers -> q.id::text ->> 'choice' ~ '^[1-6]$' then (answers -> q.id::text ->> 'choice')::int end,
      case when q.options is null then left(answers -> q.id::text ->> 'written', 8000) end,
      case when q.options is not null then case when answers -> q.id::text ->> 'choice' = q.correct::text then q.points else 0 end
        when coalesce(trim(answers -> q.id::text ->> 'written'), '') = '' then 0 end
    from public.assessment_questions q where q.assessment_id = which;
  update public.assessment_papers set marked_at = now() where id = paper and not exists (select 1 from public.assessment_answers a where a.paper_id = paper and a.points is null);
  return true;
end
$$;

-- A person's own results. Marks stay hidden until the whole paper has been marked.
create function public.my_papers() returns table (assessment_id uuid, sent_at timestamptz, marked boolean, points bigint, out_of bigint)
  language sql stable security definer set search_path = '' as
$$
  select p.assessment_id, p.sent_at, p.marked_at is not null, case when p.marked_at is not null then sum(a.points) end, sum(q.points)
  from public.assessment_papers p left join public.assessment_answers a on a.paper_id = p.id left join public.assessment_questions q on q.id = a.question_id
  where p.user_id = auth.uid() group by p.id
$$;
create function public.list_papers(which uuid)
  returns table (paper_id uuid, full_name text, email text, sent_at timestamptz, marked boolean, question_id uuid, prompt text, answer text, is_written boolean, points int, out_of int)
  language sql stable security definer set search_path = '' as
$$
  select p.id, pr.full_name, u.email::text, p.sent_at, p.marked_at is not null, q.id, q.prompt, coalesce(a.written, q.options[a.choice]), q.options is null, a.points, q.points
  from public.assessment_papers p join public.assessment_answers a on a.paper_id = p.id join public.assessment_questions q on q.id = a.question_id
  join auth.users u on u.id = p.user_id left join public.profiles pr on pr.id = p.user_id
  where p.assessment_id = which and private.is_learning_owner() order by p.sent_at, p.id, q.created_at limit 5000
$$;
create function public.mark_answer(paper uuid, question uuid, given int) returns boolean
  language plpgsql security definer set search_path = '' as
$$
begin
  if not private.is_learning_owner() then return false; end if;
  update public.assessment_answers a set points = given from public.assessment_questions q
    where a.paper_id = paper and a.question_id = question and q.id = question and q.options is null and given between 0 and q.points;
  if not found then return false; end if;
  update public.assessment_papers set marked_at = now() where id = paper and not exists (select 1 from public.assessment_answers x where x.paper_id = paper and x.points is null);
  return true;
end
$$;
create function public.list_assessment_key(which uuid) returns table (id uuid, correct int)
  language sql stable security definer set search_path = '' as
$$ select q.id, q.correct from public.assessment_questions q where q.assessment_id = which and private.is_learning_owner() $$;

revoke execute on function private.assessment_open(uuid), public.send_paper(uuid, jsonb), public.my_papers(), public.list_papers(uuid), public.mark_answer(uuid, uuid, int), public.list_assessment_key(uuid) from public, anon;
grant execute on function private.assessment_open(uuid), public.send_paper(uuid, jsonb), public.my_papers(), public.list_papers(uuid), public.mark_answer(uuid, uuid, int), public.list_assessment_key(uuid) to authenticated;
