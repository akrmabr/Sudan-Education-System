
create table public.organization_invitations (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 email text not null,
 member_role text not null check(member_role in ('admin','instructor','member')),
 invited_by uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default(now()+interval '14 days'),
 accepted_at timestamptz,
 unique(organization_id,email)
);
alter table public.organization_invitations enable row level security;
revoke all on public.organization_invitations from public,anon,authenticated;

create table public.organization_email_outbox (
 id uuid primary key default gen_random_uuid(),
 invitation_id uuid not null unique references public.organization_invitations(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','sending','sent','failed')),
 attempts integer not null default 0 check(attempts>=0),
 last_error text,
 provider_message_id text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 sent_at timestamptz,
 next_attempt_at timestamptz not null default now()
);
alter table public.organization_email_outbox enable row level security;
revoke all on public.organization_email_outbox from public,anon,authenticated;
grant all on public.organization_email_outbox to service_role;
create index organization_invitations_invited_by_idx on public.organization_invitations(invited_by);
