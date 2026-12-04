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
