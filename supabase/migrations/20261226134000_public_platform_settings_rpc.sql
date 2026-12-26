-- Expose only the small public subset needed by middleware and the public shell.
create or replace function public.get_public_platform_settings()
returns table (
  platform_name text,
  platform_tagline text,
  logo_url text,
  brand_color text,
  default_language text,
  support_email text,
  support_phone text,
  registration_enabled boolean,
  maintenance_mode boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.platform_name, s.platform_tagline, s.logo_url, s.brand_color,
         s.default_language, s.support_email, s.support_phone,
         s.registration_enabled, s.maintenance_mode
  from public.platform_settings s
  where s.id = true
  limit 1;
$$;
revoke all on function public.get_public_platform_settings() from public;
grant execute on function public.get_public_platform_settings() to anon, authenticated;
