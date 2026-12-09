# Production Database Migration Workflow

Production migrations are separate from Development migrations and must be initiated manually by an authorized operator. They never run during application startup, build, deployment, or Vercel execution.

## Database targets

| Workflow | Connection |
| --- | --- |
| Local development / Vercel Preview | `DATABASE_URL_DEVELOPMENT` via `drizzle.config.ts` |
| Production migration | `DATABASE_URL` via the guarded `drizzle.production.config.ts` module |

The existing `db:migrate` alias remains mapped to `db:migrate:development`. Do not use it to migrate Production.

The Production workflow requires:

- `DATABASE_URL`: the Production PostgreSQL connection URL.
- `DATABASE_URL_DEVELOPMENT`: used only to reject a target that identifies the Development project; it is never used for the Production connection.
- `SUPABASE_PRODUCTION_PROJECT_REF`: the independently verified, non-secret 20-character Supabase project reference for Production.

Load these values from a local ignored environment file or a protected operator shell. Do not place connection URLs or credentials in source control, deployment build variables, command-line arguments, or documentation. The project reference is not a credential and must be verified out-of-band; the workflow intentionally does not invent a value.

## Identity protections

The preflight rejects:

- Vercel execution.
- Missing or malformed PostgreSQL URLs.
- Missing or malformed `SUPABASE_PRODUCTION_PROJECT_REF`.
- A Production URL whose Supabase project reference does not match the expected reference.
- A Development URL that cannot be identified as a separate Supabase project.
- Production and Development URLs that resolve to the same Supabase project or database endpoint.

Supabase direct connection hosts and Supabase pooler usernames are parsed for the project reference. The complete URL, username, password, and query parameters are never printed. The Production config uses `DATABASE_URL` as its connection and reads `DATABASE_URL_DEVELOPMENT` only for the separate-target check. It has no Drizzle Kit default config export, so direct `drizzle-kit migrate --config=drizzle.production.config.ts` cannot resolve a migration connection. Production migrations run only through the guarded ORM runner.

## Preflight

From the repository root, an operator may run the read-only preflight:

```powershell
npm run db:preflight:production
```

It validates the expected Production identity, opens a read-only transaction, checks the migration ledger and schema catalog, then completes the transaction. It does not create a missing ledger or make schema changes.

The preflight compares every ledger row against the migration journal and SQL hashes. Migrations `0000`–`0016` must match their current source hashes. The known `0017` hash drift is accepted only when its known Production ledger hash and timestamp match and its columns, defaults, nullability, and unique index definition match the expected schema. Other ledger drift is an abort condition.

The approved migration scope is pinned to `0018_shallow_wolverine.sql` and `0019_secure_submission_events.sql`, including their journal timestamps and SHA-256 hashes. The expected Production state has either both migrations pending or only `0019` pending if `0018` was previously applied. It aborts if an earlier migration is missing, the ledger contains unexpected entries, another migration appears in the journal, either SQL/hash changes, any `0018` schema effect is partial, or `0019` security objects exist without its ledger entry. No ledger rows are manually inserted or modified.

## Backup and execution

Before any Production migration:

1. Create a Supabase backup or PostgreSQL dump and verify that it can be restored.
2. Verify the Production project reference independently.
3. Run `npm run db:preflight:production`; resolve every error before proceeding.
4. Confirm a maintenance window with no concurrent migration/deployment activity.
5. Have an authorized operator run:

   ```powershell
   npm run db:migrate:production
   ```

6. Review the displayed Production project reference and database name. Enter exactly `MIGRATE STUDYHUB PRODUCTION` at the interactive prompt.

The wrapper repeats the read-only preflight after confirmation, resolves the Production target again, and aborts if the URL, pending set, or ledger changed. It rechecks the connected database identity and ledger on the same connection used for migration. It reads migrations with Drizzle ORM `0.45.2`, compares every loaded hash/timestamp with the preflight manifest, and passes only the approved pending migration objects to Drizzle's PostgreSQL dialect migrator. This avoids rereading an unvalidated migration set and removes the caller-settable CLI authorization marker. The dialect migrator records each SQL hash and journal timestamp in the same transaction as the migration SQL. Given the confirmed current ledger, this is expected to apply `0018` and `0019`.

The command is never part of `build`, deployment, or application startup. The Production config intentionally has no default export accepted by Drizzle Kit; do not bypass the wrapper or write migration SQL manually.

## Post-migration verification

Run this read-only check after the migration:

```powershell
npm run db:verify:production
```

It rechecks the expected project reference, ledger timestamps/hashes, column types/defaults/nullability, index definitions, check/FK definitions, row-level security policy, and table/sequence grants. It does not write to the database.
The verifier accounts for PostgreSQL's 63-byte identifier limit when checking the long foreign-key name generated by migration `0018`, and reads policy roles as a decoded text array.

## Data preservation, rollback, and recovery

Migration `0018` adds columns, a table, indexes, and constraints; it contains no explicit `UPDATE`, `DELETE`, or `DROP`. Existing assignments receive `assessment_type = 'practice'`; the new timestamps are nullable. The events table starts empty. Migration `0019` enables RLS, removes table/sequence privileges from `PUBLIC`, `anon`, and `authenticated`, and grants the server role the privileges required by the server policy. It does not alter application data.

The installed PostgreSQL dialect migrator issues `CREATE SCHEMA/TABLE IF NOT EXISTS` for its ledger before the migration transaction; preflight requires that ledger to already exist. It runs pending migration statements and ledger inserts inside a transaction. These migrations do not use `CREATE INDEX CONCURRENTLY`; PostgreSQL can roll the DDL and ledger writes back together on failure.

The migration has no automatic down migration. Adding an inverse migration or dropping objects is not part of this workflow. If application rollback is needed, prefer deploying a compatible application version while leaving the additive schema in place. Do not manually delete ledger rows or drop columns/tables. Restoring a backup is an incident-recovery decision: it may discard transactions committed after the backup and requires explicit authorization.

Index creation and table alterations can hold locks. Schedule the change during a low-traffic window and monitor database health. Do not run `db:push`, seed scripts, or any other schema/data command as a substitute.

## Common failures

- **Missing project reference:** stop and verify the non-secret Production project reference before retrying.
- **URL/project mismatch or same Development target:** do not override the guard; correct the local target configuration after independent verification.
- **Unexpected ledger/hash state:** stop. Do not rerun `0017` or edit the migration ledger. Investigate the discrepancy and prepare a reviewed reconciliation.
- **Partial `0018` schema without a matching ledger entry:** stop; do not rerun the migration automatically.
- **Migration `0018` already applied:** preflight may report only `0019` pending; verify the baseline and continue only after reviewing the displayed scope.
- **Migration `0019` access controls do not match:** stop; do not manually grant/revoke permissions or mark the migration applied.
- **Wrong or unavailable confirmation:** no migrator is invoked.
