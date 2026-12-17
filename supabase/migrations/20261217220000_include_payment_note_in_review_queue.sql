drop function if exists public.list_pending_course_payments();
create function public.list_pending_course_payments()
returns table(transaction_id uuid,course_id uuid,course_title text,learner_id uuid,learner_name text,amount numeric,currency character,created_at timestamptz,payment_note text)
language sql security definer set search_path=''
as $$
 select t.id,t.course_id,c.title,t.user_id,p.display_name,t.amount,t.currency,t.created_at,t.payment_note
 from public.transactions t
 join public.courses c on c.id=t.course_id
 join public.profiles p on p.id=t.user_id
 where t.status='pending'
 and (c.instructor_id=auth.uid() or exists(select 1 from public.user_roles ur where ur.user_id=auth.uid() and ur.role='platform_admin'))
 order by t.created_at asc;
$$;
revoke all on function public.list_pending_course_payments() from public,anon;
grant execute on function public.list_pending_course_payments() to authenticated;