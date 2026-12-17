# Security Model

- Frontend configuration uses the Supabase publishable key only. Never place a service-role or secret key in a `NEXT_PUBLIC_` variable.
- Authorization roles are database-backed in `user_roles`; do not authorize from user-editable `user_metadata`.
- Server-rendered protected pages revalidate the user with Supabase Auth. RLS remains the data boundary.
- All application tables in `public` have RLS enabled; review policies for each operation and tenant boundary.
- Payment status must be written only by a trusted, signature-verified payment webhook. No browser payment mutation is implemented.
- Assessment answer keys must not be exposed to learner clients; implement server-side grading before high-stakes examinations.
- Organization tenant administration and platform-admin workflows require explicit audited policies before enabling privileged writes.
- Enable leaked-password protection in Supabase Auth settings and review database advisors before production launch.
