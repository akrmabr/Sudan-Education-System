create or replace function public.manage_organization_member(
 p_organization_id uuid,p_user_id uuid,p_member_role text,p_remove boolean default false
) returns boolean
language plpgsql security definer set search_path='' as $$
declare v_role text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select m.member_role into v_role
 from public.organization_members m
 where m.organization_id=p_organization_id and m.user_id=auth.uid();
 if v_role is null or v_role not in ('owner','admin') then
   raise exception 'Organization administrator required';
 end if;
 if p_user_id is null then raise exception 'User id required'; end if;
 if p_remove then
   delete from public.organization_members
   where organization_id=p_organization_id and user_id=p_user_id and member_role<>'owner';
   return found;
 end if;
 if p_member_role is null or p_member_role not in ('admin','instructor','member') then
   raise exception 'Invalid member role';
 end if;
 if not exists(select 1 from public.profiles p where p.id=p_user_id) then
   raise exception 'User profile not found';
 end if;
 insert into public.organization_members(organization_id,user_id,member_role)
 values(p_organization_id,p_user_id,p_member_role)
 on conflict(organization_id,user_id) do update
 set member_role=excluded.member_role
 where public.organization_members.member_role<>'owner';
 return true;
end; $$;
revoke all on function public.manage_organization_member(uuid,uuid,text,boolean) from public,anon;
grant execute on function public.manage_organization_member(uuid,uuid,text,boolean) to authenticated;