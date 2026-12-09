import { loadEnvConfig } from "@next/env";
import {
  assertProductionVerification,
  ProductionMigrationSafetyError,
} from "../src/db/production-migration-safety";
import { runProductionPreflight } from "./db-production-database";

async function main() {
  loadEnvConfig(process.cwd());
  const result = await runProductionPreflight();
  assertProductionVerification({
    status: result.status,
    pendingMigrations: result.pendingMigrations,
  });
  console.log(`Production project reference verified: ${result.target.projectRef}`);
  console.log(`Migration ledger, schema definitions, and access controls verified in database ${result.databaseName}.`);
  console.log("Verification was read-only.");
}

main().catch((error: unknown) => {
  const reason =
    error instanceof ProductionMigrationSafetyError
      ? error.message
      : "Production read-only database check failed; sensitive details were suppressed.";
  console.error(`Production verification failed: ${reason}`);
  process.exitCode = 1;
});
