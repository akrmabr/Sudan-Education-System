drop policy if exists options_read_authenticated on public.question_options;
revoke select on public.question_options from authenticated;
grant select (id,question_id,option_text,sort_order) on public.question_options to authenticated;
revoke select on public.questions from authenticated;
grant select (id,assessment_id,question_text,question_type,points,sort_order) on public.questions to authenticated;
revoke insert,update,delete on public.assessment_attempts from authenticated;
create or replace function public.submit_assessment_attempt(p_assessment_id uuid,p_answers jsonb)
returns table(attempt_id uuid,score numeric,passed boolean)
language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_assessment public.assessments%rowtype; v_q integer; v_a integer; v_total numeric; v_earned numeric; v_score numeric; v_pass boolean; v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(p_answers)<>'object' then raise exception 'Invalid answers'; end if;
 select a.* into v_assessment from public.assessments a where a.id=p_assessment_id and a.is_published;
 if not found then raise exception 'Assessment unavailable'; end if;
 if not exists(select 1 from public.enrollments e where e.course_id=v_assessment.course_id and e.learner_id=v_user and e.status in ('active'::public.enrollment_status,'completed'::public.enrollment_status)) then raise exception 'Active enrollment required'; end if;
 select count(*) into v_q from public.questions q where q.assessment_id=p_assessment_id;
 select count(*) into v_a from jsonb_object_keys(p_answers);
 if v_q=0 or v_a<>v_q then raise exception 'Answer every question'; end if;
 if exists(select 1 from jsonb_each_text(p_answers) a left join public.questions q on q.id=a.key::uuid and q.assessment_id=p_assessment_id left join public.question_options o on o.id=a.value::uuid and o.question_id=q.id where q.id is null or o.id is null) then raise exception 'Invalid answer selection'; end if;
 if v_assessment.max_attempts is not null and (select count(*) from public.assessment_attempts aa where aa.assessment_id=p_assessment_id and aa.learner_id=v_user and aa.submitted_at is not null)>=v_assessment.max_attempts then raise exception 'Attempt limit reached'; end if;
 select coalesce(sum(q.points),0),coalesce(sum(case when o.is_correct then q.points else 0 end),0) into v_total,v_earned from public.questions q left join jsonb_each_text(p_answers) a on a.key=q.id::text left join public.question_options o on o.id=a.value::uuid and o.question_id=q.id where q.assessment_id=p_assessment_id;
 if v_total<=0 then raise exception 'Assessment has no scorable points'; end if;
 v_score:=round(v_earned/v_total*100,2); v_pass:=v_score>=v_assessment.passing_score;
 insert into public.assessment_attempts(assessment_id,learner_id,answers,score,passed,submitted_at) values(p_assessment_id,v_user,p_answers,v_score,v_pass,now()) returning id into v_id;
 return query select v_id,v_score,v_pass;
end; $$;
revoke all on function public.submit_assessment_attempt(uuid,jsonb) from public,anon;
grant execute on function public.submit_assessment_attempt(uuid,jsonb) to authenticated;