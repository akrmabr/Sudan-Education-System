create or replace function public.update_organization_details(
  p_organization_id uuid,
  p_name text,
  p_description text default null,
  p_website_url text default null,
  p_country_code text default null
) returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text;
  v_name text := btrim(coalesce(p_name, ''));
  v_website text := nullif(btrim(coalesce(p_website_url, '')), '');
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if length(v_name) < 2 or length(v_name) > 160 then raise exception 'Invalid organization name'; end if;
  if p_description is not null and length(p_description) > 2000 then raise exception 'Description too long'; end if;
  if v_website is not null and (length(v_website) > 500 or v_website !~* '^https?://[^[:space:]]+$') then raise exception 'Invalid website URL'; end if;
  if p_country_code is not null and length(btrim(p_country_code)) not in (0,2) then raise exception 'Invalid country code'; end if;
  select m.member_role into v_role from public.organization_members m
  where m.organization_id = p_organization_id and m.user_id = auth.uid();
  if v_role is null or v_role not in ('owner','admin') then raise exception 'Organization administrator required'; end if;
  update public.organizations
  set name=v_name, description=nullif(btrim(coalesce(p_description,'')),''),
      website_url=v_website, country_code=nullif(upper(btrim(coalesce(p_country_code,''))),'')
  where id=p_organization_id;
  return found;
end;
$function$;
revoke all on function public.update_organization_details(uuid,text,text,text,text) from public;
grant execute on function public.update_organization_details(uuid,text,text,text,text) to authenticated;
