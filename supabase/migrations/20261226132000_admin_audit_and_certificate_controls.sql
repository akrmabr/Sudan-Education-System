-- Auditable platform administration and safe certificate revocation.
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint admin_audit_action_length check (char_length(btrim(action)) between 2 and 100),
  constraint admin_audit_entity_length check (char_length(btrim(entity_type)) between 2 and 80)
);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs(created_at desc);
create index if not exists admin_audit_logs_actor_idx on public.admin_audit_logs(actor_id,created_at desc);
alter table public.admin_audit_logs enable row level security;
drop policy if exists platform_admin_audit_logs_read on public.admin_audit_logs;
create policy platform_admin_audit_logs_read on public.admin_audit_logs for select to authenticated using (public.is_platform_admin());
drop policy if exists platform_admin_audit_logs_insert on public.admin_audit_logs;
create policy platform_admin_audit_logs_insert on public.admin_audit_logs for insert to authenticated with check (public.is_platform_admin() and actor_id=(select auth.uid()));
grant select,insert on public.admin_audit_logs to authenticated;
revoke update,delete on public.admin_audit_logs from anon,authenticated;
drop policy if exists platform_admin_certificates_revoke on public.certificates;
create policy platform_admin_certificates_revoke on public.certificates for update to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
grant update (revoked_at) on public.certificates to authenticated;
