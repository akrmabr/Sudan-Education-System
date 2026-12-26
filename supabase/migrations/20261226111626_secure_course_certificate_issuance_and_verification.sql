drop policy if exists certificates_read_owner_or_public_verify on public.certificates;
drop policy if exists certificates_read_owner on public.certificates;
create policy certificates_read_owner on public.certificates for select to authenticated using (learner_id=(select auth.uid()));
revoke insert,update,delete on public.certificates from anon,authenticated; grant select on public.certificates to authenticated;
create or replace function public.issue_course_certificate(p_course_id uuid) returns table(certificate_id uuid,certificate_number text,verification_code text,issued_at timestamptz) language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_enrollment public.enrollments%rowtype; v_total integer; v_done integer; v_cert public.certificates%rowtype;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 select e.* into v_enrollment from public.enrollments e where e.course_id=p_course_id and e.learner_id=v_user and e.status in ('active'::public.enrollment_status,'completed'::public.enrollment_status) for update;
 if not found then raise exception 'Enrollment required'; end if;
 select count(*) into v_total from public.lessons l join public.course_sections s on s.id=l.section_id where s.course_id=p_course_id and l.is_published;
 if v_total=0 then raise exception 'Course has no published lessons'; end if;
 select count(*) into v_done from public.lessons l join public.course_sections s on s.id=l.section_id join public.lesson_progress p on p.lesson_id=l.id and p.learner_id=v_user and p.completed where s.course_id=p_course_id and l.is_published;
 if v_done<>v_total then raise exception 'Course is not complete'; end if;
 update public.enrollments set status='completed'::public.enrollment_status,completed_at=coalesce(completed_at,now()) where id=v_enrollment.id;
 insert into public.certificates(learner_id,course_id,enrollment_id,certificate_number,verification_code) values(v_user,p_course_id,v_enrollment.id,'SES-'||to_char(now() at time zone 'utc','YYYY')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),gen_random_uuid()::text) on conflict(enrollment_id) do nothing;
 select c.* into v_cert from public.certificates c where c.enrollment_id=v_enrollment.id;
 return query select v_cert.id,v_cert.certificate_number,v_cert.verification_code,v_cert.issued_at;
end; $$;
revoke all on function public.issue_course_certificate(uuid) from public,anon; grant execute on function public.issue_course_certificate(uuid) to authenticated;
create or replace function public.verify_course_certificate(p_verification_code text) returns table(is_valid boolean,certificate_number text,learner_name text,course_title text,issued_at timestamptz) language sql stable security definer set search_path='' as $$
select (c.revoked_at is null),c.certificate_number,p.display_name,co.title,c.issued_at from public.certificates c join public.profiles p on p.id=c.learner_id join public.courses co on co.id=c.course_id where c.verification_code=p_verification_code limit 1;
$$;
revoke all on function public.verify_course_certificate(text) from public; grant execute on function public.verify_course_certificate(text) to anon,authenticated;