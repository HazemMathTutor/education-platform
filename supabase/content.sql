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
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c1', 'الفيزياء: الحركة والقوى', 'الفيزياء: الحركة والقوى', 'Physics: Motion and Forces', 'phys', 1, null, null, 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 10)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.lessons (course_id, slug, position, title, title_ar, title_en, provider, video_ref, duration_s, published)
select c.id, 'l1', 10, 'مقدمة في الحركة', 'مقدمة في الحركة', 'Introduction to motion', 'youtube', 'M7lc1UVf-VE', 90, true
  from public.courses c where c.slug = 'c1'
on conflict (slug) do update set course_id = excluded.course_id, position = excluded.position,
  title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  provider = excluded.provider, video_ref = excluded.video_ref, duration_s = excluded.duration_s;
insert into public.checkpoints (lesson_id, position, at_second, question, question_ar, question_en, options, correct_index)
select l.id, 10, 20, 'إذا تحرك جسم بسرعة ثابتة، فإن عجلته تساوي:', 'إذا تحرك جسم بسرعة ثابتة، فإن عجلته تساوي:', 'If a body moves at constant speed, its acceleration equals:', '[{"ar":"صفر","en":"Zero"},{"ar":"سرعة الجسم","en":"Its speed"},{"ar":"ضعف السرعة","en":"Twice its speed"}]', 0
  from public.lessons l where l.slug = 'l1'
on conflict (lesson_id, position) do update set at_second = excluded.at_second, question = excluded.question,
  question_ar = excluded.question_ar, question_en = excluded.question_en, options = excluded.options, correct_index = excluded.correct_index;
insert into public.checkpoints (lesson_id, position, at_second, question, question_ar, question_en, options, correct_index)
select l.id, 20, 55, 'وحدة قياس السرعة في النظام الدولي:', 'وحدة قياس السرعة في النظام الدولي:', 'The SI unit of speed is:', '[{"ar":"كم/ساعة","en":"km/h"},{"ar":"متر/ثانية","en":"m/s"},{"ar":"متر/ثانية²","en":"m/s²"}]', 1
  from public.lessons l where l.slug = 'l1'
on conflict (lesson_id, position) do update set at_second = excluded.at_second, question = excluded.question,
  question_ar = excluded.question_ar, question_en = excluded.question_en, options = excluded.options, correct_index = excluded.correct_index;
insert into public.lessons (course_id, slug, position, title, title_ar, title_en, provider, video_ref, duration_s, published)
select c.id, 'l2', 20, 'قوانين نيوتن (بدون أسئلة)', 'قوانين نيوتن (بدون أسئلة)', 'Newton''s laws (no questions)', 'youtube', 'M7lc1UVf-VE', 60, true
  from public.courses c where c.slug = 'c1'
on conflict (slug) do update set course_id = excluded.course_id, position = excluded.position,
  title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  provider = excluded.provider, video_ref = excluded.video_ref, duration_s = excluded.duration_s;
insert into public.lessons (course_id, slug, position, title, title_ar, title_en, provider, video_ref, duration_s, published)
select c.id, 'l3', 30, 'حل مسائل على الحركة', 'حل مسائل على الحركة', 'Solving motion problems', 'youtube', 'M7lc1UVf-VE', 75, true
  from public.courses c where c.slug = 'c1'
on conflict (slug) do update set course_id = excluded.course_id, position = excluded.position,
  title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  provider = excluded.provider, video_ref = excluded.video_ref, duration_s = excluded.duration_s;
insert into public.checkpoints (lesson_id, position, at_second, question, question_ar, question_en, options, correct_index)
select l.id, 10, 30, 'القوة = الكتلة ×', 'القوة = الكتلة ×', 'Force = mass ×', '[{"ar":"السرعة","en":"speed"},{"ar":"العجلة","en":"acceleration"},{"ar":"الزمن","en":"time"}]', 1
  from public.lessons l where l.slug = 'l3'
on conflict (lesson_id, position) do update set at_second = excluded.at_second, question = excluded.question,
  question_ar = excluded.question_ar, question_en = excluded.question_en, options = excluded.options, correct_index = excluded.correct_index;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c4', 'النحو: أساسيات الجملة', 'النحو: أساسيات الجملة', 'Grammar: sentence basics', 'ar', 1, null, null, 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 20)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c5', 'Grammar Basics', 'Grammar Basics', 'English: Grammar Basics', 'en', 1, null, null, 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 30)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c2', 'الرياضيات: التفاضل', 'الرياضيات: التفاضل', 'Math: Differentiation', 'math', 2, 'general', null, 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 40)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c3', 'الكيمياء: الاتزان الكيميائي', 'الكيمياء: الاتزان الكيميائي', 'Chemistry: Chemical equilibrium', 'chem', 2, 'general', null, 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 50)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c6', 'الأحياء: الجهاز العصبي', 'الأحياء: الجهاز العصبي', 'Biology: The nervous system', 'bio', 2, 'general', 'sci_bio', 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 60)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c7', 'الرياضيات: حساب المثلثات', 'الرياضيات: حساب المثلثات', 'Math: Trigonometry', 'math', 2, 'general', 'sci_math', 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 70)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c8', 'الفيزياء: الميكانيكا', 'الفيزياء: الميكانيكا', 'Physics: Mechanics', 'phys', 2, 'bac', 'engineering', 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 80)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c9', 'الكيمياء: الكيمياء العضوية', 'الكيمياء: الكيمياء العضوية', 'Chemistry: Organic chemistry', 'chem', 2, 'bac', 'medicine', 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 90)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c10', 'الفيزياء: الكهرباء', 'الفيزياء: الكهرباء', 'Physics: Electricity', 'phys', 3, 'general', null, 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 100)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c12', 'النحو: البلاغة', 'النحو: البلاغة', 'Grammar: Rhetoric', 'ar', 3, 'general', 'literary', 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 110)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)
values ('c11', 'الكيمياء: التحليل الكيميائي', 'الكيمياء: التحليل الكيميائي', 'Chemistry: Chemical analysis', 'chem', 3, 'bac', 'medicine', 'أ. حازم حسن', 'أ. حازم حسن', 'Mr. Hazem Hassan', true, 120)
on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,
  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,
  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;
