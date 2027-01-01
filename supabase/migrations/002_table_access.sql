-- The live project gives the app's roles no rights on new tables, so the policies in
-- schema.sql never had any effect: progress and contact messages could not be saved.
-- These are the rights those policies were written for, and nothing more.
grant select, insert, update on public.profiles, public.user_progress to authenticated;
grant insert (name, email, message) on public.contact_messages to anon, authenticated;
