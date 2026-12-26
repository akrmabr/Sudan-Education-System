create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.add_organization_member_by_email(
  p_organization_id uuid, p_email text, p_member_role text
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_caller uuid := auth.uid();
  v_role text;
  v_user_id uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if v_caller is null then raise exception 'Authentication required'; end if;
  if v_email = '' or length(v_email) > 320 or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Unable to add member';
  end if;
  if p_member_role is null or p_member_role not in ('admin','instructor','member') then
    raise exception 'Invalid member role';
  end if;
  select m.member_role into v_role from public.organization_members m
  where m.organization_id = p_organization_id and m.user_id = v_caller;
  if v_role is null or v_role not in ('owner','admin') then
    raise exception 'Organization administrator required';
  end if;
  select u.id into v_user_id from auth.users u
  join public.profiles p on p.id = u.id
  where lower(u.email) = v_email limit 1;
  if v_user_id is null then raise exception 'Unable to add member'; end if;
  insert into public.organization_members(organization_id,user_id,member_role)
  values(p_organization_id,v_user_id,p_member_role)
  on conflict(organization_id,user_id) do update
    set member_role = excluded.member_role
    where public.organization_members.member_role <> 'owner';
  return true;
end;
$$;
revoke all on function private.add_organization_member_by_email(uuid,text,text) from public, anon;
grant execute on function private.add_organization_member_by_email(uuid,text,text) to authenticated;

create or replace function public.add_organization_member_by_email(
  p_organization_id uuid, p_email text, p_member_role text
) returns boolean language sql security invoker set search_path = ''
as $$ select private.add_organization_member_by_email(p_organization_id,p_email,p_member_role); $$;
revoke all on function public.add_organization_member_by_email(uuid,text,text) from public, anon;
grant execute on function public.add_organization_member_by_email(uuid,text,text) to authenticated;
