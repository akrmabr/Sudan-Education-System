drop policy if exists enrollments_insert_self on public.enrollments;
create policy enrollments_insert_self on public.enrollments
for insert to authenticated
with check (
  learner_id = (select auth.uid())
  and exists (
    select 1 from public.courses c
    where c.id = enrollments.course_id
      and c.status = 'published'
      and (
        c.price = 0
        or exists (
          select 1 from public.transactions t
          where t.course_id = c.id
            and t.user_id = (select auth.uid())
            and t.status = 'paid'
        )
      )
  )
);

create or replace function public.review_course_payment(
  p_transaction_id uuid,
  p_approve boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tx public.transactions%rowtype;
  v_allowed boolean := false;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select t.* into v_tx
  from public.transactions t
  where t.id = p_transaction_id and t.status = 'pending'
  for update;
  if not found then raise exception 'Pending payment not found'; end if;

  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'platform_admin'
  ) or exists (
    select 1 from public.courses c
    where c.id = v_tx.course_id and c.instructor_id = auth.uid()
  ) into v_allowed;
  if not v_allowed then raise exception 'Not authorized to review this payment'; end if;

  update public.transactions
  set status = case when p_approve then 'paid' else 'rejected' end
  where id = p_transaction_id;

  if p_approve then
    insert into public.enrollments(course_id,learner_id,status)
    values(v_tx.course_id,v_tx.user_id,'active')
    on conflict (course_id,learner_id) do update set status='active';
    insert into public.notifications(user_id,title,body,link_url)
    values(v_tx.user_id,'تم تأكيد الدفع','تم تأكيد الدفع وإضافتك إلى الدورة.','/courses/' || v_tx.course_id::text);
  else
    insert into public.notifications(user_id,title,body,link_url)
    values(v_tx.user_id,'تعذر تأكيد الدفع','لم يتم اعتماد طلب الدفع. يرجى التواصل مع إدارة المنصة.','/courses/' || v_tx.course_id::text);
  end if;
  return true;
end;
$$;
revoke all on function public.review_course_payment(uuid,boolean) from public, anon;
grant execute on function public.review_course_payment(uuid,boolean) to authenticated;