-- Learning, ScaleUp and Simulation Mastery each get their own people, news, questions and enquiries.
-- ScaleUp also gets growth stages, questions and meetings. Nothing is removed here, so the site before this change keeps working.

-- Growth stages -------------------------------------------------------------------------------------------------------
create type public.growth_stage as enum ('diagnose', 'organise', 'automate', 'grow', 'scale');
alter table public.businesses add column stage public.growth_stage not null default 'diagnose';
-- A task with a stage belongs to that stage's checklist. Without one it is an ordinary to-do.
alter table public.business_tasks add column stage public.growth_stage;
grant insert (stage) on public.business_tasks to authenticated;

-- Moves a business to a stage and adds the checklist for it, leaving out anything already there.
create function public.set_stage(business uuid, new_stage public.growth_stage, items text[]) returns boolean
  language plpgsql security definer set search_path = '' as
$$
begin
  if not private.is_learning_owner() then return false; end if;
  update public.businesses set stage = new_stage where id = business;
  if not found then return false; end if;
  insert into public.business_tasks (business_id, title, stage)
    select business, i, new_stage from unnest(items) i
    where not exists (select 1 from public.business_tasks t where t.business_id = business and t.stage = new_stage and t.title = i);
  return true;
end
$$;

-- Questions between a business and ScaleUp ----------------------------------------------------------------------------
create table public.business_messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null default private.my_business() references public.businesses(id) on delete cascade,
  -- Filled in by the database. Nobody is allowed to send it.
  from_scaleup boolean not null default private.is_learning_owner(),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index on public.business_messages (business_id, created_at);
alter table public.business_messages enable row level security;
revoke all on public.business_messages from anon, authenticated;
grant select, insert (business_id, body) on public.business_messages to authenticated;
create policy "A business reads its messages" on public.business_messages for select to authenticated using (business_id = (select private.my_business()));
create policy "A business writes to ScaleUp" on public.business_messages for insert to authenticated with check (business_id = (select private.my_business()));
create policy "Owner reads messages" on public.business_messages for select to authenticated using ((select private.is_learning_owner()));
create policy "Owner writes messages" on public.business_messages for insert to authenticated with check ((select private.is_learning_owner()));
create function private.slow_down() returns trigger language plpgsql security definer set search_path = '' as
$$
begin
  if not new.from_scaleup and (select count(*) from public.business_messages m where m.business_id = new.business_id and not m.from_scaleup and m.created_at > now() - interval '1 hour') >= 20
  then raise exception 'too_many' using errcode = 'P0001'; end if;
  return new;
end
$$;
create trigger slow_down before insert on public.business_messages for each row execute function private.slow_down();

-- Meetings: the owner opens times, a business takes one ---------------------------------------------------------------
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  minutes int not null default 30 check (minutes between 10 and 180),
  join_url text not null check (join_url ~ '^https://' and char_length(join_url) <= 500),
  business_id uuid references public.businesses(id) on delete set null,
  topic text not null default '' check (char_length(topic) <= 500),
  cancelled boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.meetings (business_id, starts_at);
-- One meeting at a time. A cancelled one leaves its time free to be opened again.
create unique index on public.meetings (starts_at) where not cancelled;
alter table public.meetings enable row level security;
revoke all on public.meetings from anon, authenticated;
grant select, insert (starts_at, minutes, join_url), update (cancelled), delete on public.meetings to authenticated;
create policy "Owner manages meetings" on public.meetings for all to authenticated using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
create policy "A business sees its own meetings" on public.meetings for select to authenticated using (business_id = (select private.my_business()));

-- Times still open. The meeting link is left out: it is shown only to the business that booked.
create function public.list_free_slots() returns table (id uuid, starts_at timestamptz, minutes int)
  language sql stable security definer set search_path = '' as
$$
  select m.id, m.starts_at, m.minutes from public.meetings m
  where private.my_business() is not null and m.business_id is null and not m.cancelled and m.starts_at > now() + interval '1 hour'
  order by m.starts_at limit 60
$$;
-- Free has one meeting. Basic and above book another as soon as the last one is over. Everyone has one booked at a time.
create function public.book_meeting(slot uuid, about text) returns text
  language plpgsql security definer set search_path = '' as
$$
declare shop public.businesses; wanted public.meetings;
begin
  select * into shop from public.businesses where user_id = auth.uid() for update;
  if shop.id is null then return 'no_business'; end if;
  if exists (select 1 from public.meetings where business_id = shop.id and not cancelled and starts_at + make_interval(mins => minutes) > now()) then return 'one_at_a_time'; end if;
  if shop.plan = 'free' and exists (select 1 from public.meetings where business_id = shop.id and not cancelled) then return 'plan'; end if;
  select * into wanted from public.meetings where id = slot for update;
  if wanted.id is null or wanted.business_id is not null or wanted.cancelled or wanted.starts_at <= now() + interval '1 hour' then return 'taken'; end if;
  update public.meetings set business_id = shop.id, topic = left(trim(coalesce(about, '')), 500) where id = slot;
  return 'booked';
end
$$;
create function public.cancel_meeting(slot uuid) returns boolean
  language plpgsql security definer set search_path = '' as
$$
begin
  update public.meetings set business_id = null, topic = '' where id = slot and business_id = private.my_business() and not cancelled and starts_at > now();
  return found;
end
$$;

-- Each school has its own people, news and questions ------------------------------------------------------------------
alter table public.announcements add column programme public.programme not null default 'learning' check (programme <> 'scaleup');
grant insert (programme) on public.announcements to authenticated;

-- Opening a school's account for the first time puts the person on its list, on Free.
create function public.enter_programme(which public.programme) returns void
  language sql security definer set search_path = '' as
$$
  insert into public.course_access (user_id, programme, plan) select auth.uid(), which, 'free'
  where auth.uid() is not null and which <> 'scaleup' and not private.is_learning_owner() on conflict do nothing
$$;
-- People who signed up before this, and are not a business, came for the tutorials.
insert into public.course_access (user_id, programme, plan)
  select p.id, 'learning', 'free' from public.profiles p
  where not exists (select 1 from public.course_access a where a.user_id = p.id) and not exists (select 1 from public.businesses b where b.user_id = p.id)
    and not exists (select 1 from public.learning_members m where m.user_id = p.id and m.role = 'owner');

create function public.list_people(which public.programme)
  returns table (user_id uuid, full_name text, email text, joined_at timestamptz, plan public.plan, lessons_done bigint, quiz_percent int, minutes int, last_active timestamptz)
  language sql stable security definer set search_path = '' as
$$
  select a.user_id, p.full_name, u.email::text, p.created_at, a.plan, d.done, z.percent, (coalesce(t.seconds, 0) / 60)::int, greatest(d.at, z.at, t.at)
  from public.course_access a join auth.users u on u.id = a.user_id left join public.profiles p on p.id = a.user_id
  cross join lateral (select count(*) as done, max(completed_at) as at from public.lesson_progress x where x.user_id = a.user_id and private.lesson_programme(x.lesson_id) = which) d
  cross join lateral (select round(100.0 * sum(score) / nullif(sum(total), 0))::int as percent, max(created_at) as at from public.quiz_attempts x where x.user_id = a.user_id and private.lesson_programme(x.lesson_id) = which) z
  cross join lateral (select sum(seconds) as seconds, max(last_at) as at from public.lesson_time x where x.user_id = a.user_id and private.lesson_programme(x.lesson_id) = which) t
  where a.programme = which and private.is_learning_owner() order by p.created_at desc limit 500
$$;
create function public.list_questions(which public.programme)
  returns table (id uuid, body text, created_at timestamptz, asked_by text, lesson_title text, course_id uuid, lesson_id uuid)
  language sql stable security definer set search_path = '' as
$$
  select q.id, q.body, q.created_at, coalesce(p.full_name, 'A student'), l.title, l.course_id, l.id
  from public.lesson_questions q join public.course_lessons l on l.id = q.lesson_id join public.courses c on c.id = l.course_id left join public.profiles p on p.id = q.user_id
  where q.answer is null and c.programme = which and private.is_learning_owner() order by q.created_at limit 200
$$;
-- A student's own questions, so an answer is easy to find again.
create function public.my_questions(which public.programme)
  returns table (id uuid, body text, answer text, created_at timestamptz, lesson_title text, course_id uuid, lesson_id uuid)
  language sql stable security definer set search_path = '' as
$$
  select q.id, q.body, q.answer, q.created_at, l.title, l.course_id, l.id
  from public.lesson_questions q join public.course_lessons l on l.id = q.lesson_id join public.courses c on c.id = l.course_id
  where q.user_id = auth.uid() and c.programme = which order by coalesce(q.answered_at, q.created_at) desc limit 5
$$;
-- How long this person has spent in the lessons of one school, in minutes.
create function public.my_minutes(which public.programme) returns int
  language sql stable security definer set search_path = '' as
$$ select (coalesce(sum(seconds), 0) / 60)::int from public.lesson_time where user_id = auth.uid() and private.lesson_programme(lesson_id) = which $$;

-- Enquiries, for the owner --------------------------------------------------------------------------------------------
create function public.list_enquiries(which public.vertical)
  returns table (id uuid, reference text, name text, email text, phone text, message text, meta jsonb, status public.lead_status, created_at timestamptz)
  language sql stable security definer set search_path = '' as
$$
  select l.id, l.reference, l.name, l.email, l.phone, l.message, l.meta, l.status, l.created_at from public.leads l
  where l.vertical = which and private.is_learning_owner() order by (l.status in ('contacted', 'closed')), l.created_at desc limit 100
$$;
create function public.set_enquiry(enquiry uuid, new_status public.lead_status) returns boolean
  language plpgsql security definer set search_path = '' as
$$
begin
  if not private.is_learning_owner() then return false; end if;
  update public.leads set status = new_status, updated_at = now() where id = enquiry;
  return found;
end
$$;
-- What is waiting for the owner in each organisation.
create function public.admin_counts() returns table (area public.vertical, requests bigint, questions bigint, enquiries bigint)
  language sql stable security definer set search_path = '' as
$$
  select v.area,
    (select count(*) from public.plan_requests r where r.status = 'waiting' and r.programme::text = replace(v.area::text, '_mastery', '')),
    case when v.area = 'scaleup' then (select count(*) from public.businesses b where (select not m.from_scaleup from public.business_messages m where m.business_id = b.id order by m.created_at desc limit 1))
      else (select count(*) from public.lesson_questions q where q.answer is null and private.lesson_programme(q.lesson_id)::text = replace(v.area::text, '_mastery', '')) end,
    (select count(*) from public.leads l where l.vertical = v.area and l.status in ('new', 'routed'))
  from unnest(enum_range(null::public.vertical)) v(area) where private.is_learning_owner()
$$;
-- Businesses with their stage, and whether they are waiting for a reply.
create function public.list_clients()
  returns table (id uuid, name text, sells text, plan public.plan, stage public.growth_stage, full_name text, email text, created_at timestamptz, waiting boolean)
  language sql stable security definer set search_path = '' as
$$
  select b.id, b.name, b.sells, b.plan, b.stage, p.full_name, u.email::text, b.created_at,
    coalesce((select not m.from_scaleup from public.business_messages m where m.business_id = b.id order by m.created_at desc limit 1), false)
  from public.businesses b join auth.users u on u.id = b.user_id left join public.profiles p on p.id = b.user_id
  where private.is_learning_owner() order by 9 desc, b.created_at desc limit 500
$$;

-- Emails --------------------------------------------------------------------------------------------------------------
-- Besides enquiries, the queue now holds short notices. Only the kind of notice is kept; the server writes the words.
alter table public.notifications_outbox alter column lead_id drop not null;
-- Who receives it. Empty means the owner.
alter table public.notifications_outbox add column user_id uuid references auth.users(id) on delete cascade;
create index on public.notifications_outbox (user_id);

create function private.tell(person uuid, what text, area public.programme, more jsonb default '{}') returns void
  language plpgsql security definer set search_path = '' as
$$
declare note jsonb := jsonb_build_object('template', what, 'programme', area) || more;
begin
  -- One notice of each kind is enough while it is still waiting to be sent.
  if exists (select 1 from public.notifications_outbox where status = 'queued' and lead_id is null and user_id is not distinct from person and payload = note) then return; end if;
  insert into public.notifications_outbox (user_id, payload) values (person, note);
end
$$;
create function private.on_question() returns trigger language plpgsql security definer set search_path = '' as
$$
begin
  if tg_op = 'INSERT' then perform private.tell(null, 'question_asked', private.lesson_programme(new.lesson_id));
  elsif old.answer is null and new.answer is not null then perform private.tell(new.user_id, 'question_answered', private.lesson_programme(new.lesson_id)); end if;
  return null;
end
$$;
create trigger tell after insert or update on public.lesson_questions for each row execute function private.on_question();
create function private.on_plan_request() returns trigger language plpgsql security definer set search_path = '' as
$$
begin
  if tg_op = 'INSERT' then perform private.tell(null, 'plan_asked', new.programme);
  elsif old.status = 'waiting' and new.status = 'approved' then perform private.tell(new.user_id, 'plan_opened', new.programme); end if;
  return null;
end
$$;
create trigger tell after insert or update on public.plan_requests for each row execute function private.on_plan_request();
create function private.on_message() returns trigger language plpgsql security definer set search_path = '' as
$$
begin
  if new.from_scaleup then perform private.tell((select user_id from public.businesses where id = new.business_id), 'message_answered', 'scaleup');
  else perform private.tell(null, 'message_sent', 'scaleup'); end if;
  return null;
end
$$;
create trigger tell after insert on public.business_messages for each row execute function private.on_message();
create function private.on_meeting() returns trigger language plpgsql security definer set search_path = '' as
$$
declare at jsonb := jsonb_build_object('at', new.starts_at);
begin
  if old.business_id is null and new.business_id is not null then
    perform private.tell(null, 'meeting_booked', 'scaleup', at);
    perform private.tell((select user_id from public.businesses where id = new.business_id), 'meeting_yours', 'scaleup', at);
  elsif old.business_id is not null and new.business_id is null then perform private.tell(null, 'meeting_freed', 'scaleup', at);
  elsif new.business_id is not null and new.cancelled and not old.cancelled then
    perform private.tell((select user_id from public.businesses where id = new.business_id), 'meeting_off', 'scaleup', at);
  end if;
  return null;
end
$$;
create trigger tell after update on public.meetings for each row execute function private.on_meeting();

do $$ declare f text; begin
  foreach f in array array['private.slow_down()', 'private.tell(uuid, text, public.programme, jsonb)', 'private.on_question()', 'private.on_plan_request()', 'private.on_message()', 'private.on_meeting()'] loop
    execute 'revoke execute on function ' || f || ' from public, anon, authenticated';
  end loop;
  foreach f in array array['public.set_stage(uuid, public.growth_stage, text[])', 'public.list_free_slots()', 'public.book_meeting(uuid, text)', 'public.cancel_meeting(uuid)', 'public.enter_programme(public.programme)',
    'public.list_people(public.programme)', 'public.list_questions(public.programme)', 'public.my_questions(public.programme)', 'public.my_minutes(public.programme)', 'public.list_enquiries(public.vertical)', 'public.set_enquiry(uuid, public.lead_status)', 'public.admin_counts()', 'public.list_clients()'] loop
    execute 'revoke execute on function ' || f || ' from public, anon';
    execute 'grant execute on function ' || f || ' to authenticated';
  end loop;
end $$;
