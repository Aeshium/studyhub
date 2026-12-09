# Database connection setup

## Connection rules

The application and all database scripts use one explicit target-selection rule:

| Context | Variable used | If it is missing |
| --- | --- | --- |
| Local Next.js runtime (`VERCEL` is not `1`, or `VERCEL_ENV=development`) | `DATABASE_URL_DEVELOPMENT` | Startup fails; `DATABASE_URL` is never used as a fallback. |
| Vercel Preview (`VERCEL=1`, `VERCEL_ENV=preview`) | `DATABASE_URL_DEVELOPMENT` | Startup/build fails with a message naming the missing variable. |
| Vercel Production (`VERCEL=1`, `VERCEL_ENV=production`) | `DATABASE_URL` | Startup/build fails with a message naming the missing variable. |
| Drizzle commands and seed scripts | `DATABASE_URL_DEVELOPMENT` only | The command fails in a deployed Vercel environment. |

This uses Vercel's deployment markers, not `NODE_ENV` alone. A local production-mode build still selects the development URL, including local Vercel CLI development. A deployed Vercel Production build selects `DATABASE_URL`; Preview selects `DATABASE_URL_DEVELOPMENT`.

Next.js loads root `.env*` files itself. Drizzle and seed scripts use Next's `@next/env` loader, so `.env.local` and the other Next.js environment files follow the same precedence outside tests. Keep `.env` and `.env.local` in the repository root.

## Files changed

- `src/db/environment.ts` centralizes runtime and development-only selection and fail-closed errors.
- `src/db/index.ts` creates the shared PostgreSQL pool from the selected URL. Application modules continue to use this single client.
- `src/db/load-development-environment.ts` loads Next.js environment files and requires the development target before database scripts continue.
- `drizzle.config.ts` uses that development-only target. It cannot run Drizzle operations against `DATABASE_URL`.
- `src/db/seed.ts`, `src/db/seed-subject-banks.ts`, and `src/db/seed-law-course.ts` load and validate the same development-only target before importing the database client.
- `package.json` makes the Drizzle config explicit and adds `db:migrate:development`; the existing `db:migrate` command delegates to it.
- `package.json` and `package-lock.json` declare the already-installed Next.js `@next/env` loader directly at the matching `16.5.0` version.
- `.env.example` documents the separate local development variable.

This database setup change did not alter schema, migration files, API, or authentication behavior. A later authorized operation applied migrations to Development only; see [`database-environment-audit.md`](./database-environment-audit.md) for the current migration and backup status.

## Local development

Set `DATABASE_URL_DEVELOPMENT` to the Development Supabase connection string in `.env.local` (or `.env`). Do not copy a production connection string into this variable.

```powershell
npm run dev
```

The local application ignores `DATABASE_URL`, even if that variable is also present. If `DATABASE_URL_DEVELOPMENT` is absent, the application fails closed with a clear error.

## Development migrations and seed commands

Before running a database-writing command, confirm that `DATABASE_URL_DEVELOPMENT` points to the Development project. Then run the requested command explicitly:

```powershell
npm run db:migrate:development
```

`npm run db:migrate` remains available as an alias. Both commands are development-only and refuse to run in a deployed Vercel environment. Local Vercel CLI development uses `DATABASE_URL_DEVELOPMENT`. The seed commands have the same protection. No seed command was run; the authorized Development migration is documented in [`database-environment-audit.md`](./database-environment-audit.md).

## Vercel Preview and Production

Vercel Preview uses `DATABASE_URL_DEVELOPMENT`; Vercel Production uses the existing `DATABASE_URL`. The runtime recognizes Vercel through `VERCEL=1` and `VERCEL_ENV`, and fails closed for an unknown Vercel environment. No Vercel environment variables were changed by this work.

## Secret and history checks

- `.gitignore` ignores `.env*` and explicitly permits only `.env.example`.
- The current `.env` and `.env.local` are ignored and are not tracked.
- Reachable Git history contains no committed `.env`, `.env.local`, or `.env.production` files. URI-like entries found in history were confined to `.env.example`; the inspected example URLs use loopback placeholders, not remote credential-bearing endpoints.
- The configured `DATABASE_URL` and `DATABASE_URL_DEVELOPMENT` values resolve to different connection identities in the inspected local environment. Values and endpoint identifiers were not printed or added to this document.

The configuration checks do not independently prove Vercel settings or Production schema state. The Development connection was separately verified and its migration state is recorded in [`database-environment-audit.md`](./database-environment-audit.md).

## Verification

- `npm run test`: passed, 49 tests across 15 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed with 0 errors and 3 existing warnings in `portal-logout-button.tsx`, `site-access-gate.tsx`, and `site-navbar.tsx`.
- `npm run build`: passed with `VERCEL=1`, `DATABASE_URL_DEVELOPMENT` empty, and a non-routable placeholder `DATABASE_URL`; this confirms the Vercel build path does not require the development variable. This build verification is separate from the later authorized Development migration.
- Direct config checks confirmed Drizzle resolves the local `.env.local` development URL and refuses to load its development config on Vercel.
- Unit tests cover local development selection, missing-variable fail-closed behavior, Vercel production selection without the development variable, and protection of development database commands.
- Development was verified as a Supabase target distinct from the configured Production endpoint. All 19 repository migrations were applied to Development after a verified backup; no Production migration was run.
