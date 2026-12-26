-- Platform administrator authorization and management policies.
-- The helper is SECURITY DEFINER to avoid recursive RLS evaluation on user_roles.
create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles r
    where r.user_id = (select auth.uid())
      and r.role = 'platform_admin'::public.app_role
  );
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;

-- Read/manage identity and role assignments. Auth user records themselves are not deleted here.
drop policy if exists platform_admin_profiles_all on public.profiles;
create policy platform_admin_profiles_all on public.profiles
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_user_roles_all on public.user_roles;
create policy platform_admin_user_roles_all on public.user_roles
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_organizations_all on public.organizations;
create policy platform_admin_organizations_all on public.organizations
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_organization_members_all on public.organization_members;
create policy platform_admin_organization_members_all on public.organization_members
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_categories_all on public.categories;
create policy platform_admin_categories_all on public.categories
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_courses_all on public.courses;
create policy platform_admin_courses_all on public.courses
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_sections_all on public.course_sections;
create policy platform_admin_sections_all on public.course_sections
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_lessons_all on public.lessons;
create policy platform_admin_lessons_all on public.lessons
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_enrollments_all on public.enrollments;
create policy platform_admin_enrollments_all on public.enrollments
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_live_sessions_all on public.live_sessions;
create policy platform_admin_live_sessions_all on public.live_sessions
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_learning_paths_all on public.learning_paths;
create policy platform_admin_learning_paths_all on public.learning_paths
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_learning_path_courses_all on public.learning_path_courses;
create policy platform_admin_learning_path_courses_all on public.learning_path_courses
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_transactions_read on public.transactions;
create policy platform_admin_transactions_read on public.transactions
for select to authenticated
using (public.is_platform_admin());

drop policy if exists platform_admin_certificates_read on public.certificates;
create policy platform_admin_certificates_read on public.certificates
for select to authenticated
using (public.is_platform_admin());

drop policy if exists platform_admin_assessments_all on public.assessments;
create policy platform_admin_assessments_all on public.assessments
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_questions_all on public.questions;
create policy platform_admin_questions_all on public.questions
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_question_options_all on public.question_options;
create policy platform_admin_question_options_all on public.question_options
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

drop policy if exists platform_admin_notifications_all on public.notifications;
create policy platform_admin_notifications_all on public.notifications
for all to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

grant select, insert, update, delete on
  public.profiles, public.user_roles, public.organizations,
  public.organization_members, public.categories, public.courses,
  public.course_sections, public.lessons, public.enrollments,
  public.live_sessions, public.learning_paths, public.learning_path_courses,
  public.assessments, public.questions, public.question_options,
  public.notifications
to authenticated;
grant select on public.transactions, public.certificates to authenticated;
