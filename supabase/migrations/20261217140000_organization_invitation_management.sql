create or replace function public.list_organization_invitations(p_organization_id uuid)
returns table(invitation_id uuid,email text,member_role text,created_at timestamptz,expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare v_role text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select m.member_role into v_role
 from public.organization_members m
 where m.organization_id=p_organization_id and m.user_id=auth.uid();
 if v_role is null or v_role not in ('owner','admin') then
  raise exception 'Organization administrator required';
 end if;
 return query
 select i.id,i.email,i.member_role,i.created_at,i.expires_at
 from public.organization_invitations i
 where i.organization_id=p_organization_id
   and i.accepted_at is null
 order by i.created_at desc;
end;
$$;

create or replace function public.cancel_organization_invitation(p_organization_id uuid,p_invitation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare v_role text; v_count integer;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select m.member_role into v_role
 from public.organization_members m
 where m.organization_id=p_organization_id and m.user_id=auth.uid();
 if v_role is null or v_role not in ('owner','admin') then
  raise exception 'Organization administrator required';
 end if;
 delete from public.organization_invitations
 where id=p_invitation_id and organization_id=p_organization_id and accepted_at is null;
 get diagnostics v_count=row_count;
 return v_count=1;
end;
$$;

revoke all on function public.list_organization_invitations(uuid) from public,anon;
grant execute on function public.list_organization_invitations(uuid) to authenticated;
revoke all on function public.cancel_organization_invitation(uuid,uuid) from public,anon;
grant execute on function public.cancel_organization_invitation(uuid,uuid) to authenticated;