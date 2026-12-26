revoke select on public.question_options from public,anon,authenticated;
grant select (id,question_id,option_text,sort_order) on public.question_options to authenticated;
revoke select on public.questions from public,anon,authenticated;
grant select (id,assessment_id,question_text,question_type,points,sort_order) on public.questions to authenticated;
revoke insert,update,delete on public.assessment_attempts from public,anon,authenticated;
create or replace function public.publish_assessment(p_assessment_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_course uuid; v_count integer; v_bad integer;
begin
 select a.course_id into v_course from public.assessments a where a.id=p_assessment_id and not a.is_published;
 if v_course is null then raise exception 'Draft assessment not found'; end if;
 if not exists(select 1 from public.courses c where c.id=v_course and c.instructor_id=auth.uid()) then raise exception 'Not course owner'; end if;
 select count(*) into v_count from public.questions q where q.assessment_id=p_assessment_id;
 if v_count=0 then raise exception 'Add at least one question'; end if;
 select count(*) into v_bad from public.questions q where q.assessment_id=p_assessment_id and (
   (select count(*) from public.question_options o where o.question_id=q.id)<2 or
   (select count(*) from public.question_options o where o.question_id=q.id and o.is_correct)<>1
 );
 if v_bad>0 then raise exception 'Every question needs two options and exactly one correct answer'; end if;
 update public.assessments set is_published=true where id=p_assessment_id;
 return true;
end; $$;
revoke all on function public.publish_assessment(uuid) from public,anon;
grant execute on function public.publish_assessment(uuid) to authenticated;