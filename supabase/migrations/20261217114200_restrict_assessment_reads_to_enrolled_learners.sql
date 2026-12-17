drop policy if exists questions_read_available on public.questions;
create policy questions_read_enrolled on public.questions for select to authenticated
using (exists(select 1 from public.assessments a join public.enrollments e on e.course_id=a.course_id where a.id=questions.assessment_id and a.is_published and e.learner_id=(select auth.uid()) and e.status in ('active'::public.enrollment_status,'completed'::public.enrollment_status)));
drop policy if exists options_read_enrolled on public.question_options;
create policy options_read_enrolled on public.question_options for select to authenticated
using (exists(select 1 from public.questions q join public.assessments a on a.id=q.assessment_id join public.enrollments e on e.course_id=a.course_id where q.id=question_options.question_id and a.is_published and e.learner_id=(select auth.uid()) and e.status in ('active'::public.enrollment_status,'completed'::public.enrollment_status)));
drop policy if exists assessments_read_available on public.assessments;
create policy assessments_read_enrolled on public.assessments for select to authenticated
using (is_published and exists(select 1 from public.enrollments e where e.course_id=assessments.course_id and e.learner_id=(select auth.uid()) and e.status in ('active'::public.enrollment_status,'completed'::public.enrollment_status)));