create table if not exists public.organization_email_outbox (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null unique references public.organization_invitations(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','sending','sent','failed')),
  attempts integer not null default 0 check (attempts >= 0),
  last_error text,
  provider_message_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz,
  next_attempt_at timestamptz not null default now()
);
alter table public.organization_email_outbox enable row level security;
revoke all on public.organization_email_outbox from public, anon, authenticated;
grant all on public.organization_email_outbox to service_role;

create or replace function public.enqueue_organization_invitation_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.organization_email_outbox(invitation_id,status,attempts,last_error,provider_message_id,sent_at,next_attempt_at)
  values(new.id,'pending',0,null,null,null,now())
  on conflict(invitation_id) do update
    set status='pending',attempts=0,last_error=null,provider_message_id=null,sent_at=null,
        updated_at=now(),next_attempt_at=now();
  return new;
end;
$$;
revoke all on function public.enqueue_organization_invitation_email() from public,anon,authenticated;
drop trigger if exists organization_invitation_email_enqueue on public.organization_invitations;
create trigger organization_invitation_email_enqueue
after insert or update of email,member_role,expires_at on public.organization_invitations
for each row when (new.accepted_at is null)
execute function public.enqueue_organization_invitation_email();

create or replace function public.list_organization_email_deliveries(p_organization_id uuid)
returns table(invitation_id uuid,email text,status text,attempts integer,last_error text,created_at timestamptz,sent_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
 if auth.uid() is null or not exists (
   select 1 from public.organization_members m
   where m.organization_id=p_organization_id and m.user_id=auth.uid()
     and m.member_role in ('owner','admin')
 ) then raise exception 'Organization administrator required'; end if;
 return query
 select i.id,i.email,o.status,o.attempts,o.last_error,o.created_at,o.sent_at
 from public.organization_invitations i
 join public.organization_email_outbox o on o.invitation_id=i.id
 where i.organization_id=p_organization_id and i.accepted_at is null
 order by o.created_at desc;
end;
$$;
revoke all on function public.list_organization_email_deliveries(uuid) from public,anon;
grant execute on function public.list_organization_email_deliveries(uuid) to authenticated;
