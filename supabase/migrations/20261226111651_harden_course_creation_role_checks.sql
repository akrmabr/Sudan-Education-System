drop policy if exists courses_create_instructor on public.courses;
create policy courses_create_instructor
on public.courses
for insert
to authenticated
with check (
  instructor_id = (select auth.uid())
  and (
    (
      organization_id is null
      and exists (
        select 1 from public.user_roles r
        where r.user_id = (select auth.uid())
          and r.role in ('instructor'::public.app_role, 'organization_admin'::public.app_role, 'platform_admin'::public.app_role)
      )
    )
    or
    (
      organization_id is not null
      and exists (
        select 1 from public.organization_members m
        where m.organization_id = courses.organization_id
          and m.user_id = (select auth.uid())
          and m.member_role in ('owner', 'admin', 'instructor')
      )
    )
  )
);