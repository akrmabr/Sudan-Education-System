# Sudan Education System

A bilingual, Sudan-focused learning platform connecting academic education, vocational training, professional skills, instructors, institutions, and learners.

## Included foundation
- Next.js App Router, TypeScript, Tailwind CSS and Supabase SSR clients.
- Arabic landing page, learner sign-up/login, learner dashboard and published-course catalog.
- Generated TypeScript database types from the linked Supabase project.
- Existing Supabase relational schema covering identity, organizations, catalog, learning, assessment, certificates, paths, notifications and transactions.
- Row Level Security enabled on the application's public tables.
- CI workflow for TypeScript and production build checks.

## Local development
1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project.
4. Run `npm install`, then `npm run dev`.

## Database status
The linked Supabase project already contains the live schema and migrations. The foreign-key index migration is mirrored in `supabase/migrations`. The original baseline migration SQL still needs to be exported and checked into this repository before a clean database can be bootstrapped from source alone.

## Not production-complete
Payment provider integration, live classrooms, video delivery, instructor studio, institution administration, server-side exam grading, certificate issuance/verification, notifications delivery and full end-to-end testing remain future milestones. Do not treat this repository as production-ready yet.
