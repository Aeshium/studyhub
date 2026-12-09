import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  assessProductionMigrationState,
  assertConnectedDatabaseIdentity,
  assertMigrationLedgerUnchanged,
  assertPreflightUnchanged,
  assertProductionVerification,
  isProductionConfirmationCorrect,
  productionMigrationScope,
  readMigrationManifest,
  resolveProductionTarget,
  selectApprovedMigrations,
  type ColumnDefinition,
  type ConstraintDefinition,
  type EventSecurityState,
  type IndexDefinition,
  type MigrationLedgerEntry,
  type SchemaInventory,
} from "../../src/db/production-migration-safety";
import { getProductionDrizzleConfig } from "../../drizzle.production.config";
import * as productionConfigModule from "../../drizzle.production.config";
import { runProductionPreflight } from "../../scripts/db-production-database";

const productionRef = "aaaaaaaaaaaaaaaaaaaa";
const developmentRef = "bbbbbbbbbbbbbbbbbbbb";
const productionUrl = `postgresql://postgres:local-only@db.${productionRef}.supabase.co:5432/postgres`;
const developmentUrl = `postgresql://postgres:local-only@db.${developmentRef}.supabase.co:5432/postgres`;
const validEnvironment = {
  DATABASE_URL: productionUrl,
  DATABASE_URL_DEVELOPMENT: developmentUrl,
  SUPABASE_PRODUCTION_PROJECT_REF: productionRef,
};
const manifest = readMigrationManifest();

function appliedHistoryBefore0018(): MigrationLedgerEntry[] {
  return manifest.entries
    .slice(0, productionMigrationScope.assessmentIndex)
    .map((entry) => ({
      id: entry.idx + 1,
      hash:
        entry.idx === productionMigrationScope.legacyIndex
          ? productionMigrationScope.legacyProductionHash
          : entry.hash,
      created_at: entry.when,
    }));
}

function column(
  name: string,
  type: string,
  nullable: boolean,
  defaultExpression: string | null,
): ColumnDefinition {
  return { name, type, nullable, defaultExpression };
}

function schemaBefore0018(): SchemaInventory {
  return {
    columns: [
      column("assignments.subject_id", "text", false, "'tin-hoc'::text"),
      column("assignments.skill_id", "text", false, "''::text"),
      column("topics.subject_id", "text", false, "'tin-hoc'::text"),
      column("questions.source_key", "text", true, null),
    ],
    tables: [],
    indexes: [
      {
        name: "questions_source_key_unique",
        definition:
          "CREATE UNIQUE INDEX questions_source_key_unique ON public.questions USING btree (source_key)",
      },
    ],
    constraints: [],
    eventSecurity: null,
  };
}

function schemaAfter0018(eventSecurity: EventSecurityState | null = {
  rowSecurityEnabled: false,
  rowSecurityForced: false,
  policies: [],
  privileges: [],
}): SchemaInventory {
  const checkConstraints: ConstraintDefinition[] = [
    {
      name: "assignment_submission_events_pkey",
      type: "p",
      definition: "PRIMARY KEY (id)",
      validated: true,
      referencedTable: null,
      deleteAction: null,
    },
    {
      name: "assignment_submission_events_type_check",
      type: "c",
      definition:
        "CHECK (event_type IN ('visibility_hidden', 'visibility_visible', 'window_blur', 'window_focus', 'fullscreen_enter', 'fullscreen_exit'))",
      validated: true,
      referencedTable: null,
      deleteAction: null,
    },
    {
      name: "assignments_assessment_type_check",
      type: "c",
      definition: "CHECK (assessment_type IN ('practice', 'exam'))",
      validated: true,
      referencedTable: null,
      deleteAction: null,
    },
    {
      name: "assignment_submission_events_submission_id_assignment_submissio",
      type: "f",
      definition:
        "FOREIGN KEY (submission_id) REFERENCES public.assignment_submissions(id) ON DELETE CASCADE",
      validated: true,
      referencedTable: "public.assignment_submissions",
      deleteAction: "CASCADE",
    },
  ];

  return {
    ...schemaBefore0018(),
    columns: [
      ...schemaBefore0018().columns,
      column("assignments.assessment_type", "text", false, "'practice'::text"),
      column("assignments.opens_at", "timestamptz", true, null),
      column("assignments.results_published_at", "timestamptz", true, null),
      column(
        "assignment_submission_events.id",
        "int4",
        false,
        "nextval('public.assignment_submission_events_id_seq'::regclass)",
      ),
      column("assignment_submission_events.submission_id", "int4", false, null),
      column("assignment_submission_events.event_type", "text", false, null),
      column("assignment_submission_events.recorded_at", "timestamptz", false, "now()"),
    ],
    tables: ["assignment_submission_events"],
    indexes: [
      ...schemaBefore0018().indexes,
      {
        name: "assignment_submission_events_submission_time_idx",
        definition:
          "CREATE INDEX assignment_submission_events_submission_time_idx ON public.assignment_submission_events USING btree (submission_id, recorded_at)",
      },
      {
        name: "assignments_course_assessment_idx",
        definition:
          "CREATE INDEX assignments_course_assessment_idx ON public.assignments USING btree (course_id, assessment_type, is_published)",
      },
    ],
    constraints: checkConstraints,
    eventSecurity,
  };
}

function schemaAfter0019(): SchemaInventory {
  return schemaAfter0018({
    rowSecurityEnabled: true,
    rowSecurityForced: false,
    policies: [
      {
        name: "assignment_submission_events_server_access",
        roles: ["service_role"],
        command: "ALL",
        using: "true",
        check: "true",
      },
    ],
    privileges: [
      ...["SELECT", "INSERT", "UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER"].map(
        (privilege) => ({
          objectName: "assignment_submission_events",
          grantee: "service_role",
          privilege,
        }),
      ),
      ...["USAGE", "SELECT"].map((privilege) => ({
        objectName: "assignment_submission_events_id_seq",
        grantee: "service_role",
        privilege,
      })),
    ],
  });
}

function ledgerAfter0018(): MigrationLedgerEntry[] {
  const entry = manifest.entries[productionMigrationScope.assessmentIndex];
  return [
    ...appliedHistoryBefore0018(),
    { id: 19, hash: entry.hash, created_at: entry.when },
  ];
}

describe("Production database target safeguards", () => {
  it("requires DATABASE_URL and never falls back to Development", () => {
    expect(() =>
      resolveProductionTarget({
        ...validEnvironment,
        DATABASE_URL: undefined,
      }),
    ).toThrow("DATABASE_URL is required");
  });

  it("rejects malformed or non-PostgreSQL connection URLs", () => {
    expect(() =>
      resolveProductionTarget({
        ...validEnvironment,
        DATABASE_URL: "https://not-a-database.example",
      }),
    ).toThrow("must identify a PostgreSQL host");
  });

  it("requires an independently configured Production project reference", () => {
    expect(() =>
      resolveProductionTarget({
        ...validEnvironment,
        SUPABASE_PRODUCTION_PROJECT_REF: undefined,
      }),
    ).toThrow("SUPABASE_PRODUCTION_PROJECT_REF is required");
  });

  it("rejects a Production URL that points to the Development project", () => {
    expect(() =>
      resolveProductionTarget({
        ...validEnvironment,
        DATABASE_URL: developmentUrl,
      }),
    ).toThrow("does not match SUPABASE_PRODUCTION_PROJECT_REF");
  });

  it("rejects Production and Development URLs that identify the same project", () => {
    expect(() =>
      resolveProductionTarget({
        ...validEnvironment,
        DATABASE_URL_DEVELOPMENT: productionUrl,
      }),
    ).toThrow("identities must be different");
  });

  it("extracts project references from Supabase pooler usernames", () => {
    const target = resolveProductionTarget({
      ...validEnvironment,
      DATABASE_URL:
        `postgresql://postgres.${productionRef}:local-only@aws-0-us-east-1.pooler.supabase.com:6543/postgres`,
      DATABASE_URL_DEVELOPMENT:
        `postgresql://postgres.${developmentRef}:local-only@aws-0-us-east-1.pooler.supabase.com:6543/postgres`,
    });

    expect(target.projectRef).toBe(productionRef);
  });

  it.each([{ VERCEL: "1" }, { VERCEL_ENV: "production" }])(
    "rejects Vercel execution",
    (vercelEnvironment) => {
      expect(() =>
        resolveProductionTarget({ ...validEnvironment, ...vercelEnvironment }),
      ).toThrow("disabled inside Vercel");
    },
  );

  it("uses a separate Production config and refuses to expose a Drizzle Kit CLI config", () => {
    const config = getProductionDrizzleConfig(validEnvironment, "C:\\repo");

    expect(config.target.url).toBe(productionUrl);
    expect(config.migrationsFolder).toBe(resolve("C:\\repo", "drizzle"));
    expect("default" in productionConfigModule).toBe(false);
  });
});

describe("Production migration preflight decision", () => {
  it("allows only migrations 0018 and 0019 when all earlier history and schema match", () => {
    expect(
      assessProductionMigrationState(
        manifest,
        appliedHistoryBefore0018(),
        schemaBefore0018(),
      ),
    ).toEqual({
      status: "pending",
      pendingMigrations: [
        productionMigrationScope.assessmentTag,
        productionMigrationScope.securityTag,
      ],
    });
  });

  it("accepts only the known 0017 hash discrepancy with the expected timestamp and schema", () => {
    expect(
      assessProductionMigrationState(
        manifest,
        appliedHistoryBefore0018(),
        schemaBefore0018(),
      ).status,
    ).toBe("pending");

    const ledger = appliedHistoryBefore0018();
    ledger[productionMigrationScope.legacyIndex] = {
      ...ledger[productionMigrationScope.legacyIndex],
      hash: "unapproved-0017-hash",
    };
    expect(() =>
      assessProductionMigrationState(manifest, ledger, schemaBefore0018()),
    ).toThrow("hash mismatch");
  });

  it("rejects a 0017 schema object with an unexpected definition", () => {
    const schema = schemaBefore0018();
    schema.columns[0] = column("assignments.subject_id", "varchar", false, "'tin-hoc'::text");

    expect(() =>
      assessProductionMigrationState(manifest, appliedHistoryBefore0018(), schema),
    ).toThrow("0017 column definition mismatch");
  });

  it("recognizes 0018 applied while restricting the remaining scope to 0019", () => {
    expect(
      assessProductionMigrationState(manifest, ledgerAfter0018(), schemaAfter0018()),
    ).toEqual({
      status: "pending",
      pendingMigrations: [productionMigrationScope.securityTag],
    });
  });

  it("accepts PostgreSQL's truncated foreign-key identifier when verifying 0018", () => {
    const schema = schemaAfter0018();
    const foreignKey = schema.constraints.find((constraint) => constraint.type === "f");
    const expectedName =
      "assignment_submission_events_submission_id_assignment_submissions_id_fk";

    expect(foreignKey?.name).toBe(expectedName.slice(0, 63));
    expect(() =>
      assessProductionMigrationState(manifest, ledgerAfter0018(), schema),
    ).not.toThrow();
  });

  it("recognizes both approved migrations only when schema and access controls match", () => {
    const securityEntry = manifest.entries[productionMigrationScope.securityIndex];
    const ledger = [
      ...ledgerAfter0018(),
      { id: 20, hash: securityEntry.hash, created_at: securityEntry.when },
    ];
    const assessment = assessProductionMigrationState(manifest, ledger, schemaAfter0019());

    expect(assessment).toEqual({ status: "applied", pendingMigrations: [] });
    expect(() => assertProductionVerification(assessment)).not.toThrow();
  });

  it("rejects a primary key with the expected name but the wrong indexed column", () => {
    const schema = schemaAfter0018();
    const primaryKey = schema.constraints.find(
      (constraint) => constraint.name === "assignment_submission_events_pkey",
    );
    if (primaryKey) primaryKey.definition = "PRIMARY KEY (submission_id)";

    expect(() =>
      assessProductionMigrationState(manifest, ledgerAfter0018(), schema),
    ).toThrow("primary key definition mismatch");
  });

  it("rejects event-table grants to anon or authenticated after 0019", () => {
    const securityEntry = manifest.entries[productionMigrationScope.securityIndex];
    const ledger = [
      ...ledgerAfter0018(),
      { id: 20, hash: securityEntry.hash, created_at: securityEntry.when },
    ];
    const schema = schemaAfter0019();
    schema.eventSecurity?.privileges.push({
      objectName: "assignment_submission_events",
      grantee: "anon",
      privilege: "SELECT",
    });

    expect(() => assessProductionMigrationState(manifest, ledger, schema)).toThrow(
      "access controls do not match",
    );
  });

  it("rejects effective privileges inherited by client roles", () => {
    const securityEntry = manifest.entries[productionMigrationScope.securityIndex];
    const ledger = [
      ...ledgerAfter0018(),
      { id: 20, hash: securityEntry.hash, created_at: securityEntry.when },
    ];
    const schema = schemaAfter0019();
    schema.eventSecurity?.privileges.push({
      objectName: "assignment_submission_events_id_seq",
      grantee: "authenticated",
      privilege: "USAGE",
    });

    expect(() => assessProductionMigrationState(manifest, ledger, schema)).toThrow(
      "access controls do not match",
    );
  });

  it("rejects policies that grant access beyond service_role", () => {
    const securityEntry = manifest.entries[productionMigrationScope.securityIndex];
    const ledger = [
      ...ledgerAfter0018(),
      { id: 20, hash: securityEntry.hash, created_at: securityEntry.when },
    ];
    const schema = schemaAfter0019();
    schema.eventSecurity?.policies.push({
      name: "unexpected_public_access",
      roles: ["PUBLIC"],
      command: "ALL",
      using: "true",
      check: "true",
    });

    expect(() => assessProductionMigrationState(manifest, ledger, schema)).toThrow(
      "access controls do not match",
    );
  });

  it("rejects a partial 0019 state without its ledger entry", () => {
    const schema = schemaAfter0018({
      rowSecurityEnabled: true,
      rowSecurityForced: false,
      policies: [],
      privileges: [],
    });

    expect(() =>
      assessProductionMigrationState(manifest, ledgerAfter0018(), schema),
    ).toThrow("0019 security effects exist without its migration ledger entry");
  });

  it("rejects partially revoked or granted event privileges without a ledger entry", () => {
    const schema = schemaAfter0018({
      rowSecurityEnabled: false,
      rowSecurityForced: false,
      policies: [],
      privileges: [
        {
          objectName: "assignment_submission_events",
          grantee: "service_role",
          privilege: "SELECT",
        },
      ],
    });

    expect(() =>
      assessProductionMigrationState(manifest, ledgerAfter0018(), schema),
    ).toThrow("0019 security effects exist without its migration ledger entry");
  });

  it("rejects an already-applied migration with inconsistent schema", () => {
    const securityEntry = manifest.entries[productionMigrationScope.securityIndex];
    const ledger = [
      ...ledgerAfter0018(),
      { id: 20, hash: securityEntry.hash, created_at: securityEntry.when },
    ];

    expect(() =>
      assessProductionMigrationState(manifest, ledger, schemaBefore0018()),
    ).toThrow("0018 event table is missing");
  });

  it("rejects an earlier migration missing from the Production ledger", () => {
    const ledger = appliedHistoryBefore0018().filter((entry) => entry.id !== 8);

    expect(() =>
      assessProductionMigrationState(manifest, ledger, schemaBefore0018()),
    ).toThrow("Migration ledger has missing or unexpected entries");
  });

  it("rejects an unexpected newer migration in the journal", () => {
    const extendedManifest = {
      entries: [
        ...manifest.entries,
        { idx: 20, tag: "0020_unapproved", when: 1797000000000, hash: "unapproved" },
      ],
    };

    expect(() =>
      assessProductionMigrationState(
        extendedManifest,
        appliedHistoryBefore0018(),
        schemaBefore0018(),
      ),
    ).toThrow("explicitly approved 0018/0019 migration scope");
  });

  it("rejects a partial 0018 schema without its ledger entry", () => {
    const schema = schemaBefore0018();
    schema.columns.push(column("assignments.assessment_type", "text", false, "'practice'::text"));

    expect(() =>
      assessProductionMigrationState(manifest, appliedHistoryBefore0018(), schema),
    ).toThrow("0018 schema effects exist without its migration ledger entry");
  });

  it("rejects a wrong confirmation phrase", () => {
    expect(isProductionConfirmationCorrect("MIGRATE STUDYHUB DEVELOPMENT")).toBe(false);
    expect(isProductionConfirmationCorrect(" MIGRATE STUDYHUB PRODUCTION ")).toBe(false);
  });

  it("accepts the exact confirmation phrase without executing a migration", () => {
    expect(isProductionConfirmationCorrect("MIGRATE STUDYHUB PRODUCTION")).toBe(true);
    expect(
      assessProductionMigrationState(
        manifest,
        appliedHistoryBefore0018(),
        schemaBefore0018(),
      ).status,
    ).toBe("pending");
  });

  it("rejects a changed target or pending set between confirmation checks", () => {
    const initialTarget = resolveProductionTarget(validEnvironment);
    const initial = {
      target: initialTarget,
      databaseName: "postgres",
      status: "pending" as const,
      pendingMigrations: [
        productionMigrationScope.assessmentTag,
        productionMigrationScope.securityTag,
      ],
      ledger: appliedHistoryBefore0018(),
    };

    expect(() =>
      assertPreflightUnchanged(initial, {
        ...initial,
        target: { ...initialTarget, url: initialTarget.url.replace(":5432", ":6543") },
      }),
    ).toThrow("changed after confirmation");
  });

  it("rechecks the actual connected database name and schema", () => {
    const target = resolveProductionTarget(validEnvironment);

    expect(() =>
      assertConnectedDatabaseIdentity(target, {
        databaseName: "other_database",
        currentSchema: "public",
      }),
    ).toThrow("identity or schema");
    expect(() =>
      assertConnectedDatabaseIdentity(target, {
        databaseName: "postgres",
        currentSchema: "private",
      }),
    ).toThrow("identity or schema");
  });

  it("rejects a migration ledger changed since preflight", () => {
    const expected = appliedHistoryBefore0018();
    const changed = [
      ...expected.slice(0, -1),
      { ...expected[expected.length - 1], hash: "unexpected" },
    ];

    expect(() => assertMigrationLedgerUnchanged(expected, changed)).toThrow(
      "ledger changed after preflight",
    );
  });

  it("selects only the exact pending SQL snapshots validated by preflight", () => {
    const loaded = manifest.entries.map((entry) => ({
      folderMillis: entry.when,
      hash: entry.hash,
      sql: ["migration sql snapshot"],
    }));
    const selected = selectApprovedMigrations(
      manifest,
      [productionMigrationScope.assessmentTag, productionMigrationScope.securityTag],
      loaded,
    );

    expect(selected.map((migration) => migration.folderMillis)).toEqual([
      productionMigrationScope.assessmentWhen,
      productionMigrationScope.securityWhen,
    ]);
  });

  it("rejects unexpected or changed migration files loaded after preflight", () => {
    const loaded = manifest.entries.map((entry) => ({
      folderMillis: entry.when,
      hash: entry.hash,
      sql: ["migration sql snapshot"],
    }));
    loaded.push({
      folderMillis: 1797000000000,
      hash: "unapproved",
      sql: ["unapproved sql"],
    });

    expect(() =>
      selectApprovedMigrations(
        manifest,
        [productionMigrationScope.assessmentTag, productionMigrationScope.securityTag],
        loaded,
      ),
    ).toThrow("Loaded migration files changed after preflight");
  });

  it("surfaces sanitized database connection failures without contacting a database in tests", async () => {
    const mockReadState = async () => {
      throw new Error("postgresql://user:password@host/database");
    };

    await expect(
      runProductionPreflight(validEnvironment, process.cwd(), mockReadState),
    ).rejects.toThrow("read-only database check failed");
  });
});
