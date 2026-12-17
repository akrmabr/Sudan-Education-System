# Architecture

The application is a Next.js App Router modular monolith backed by Supabase Auth and PostgreSQL. Core domains include identity, organizations, catalog, learning delivery, assessment, credentials, commerce and notifications.

The live database includes profiles, role assignments, organizations and memberships, categories, courses, sections, lessons, enrollments, lesson progress, assessments, questions/options, attempts, certificates, reviews, learning paths, notifications and transactions.

The generated TypeScript contract in `src/types/database.ts` reflects the linked live database. Regenerate it after schema changes.

Not yet implemented: payment gateway adapters and signed webhooks, live classrooms, video transcoding/CDN, email delivery, instructor payouts, full moderation and analytics warehouse.
