import { Pool, type PoolClient } from "pg";
import {
  assessProductionMigrationState,
  assertConnectedDatabaseIdentity,
  ProductionMigrationSafetyError,
  readMigrationManifest,
  resolveProductionTarget,
  type MigrationLedgerEntry,
  type MigrationManifest,
  type ProductionTarget,
  type SchemaInventory,
} from "../src/db/production-migration-safety";

export interface ProductionPreflightResult {
  target: ProductionTarget;
  manifest: MigrationManifest;
  status: "pending" | "applied";
  pendingMigrations: string[];
  databaseName: string;
  ledger: MigrationLedgerEntry[];
}

interface ProductionDatabaseState {
  databaseName: string | undefined;
  currentSchema: string | null | undefined;
  ledger: MigrationLedgerEntry[];
  schema: SchemaInventory;
}

type ProductionStateReader = (url: string) => Promise<ProductionDatabaseState>;

async function readProductionDatabaseState(url: string): Promise<ProductionDatabaseState> {
  const pool = new Pool({
    connectionString: url,
    max: 1,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
  });
  let client: PoolClient | undefined;

  try {
    client = await pool.connect();
    await client.query("BEGIN READ ONLY");
    const identity = await client.query<{
      database_name: string;
      current_schema: string | null;
    }>("SELECT current_database() AS database_name, current_schema() AS current_schema");
    const ledgerTable = await client.query<{ exists: boolean }>(
      "SELECT to_regclass('drizzle.__drizzle_migrations') IS NOT NULL AS exists",
    );
    if (!ledgerTable.rows[0]?.exists) {
      throw new ProductionMigrationSafetyError("Drizzle migration ledger is missing.");
    }

    const ledgerResult = await client.query<MigrationLedgerEntry>(
      "SELECT id, hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at, id",
    );
    const columnResult = await client.query<{
      name: string;
      type: string;
      is_nullable: string;
      column_default: string | null;
    }>(`
      SELECT table_name || '.' || column_name AS name,
        udt_name AS type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND (
          (table_name, column_name) IN (
            ('assignments', 'subject_id'),
            ('assignments', 'skill_id'),
            ('assignments', 'assessment_type'),
            ('assignments', 'opens_at'),
            ('assignments', 'results_published_at'),
            ('topics', 'subject_id'),
            ('questions', 'source_key'),
            ('assignment_submission_events', 'id'),
            ('assignment_submission_events', 'submission_id'),
            ('assignment_submission_events', 'event_type'),
            ('assignment_submission_events', 'recorded_at')
          )
        )
    `);
    const tableResult = await client.query<{ name: string }>(`
      SELECT tablename AS name
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename = 'assignment_submission_events'
    `);
    const indexResult = await client.query<{ name: string; definition: string }>(`
      SELECT indexname AS name, indexdef AS definition
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND indexname IN (
          'questions_source_key_unique',
          'assignment_submission_events_submission_time_idx',
          'assignments_course_assessment_idx'
        )
    `);
    const constraintResult = await client.query<{
      name: string;
      type: string;
      definition: string;
      validated: boolean;
      referenced_table: string | null;
      delete_action: string | null;
    }>(`
      SELECT c.conname AS name, c.contype AS type,
        pg_get_constraintdef(c.oid) AS definition,
        c.convalidated AS validated,
        CASE WHEN c.contype = 'f' THEN referenced_ns.nspname || '.' || referenced.relname END AS referenced_table,
        CASE c.confdeltype
          WHEN 'a' THEN 'NO ACTION'
          WHEN 'r' THEN 'RESTRICT'
          WHEN 'c' THEN 'CASCADE'
          WHEN 'n' THEN 'SET NULL'
          WHEN 'd' THEN 'SET DEFAULT'
        END AS delete_action
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
      LEFT JOIN pg_class referenced ON referenced.oid = c.confrelid
      LEFT JOIN pg_namespace referenced_ns ON referenced_ns.oid = referenced.relnamespace
      WHERE n.nspname = 'public'
        AND conname IN (
          'assignment_submission_events_pkey',
          'assignment_submission_events_type_check',
          'assignments_assessment_type_check'
        )
        OR (
          n.nspname = 'public'
          AND t.relname = 'assignment_submission_events'
          AND c.contype = 'f'
        )
    `);
    const securityResult = await client.query<{
      row_security_enabled: boolean;
      row_security_forced: boolean;
    }>(`
      SELECT c.relrowsecurity AS row_security_enabled,
        c.relforcerowsecurity AS row_security_forced
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relname = 'assignment_submission_events'
        AND c.relkind = 'r'
    `);
    const policyResult = await client.query<{
      name: string;
      roles: string[];
      command: string;
      using_expression: string | null;
      check_expression: string | null;
    }>(`
      SELECT policyname AS name, roles::text[] AS roles, cmd AS command,
        qual AS using_expression, with_check AS check_expression
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = 'assignment_submission_events'
    `);
    const privilegeResult = await client.query<{
      object_name: string;
      grantee: string;
      privilege: string;
    }>(`
      WITH objects AS (
        SELECT c.oid AS object_oid, c.relname AS object_name,
          c.relkind, c.relacl AS acl
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND c.relname IN (
            'assignment_submission_events',
            'assignment_submission_events_id_seq'
          )
          AND c.relkind IN ('r', 'S')
      ),
      direct_privileges AS (
        SELECT objects.object_name,
          COALESCE(roles.rolname, 'PUBLIC') AS grantee,
          expanded.privilege_type AS privilege
        FROM objects
        CROSS JOIN LATERAL aclexplode(COALESCE(objects.acl, '{}'::aclitem[])) expanded
        LEFT JOIN pg_roles roles ON roles.oid = expanded.grantee
      ),
      effective_privileges AS (
        SELECT objects.object_name, principals.grantee, privileges.privilege
        FROM objects
        CROSS JOIN (VALUES ('anon'), ('authenticated'), ('service_role')) principals(grantee)
        CROSS JOIN LATERAL unnest(
          CASE WHEN objects.relkind = 'S'
            THEN ARRAY['USAGE', 'SELECT', 'UPDATE']::text[]
            ELSE ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
              'REFERENCES', 'TRIGGER']::text[]
          END
        ) privileges(privilege)
        WHERE CASE WHEN objects.relkind = 'S'
          THEN has_sequence_privilege(principals.grantee, objects.object_oid, privileges.privilege)
          ELSE has_table_privilege(principals.grantee, objects.object_oid, privileges.privilege)
        END
      )
      SELECT object_name, grantee, privilege FROM direct_privileges
      UNION
      SELECT object_name, grantee, privilege FROM effective_privileges
    `);

    const inventory: SchemaInventory = {
      columns: columnResult.rows.map((column) => ({
        name: column.name,
        type: column.type,
        nullable: column.is_nullable === "YES",
        defaultExpression: column.column_default,
      })),
      tables: tableResult.rows.map((table) => table.name),
      indexes: indexResult.rows.map((index) => ({
        name: index.name,
        definition: index.definition,
      })),
      constraints: constraintResult.rows.map((constraint) => ({
        name: constraint.name,
        type: constraint.type,
        definition: constraint.definition,
        validated: constraint.validated,
        referencedTable: constraint.referenced_table,
        deleteAction: constraint.delete_action,
      })),
      eventSecurity: securityResult.rows[0]
        ? {
            rowSecurityEnabled: securityResult.rows[0].row_security_enabled,
            rowSecurityForced: securityResult.rows[0].row_security_forced,
            policies: policyResult.rows.map((policy) => ({
              name: policy.name,
              roles: policy.roles,
              command: policy.command,
              using: policy.using_expression,
              check: policy.check_expression,
            })),
            privileges: privilegeResult.rows.map((privilege) => ({
              objectName: privilege.object_name,
              grantee: privilege.grantee,
              privilege: privilege.privilege,
            })),
          }
        : null,
    };

    await client.query("COMMIT");
    return {
      databaseName: identity.rows[0]?.database_name,
      currentSchema: identity.rows[0]?.current_schema,
      ledger: ledgerResult.rows,
      schema: inventory,
    };
  } catch (error) {
    if (client) await client.query("ROLLBACK").catch(() => undefined);
    if (error instanceof ProductionMigrationSafetyError) throw error;
    throw new ProductionMigrationSafetyError(
      "Production read-only database check failed; verify connectivity, permissions, and schema state.",
    );
  } finally {
    client?.release();
    await pool.end();
  }
}

export async function runProductionPreflight(
  env: Readonly<Record<string, string | undefined>> = process.env,
  root = process.cwd(),
  readState: ProductionStateReader = readProductionDatabaseState,
): Promise<ProductionPreflightResult> {
  const target = resolveProductionTarget(env);
  const manifest = readMigrationManifest(root);
  let snapshot: ProductionDatabaseState;
  try {
    snapshot = await readState(target.url);
  } catch (error) {
    if (error instanceof ProductionMigrationSafetyError) throw error;
    throw new ProductionMigrationSafetyError(
      "Production read-only database check failed; verify connectivity, permissions, and schema state.",
    );
  }

  if (typeof snapshot.databaseName !== "string") {
    throw new ProductionMigrationSafetyError(
      "Connected database identity could not be verified.",
    );
  }
  assertConnectedDatabaseIdentity(target, snapshot);

  const assessment = assessProductionMigrationState(manifest, snapshot.ledger, snapshot.schema);
  return {
    target,
    manifest,
    status: assessment.status,
    pendingMigrations: assessment.pendingMigrations,
    databaseName: snapshot.databaseName,
    ledger: snapshot.ledger,
  };
}
