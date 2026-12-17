create or replace function public.claim_organization_invitation_email(
  p_invitation_id uuid,
  p_force boolean default false
)
returns table(id uuid, attempts integer, status text, next_attempt_at timestamptz)
language sql
security definer
set search_path = ''
as $$
  update public.organization_email_outbox as o
  set status = 'sending',
      attempts = o.attempts + 1,
      updated_at = now(),
      last_error = null
  where o.invitation_id = p_invitation_id
    and o.status <> 'sent'
    and (
      o.status <> 'sending'
      or o.updated_at < now() - interval '15 minutes'
    )
    and (
      o.status = 'sending'
      or p_force
      or o.next_attempt_at <= now()
    )
  returning o.id, o.attempts, o.status, o.next_attempt_at;
$$;

revoke all on function public.claim_organization_invitation_email(uuid, boolean) from public, anon, authenticated;
grant execute on function public.claim_organization_invitation_email(uuid, boolean) to service_role;
