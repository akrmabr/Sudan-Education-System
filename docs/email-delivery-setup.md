# Email delivery setup

Organization invitations are stored in the database and queued in `organization_email_outbox`. The Edge Function `send-organization-invitation` sends the queued message through Resend and records delivery state.

## Required Supabase Edge Function secrets

Set these in Supabase Dashboard → Edge Functions → Secrets:

- `RESEND_API_KEY`: API key from Resend.
- `APP_BASE_URL`: public base URL of this application (for example, the deployed app URL; no trailing slash required).
- `EMAIL_FROM`: verified sender, e.g. `Sudan Education <no-reply@your-verified-domain.com>`.

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions by default. Never place these secrets in the browser or commit them to Git.

## Deploy the function

Deploy `supabase/functions/send-organization-invitation/index.ts` to project `kbbscvdzgbipxqobxgyq`. The function uses the authenticated caller's JWT and checks that they are an owner/admin of the invitation's organization before sending.

After deployment, invoke it from the server action when an invitation is created. Until the three Resend/app secrets are configured and the function is deployed, invitations remain safely queued and are not reported as sent.
