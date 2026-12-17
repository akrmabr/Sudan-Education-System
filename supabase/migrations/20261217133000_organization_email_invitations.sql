create table if not exists public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  member_role text not null check (member_role in ('admin','instructor','member')),
  invited_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '14 days'),
  accepted_at timestamptz,
  unique (organization_id, email)
);
alter table public.organization_invitations enable row level security;
revoke all on public.organization_invitations from public, anon, authenticated;

create or replace function public.invite_organization_member(p_organization_id uuid,p_email text,p_member_role text)
returns text language plpgsql security definer set search_path = ''
as $$
declare v_caller uuid:=auth.uid(); v_role text; v_email text:=lower(btrim(coalesce(p_email,''))); v_user_id uuid;
begin
 if v_caller is null then raise exception 'Authentication required'; end if;
 if v_email='' or length(v_email)>320 or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Invalid email'; end if;
 if p_member_role is null or p_member_role not in ('admin','instructor','member') then raise exception 'Invalid member role'; end if;
 select m.member_role into v_role from public.organization_members m where m.organization_id=p_organization_id and m.user_id=v_caller;
 if v_role is null or v_role not in ('owner','admin') then raise exception 'Organization administrator required'; end if;
 select u.id into v_user_id from auth.users u where lower(u.email)=v_email and u.email_confirmed_at is not null limit 1;
 if v_user_id is not null then
  insert into public.organization_members(organization_id,user_id,member_role) values(p_organization_id,v_user_id,p_member_role)
  on conflict(organization_id,user_id) do update set member_role=excluded.member_role where public.organization_members.member_role <> 'owner';
  return 'added';
 end if;
 insert into public.organization_invitations(organization_id,email,member_role,invited_by,expires_at,accepted_at)
 values(p_organization_id,v_email,p_member_role,v_caller,now()+interval '14 days',null)
 on conflict(organization_id,email) do update set member_role=excluded.member_role,invited_by=excluded.invited_by,created_at=now(),expires_at=now()+interval '14 days',accepted_at=null;
 return 'invited';
end; $$;

create or replace function public.accept_my_organization_invitations()
returns integer language plpgsql security definer set search_path = ''
as $$
declare v_user_id uuid:=auth.uid(); v_email text; v_count integer:=0;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 select lower(u.email) into v_email from auth.users u where u.id=v_user_id and u.email_confirmed_at is not null;
 if v_email is null then return 0; end if;
 insert into public.organization_members(organization_id,user_id,member_role)
 select i.organization_id,v_user_id,i.member_role from public.organization_invitations i
 where i.email=v_email and i.accepted_at is null and i.expires_at>now()
 on conflict(organization_id,user_id) do nothing;
 get diagnostics v_count=row_count;
 update public.organization_invitations set accepted_at=now() where email=v_email and accepted_at is null and expires_at>now();
 return v_count;
end; $$;
revoke all on function public.invite_organization_member(uuid,text,text) from public,anon;
grant execute on function public.invite_organization_member(uuid,text,text) to authenticated;
revoke all on function public.accept_my_organization_invitations() from public,anon;
grant execute on function public.accept_my_organization_invitations() to authenticated;