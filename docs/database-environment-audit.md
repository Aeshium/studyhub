# Database Environment & Migration Safety Audit

## 1. Scope and verification limits

This report includes the initial source audit and a follow-up Development-only migration performed after the user confirmed the Vercel variable scopes and authorized the Development migration. The follow-up verified the local Development endpoint against the configured Production endpoint without printing either URL, confirmed that Development had no public tables or migration ledger, created and verified a pre-migration backup, applied the repository migration chain, and checked the resulting schema. No Production database operation was performed.

Vercel Environment Variable values/scopes and Production's live migration state are not directly accessible here. The reported Vercel mapping is based on the user's supplied screenshots; remote settings were not independently queried.

## 2. Current database architecture

- Runtime database access is centralized through the single PostgreSQL `Pool` in [`src/db/index.ts`](../src/db/index.ts). Repository search found no other `new Pool()` or independent Drizzle client in application or seed code.
- [`src/db/environment.ts`](../src/db/environment.ts) explicitly selects `DATABASE_URL` only for Vercel Production, and selects `DATABASE_URL_DEVELOPMENT` for local runtime, Vercel Preview, and Vercel Development. Unknown Vercel environments fail closed. There is no fallback between variables, and `NODE_ENV` does not choose the target.
- [`drizzle.config.ts`](../drizzle.config.ts) and the seed scripts load [`src/db/load-development-environment.ts`](../src/db/load-development-environment.ts), which loads Next.js environment files and requires the Development URL.
- [`src/db/seed.ts`](../src/db/seed.ts), [`src/db/seed-subject-banks.ts`](../src/db/seed-subject-banks.ts), and [`src/db/seed-law-course.ts`](../src/db/seed-law-course.ts) use this guarded loader before importing the shared client.
- Local `.env` and `.env.local` contain both variable names. Their values were not printed. Vercel's remote variables were not inspected.

## 3. Environment routing: current behavior vs. target

| Environment | Current code selection | Required target | Result |
| --- | --- | --- | --- |
| Local VS Code, normal local environment (`VERCEL` unset) | `DATABASE_URL_DEVELOPMENT` | `DATABASE_URL_DEVELOPMENT` | Correct; missing Development URL fails closed. |
| Local Vercel CLI (`VERCEL=1`, `VERCEL_ENV=development`) | `DATABASE_URL_DEVELOPMENT` | `DATABASE_URL_DEVELOPMENT` | Correct. |
| Vercel Preview (`VERCEL=1`, `VERCEL_ENV=preview`) | `DATABASE_URL_DEVELOPMENT` | `DATABASE_URL_DEVELOPMENT` | Correct in current code. |
| Vercel Production (`VERCEL=1`, `VERCEL_ENV=production`) | `DATABASE_URL` | `DATABASE_URL` | Correct in current code; the remote value was not independently inspected. |
| Vercel with missing/unknown `VERCEL_ENV` | Fail closed | Fail closed | Correct in current code. |

### Recommended selector

The selector in [`src/db/environment.ts`](../src/db/environment.ts) now uses explicit platform and environment checks. It does not infer the database from `NODE_ENV`.

```text
if VERCEL is not "1":
    require DATABASE_URL_DEVELOPMENT
else:
    if VERCEL_ENV == "production":
        require DATABASE_URL
    if VERCEL_ENV == "preview" or VERCEL_ENV == "development":
        require DATABASE_URL_DEVELOPMENT
    otherwise:
        fail closed with an unrecognized Vercel environment error
```

Each branch requires only its selected variable. An empty or missing selected value throws an error naming the variable, without printing its value or trying the other URL. This preserves the two existing Supabase projects; no third project is needed.

Keep migration/seed safety separate from runtime routing. The application may use Development on Preview, while Drizzle and seed commands should remain blocked in deployed Vercel environments. They should never select `DATABASE_URL`.

## 4. Migration chain and online-exam schema

The repository contains 19 ordered migration files, indexed 0000 through 0018, and the Drizzle journal lists all 19. The journal describes repository migration history; it does **not** prove which migrations are applied to either database.

The online-exam migration is [`drizzle/0018_shallow_wolverine.sql`](../drizzle/0018_shallow_wolverine.sql). It:

- Creates `assignment_submission_events` with `submission_id`, `event_type`, and `recorded_at`; adds a cascading foreign key to `assignment_submissions`, an event-type check constraint, and a `(submission_id, recorded_at)` index.
- Adds `assignments.assessment_type` (`practice` by default, non-null), `assignments.opens_at` (nullable), and `assignments.results_published_at` (nullable).
- Adds a check restricting `assessment_type` to `practice` or `exam`, plus an index over course, assessment type, and publication status.
- Does not add new submission-answer columns. Exams reuse existing assignment/submission data.

The schema in [`src/db/schema.ts`](../src/db/schema.ts) declares the same fields, table, index, foreign key, and checks as migration 0018. Existing assignment rows receive the `practice` default; the two timestamps remain nullable. The code nevertheless queries these columns, so it will fail at runtime against a database where the migration has not been applied.

### APIs that depend on the 0018 schema

- Assignment listing and result visibility: [`src/app/api/assignments/route.ts`](../src/app/api/assignments/route.ts)
- Assignment detail and answer visibility: [`src/app/api/assignments/[id]/route.ts`](../src/app/api/assignments/%5Bid%5D/route.ts)
- Starting/resuming exam attempts: [`src/app/api/assignments/[id]/start/route.ts`](../src/app/api/assignments/%5Bid%5D/start/route.ts)
- Saving/submitting answers: [`src/app/api/assignments/[id]/submissions/route.ts`](../src/app/api/assignments/%5Bid%5D/submissions/route.ts)
- Student exam activity events: [`src/app/api/assignments/[id]/events/route.ts`](../src/app/api/assignments/%5Bid%5D/events/route.ts)
- Teacher assignment creation/editing: [`src/app/api/teacher/courses/route.ts`](../src/app/api/teacher/courses/route.ts)
- Teacher grading/results: [`src/app/api/teacher/submissions/route.ts`](../src/app/api/teacher/submissions/route.ts) and [`src/app/api/teacher/assignments/[id]/publish-results/route.ts`](../src/app/api/teacher/assignments/%5Bid%5D/publish-results/route.ts)
- Teacher review of activity events: [`src/app/api/teacher/submissions/[id]/events/route.ts`](../src/app/api/teacher/submissions/%5Bid%5D/events/route.ts)

The feature also relies on earlier migrations: `0008` creates assignments/submissions; `0010` creates course enrollments; `0011` adds timed-assignment and answer-progress fields; `0013` adds question types and accepted answers and includes a data backfill; `0014` changes a question-type default. Migration 0018 is not a substitute for any missing prerequisite migration.

## 5. Migrations applied to Development

Before migration, a read-only query found no `__drizzle_migrations` table in any schema and no base tables in `public`. Therefore all 19 repository migrations (`0000` through `0018`) were pending on the verified Development target. After backup and SQL review, `npm run db:migrate:development` completed successfully. A post-migration read-only check confirmed 19 ledger entries, 20 public base tables, the three expected exam columns, and `assignment_submission_events`.

The following migrations were applied to Development in order:

1. [`0000_furry_naoko.sql`](../drizzle/0000_furry_naoko.sql)
2. [`0001_closed_the_leader.sql`](../drizzle/0001_closed_the_leader.sql)
3. [`0002_violet_annihilus.sql`](../drizzle/0002_violet_annihilus.sql)
4. [`0003_petite_blackheart.sql`](../drizzle/0003_petite_blackheart.sql)
5. [`0004_sudden_starbolt.sql`](../drizzle/0004_sudden_starbolt.sql)
6. [`0005_clever_wrecker.sql`](../drizzle/0005_clever_wrecker.sql)
7. [`0006_noisy_pet_avengers.sql`](../drizzle/0006_noisy_pet_avengers.sql)
8. [`0007_crazy_colossus.sql`](../drizzle/0007_crazy_colossus.sql)
9. [`0008_useful_zaladane.sql`](../drizzle/0008_useful_zaladane.sql)
10. [`0009_pink_shard.sql`](../drizzle/0009_pink_shard.sql)
11. [`0010_cute_kinsey_walden.sql`](../drizzle/0010_cute_kinsey_walden.sql)
12. [`0011_lovely_wild_child.sql`](../drizzle/0011_lovely_wild_child.sql)
13. [`0012_eager_norman_osborn.sql`](../drizzle/0012_eager_norman_osborn.sql)
14. [`0013_outstanding_goliath.sql`](../drizzle/0013_outstanding_goliath.sql)
15. [`0014_steep_mole_man.sql`](../drizzle/0014_steep_mole_man.sql)
16. [`0015_wakeful_warbird.sql`](../drizzle/0015_wakeful_warbird.sql)
17. [`0016_amusing_reavers.sql`](../drizzle/0016_amusing_reavers.sql)
18. [`0017_orange_lockheed.sql`](../drizzle/0017_orange_lockheed.sql)
19. [`0018_shallow_wolverine.sql`](../drizzle/0018_shallow_wolverine.sql)

Pre-migration backup was created at `%LOCALAPPDATA%\StudyHub\backups\studyhub-development-2026-12-07T16-28-00-731Z.dump` (345,052 bytes). `pg_restore --list` successfully read the archive; it contained 428 archive entries. The backup is outside the repository and was not registered or committed.

### Development topic data imported on 2026-12-09

After confirming the local Development endpoint differed from the configured Production endpoint, a second backup was created before importing content: `%LOCALAPPDATA%\StudyHub\backups\studyhub-development-topics-2026-12-09T09-33-02-919Z.dump` (721,781 bytes). `pg_restore --list` successfully validated the archive.

- `npm run db:seed` added 600 Tin học multiple-choice questions across 6 topics.
- `npm run db:seed:subjects` added 220 Chính Trị/Tiếng Anh multiple-choice questions across 7 topics (100 Chính Trị and 120 Tiếng Anh).
- Read-only verification confirmed 13 topics and 820 questions in Development. `/api/topics` returned all 13 topics with 820 total questions. No Pháp Luật multiple-choice topic exists yet, as expected.
- The existing Pháp Luật course had no outline lesson and its existing essay assignment already had a submission. The seed script added the missing outline lesson and deliberately left the submitted assignment/questions unchanged. After the user approved a separate assignment, the script created a second Pháp Luật essay assignment with the 10 source prompts. The original assignment still has its one pre-existing prompt and submission; it was not altered. Rerunning the seed verified idempotence (no duplicate lesson, assignment, or prompts).
- No migration or database write was run against Production.

## 6. Migrations to apply to Production

Production was not connected to or queried. Its pending migration set remains **unverified**. Do not infer Production's state from Development. Inspect its own migration ledger and apply only its pending migrations after a separate backup and explicit approval. No Production migration was run.

## 7. Safety findings and remaining risks

### Confirmed from source

- There is one shared runtime PostgreSQL pool; API modules use the shared database module.
- Local execution without Vercel markers uses `DATABASE_URL_DEVELOPMENT`; missing Development URL fails without falling back.
- Production-marked Vercel execution uses only `DATABASE_URL`; missing Production URL fails.
- Drizzle and seed scripts use the Development-only loader. In deployed Preview/Production contexts, the current guard rejects those commands rather than targeting Production.
- `.env` and `.env.local` are ignored and are not tracked. This audit did not print their values.

### Not verified or unsafe

- The code routes Vercel Preview to `DATABASE_URL_DEVELOPMENT` and Production to `DATABASE_URL`; the user-provided screenshots showed the same variable scopes. Remote values were not independently verified.
- Development endpoint validation confirmed a Supabase host and a connection identity distinct from the locally configured Production URL. Development had zero public base tables and no migration ledger before the migration.
- Production's migration state and live schema remain unverified.
- Unauthenticated HTTP requests returned the expected `403` responses for `/api/teacher/courses` and `/api/teacher/submissions`. A temporary Development teacher/session was then used: direct invocation of both API route handlers returned `200` with empty arrays, exercising their database queries. The test cleaned up the temporary user/session and asserted their removal.
- Sending that valid Development session as a cookie to the already-running local Next.js server still returned `403`. Therefore the authenticated HTTP/session path is **not fully verified**; the discrepancy between the live server and direct route-handler test needs investigation before treating the endpoint smoke test as complete.
- A database connection string containing credential material appeared in the user-provided IDE selection. The user reported rotating that credential and updating the local Development setting; this was not independently verified. No value is reproduced here.

## 8. Safe rollout and manual actions

1. **Supabase Production:** Independently inspect its schema and Drizzle migration ledger, then take a backup and request approval before any Production migration. Development's state is not evidence of Production's state.
2. **Local:** Keep `.env.local` ignored and set `DATABASE_URL_DEVELOPMENT` to the Development project. Confirm the selected target without printing the URL before running a migration.
3. **Vercel:** Scope `DATABASE_URL` to Production. Scope `DATABASE_URL_DEVELOPMENT` to Preview. Do not expose Production credentials to Preview. Confirm the setting names/scopes in the Vercel dashboard; this audit did not access them.
4. **Development migration:** The currently pending repository migrations have been applied and verified on Development. Do not rerun `db:push` or seed commands as a substitute for reviewed migrations.
5. **Preview validation:** The source selector now routes Preview to Development. After deployment, verify the Preview configuration and selected project before allowing test data writes; remote settings were not independently inspected.
6. **Production migration:** The current Drizzle config is intentionally Development-only; there is no separate approved Production migration workflow in this repository. Before a Production migration, establish a separate protected, approval-gated procedure that explicitly targets `DATABASE_URL` and cannot be invoked by Preview or ordinary local scripts.
7. **Production deployment:** Apply approved pending Production migrations before deploying code that requires them; verify the migration ledger and smoke-test only after the migration is complete.
8. **Credential rotation:** Rotate the exposed database password, then update the corresponding local and Vercel secret settings without pasting credentials into chat or documentation.

The schema migration and topic-data imports were applied only to Development. No Production database or Vercel setting was changed.
