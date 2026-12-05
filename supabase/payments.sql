-- ---------------------------------------------------------------------------
-- Simulated payment flow + course activation.
--   * every student gets a short, unique student code (shown next to the name)
--   * a student sends a payment request: course, amount, method, name on the
--     transfer, the phone used, and the transfer reference
--   * the admin (the owner's email) finds the request by student code or name
--     and activates the course on that account; the course unlocks at once
--   * nothing here charges money: no real payment happens yet
-- Authorization lives here, in the database, not in the page:
--   - students can only insert their own pending request and read their own rows
--   - only an admin can approve/reject a request or grant a course
--   - enrollments are written only by these functions (no insert policy)
-- Run once in the Supabase SQL editor. Safe to re-run.
-- ---------------------------------------------------------------------------

-- ---------- student code ----------
create sequence if not exists public.student_code_seq start 1001;

alter table public.profiles add column if not exists student_code text;

update public.profiles
   set student_code = 'HM-' || lpad(nextval('public.student_code_seq')::text, 4, '0')
 where student_code is null;

alter table public.profiles
  alter column student_code set default ('HM-' || lpad(nextval('public.student_code_seq')::text, 4, '0'));

alter table public.profiles alter column student_code set not null;
create unique index if not exists profiles_student_code_uidx on public.profiles (student_code);

-- ---------- admins ----------
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;  -- no policies: only is_admin() reads it
insert into public.admins (email) values ('hazem.hassan.math@gmail.com')
  on conflict (email) do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins a
     where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- the admin can read every student row (to match a transfer to a student)
drop policy if exists profiles_admin_read on public.profiles;
create policy profiles_admin_read on public.profiles for select to authenticated
  using (public.is_admin());

-- ---------- payment requests ----------
create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  course_id text not null,
  course_title text,
  method text not null check (method in ('instapay', 'vodafone_cash')),
  amount numeric(10, 2) not null check (amount > 0),
  payer_name text not null,
  payer_phone text,
  reference text,
  note text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text
);
alter table public.payment_requests enable row level security;

drop policy if exists payment_requests_insert_own on public.payment_requests;
create policy payment_requests_insert_own on public.payment_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and reviewed_at is null);

drop policy if exists payment_requests_read_own on public.payment_requests;
create policy payment_requests_read_own on public.payment_requests for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- no update/delete policy: approving or rejecting goes through the functions below

create index if not exists payment_requests_status_idx on public.payment_requests (status, created_at desc);
create index if not exists payment_requests_user_idx on public.payment_requests (user_id);

-- ---------- enrollments (one row = one unlocked course for one student) ----------
create table if not exists public.enrollments (
  user_id uuid not null references auth.users on delete cascade,
  course_id text not null,
  course_title text,
  source text not null default 'payment' check (source in ('payment', 'manual')),
  payment_request_id uuid references public.payment_requests on delete set null,
  granted_by text,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
alter table public.enrollments enable row level security;

drop policy if exists enrollments_read_own on public.enrollments;
create policy enrollments_read_own on public.enrollments for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ---------- admin actions ----------
create or replace function public.approve_payment(p_request uuid)
returns table (course_id text, course_title text)
language plpgsql security definer set search_path = public as $$
declare r public.payment_requests;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  select * into r from public.payment_requests where id = p_request for update;
  if not found then
    raise exception 'request not found';
  end if;
  if r.status <> 'pending' then
    raise exception 'request already reviewed';
  end if;

  insert into public.enrollments (user_id, course_id, course_title, source, payment_request_id, granted_by)
  values (r.user_id, r.course_id, r.course_title, 'payment', r.id, auth.jwt() ->> 'email')
  on conflict (user_id, course_id) do nothing;

  update public.payment_requests
     set status = 'approved', reviewed_at = now(), reviewed_by = auth.jwt() ->> 'email'
   where id = r.id;

  return query select r.course_id, r.course_title;
end $$;

create or replace function public.reject_payment(p_request uuid, p_note text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare r public.payment_requests;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  select * into r from public.payment_requests where id = p_request for update;
  if not found then
    raise exception 'request not found';
  end if;
  if r.status <> 'pending' then
    raise exception 'request already reviewed';
  end if;

  update public.payment_requests
     set status = 'rejected', admin_note = p_note, reviewed_at = now(), reviewed_by = auth.jwt() ->> 'email'
   where id = r.id;
end $$;

-- Manual activation: the transfer arrived without a request, or the admin is
-- unlocking a course for a student directly.
create or replace function public.grant_course(p_user uuid, p_course text, p_title text default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  insert into public.enrollments (user_id, course_id, course_title, source, granted_by)
  values (p_user, p_course, p_title, 'manual', auth.jwt() ->> 'email')
  on conflict (user_id, course_id) do nothing;
end $$;

revoke all on function public.approve_payment(uuid) from public;
revoke all on function public.reject_payment(uuid, text) from public;
revoke all on function public.grant_course(uuid, text, text) from public;
grant execute on function public.approve_payment(uuid) to authenticated;
grant execute on function public.reject_payment(uuid, text) to authenticated;
grant execute on function public.grant_course(uuid, text, text) to authenticated;
