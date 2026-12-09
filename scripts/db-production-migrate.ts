import { loadEnvConfig } from "@next/env";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { NodePgSession } from "drizzle-orm/node-postgres/session";
import { PgDialect } from "drizzle-orm/pg-core";
import { Client } from "pg";
import { getProductionDrizzleConfig } from "../drizzle.production.config";
import {
  assertConnectedDatabaseIdentity,
  assertMigrationLedgerUnchanged,
  assertPreflightUnchanged,
  isProductionConfirmationCorrect,
  type MigrationLedgerEntry,
  ProductionMigrationSafetyError,
  selectApprovedMigrations,
} from "../src/db/production-migration-safety";
import { runProductionPreflight } from "./db-production-database";

function askForConfirmation(): Promise<string> {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new ProductionMigrationSafetyError(
      "Production migration requires an interactive terminal.",
    );
  }
  const terminal = createInterface({ input: stdin, output: stdout });
  return terminal.question('Type "MIGRATE STUDYHUB PRODUCTION" to continue: ').finally(() => {
    terminal.close();
  });
}

async function invokeDrizzleProductionMigrator(
  target: ReturnType<typeof getProductionDrizzleConfig>["target"],
  migrationsFolder: string,
  manifest: Awaited<ReturnType<typeof runProductionPreflight>>["manifest"],
  pendingMigrations: string[],
  expectedLedger: MigrationLedgerEntry[],
) {
  const loadedMigrations = readMigrationFiles({ migrationsFolder });
  const approvedMigrations = selectApprovedMigrations(
    manifest,
    pendingMigrations,
    loadedMigrations,
  );
  const client = new Client({
    connectionString: target.url,
    connectionTimeoutMillis: 10_000,
  });
  let connected = false;
  try {
    await client.connect();
    connected = true;
    const identity = await client.query<{
      database_name: string;
      current_schema: string | null;
    }>("SELECT current_database() AS database_name, current_schema() AS current_schema");
    assertConnectedDatabaseIdentity(target, {
      databaseName: identity.rows[0]?.database_name,
      currentSchema: identity.rows[0]?.current_schema,
    });
    const ledger = await client.query<MigrationLedgerEntry>(
      "SELECT id, hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at, id",
    );
    assertMigrationLedgerUnchanged(expectedLedger, ledger.rows);

    const dialect = new PgDialect();
    const session = new NodePgSession<Record<string, never>, Record<string, never>>(
      client,
      dialect,
      undefined,
    );
    try {
      await dialect.migrate(approvedMigrations, session, {
        migrationsFolder,
      });
    } catch {
      throw new ProductionMigrationSafetyError(
        "Drizzle migration failed and its transaction was rolled back; sensitive details were suppressed.",
      );
    }
  } finally {
    if (connected) await client.end();
  }
}

async function main() {
  loadEnvConfig(process.cwd());
  const initialConfig = getProductionDrizzleConfig(process.env);
  const initial = await runProductionPreflight();
  if (initial.status !== "pending" || initial.pendingMigrations.length === 0) {
    throw new ProductionMigrationSafetyError(
      "Approved Production migrations are not pending; refusing to invoke Drizzle.",
    );
  }

  console.log(`Verified Production project reference: ${initialConfig.target.projectRef}`);
  console.log(`Verified database: ${initial.databaseName}`);
  console.log(`Preflight confirms pending migrations: ${initial.pendingMigrations.join(", ")}.`);
  if (!isProductionConfirmationCorrect(await askForConfirmation())) {
    throw new ProductionMigrationSafetyError(
      "Confirmation phrase did not match; no migration was run.",
    );
  }

  const finalCheck = await runProductionPreflight();
  const finalConfig = getProductionDrizzleConfig(process.env);
  assertPreflightUnchanged(
    { ...initial, target: initialConfig.target },
    finalCheck,
  );
  if (finalConfig.target.url !== initialConfig.target.url) {
    throw new ProductionMigrationSafetyError(
      "Production configuration changed after confirmation; refusing to invoke Drizzle.",
    );
  }

  await invokeDrizzleProductionMigrator(
    finalConfig.target,
    finalConfig.migrationsFolder,
    finalCheck.manifest,
    finalCheck.pendingMigrations,
    finalCheck.ledger,
  );
}

main().catch((error: unknown) => {
  const message =
    error instanceof ProductionMigrationSafetyError
      ? error.message
      : "Production migration stopped. Sensitive connection details were suppressed.";
  console.error(message);
  process.exitCode = 1;
});
