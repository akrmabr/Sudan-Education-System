drop policy if exists organizations_read on public.organizations;
create policy organizations_read on public.organizations for select to authenticated using (is_verified or created_by=(select auth.uid()) or exists(select 1 from public.organization_members m where m.organization_id=organizations.id and m.user_id=(select auth.uid())));
drop policy if exists org_members_read_self on public.organization_members;
create policy org_members_read_self on public.organization_members for select to authenticated using (user_id=(select auth.uid()));
revoke insert,update,delete on public.organization_members from anon,authenticated; grant select on public.organization_members to authenticated;
create or replace function public.create_organization(p_name text,p_slug text,p_description text default null,p_country_code text default null) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_org uuid;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 if length(trim(p_name))<2 or length(p_name)>160 or p_slug !~ '^[a-z0-9][a-z0-9-]{1,62}$' then raise exception 'Invalid organization details'; end if;
 insert into public.organizations(name,slug,description,country_code,created_by,is_verified) values(trim(p_name),p_slug,nullif(trim(p_description),''),nullif(upper(trim(p_country_code)),''),v_user,false) returning id into v_org;
 insert into public.organization_members(organization_id,user_id,member_role) values(v_org,v_user,'owner'); return v_org;
end; $$;
revoke all on function public.create_organization(text,text,text,text) from public,anon; grant execute on function public.create_organization(text,text,text,text) to authenticated;
create or replace function public.manage_organization_member(p_organization_id uuid,p_user_id uuid,p_member_role text,p_remove boolean default false) returns boolean language plpgsql security definer set search_path='' as $$
declare v_role text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select m.member_role into v_role from public.organization_members m where m.organization_id=p_organization_id and m.user_id=auth.uid();
 if v_role not in ('owner','admin') then raise exception 'Organization administrator required'; end if;
 if p_remove then delete from public.organization_members where organization_id=p_organization_id and user_id=p_user_id and member_role<>'owner'; return found; end if;
 if p_member_role not in ('admin','instructor','member') then raise exception 'Invalid member role'; end if;
 if not exists(select 1 from public.profiles p where p.id=p_user_id) then raise exception 'User profile not found'; end if;
 insert into public.organization_members(organization_id,user_id,member_role) values(p_organization_id,p_user_id,p_member_role) on conflict(organization_id,user_id) do update set member_role=excluded.member_role where public.organization_members.member_role<>'owner'; return true;
end; $$;
revoke all on function public.manage_organization_member(uuid,uuid,text,boolean) from public,anon; grant execute on function public.manage_organization_member(uuid,uuid,text,boolean) to authenticated;
create or replace function public.list_organization_members(p_organization_id uuid) returns table(user_id uuid,display_name text,member_role text,created_at timestamptz) language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select 1 from public.organization_members m where m.organization_id=p_organization_id and m.user_id=auth.uid() and m.member_role in ('owner','admin')) then raise exception 'Organization administrator required'; end if;
 return query select m.user_id,p.display_name,m.member_role,m.created_at from public.organization_members m join public.profiles p on p.id=m.user_id where m.organization_id=p_organization_id order by m.created_at;
end; $$;
revoke all on function public.list_organization_members(uuid) from public,anon; grant execute on function public.list_organization_members(uuid) to authenticated;