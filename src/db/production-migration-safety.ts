import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

export const productionMigrationScope = {
  assessmentIndex: 18,
  assessmentTag: "0018_shallow_wolverine",
  assessmentWhen: 1796577947272,
  assessmentHash: "eac0c208035b03492d1cfe92d9b4a1ddffc35bbdc624e020aadd628693788d6d",
  securityIndex: 19,
  securityTag: "0019_secure_submission_events",
  securityWhen: 1796819527946,
  securityHash: "29fbbf4ab8b9a2918b71a8a3353c836356eb8e085b00a4eb58a67bcd00a990e0",
  legacyIndex: 17,
  legacyTag: "0017_orange_lockheed",
  legacyWhen: 1796309235494,
  legacySourceHash: "bb1ee727ba79771fbf406995d3c410b65f89dda0fa8ccce0e1179036ad808cd1",
  legacyProductionHash: "d35243568035c02a8f5a946ccb0c979861c66ef0dce41a6cba3b3495e0f5ffda",
} as const;

type Environment = Readonly<Record<string, string | undefined>>;

export interface ProductionTarget {
  url: string;
  projectRef: string;
  databaseName: string;
}

export interface MigrationManifestEntry {
  idx: number;
  tag: string;
  when: number;
  hash: string;
}

export interface MigrationManifest {
  entries: MigrationManifestEntry[];
}

export interface LoadedDrizzleMigration {
  hash: string;
  folderMillis: number;
  sql: string[];
}

export interface MigrationLedgerEntry {
  id: number;
  hash: string;
  created_at: number | string;
}

export interface SchemaInventory {
  columns: ColumnDefinition[];
  tables: string[];
  indexes: IndexDefinition[];
  constraints: ConstraintDefinition[];
  eventSecurity: EventSecurityState | null;
}

export interface ColumnDefinition {
  name: string;
  type: string;
  nullable: boolean;
  defaultExpression: string | null;
}

export interface IndexDefinition {
  name: string;
  definition: string;
}

export interface ConstraintDefinition {
  name: string;
  type: string;
  definition: string;
  validated: boolean;
  referencedTable: string | null;
  deleteAction: string | null;
}

export interface EventSecurityState {
  rowSecurityEnabled: boolean;
  rowSecurityForced: boolean;
  policies: Array<{
    name: string;
    roles: string[];
    command: string;
    using: string | null;
    check: string | null;
  }>;
  privileges: Array<{
    objectName: string;
    grantee: string;
    privilege: string;
  }>;
}

export interface MigrationAssessment {
  status: "pending" | "applied";
  pendingMigrations: string[];
}

export interface ProductionMigrationSnapshot {
  target: ProductionTarget;
  databaseName: string;
  status: MigrationAssessment["status"];
  pendingMigrations: string[];
  ledger: MigrationLedgerEntry[];
}

export class ProductionMigrationSafetyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProductionMigrationSafetyError";
  }
}

const migrationArtifacts = {
  assignmentEventTable: "assignment_submission_events",
  assessmentColumns: [
    "assignments.assessment_type",
    "assignments.opens_at",
    "assignments.results_published_at",
  ],
  eventColumns: [
    "assignment_submission_events.id",
    "assignment_submission_events.submission_id",
    "assignment_submission_events.event_type",
    "assignment_submission_events.recorded_at",
  ],
  indexes: [
    "questions_source_key_unique",
    "assignment_submission_events_submission_time_idx",
    "assignments_course_assessment_idx",
  ],
  constraints: [
    "assignment_submission_events_pkey",
    "assignment_submission_events_type_check",
    "assignment_submission_events_submission_id_assignment_submissions_id_fk",
    "assignments_assessment_type_check",
  ],
} as const;

const expectedColumnDefinitions: ColumnDefinition[] = [
  {
    name: "assignments.subject_id",
    type: "text",
    nullable: false,
    defaultExpression: "tin-hoc",
  },
  {
    name: "assignments.skill_id",
    type: "text",
    nullable: false,
    defaultExpression: "",
  },
  {
    name: "topics.subject_id",
    type: "text",
    nullable: false,
    defaultExpression: "tin-hoc",
  },
  {
    name: "questions.source_key",
    type: "text",
    nullable: true,
    defaultExpression: null,
  },
  {
    name: "assignments.assessment_type",
    type: "text",
    nullable: false,
    defaultExpression: "practice",
  },
  {
    name: "assignments.opens_at",
    type: "timestamptz",
    nullable: true,
    defaultExpression: null,
  },
  {
    name: "assignments.results_published_at",
    type: "timestamptz",
    nullable: true,
    defaultExpression: null,
  },
  {
    name: "assignment_submission_events.id",
    type: "int4",
    nullable: false,
    defaultExpression: "event-sequence",
  },
  {
    name: "assignment_submission_events.submission_id",
    type: "int4",
    nullable: false,
    defaultExpression: null,
  },
  {
    name: "assignment_submission_events.event_type",
    type: "text",
    nullable: false,
    defaultExpression: null,
  },
  {
    name: "assignment_submission_events.recorded_at",
    type: "timestamptz",
    nullable: false,
    defaultExpression: "now",
  },
];

function fail(message: string): never {
  throw new ProductionMigrationSafetyError(message);
}

function validDatabaseUrl(value: string | undefined, variable: string): URL {
  if (!value?.trim()) {
    return fail(`${variable} is required. No database fallback is allowed.`);
  }

  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return fail(`${variable} must be a valid PostgreSQL URL.`);
  }

  if (
    (url.protocol !== "postgres:" && url.protocol !== "postgresql:") ||
    !url.hostname ||
    !url.username ||
    !url.pathname.slice(1)
  ) {
    return fail(`${variable} must identify a PostgreSQL host, user, and database.`);
  }

  return url;
}

function getSupabaseProjectRef(url: URL): string | undefined {
  const directHost = url.hostname.match(/^(?:db\.)?([a-z0-9]{20})\.supabase\.co$/i);
  if (directHost) return directHost[1].toLowerCase();

  if (url.hostname.toLowerCase().endsWith(".pooler.supabase.com")) {
    let username: string;
    try {
      username = decodeURIComponent(url.username);
    } catch {
      return undefined;
    }
    const poolerUser = username.match(/^postgres\.([a-z0-9]{20})$/i);
    if (poolerUser) return poolerUser[1].toLowerCase();
  }

  return undefined;
}

function databaseIdentity(url: URL) {
  return [
    url.hostname.toLowerCase(),
    url.port || "5432",
    decodeURIComponent(url.pathname.slice(1)),
    decodeURIComponent(url.username),
  ].join("|");
}

function expectedProjectRef(env: Environment): string {
  const projectRef = env.SUPABASE_PRODUCTION_PROJECT_REF?.trim().toLowerCase();
  if (!projectRef) {
    return fail("SUPABASE_PRODUCTION_PROJECT_REF is required to verify the Production target.");
  }
  if (!/^[a-z0-9]{20}$/.test(projectRef)) {
    return fail("SUPABASE_PRODUCTION_PROJECT_REF must be a 20-character Supabase project reference.");
  }
  return projectRef;
}

export function resolveProductionTarget(env: Environment = process.env): ProductionTarget {
  if (env.VERCEL === "1" || Boolean(env.VERCEL_ENV)) {
    return fail("Production database migrations are disabled inside Vercel environments.");
  }

  const projectRef = expectedProjectRef(env);
  const productionUrl = validDatabaseUrl(env.DATABASE_URL, "DATABASE_URL");
  if (getSupabaseProjectRef(productionUrl) !== projectRef) {
    return fail("DATABASE_URL does not match SUPABASE_PRODUCTION_PROJECT_REF.");
  }

  const developmentUrl = validDatabaseUrl(
    env.DATABASE_URL_DEVELOPMENT,
    "DATABASE_URL_DEVELOPMENT",
  );
  const developmentProjectRef = getSupabaseProjectRef(developmentUrl);
  if (!developmentProjectRef) {
    return fail("Cannot independently verify the configured Development Supabase project.");
  }
  if (
    developmentProjectRef === projectRef ||
    databaseIdentity(productionUrl) === databaseIdentity(developmentUrl)
  ) {
    return fail("Production and Development database identities must be different.");
  }

  return {
    url: productionUrl.toString(),
    projectRef,
    databaseName: decodeURIComponent(productionUrl.pathname.slice(1)),
  };
}

export function readMigrationManifest(root = process.cwd()): MigrationManifest {
  const migrationDirectory = resolve(root, "drizzle");
  const journalPath = join(migrationDirectory, "meta", "_journal.json");
  if (!existsSync(journalPath)) {
    return fail("Drizzle migration journal was not found.");
  }

  let journal: {
    version?: string;
    dialect?: string;
    entries?: Array<{ idx?: number; tag?: string; when?: number }>;
  };
  try {
    journal = JSON.parse(readFileSync(journalPath, "utf8")) as typeof journal;
  } catch {
    return fail("Drizzle migration journal is not valid JSON.");
  }

  if (journal.version !== "7" || journal.dialect !== "postgresql" || !journal.entries) {
    return fail("Drizzle migration journal version or dialect is not supported by this workflow.");
  }

  const sqlFiles = readdirSync(migrationDirectory)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const journalTags = journal.entries.map((entry) => `${entry.tag}.sql`).sort();
  if (JSON.stringify(sqlFiles) !== JSON.stringify(journalTags)) {
    return fail("Migration files and journal entries differ; refusing to determine a migration scope.");
  }

  const entries = journal.entries.map((entry, index) => {
    const idx = entry.idx;
    const tag = entry.tag;
    const when = entry.when;
    if (
      typeof idx !== "number" ||
      idx !== index ||
      typeof tag !== "string" ||
      typeof when !== "number" ||
      !Number.isSafeInteger(when)
    ) {
      return fail("Migration journal indexes or timestamps are invalid.");
    }
    const sqlPath = join(migrationDirectory, `${tag}.sql`);
    const sql = readFileSync(sqlPath).toString();
    return {
      idx,
      tag,
      when,
      hash: createHash("sha256").update(sql).digest("hex"),
    };
  });

  const assessment = entries[productionMigrationScope.assessmentIndex];
  const security = entries[productionMigrationScope.securityIndex];
  const legacy = entries[productionMigrationScope.legacyIndex];
  if (
    entries.length !== productionMigrationScope.securityIndex + 1 ||
    assessment?.tag !== productionMigrationScope.assessmentTag ||
    assessment.when !== productionMigrationScope.assessmentWhen ||
    assessment.hash !== productionMigrationScope.assessmentHash ||
    security?.tag !== productionMigrationScope.securityTag ||
    security.when !== productionMigrationScope.securityWhen ||
    security.hash !== productionMigrationScope.securityHash ||
    legacy?.tag !== productionMigrationScope.legacyTag ||
    legacy.when !== productionMigrationScope.legacyWhen ||
    legacy.hash !== productionMigrationScope.legacySourceHash
  ) {
    return fail("The migration journal is outside the explicitly approved 0018/0019 scope.");
  }

  return { entries };
}

export function assessProductionMigrationState(
  manifest: MigrationManifest,
  ledger: MigrationLedgerEntry[],
  schema: SchemaInventory,
): MigrationAssessment {
  const { entries } = manifest;
  if (
    entries.length !== productionMigrationScope.securityIndex + 1 ||
    entries[productionMigrationScope.assessmentIndex]?.tag !==
      productionMigrationScope.assessmentTag ||
    entries[productionMigrationScope.securityIndex]?.tag !== productionMigrationScope.securityTag
  ) {
    return fail("Only the explicitly approved 0018/0019 migration scope may be evaluated.");
  }

  assertColumnDefinitions(
    schema,
    expectedColumnDefinitions.slice(0, 4),
    "0017",
  );
  assertIndexDefinitions(schema, ["questions_source_key_unique"], "0017");

  const sortedLedger = [...ledger].sort(
    (a, b) => Number(a.created_at) - Number(b.created_at) || a.id - b.id,
  );
  const timestampSet = new Set(sortedLedger.map((row) => Number(row.created_at)));
  const idSet = new Set(sortedLedger.map((row) => row.id));
  if (timestampSet.size !== sortedLedger.length || idSet.size !== sortedLedger.length) {
    return fail("Migration ledger contains duplicate timestamps or IDs.");
  }

  const earlierEntries = entries.slice(0, productionMigrationScope.assessmentIndex);
  if (
    sortedLedger.length < earlierEntries.length ||
    sortedLedger.length > entries.length
  ) {
    return fail("Migration ledger has missing or unexpected entries.");
  }

  earlierEntries.forEach((entry, index) => {
    const row = sortedLedger[index];
    if (!row || row.id !== index + 1 || Number(row.created_at) !== entry.when) {
      return fail(`Migration ledger is missing or out of order at ${entry.tag}.`);
    }

    const expectedHash =
      index === productionMigrationScope.legacyIndex
        ? productionMigrationScope.legacyProductionHash
        : entry.hash;
    if (row.hash !== expectedHash) {
      return fail(`Migration ledger hash mismatch at ${entry.tag}.`);
    }
  });

  const assessmentEntry = entries[productionMigrationScope.assessmentIndex];
  const assessmentLedgerRow = sortedLedger[productionMigrationScope.assessmentIndex];
  const securityEntry = entries[productionMigrationScope.securityIndex];
  const securityLedgerRow = sortedLedger[productionMigrationScope.securityIndex];

  if (!assessmentLedgerRow) {
    assertNoAssessmentSchema(schema);
    return {
      status: "pending",
      pendingMigrations: [
        productionMigrationScope.assessmentTag,
        productionMigrationScope.securityTag,
      ],
    };
  }

  assertLedgerEntry(assessmentLedgerRow, assessmentEntry, productionMigrationScope.assessmentIndex);
  assertAssessmentSchema(schema);

  if (!securityLedgerRow) {
    assertNoSecurityMigrationEffects(schema);
    return {
      status: "pending",
      pendingMigrations: [productionMigrationScope.securityTag],
    };
  }

  assertLedgerEntry(securityLedgerRow, securityEntry, productionMigrationScope.securityIndex);
  assertEventTableSecurity(schema);
  return { status: "applied", pendingMigrations: [] };
}

export function selectApprovedMigrations<T extends LoadedDrizzleMigration>(
  manifest: MigrationManifest,
  pendingTags: string[],
  loaded: T[],
): T[] {
  if (loaded.length !== manifest.entries.length) {
    return fail("Loaded migration files changed after preflight.");
  }

  const entriesByTimestamp = new Map(
    manifest.entries.map((entry) => [entry.when, entry] as const),
  );
  const selected: T[] = [];
  for (const migration of loaded) {
    const entry = entriesByTimestamp.get(migration.folderMillis);
    if (!entry || entry.hash !== migration.hash) {
      return fail("Loaded migration hash or timestamp changed after preflight.");
    }
    if (pendingTags.includes(entry.tag)) selected.push(migration);
  }

  const selectedTags = selected.map((migration) => {
    const entry = entriesByTimestamp.get(migration.folderMillis);
    if (!entry) return fail("A selected migration is not in the approved journal.");
    return entry.tag;
  });
  if (JSON.stringify(selectedTags) !== JSON.stringify(pendingTags)) {
    return fail("Loaded migration set does not match the approved pending scope.");
  }
  return selected;
}

export function isProductionConfirmationCorrect(input: string): boolean {
  return input === "MIGRATE STUDYHUB PRODUCTION";
}

export function assertPreflightUnchanged(
  initial: ProductionMigrationSnapshot,
  current: ProductionMigrationSnapshot,
): void {
  if (
    current.status !== "pending" ||
    current.target.projectRef !== initial.target.projectRef ||
    current.target.url !== initial.target.url ||
    current.databaseName !== initial.databaseName ||
    JSON.stringify(current.pendingMigrations) !== JSON.stringify(initial.pendingMigrations)
  ) {
    return fail("Production state or target changed after confirmation; refusing to migrate.");
  }
  assertMigrationLedgerUnchanged(initial.ledger, current.ledger);
}

export function assertConnectedDatabaseIdentity(
  target: ProductionTarget,
  actual: { databaseName: string | null | undefined; currentSchema: string | null | undefined },
): void {
  if (
    actual.databaseName !== target.databaseName ||
    actual.currentSchema !== "public"
  ) {
    return fail("Connected database identity or schema does not match the approved target.");
  }
}

export function assertMigrationLedgerUnchanged(
  expected: MigrationLedgerEntry[],
  actual: MigrationLedgerEntry[],
): void {
  if (
    expected.length !== actual.length ||
    expected.some((entry, index) => {
      const current = actual[index];
      return (
        !current ||
        current.id !== entry.id ||
        current.hash !== entry.hash ||
        Number(current.created_at) !== Number(entry.created_at)
      );
    })
  ) {
    return fail("Production migration ledger changed after preflight; refusing to migrate.");
  }
}

export function assertProductionVerification(assessment: MigrationAssessment): void {
  if (assessment.status !== "applied") {
    return fail("Production verification failed: migration 0018 is not fully applied.");
  }
}

function assertLedgerEntry(
  row: MigrationLedgerEntry,
  entry: MigrationManifestEntry,
  index: number,
) {
  if (
    row.id !== index + 1 ||
    Number(row.created_at) !== entry.when ||
    row.hash !== entry.hash
  ) {
    return fail(`Migration ledger entry does not match ${entry.tag}.`);
  }
}

function normalizeDefault(expression: string): string {
  return expression
    .toLowerCase()
    .replace(/::[a-z0-9_ ]+$/i, "")
    .replace(/[\s()'"]/g, "");
}

function assertColumnDefinitions(
  inventory: SchemaInventory,
  expected: readonly ColumnDefinition[],
  label: string,
) {
  for (const definition of expected) {
    const actual = inventory.columns.find((column) => column.name === definition.name);
    const defaultMatches =
      definition.defaultExpression === "event-sequence"
        ? Boolean(
            actual?.defaultExpression?.includes("nextval(") &&
              actual.defaultExpression.includes("assignment_submission_events_id_seq"),
          )
        : actual?.defaultExpression === null
          ? definition.defaultExpression === null
          : actual?.defaultExpression !== null &&
            actual?.defaultExpression !== undefined &&
            normalizeDefault(actual.defaultExpression) === definition.defaultExpression;

    if (
      !actual ||
      actual.type !== definition.type ||
      actual.nullable !== definition.nullable ||
      !defaultMatches
    ) {
      return fail(`${label} column definition mismatch at ${definition.name}.`);
    }
  }
}

function normalizeIndexDefinition(definition: string): string {
  return definition
    .toLowerCase()
    .replace(/"/g, "")
    .replace(/\bpublic\./g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*\(\s*/g, "(")
    .replace(/\s*\)\s*/g, ")")
    .replace(/\s*,\s*/g, ",")
    .trim();
}

function postgresIdentifier(name: string): string {
  return name.slice(0, 63);
}

const expectedIndexDefinitions = {
  questions_source_key_unique:
    "create unique index questions_source_key_unique on questions using btree (source_key)",
  assignment_submission_events_submission_time_idx:
    "create index assignment_submission_events_submission_time_idx on assignment_submission_events using btree (submission_id,recorded_at)",
  assignments_course_assessment_idx:
    "create index assignments_course_assessment_idx on assignments using btree (course_id,assessment_type,is_published)",
} as const;

function assertIndexDefinitions(
  inventory: SchemaInventory,
  names: readonly (keyof typeof expectedIndexDefinitions)[],
  label: string,
) {
  for (const name of names) {
    const actual = inventory.indexes.find((index) => index.name === name);
    if (
      !actual ||
      normalizeIndexDefinition(actual.definition) !==
        normalizeIndexDefinition(expectedIndexDefinitions[name])
    ) {
      return fail(`${label} index definition mismatch at ${name}.`);
    }
  }
}

const checkConstraintValues = {
  assignment_submission_events_type_check: [
    "visibility_hidden",
    "visibility_visible",
    "window_blur",
    "window_focus",
    "fullscreen_enter",
    "fullscreen_exit",
  ],
  assignments_assessment_type_check: ["practice", "exam"],
} as const;

function assertAssessmentSchema(schema: SchemaInventory) {
  if (!schema.tables.includes(migrationArtifacts.assignmentEventTable)) {
    return fail("0018 event table is missing.");
  }
  assertColumnDefinitions(schema, expectedColumnDefinitions.slice(4), "0018");
  assertIndexDefinitions(
    schema,
    [
      "assignment_submission_events_submission_time_idx",
      "assignments_course_assessment_idx",
    ],
    "0018",
  );

  const primaryKey = schema.constraints.find(
    (item) => item.name === "assignment_submission_events_pkey",
  );
  if (
    !primaryKey ||
    primaryKey.type !== "p" ||
    !primaryKey.validated ||
    normalizeIndexDefinition(primaryKey.definition) !== "primary key(id)"
  ) {
    return fail("0018 event table primary key definition mismatch.");
  }

  for (const [name, values] of Object.entries(checkConstraintValues)) {
    const constraint = schema.constraints.find((item) => item.name === name);
    const actualValues = constraint?.definition.match(/'([^']+)'/g)?.map((value) =>
      value.slice(1, -1),
    ) ?? [];
    if (
      !constraint ||
      constraint.type !== "c" ||
      !constraint.validated ||
      actualValues.length !== values.length ||
      values.some((value) => !actualValues.includes(value))
    ) {
      return fail(`0018 check constraint definition mismatch at ${name}.`);
    }
  }

  const foreignKeys = schema.constraints.filter((item) => item.type === "f");
  const foreignKey = foreignKeys.find(
    (item) =>
      item.name ===
      postgresIdentifier(
        "assignment_submission_events_submission_id_assignment_submissions_id_fk",
      ),
  );
  if (
    foreignKeys.length !== 1 ||
    !foreignKey ||
    foreignKey.type !== "f" ||
    !foreignKey.validated ||
    foreignKey.referencedTable !== "public.assignment_submissions" ||
    foreignKey.deleteAction !== "CASCADE"
  ) {
    return fail("0018 submission foreign key definition mismatch.");
  }
}

function assertNoAssessmentSchema(schema: SchemaInventory) {
  const expectedColumnNames: string[] = [
    ...migrationArtifacts.assessmentColumns,
    ...migrationArtifacts.eventColumns,
  ];
  const assessmentIndexNames: string[] = migrationArtifacts.indexes.filter(
    (name) => name !== "questions_source_key_unique",
  );
  const hasAnyAssessmentObject =
    schema.tables.includes(migrationArtifacts.assignmentEventTable) ||
    schema.columns.some((column) => expectedColumnNames.includes(column.name)) ||
    schema.indexes.some((index) => assessmentIndexNames.includes(index.name)) ||
    schema.constraints.some((constraint) =>
      migrationArtifacts.constraints.includes(
        constraint.name as (typeof migrationArtifacts.constraints)[number],
      ),
    );
  if (hasAnyAssessmentObject) {
    return fail("0018 schema effects exist without its migration ledger entry.");
  }
}

function assertEventTableSecurity(schema: SchemaInventory) {
  const security = schema.eventSecurity;
  const policy = security?.policies.find(
    (item) => item.name === "assignment_submission_events_server_access",
  );
  const deniedRoles = new Set(["PUBLIC", "anon", "authenticated"]);
  const requiredTablePrivileges = ["SELECT", "INSERT", "UPDATE", "DELETE"];
  const requiredSequencePrivileges = ["USAGE", "SELECT"];
  const tablePrivileges =
    security?.privileges.filter(
      (item) => item.objectName === "assignment_submission_events",
    ) ?? [];
  const sequencePrivileges =
    security?.privileges.filter(
      (item) => item.objectName === "assignment_submission_events_id_seq",
    ) ?? [];
  const serviceTablePrivileges = new Set(
    tablePrivileges
      .filter((item) => item.grantee === "service_role")
      .map((item) => item.privilege),
  );
  const serviceSequencePrivileges = new Set(
    sequencePrivileges
      .filter((item) => item.grantee === "service_role")
      .map((item) => item.privilege),
  );
  const hasUnauthorizedGrants = [...tablePrivileges, ...sequencePrivileges].some(
    (item) => deniedRoles.has(item.grantee),
  );

  if (
    !security?.rowSecurityEnabled ||
    security.rowSecurityForced ||
    !policy ||
    policy.command !== "ALL" ||
    policy.roles.length !== 1 ||
    policy.roles[0] !== "service_role" ||
    security.policies.length !== 1 ||
    policy.using?.toLowerCase() !== "true" ||
    policy.check?.toLowerCase() !== "true" ||
    hasUnauthorizedGrants ||
    requiredTablePrivileges.some((privilege) => !serviceTablePrivileges.has(privilege)) ||
    requiredSequencePrivileges.some((privilege) => !serviceSequencePrivileges.has(privilege))
  ) {
    return fail("0019 event-table access controls do not match the approved definition.");
  }
}

function assertNoSecurityMigrationEffects(schema: SchemaInventory) {
  if (
    schema.eventSecurity?.rowSecurityEnabled ||
    schema.eventSecurity?.rowSecurityForced ||
    (schema.eventSecurity?.policies.length ?? 0) > 0 ||
    (schema.eventSecurity?.privileges.length ?? 0) > 0
  ) {
    return fail("0019 security effects exist without its migration ledger entry.");
  }
}
