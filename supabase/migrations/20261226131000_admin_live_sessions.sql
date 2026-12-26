-- Live classroom scheduling used by the platform administrator console.
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  instructor_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  description text,
  meeting_url text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled','live','completed','cancelled')),
  created_at timestamptz not null default now(),
  constraint live_sessions_title_length check (char_length(btrim(title)) between 3 and 180),
  constraint live_sessions_time_order check (ends_at > starts_at),
  constraint live_sessions_https_url check (meeting_url ~ '^https://')
);
create index if not exists live_sessions_course_start_idx
  on public.live_sessions(course_id, starts_at);
alter table public.live_sessions enable row level security;
drop policy if exists platform_admin_live_sessions_all on public.live_sessions;
create policy platform_admin_live_sessions_all on public.live_sessions
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());
grant select, insert, update, delete on public.live_sessions to authenticated;
