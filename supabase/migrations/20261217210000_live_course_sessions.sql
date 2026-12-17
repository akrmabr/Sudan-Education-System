create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  instructor_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 180),
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  meeting_url text not null check (meeting_url ~ '^https://'),
  status text not null default 'scheduled' check (status in ('scheduled','cancelled','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint live_sessions_valid_time check (ends_at > starts_at)
);
create index if not exists live_sessions_course_start_idx on public.live_sessions(course_id, starts_at);
create index if not exists live_sessions_instructor_start_idx on public.live_sessions(instructor_id, starts_at);
alter table public.live_sessions enable row level security;
drop policy if exists live_sessions_read_course_parties on public.live_sessions;
create policy live_sessions_read_course_parties on public.live_sessions
for select to authenticated
using (
  instructor_id = (select auth.uid())
  or exists (
    select 1 from public.enrollments e
    where e.course_id = live_sessions.course_id
      and e.learner_id = (select auth.uid())
      and e.status in ('active','completed')
  )
);
drop policy if exists live_sessions_insert_instructor on public.live_sessions;
create policy live_sessions_insert_instructor on public.live_sessions
for insert to authenticated
with check (
  instructor_id = (select auth.uid())
  and exists (
    select 1 from public.courses c
    where c.id = live_sessions.course_id
      and c.instructor_id = (select auth.uid())
  )
);
drop policy if exists live_sessions_update_instructor on public.live_sessions;
create policy live_sessions_update_instructor on public.live_sessions
for update to authenticated
using (instructor_id = (select auth.uid()))
with check (
  instructor_id = (select auth.uid())
  and exists (select 1 from public.courses c where c.id=live_sessions.course_id and c.instructor_id=(select auth.uid()))
);
drop policy if exists live_sessions_delete_instructor on public.live_sessions;
create policy live_sessions_delete_instructor on public.live_sessions
for delete to authenticated
using (instructor_id = (select auth.uid()));
revoke all on public.live_sessions from anon;
grant select,insert,update,delete on public.live_sessions to authenticated;
