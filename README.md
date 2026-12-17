# Sudan Education System

A bilingual, Sudan-focused learning platform connecting academic education, vocational training, professional skills, instructors, institutions, and learners.

## Product scope
- Learner, instructor, organization, and platform-administration workspaces.
- Course catalog, structured lessons, enrollment, progress, assessments, certificates, and learning paths.
- Arabic and English interface foundations, responsive web and installable PWA.
- Freemium and paid learning foundations; payment settlement remains provider-integrated work.
- Supabase Auth, PostgreSQL, and Row Level Security.

## Stack
Next.js App Router, TypeScript, Tailwind CSS, Supabase, PostgreSQL.

## Local development
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local` and fill the Supabase URL and publishable key.
3. Run `npm install`, then `npm run dev`.

## Database
The initial schema is applied to the linked Supabase project and mirrored under `supabase/migrations`. Review `docs/architecture.md` and `docs/security.md` before production use.

## Status
Foundation milestone. This repository does not claim production readiness: payments, live streaming, video delivery, email delivery, moderation workflows, and end-to-end tests require provider configuration and further implementation.
