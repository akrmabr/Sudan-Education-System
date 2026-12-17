create or replace function public.request_course_payment(p_course_id uuid)
returns table(transaction_id uuid, amount numeric, currency character)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_course public.courses%rowtype;
  v_transaction public.transactions%rowtype;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_course from public.courses where id=p_course_id and status='published' for share;
  if not found then raise exception 'Course not available'; end if;
  if v_course.price <= 0 then raise exception 'Course is free'; end if;
  if exists(select 1 from public.enrollments where course_id=p_course_id and learner_id=v_user and status in ('active','completed')) then
    raise exception 'Already enrolled';
  end if;
  select * into v_transaction from public.transactions
    where user_id=v_user and course_id=p_course_id and status='pending'
    order by created_at desc limit 1;
  if not found then
    insert into public.transactions(user_id,course_id,amount,currency,provider,status)
    values(v_user,p_course_id,v_course.price,v_course.currency,'manual_review','pending')
    returning * into v_transaction;
  end if;
  return query select v_transaction.id,v_transaction.amount,v_transaction.currency;
end;
$$;
revoke all on function public.request_course_payment(uuid) from public, anon;
grant execute on function public.request_course_payment(uuid) to authenticated;
