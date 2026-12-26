-- Persist public platform configuration separately from provider secrets.
create table if not exists public.platform_settings (
  id boolean primary key default true check (id = true),
  platform_name text not null default 'منصة التعليم السودانية',
  platform_tagline text not null default 'بوابتك للتعلم والمعرفة',
  support_email text,
  support_phone text,
  logo_url text,
  brand_color text not null default '#0f766e' check (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  default_language text not null default 'ar' check (default_language in ('ar','en')),
  registration_enabled boolean not null default true,
  require_email_confirmation boolean not null default true,
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);
insert into public.platform_settings(id) values(true) on conflict(id) do nothing;
alter table public.platform_settings enable row level security;
drop policy if exists platform_settings_admin_read on public.platform_settings;
create policy platform_settings_admin_read on public.platform_settings
for select to authenticated using (public.is_platform_admin());
drop policy if exists platform_settings_admin_update on public.platform_settings;
create policy platform_settings_admin_update on public.platform_settings
for update to authenticated using (public.is_platform_admin())
with check (public.is_platform_admin());
grant select,update on public.platform_settings to authenticated;
revoke insert,delete on public.platform_settings from anon,authenticated;

drop trigger if exists platform_admin_audit on public.platform_settings;
create trigger platform_admin_audit
after update on public.platform_settings
for each row execute function public.capture_platform_admin_audit();
