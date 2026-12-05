-- ---------------------------------------------------------------------------
-- Courses, lessons (video) and per-lesson questions: one source of truth.
--
-- Before this file, courses and lessons lived in js/data.js and only a developer
-- could change them. Now the public site reads these tables and the admin app
-- writes them, so a video link or a question can be edited from the phone.
--
-- Run once in the Supabase SQL editor. Safe to re-run.
-- After running, run tools/gen_seed.js to rebuild the seed section at the bottom
-- from js/data.js (it already includes today's content).
--
-- Rules that live in the database, not in the app:
--   * everyone can read published courses, their lessons and their questions
--   * only an admin (public.is_admin()) can create, edit or delete content
-- ---------------------------------------------------------------------------

-- ---------- courses ----------
alter table public.courses alter column title drop not null;
alter table public.courses alter column subject drop not null;
alter table public.courses alter column grade drop not null;
alter table public.courses add column if not exists slug text;
alter table public.courses add column if not exists title_ar text;
alter table public.courses add column if not exists title_en text;
alter table public.courses add column if not exists system text;
alter table public.courses add column if not exists track text;
alter table public.courses add column if not exists teacher_ar text;
alter table public.courses add column if not exists teacher_en text;
alter table public.courses add column if not exists price numeric(10, 2);
alter table public.courses add column if not exists position int not null default 0;
alter table public.courses add column if not exists updated_at timestamptz not null default now();
create unique index if not exists courses_slug_uidx on public.courses (slug);

-- ---------- lessons (one video each) ----------
alter table public.lessons alter column title drop not null;
alter table public.lessons alter column video_ref drop not null;
alter table public.lessons alter column position set default 0;
alter table public.lessons add column if not exists slug text;
alter table public.lessons add column if not exists title_ar text;
alter table public.lessons add column if not exists title_en text;
alter table public.lessons add column if not exists published boolean not null default true;
alter table public.lessons add column if not exists updated_at timestamptz not null default now();
create unique index if not exists lessons_slug_uidx on public.lessons (slug);
create index if not exists lessons_course_idx on public.lessons (course_id, position);

-- ---------- lesson questions ----------
-- at_second = the moment the video pauses to ask. Null means the question is
-- asked at the end of the video, so a lesson with no timings still has questions.
alter table public.checkpoints alter column at_second drop not null;
alter table public.checkpoints alter column question drop not null;
alter table public.checkpoints alter column options drop not null;
alter table public.checkpoints add column if not exists position int not null default 0;
alter table public.checkpoints add column if not exists question_ar text;
alter table public.checkpoints add column if not exists question_en text;
alter table public.checkpoints add column if not exists explanation_ar text;
alter table public.checkpoints add column if not exists explanation_en text;
alter table public.checkpoints add column if not exists updated_at timestamptz not null default now();
create unique index if not exists checkpoints_lesson_position_uidx on public.checkpoints (lesson_id, position);
create index if not exists checkpoints_lesson_idx on public.checkpoints (lesson_id, position);

-- ---------- who may write ----------
-- Public read policies already exist (read_courses on published, read_lessons,
-- read_cp). These add the admin-only write side. is_admin() reads the admins
-- table with the caller's email from the JWT, so it cannot be faked from a client.
drop policy if exists courses_admin_write on public.courses;
create policy courses_admin_write on public.courses for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists lessons_admin_write on public.lessons;
create policy lessons_admin_write on public.lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists checkpoints_admin_write on public.checkpoints;
create policy checkpoints_admin_write on public.checkpoints for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- keep updated_at fresh ----------
create or replace function public.touch_content() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists courses_touch on public.courses;
create trigger courses_touch before update on public.courses
  for each row execute function public.touch_content();

drop trigger if exists lessons_touch on public.lessons;
create trigger lessons_touch before update on public.lessons
  for each row execute function public.touch_content();

drop trigger if exists checkpoints_touch on public.checkpoints;
create trigger checkpoints_touch before update on public.checkpoints
  for each row execute function public.touch_content();

-- ---------------------------------------------------------------------------
-- Seed: today's content from js/data.js, so the site shows no change after the
-- switch. Regenerate with: node tools/gen_seed.js
-- ---------------------------------------------------------------------------
