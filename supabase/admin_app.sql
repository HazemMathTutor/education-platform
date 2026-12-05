-- Extra admin-only actions for the admin Android app. Run once in the Supabase SQL editor. Safe to re-run.
-- Same guard as payments.sql: public.is_admin() is checked inside the database.

create or replace function public.revoke_course(p_user uuid, p_course text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  delete from public.enrollments where user_id = p_user and course_id = p_course;
end $$;

create or replace function public.delete_student(p_user uuid)
returns void
language plpgsql security definer set search_path = public, auth as $$
declare
  target_email text;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  select email into target_email from auth.users where id = p_user;
  if target_email is not null and exists (select 1 from public.admins a where lower(a.email) = lower(target_email)) then
    raise exception 'cannot delete an admin account';
  end if;
  -- cascades to profiles, enrollments, payment_requests, progress, attempts
  delete from auth.users where id = p_user;
end $$;

revoke all on function public.revoke_course(uuid, text) from public;
revoke all on function public.delete_student(uuid) from public;
grant execute on function public.revoke_course(uuid, text) to authenticated;
grant execute on function public.delete_student(uuid) to authenticated;
