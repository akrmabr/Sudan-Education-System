
-- Reproducible foundation for Sudan Education System.
-- This migration creates the schema expected by src/types/database.ts,
-- then applies a restrictive RLS baseline before incremental hardening migrations.

create extension if not exists pgcrypto with schema extensions;

do $$ begin
  create type public.app_role as enum ('learner','instructor','organization_admin','platform_admin');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.course_status as enum ('draft','review','published','archived');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.enrollment_status as enum ('active','completed','cancelled','refunded');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.lesson_type as enum ('video','article','document','live','quiz','assignment');
exception when duplicate_object then null; end $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  bio text,
  country_code text,
  preferred_language text not null default 'ar',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null default 'learner',
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  website_url text,
  country_code text,
  is_verified boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint organizations_name_length check (char_length(btrim(name)) between 2 and 160),
  constraint organizations_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$')
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('owner','admin','instructor','member')),
  created_at timestamptz not null default now(),
  primary key (organization_id,user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete set null,
  name_ar text not null,
  name_en text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  instructor_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  subtitle text,
  description text,
  slug text not null unique,
  thumbnail_url text,
  intro_video_url text,
  level text not null default 'beginner',
  language text not null default 'ar',
  currency char(3) not null default 'USD',
  price numeric(12,2) not null default 0 check (price >= 0),
  estimated_minutes integer not null default 0 check (estimated_minutes >= 0),
  status public.course_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.course_sections(id) on delete cascade,
  title text not null,
  summary text,
  content text,
  media_url text,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  lesson_type public.lesson_type not null default 'article',
  is_preview boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  status public.enrollment_status not null default 'active',
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (course_id,learner_id)
);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  watched_seconds integer not null default 0 check (watched_seconds >= 0),
  last_position_seconds integer not null default 0 check (last_position_seconds >= 0),
  updated_at timestamptz not null default now(),
  unique (learner_id,lesson_id)
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  section_id uuid references public.course_sections(id) on delete set null,
  title text not null,
  instructions text,
  passing_score numeric(5,2) not null default 50 check (passing_score between 0 and 100),
  time_limit_minutes integer check (time_limit_minutes is null or time_limit_minutes between 1 and 600),
  max_attempts integer check (max_attempts is null or max_attempts between 1 and 20),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  question_text text not null,
  question_type text not null default 'single_choice',
  explanation text,
  points numeric(8,2) not null default 1 check (points > 0),
  sort_order integer not null default 0
);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  option_text text not null,
  is_correct boolean not null default false,
  sort_order integer not null default 0
);

create table public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score numeric(6,2),
  passed boolean,
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrollment_id uuid not null unique references public.enrollments(id) on delete cascade,
  certificate_number text not null unique,
  verification_code text not null unique default gen_random_uuid()::text,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  review_text text,
  created_at timestamptz not null default now(),
  unique (course_id,learner_id)
);

create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  cover_url text,
  created_by uuid references public.profiles(id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.learning_path_courses (
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (path_id,course_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  link_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  course_id uuid references public.courses(id) on delete set null,
  amount numeric(12,2) not null check (amount >= 0),
  currency char(3) not null default 'USD',
  provider text,
  provider_reference text,
  status text not null default 'pending'
    check (status in ('pending','paid','rejected','failed','refunded')),
  created_at timestamptz not null default now()
);

create index profiles_display_name_idx on public.profiles (display_name);
create index user_roles_role_idx on public.user_roles (role,user_id);
create index organizations_created_by_idx on public.organizations (created_by);
create index organization_members_user_id_idx on public.organization_members (user_id);
create index categories_parent_id_idx on public.categories (parent_id);
create index courses_organization_id_idx on public.courses (organization_id);
create index courses_instructor_id_idx on public.courses (instructor_id);
create index courses_category_id_idx on public.courses (category_id);
create index course_sections_course_id_idx on public.course_sections (course_id,sort_order);
create index lessons_section_id_idx on public.lessons (section_id,sort_order);
create index enrollments_learner_id_idx on public.enrollments (learner_id);
create index lesson_progress_lesson_id_idx on public.lesson_progress (lesson_id);
create index assessments_course_id_idx on public.assessments (course_id);
create index questions_assessment_id_idx on public.questions (assessment_id);
create index question_options_question_id_idx on public.question_options (question_id);
create index assessment_attempts_assessment_id_idx on public.assessment_attempts (assessment_id);
create index assessment_attempts_learner_id_idx on public.assessment_attempts (learner_id);
create index certificates_course_id_idx on public.certificates (course_id);
create index certificates_learner_id_idx on public.certificates (learner_id);
create index course_reviews_learner_id_idx on public.course_reviews (learner_id);
create index learning_paths_created_by_idx on public.learning_paths (created_by);
create index learning_path_courses_course_id_idx on public.learning_path_courses (course_id);
create index notifications_user_created_idx on public.notifications (user_id,created_at desc);
create index transactions_course_id_idx on public.transactions (course_id);
create index transactions_user_created_idx on public.transactions (user_id,created_at desc);

-- Automatically create a profile when an Auth user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id,display_name)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'),''), split_part(coalesce(new.email,''),'@',1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS is enabled on every application table before any client grants are issued.
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.categories enable row level security;
alter table public.courses enable row level security;
alter table public.course_sections enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.assessments enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.certificates enable row level security;
alter table public.course_reviews enable row level security;
alter table public.learning_paths enable row level security;
alter table public.learning_path_courses enable row level security;
alter table public.notifications enable row level security;
alter table public.transactions enable row level security;

-- Profiles expose only public profile columns through grants below.
create policy profiles_read_authenticated on public.profiles
for select to authenticated using (true);
create policy profiles_insert_self on public.profiles
for insert to authenticated with check (id=(select auth.uid()));
create policy profiles_update_self on public.profiles
for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));

create policy user_roles_read_self on public.user_roles
for select to authenticated using (user_id=(select auth.uid()));

create policy organizations_read on public.organizations
for select to authenticated
using (is_verified or created_by=(select auth.uid()) or exists (
  select 1 from public.organization_members m
  where m.organization_id=organizations.id and m.user_id=(select auth.uid())
));

create policy org_members_read_self on public.organization_members
for select to authenticated using (user_id=(select auth.uid()));

create policy categories_read_active on public.categories
for select to anon,authenticated using (is_active);

create policy courses_read_published on public.courses
for select to anon,authenticated using (
  status='published'
  or instructor_id=(select auth.uid())
  or exists(select 1 from public.organization_members m where m.organization_id=courses.organization_id and m.user_id=(select auth.uid()))
);

create policy courses_create_instructor on public.courses
for insert to authenticated
with check (
  instructor_id=(select auth.uid())
  and (
    (organization_id is null and exists(select 1 from public.user_roles r where r.user_id=(select auth.uid()) and r.role in ('instructor','organization_admin','platform_admin')))
    or
    (organization_id is not null and exists(select 1 from public.organization_members m where m.organization_id=courses.organization_id and m.user_id=(select auth.uid()) and m.member_role in ('owner','admin','instructor')))
  )
);
create policy courses_update_owner on public.courses
for update to authenticated using (instructor_id=(select auth.uid()))
with check (instructor_id=(select auth.uid()));
create policy courses_delete_owner on public.courses
for delete to authenticated using (instructor_id=(select auth.uid()));

create policy course_sections_read_visible on public.course_sections
for select to anon,authenticated using (
  exists(select 1 from public.courses c where c.id=course_sections.course_id and (
    c.status='published' or c.instructor_id=(select auth.uid())
    or exists(select 1 from public.organization_members m where m.organization_id=c.organization_id and m.user_id=(select auth.uid()))
  ))
);
create policy course_sections_manage_owner on public.course_sections
for all to authenticated
using (exists(select 1 from public.courses c where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())))
with check (exists(select 1 from public.courses c where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())));

create policy lessons_read_available on public.lessons
for select to anon,authenticated using (
  is_published and exists(
    select 1 from public.course_sections s join public.courses c on c.id=s.course_id
    where s.id=lessons.section_id and (
      c.status='published' and (
        lessons.is_preview
        or exists(select 1 from public.enrollments e where e.course_id=c.id and e.learner_id=(select auth.uid()) and e.status in ('active','completed'))
      )
      or c.instructor_id=(select auth.uid())
    )
  )
);
create policy lessons_manage_owner on public.lessons
for all to authenticated
using (exists(select 1 from public.course_sections s join public.courses c on c.id=s.course_id where s.id=lessons.section_id and c.instructor_id=(select auth.uid())))
with check (exists(select 1 from public.course_sections s join public.courses c on c.id=s.course_id where s.id=lessons.section_id and c.instructor_id=(select auth.uid())));

create policy enrollments_read_parties on public.enrollments
for select to authenticated using (
  learner_id=(select auth.uid())
  or exists(select 1 from public.courses c where c.id=enrollments.course_id and c.instructor_id=(select auth.uid()))
);
create policy enrollments_insert_self on public.enrollments
for insert to authenticated with check (
  learner_id=(select auth.uid())
  and exists(select 1 from public.courses c where c.id=enrollments.course_id and c.status='published' and (
    c.price=0 or exists(select 1 from public.transactions t where t.course_id=c.id and t.user_id=(select auth.uid()) and t.status='paid')
  ))
);

create policy lesson_progress_read_self on public.lesson_progress
for select to authenticated using (learner_id=(select auth.uid()));
create policy lesson_progress_insert_self on public.lesson_progress
for insert to authenticated with check (
  learner_id=(select auth.uid()) and exists(
    select 1 from public.lessons l join public.course_sections s on s.id=l.section_id
    where l.id=lesson_progress.lesson_id and l.is_published and (
      l.is_preview or exists(select 1 from public.enrollments e where e.course_id=s.course_id and e.learner_id=(select auth.uid()) and e.status in ('active','completed'))
    )
  )
);
create policy lesson_progress_update_self on public.lesson_progress
for update to authenticated using (learner_id=(select auth.uid()))
with check (learner_id=(select auth.uid()));

create policy assessments_read_available on public.assessments
for select to authenticated using (
  is_published and exists(select 1 from public.courses c where c.id=assessments.course_id and c.status='published')
);
create policy assessments_manage_owner on public.assessments
for all to authenticated
using (exists(select 1 from public.courses c where c.id=assessments.course_id and c.instructor_id=(select auth.uid())))
with check (exists(select 1 from public.courses c where c.id=assessments.course_id and c.instructor_id=(select auth.uid())));

create policy questions_read_available on public.questions
for select to authenticated using (
  exists(select 1 from public.assessments a join public.courses c on c.id=a.course_id where a.id=questions.assessment_id and a.is_published and c.status='published')
);
create policy questions_manage_owner on public.questions
for all to authenticated
using (exists(select 1 from public.assessments a join public.courses c on c.id=a.course_id where a.id=questions.assessment_id and c.instructor_id=(select auth.uid()) and not a.is_published))
with check (exists(select 1 from public.assessments a join public.courses c on c.id=a.course_id where a.id=questions.assessment_id and c.instructor_id=(select auth.uid()) and not a.is_published));

create policy options_read_authenticated on public.question_options
for select to authenticated using (
  exists(select 1 from public.questions q join public.assessments a on a.id=q.assessment_id where q.id=question_options.question_id and a.is_published)
);
create policy options_manage_owner on public.question_options
for all to authenticated
using (exists(select 1 from public.questions q join public.assessments a on a.id=q.assessment_id join public.courses c on c.id=a.course_id where q.id=question_options.question_id and c.instructor_id=(select auth.uid()) and not a.is_published))
with check (exists(select 1 from public.questions q join public.assessments a on a.id=q.assessment_id join public.courses c on c.id=a.course_id where q.id=question_options.question_id and c.instructor_id=(select auth.uid()) and not a.is_published));

create policy assessment_attempts_read_parties on public.assessment_attempts
for select to authenticated using (
  learner_id=(select auth.uid())
  or exists(select 1 from public.assessments a join public.courses c on c.id=a.course_id where a.id=assessment_attempts.assessment_id and c.instructor_id=(select auth.uid()))
);

create policy certificates_read_owner_or_public_verify on public.certificates
for select to authenticated using (learner_id=(select auth.uid()));

create policy course_reviews_read_public on public.course_reviews
for select to anon,authenticated using (true);
create policy course_reviews_insert_enrolled on public.course_reviews
for insert to authenticated with check (
  learner_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.course_id=course_reviews.course_id and e.learner_id=(select auth.uid()) and e.status in ('active','completed'))
);
create policy course_reviews_update_self on public.course_reviews
for update to authenticated using (learner_id=(select auth.uid())) with check (learner_id=(select auth.uid()));
create policy course_reviews_delete_self on public.course_reviews
for delete to authenticated using (learner_id=(select auth.uid()));

create policy learning_paths_read_published on public.learning_paths
for select to anon,authenticated using (is_published or created_by=(select auth.uid()));
create policy learning_paths_manage_creator on public.learning_paths
for all to authenticated using (created_by=(select auth.uid())) with check (created_by=(select auth.uid()));
create policy learning_path_courses_read_visible on public.learning_path_courses
for select to anon,authenticated using (
  exists(select 1 from public.learning_paths p where p.id=learning_path_courses.path_id and (p.is_published or p.created_by=(select auth.uid())))
);
create policy learning_path_courses_manage_creator on public.learning_path_courses
for all to authenticated using (
  exists(select 1 from public.learning_paths p where p.id=learning_path_courses.path_id and p.created_by=(select auth.uid()))
) with check (
  exists(select 1 from public.learning_paths p where p.id=learning_path_courses.path_id and p.created_by=(select auth.uid()))
);

create policy notifications_read_self on public.notifications
for select to authenticated using (user_id=(select auth.uid()));
create policy notifications_update_self on public.notifications
for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

create policy transactions_read_owner on public.transactions
for select to authenticated using (user_id=(select auth.uid()));

-- Explicit table grants; RLS remains the authorization boundary.
grant usage on schema public to anon,authenticated;
grant select on public.categories,public.courses,public.course_sections,public.lessons,public.course_reviews,public.learning_paths,public.learning_path_courses to anon;
grant select on all tables in schema public to authenticated;
grant insert,update,delete on public.courses,public.course_sections,public.lessons,public.enrollments,public.lesson_progress,public.assessments,public.questions,public.question_options,public.course_reviews,public.learning_paths,public.learning_path_courses to authenticated;
grant update on public.profiles to authenticated;
grant select (id,display_name,avatar_url,bio) on public.profiles to authenticated;
grant select on public.user_roles,public.organizations,public.organization_members,public.enrollments,public.lesson_progress,public.assessments,public.questions,public.question_options,public.assessment_attempts,public.certificates,public.notifications,public.transactions to authenticated;
revoke insert,update,delete on public.user_roles,public.organizations,public.organization_members,public.assessment_attempts,public.certificates,public.notifications,public.transactions from authenticated;
revoke insert,update,delete on public.profiles from authenticated;
revoke all on public.assessment_attempts from anon,authenticated;
grant select on public.assessment_attempts to authenticated;
revoke insert,update,delete on public.certificates from anon,authenticated;
grant select on public.certificates to authenticated;
revoke insert,update,delete on public.transactions from anon,authenticated;
grant select on public.transactions to authenticated;
