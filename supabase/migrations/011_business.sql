-- ScaleUp: each business has its own account, its own plan and its own records.
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  sells text not null check (char_length(sells) between 1 and 200),
  plan public.plan not null default 'free',
  created_at timestamptz not null default now()
);
create function private.my_business() returns uuid language sql stable security definer set search_path = '' as
$$ select id from public.businesses where user_id = auth.uid() $$;
create function private.business_plan() returns public.plan language sql stable security definer set search_path = '' as
$$ select plan from public.businesses where user_id = auth.uid() $$;

-- The ten-question diagnosis. Open to every plan.
create table public.business_diagnoses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null default private.my_business() references public.businesses(id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) = 10 and pg_column_size(answers) <= 40000),
  created_at timestamptz not null default now()
);
create index on public.business_diagnoses (business_id, created_at);
-- Things to do, written by the business or by ScaleUp. Open to every plan.
create table public.business_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null default private.my_business() references public.businesses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.business_tasks (business_id, created_at);
-- The order list: Basic and above.
create type public.order_stage as enum ('new', 'working', 'ready', 'delivered', 'cancelled');
create table public.business_orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null default private.my_business() references public.businesses(id) on delete cascade,
  customer text not null check (char_length(customer) between 1 and 120),
  phone text not null default '' check (char_length(phone) <= 40),
  item text not null check (char_length(item) between 1 and 200),
  quantity int not null default 1 check (quantity between 1 and 100000),
  price numeric(14,2) not null default 0 check (price >= 0),
  due date,
  place text not null default '' check (char_length(place) <= 200),
  stage public.order_stage not null default 'new',
  paid boolean not null default false,
  delivered_on date,
  created_at timestamptz not null default now()
);
create index on public.business_orders (business_id, created_at);
-- Advice from ScaleUp: Premium Pro.
create table public.business_advice (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index on public.business_advice (business_id, created_at);

do $$ declare t text; begin
  foreach t in array array['businesses','business_diagnoses','business_tasks','business_orders','business_advice'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
grant select, insert (name, sells), update (name, sells) on public.businesses to authenticated;
grant select, insert (business_id, answers) on public.business_diagnoses to authenticated;
grant select, insert (business_id, title), update (done), delete on public.business_tasks to authenticated;
grant select, insert (customer, phone, item, quantity, price, due, place), update (stage, paid, delivered_on) on public.business_orders to authenticated;
grant select, insert (business_id, body), delete on public.business_advice to authenticated;

create policy "A business sees and edits itself" on public.businesses for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Owner sees businesses" on public.businesses for select to authenticated using ((select private.is_learning_owner()));
create policy "A business keeps its diagnoses" on public.business_diagnoses for all to authenticated
  using (business_id = (select private.my_business())) with check (business_id = (select private.my_business()));
create policy "Owner reads diagnoses" on public.business_diagnoses for select to authenticated using ((select private.is_learning_owner()));
-- ScaleUp can also ask the ten questions in person and save the answers for the business.
create policy "Owner saves a diagnosis for a business" on public.business_diagnoses for insert to authenticated with check ((select private.is_learning_owner()));
create policy "A business keeps its tasks" on public.business_tasks for all to authenticated
  using (business_id = (select private.my_business())) with check (business_id = (select private.my_business()));
create policy "Owner helps with tasks" on public.business_tasks for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));
-- After a plan ends, the orders can still be read but not changed. Nobody else can read them, not even the owner.
create policy "A business reads its orders" on public.business_orders for select to authenticated using (business_id = (select private.my_business()));
create policy "Basic and above add orders" on public.business_orders for insert to authenticated
  with check (business_id = (select private.my_business()) and (select private.business_plan()) >= 'basic');
create policy "Basic and above change orders" on public.business_orders for update to authenticated
  using (business_id = (select private.my_business()) and (select private.business_plan()) >= 'basic') with check (business_id = (select private.my_business()));
create policy "Premium reads advice" on public.business_advice for select to authenticated
  using (business_id = (select private.my_business()) and (select private.business_plan()) = 'premium');
create policy "Owner writes advice" on public.business_advice for all to authenticated
  using ((select private.is_learning_owner())) with check ((select private.is_learning_owner()));

-- Asking for a higher plan, for students and businesses alike. The owner decides after payment.
create table public.plan_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  programme public.programme not null,
  plan public.plan not null check (plan <> 'free'),
  phone text not null default '' check (char_length(phone) <= 40),
  background text not null default '' check (char_length(background) <= 300),
  note text not null default '' check (char_length(note) <= 1000),
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create unique index one_waiting_request on public.plan_requests (user_id, programme) where status = 'waiting';
alter table public.plan_requests enable row level security;
revoke all on public.plan_requests from anon, authenticated;
grant select, insert (programme, plan, phone, background, note) on public.plan_requests to authenticated;
create policy "People see their own requests" on public.plan_requests for select to authenticated using (user_id = (select auth.uid()));
create policy "People ask for themselves" on public.plan_requests for insert to authenticated with check (user_id = (select auth.uid()));

create function public.set_plan(person uuid, which public.programme, new_plan public.plan) returns boolean
  language plpgsql security definer set search_path = '' as
$$
begin
  if not private.is_learning_owner() then return false; end if;
  if which = 'scaleup' then
    update public.businesses set plan = new_plan where user_id = person; return found;
  end if;
  if not exists (select 1 from auth.users where id = person) then return false; end if;
  insert into public.course_access (user_id, programme, plan) values (person, which, new_plan)
    on conflict (user_id, programme) do update set plan = excluded.plan, updated_at = now();
  return true;
end
$$;
create function public.list_plan_requests()
  returns table (id uuid, full_name text, email text, business text, programme public.programme, plan public.plan, phone text, background text, note text, created_at timestamptz)
  language sql stable security definer set search_path = '' as
$$
  select r.id, p.full_name, u.email::text, b.name, r.programme, r.plan, r.phone, r.background, r.note, r.created_at
  from public.plan_requests r join auth.users u on u.id = r.user_id left join public.profiles p on p.id = r.user_id left join public.businesses b on b.user_id = r.user_id and r.programme = 'scaleup'
  where r.status = 'waiting' and private.is_learning_owner() order by r.created_at limit 200
$$;
create function public.decide_plan_request(request uuid, approve boolean) returns boolean
  language plpgsql security definer set search_path = '' as
$$
declare asked public.plan_requests;
begin
  if not private.is_learning_owner() then return false; end if;
  update public.plan_requests set status = case when approve then 'approved' else 'declined' end, decided_at = now() where id = request and status = 'waiting' returning * into asked;
  if asked.id is null then return false; end if;
  if approve and not public.set_plan(asked.user_id, asked.programme, asked.plan) then raise exception 'no_account'; end if;
  return true;
end
$$;
create function public.list_businesses()
  returns table (id uuid, user_id uuid, name text, sells text, plan public.plan, full_name text, email text, created_at timestamptz, diagnoses bigint, latest_id uuid)
  language sql stable security definer set search_path = '' as
$$
  select b.id, b.user_id, b.name, b.sells, b.plan, p.full_name, u.email::text, b.created_at, (select count(*) from public.business_diagnoses d where d.business_id = b.id),
    (select d.id from public.business_diagnoses d where d.business_id = b.id order by d.created_at desc limit 1)
  from public.businesses b join auth.users u on u.id = b.user_id left join public.profiles p on p.id = b.user_id
  where private.is_learning_owner() order by b.created_at desc limit 500
$$;
revoke execute on function private.my_business(), private.business_plan(), public.set_plan(uuid, public.programme, public.plan), public.list_plan_requests(), public.decide_plan_request(uuid, boolean), public.list_businesses() from public, anon;
grant execute on function private.my_business(), private.business_plan(), public.set_plan(uuid, public.programme, public.plan), public.list_plan_requests(), public.decide_plan_request(uuid, boolean), public.list_businesses() to authenticated;
