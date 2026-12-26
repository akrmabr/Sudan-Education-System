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

-- Capture every platform-admin mutation on managed tables without storing row contents.
create or replace function public.capture_platform_admin_audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_new jsonb;
  v_old jsonb;
  v_row jsonb;
  v_entity_id text;
  v_changed text[];
begin
  if not public.is_platform_admin() then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;
  v_new := case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) else null end;
  v_old := case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) else null end;
  v_row := coalesce(v_new,v_old);
  v_entity_id := coalesce(v_row->>'id',v_row->>'user_id',v_row->>'path_id');
  if tg_op='UPDATE' then
    select coalesce(array_agg(n.key order by n.key),array[]::text[]) into v_changed
    from jsonb_each(v_new) n
    where v_old->n.key is distinct from n.value;
  else
    v_changed := array[]::text[];
  end if;
  insert into public.admin_audit_logs(actor_id,action,entity_type,entity_id,details)
  values(auth.uid(),lower(tg_table_name||'.'||tg_op),tg_table_name,v_entity_id,
    jsonb_build_object('changed_fields',to_jsonb(v_changed),'operation',tg_op));
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;
revoke all on function public.capture_platform_admin_audit() from public,anon,authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','user_roles','organizations','organization_members','categories',
    'courses','course_sections','lessons','enrollments','learning_paths',
    'learning_path_courses','assessments','questions','question_options',
    'live_sessions','notifications','certificates'
  ] loop
    execute format('drop trigger if exists platform_admin_audit on public.%I',t);
    execute format('create trigger platform_admin_audit after insert or update or delete on public.%I for each row execute function public.capture_platform_admin_audit()',t);
  end loop;
end $$;
