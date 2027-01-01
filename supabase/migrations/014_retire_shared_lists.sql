-- Run after the three separate sites are live. These lists mixed the organisations together, and nothing calls them now.
drop function public.list_student_progress();
drop function public.list_learning_students();
drop function public.list_open_questions();
drop function public.list_businesses();
