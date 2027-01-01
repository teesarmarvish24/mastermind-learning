-- Emails waiting to be sent. Only the kind of email is stored: the words are written by the server when it sends,
-- so nobody can queue their own text or choose who receives it.
create type public.notify_channel as enum ('email', 'whatsapp');
create type public.notify_status as enum ('queued', 'sent', 'failed');

create table public.notifications_outbox (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  channel public.notify_channel not null default 'email',
  status public.notify_status not null default 'queued',
  payload jsonb not null,
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index on public.notifications_outbox (status, created_at);
create index on public.notifications_outbox (lead_id);
alter table public.notifications_outbox enable row level security;
revoke all on public.notifications_outbox from anon, authenticated;
grant select, insert, update on public.notifications_outbox to service_role;

-- The only way in. Returns a reference for the visitor. At most 5 an hour from one email address and 200 an hour in all.
create function public.submit_lead(
  p_vertical public.vertical, p_name text, p_email text, p_phone text, p_message text, p_meta jsonb, p_source_page text
) returns text
  language plpgsql security definer set search_path = '' as
$$
declare made public.leads;
begin
  if p_email is null then raise exception 'email_required' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('submit_lead'));
  if (select count(*) from public.leads where lower(email) = lower(p_email) and created_at > now() - interval '1 hour') >= 5
    or (select count(*) from public.leads where created_at > now() - interval '1 hour') >= 200
  then raise exception 'too_many' using errcode = 'P0001'; end if;
  insert into public.leads (vertical, name, email, phone, message, meta, source_page)
    values (p_vertical, trim(p_name), lower(trim(p_email)), p_phone, p_message, coalesce(p_meta, '{}'), p_source_page)
    returning * into made;
  insert into public.notifications_outbox (lead_id, payload) values (made.id, '{"template":"owner_new_lead"}');
  if p_vertical = 'scaleup' then
    insert into public.notifications_outbox (lead_id, payload) values (made.id, '{"template":"visitor_receipt"}');
  end if;
  return made.reference;
end
$$;
revoke execute on function public.submit_lead(public.vertical, text, text, text, text, jsonb, text) from public;
grant execute on function public.submit_lead(public.vertical, text, text, text, text, jsonb, text) to anon, authenticated;
