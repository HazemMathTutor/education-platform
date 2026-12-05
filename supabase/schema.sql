-- Run in the Supabase SQL editor. Video provider is data, not code: change provider + video_ref to move a lesson from YouTube to Bunny.
create table courses(id uuid primary key default gen_random_uuid(), title text not null, subject text not null, grade int not null check (grade between 1 and 3), teacher text, published bool default false, created_at timestamptz default now());
create table lessons(id uuid primary key default gen_random_uuid(), course_id uuid references courses on delete cascade, position int not null, title text not null,
  provider text not null default 'youtube' check (provider in ('youtube','bunny')),
  video_ref text not null,            -- YouTube video id, or Bunny "libraryId/videoGuid"
  duration_s int);
create table checkpoints(id uuid primary key default gen_random_uuid(), lesson_id uuid references lessons on delete cascade, at_second int not null, question text not null, options jsonb not null, correct_index int not null);
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, grade int, phone text, points int default 0);
create table lesson_progress(user_id uuid references auth.users on delete cascade, lesson_id uuid references lessons on delete cascade, completed bool default false, last_second int default 0, primary key(user_id,lesson_id));
create table checkpoint_attempts(id bigserial primary key, user_id uuid references auth.users default auth.uid(), lesson_id uuid references lessons, checkpoint_index int, correct bool, created_at timestamptz default now());
alter table courses enable row level security; alter table lessons enable row level security; alter table checkpoints enable row level security;
alter table profiles enable row level security; alter table lesson_progress enable row level security; alter table checkpoint_attempts enable row level security;
create policy read_courses on courses for select using (published);
create policy read_lessons on lessons for select using (true);
create policy read_cp on checkpoints for select using (true);
create policy own_profile on profiles for all using (id=auth.uid()) with check (id=auth.uid());
create policy own_progress on lesson_progress for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy own_attempts on checkpoint_attempts for all using (user_id=auth.uid()) with check (user_id=auth.uid());
-- Note: paid-course access (subscriptions table + RLS on lessons) is intentionally left for the next step.

-- ---------------------------------------------------------------------------
-- Editable site content (promo home page, banners/ads, course images, footer).
-- One row: id = 'site'. The public site only reads it; the dashboard writes it.
-- The site falls back to js/content.js defaults for any key that is missing here.
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings(
  id text primary key default 'site',
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select using (true);

-- Only the owner's account can change the copy (the dashboard signs in with it).
drop policy if exists site_settings_owner_write on public.site_settings;
create policy site_settings_owner_write on public.site_settings for all to authenticated
  using ((auth.jwt() ->> 'email') = 'hazem.hassan.math@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'hazem.hassan.math@gmail.com');

-- Keep updated_at fresh.
create or replace function public.touch_site_settings() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_site_settings();

-- ---------------------------------------------------------------------------
-- Student profile fields collected at sign-up: full name, grade (1-3),
-- track (عام = 'general', لغات = 'languages'), governorate, student mobile,
-- parent mobile, school, gender. Phones are stored as +20XXXXXXXXXX.
-- Safe to re-run.
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists track text;
alter table public.profiles add column if not exists governorate text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists parent_phone text;
alter table public.profiles add column if not exists school text;
alter table public.profiles add column if not exists gender text;
alter table public.profiles add column if not exists updated_at timestamptz default now();

do $$ begin
  alter table public.profiles add constraint profiles_track_chk check (track in ('general','languages'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_gender_chk check (gender in ('male','female'));
exception when duplicate_object then null; end $$;

alter table public.profiles enable row level security;
drop policy if exists profiles_own_read on public.profiles;
create policy profiles_own_read on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists profiles_own_write on public.profiles;
create policy profiles_own_write on public.profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- Grade model: first secondary is a single grade; second and third secondary
-- belong to a system ('general' = ثانوية عامة, 'bac' = بكالوريا), and the
-- specialization is the student's track inside that system
-- (general: sci_bio / sci_math / literary, bac: arts / medicine / engineering / business).
-- The label copy for all of it lives in js/content.js under `grades`. Safe to re-run.
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists system text;
alter table public.profiles add column if not exists specialization text;

do $$ begin
  alter table public.profiles add constraint profiles_system_chk check (system in ('general','bac'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_specialization_chk
    check (specialization in ('sci_bio','sci_math','literary','arts','medicine','engineering','business'));
exception when duplicate_object then null; end $$;
