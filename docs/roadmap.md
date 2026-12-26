# Delivery Roadmap

## Platform foundation
- [x] New Supabase project connected: `noxsaxcpbbfzsgqoaush`.
- [x] Reproducible baseline schema and ordered migration files aligned with the applied database history.
- [x] 23 application tables created with RLS enabled on every table.
- [x] Generated TypeScript database contract refreshed from the new project.
- [x] Arabic landing page, learner sign-up/login, learner dashboard and published course catalog.
- [x] Supabase SSR clients and session-refresh middleware.
- [x] Vercel Supabase URL and publishable key configured for production, preview and development.
- [ ] Browser-level smoke tests and deeper authorization integration tests. Current CI runs TypeScript checks and a production build.

## Core learning
- [x] Course and section authoring, lesson authoring/viewer, free enrollment and learner progress flows are implemented.
- [x] Server-side assessment publishing and grading; learner answer keys are restricted by enrollment and column grants.
- [x] Course completion checks, certificate issuance and public verification RPC.
- [ ] End-to-end test the full learner/instructor journey with real test accounts and sample courses.

## Institutions and commerce
- [x] Organization onboarding, membership roles, invitations, scoped instructor access and invitation management RPCs.
- [x] Manual course-payment requests and instructor/platform-admin review workflow.
- [x] Live-session scheduling records and enrollment-scoped visibility.
- [ ] Configure Resend secrets and verify invitation email delivery end to end.
- [ ] Payment gateway adapters, signed webhooks, subscriptions, refunds, invoices and instructor settlements.

## Production readiness
- [ ] Live classroom provider and video delivery/transcoding/CDN.
- [ ] Moderation and analytics warehouse.
- [ ] Accessibility and localization QA.
- [ ] Automated backups, restore drills, monitoring and incident response.
- [ ] Enable leaked-password protection in Supabase Auth and review the remaining database advisor warnings before production launch.
