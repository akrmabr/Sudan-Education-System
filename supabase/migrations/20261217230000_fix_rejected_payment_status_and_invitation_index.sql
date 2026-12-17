-- Allow instructor payment rejection and index invitation creator foreign key.
alter table public.transactions drop constraint if exists transactions_status_check;
alter table public.transactions
  add constraint transactions_status_check
  check (status = any (array['pending'::text,'paid'::text,'rejected'::text,'failed'::text,'refunded'::text]));

create index if not exists organization_invitations_invited_by_idx
  on public.organization_invitations (invited_by);
