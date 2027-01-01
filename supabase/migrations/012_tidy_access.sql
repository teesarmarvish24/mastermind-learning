-- Takes away rights nothing on the site uses. No data is changed or removed.

-- Runs by itself at sign-up; nobody needs to call it.
alter function public.handle_new_user() set search_path = '';
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Left over from when the older tables were made.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- The old contact form wrote here with no limit. Enquiries now go through submit_lead.
revoke insert on public.contact_messages from anon, authenticated;
revoke insert (name, email, message) on public.contact_messages from anon, authenticated;
drop policy if exists "Anyone can submit a contact message" on public.contact_messages;
