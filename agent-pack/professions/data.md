---
title: "Data — modeling, SQL, spreadsheets, analysis, visualization, pipelines"
category: data
version: 0.6.0
updated: 2026-12-12
keywords:
  en: [data, database, sql, postgres, sqlite, spreadsheet, analysis, chart, visualization, pipeline, etl, data-quality, privacy, lgpd, backup, migration]
  pt-BR: [dados, banco-de-dados, sql, planilha, análise, gráfico, visualização, pipeline, qualidade-de-dados, privacidade, lgpd, backup, migração, modelagem]
---

# Data

> **Resumo pt-BR:** Guia profissional para trabalhar com dados sem perder,
> vazar ou distorcer informação: modelagem com tipos e constraints, SQL
> parametrizado, planilhas auditáveis, análise reproduzível, gráficos honestos,
> pipelines idempotentes, qualidade de dados e privacidade/LGPD básica.
> Regra central: o dado bruto é sagrado, toda transformação é registrada e
> todo número publicado precisa de evidência (fonte, período, definição).

## When to load

Load this file when the task involves any of:

- Designing or changing a schema, table, collection, or spreadsheet layout.
- Writing, reviewing, or optimizing SQL or queries in any database.
- Importing, cleaning, joining, deduplicating, or migrating data.
- Building a report, dashboard, chart, or statistical summary.
- Building or debugging a pipeline (ETL/ELT, sync, export/import, backup).
- Handling personal data (names, emails, documents, location, health, minors).
- Deciding retention, deletion, anonymization, or who may access a dataset.

## When NOT to load

- Pure UI/layout work with no data shape, query, or metric involved.
- Copywriting or translation with no numbers or records.
- Infrastructure work where data is neither read, moved, nor stored.
- Legal advice about LGPD/GDPR: this file gives engineering hygiene, not a
  legal opinion; escalate to a qualified professional for compliance claims.

## Principles

1. **Raw data is sacred.** Keep an untouched copy of what arrived (file,
   dump, API payload) before cleaning. Transformations produce new artifacts;
   they never overwrite the only copy of the source.
2. **Personal data is a responsibility, not an asset.** Collect the minimum,
   for a stated purpose, keep it only as long as needed, and be able to
   delete or export it on request. This mirrors the LGPD principles of
   purpose (*finalidade*), adequacy, necessity, transparency, security, and
   accountability.
3. **Let the database enforce the truth.** Types, `NOT NULL`, `UNIQUE`,
   `CHECK`, and foreign keys reject bad data at write time, when fixing is
   cheap. Application validation is a complement, never a substitute.
4. **One fact, one place.** Normalize operational data so each fact is stored
   once and referenced by key; denormalize only deliberately, for reads, with
   a documented refresh path.
5. **Every number has a definition.** A metric without numerator, denominator,
   period, timezone, and source is an opinion. Write the definition next to
   the number.
6. **Reproducibility beats cleverness.** A script/notebook/query that a second
   person can re-run and get the same result beats a manual spreadsheet edit
   nobody can audit.
7. **Least privilege for data too.** Read-only accounts for analysis, scoped
   credentials per service, no production dump on a laptop without need and
   protection.
8. **Backups are restores you have tested.** An untested backup is a hope.
   Schedule restores into a scratch environment and record the result.
9. **Honest visualization.** A chart is an argument; truncated axes, cherry-
   picked ranges, and dual axes that fake correlation are deception, even
   when unintentional.
10. **Idempotency by default.** Re-running an import or pipeline must not
    duplicate rows or double-count. Design for the retry, because it will
    happen.

## Standards & patterns

### Modeling

- Name tables/columns in one language, `snake_case`, plural tables or
  singular — pick one convention per project and write it down.
- Every table gets a primary key. Prefer surrogate keys (`bigint` identity
  or UUID) for entities; keep natural keys (email, document) as `UNIQUE`
  constraints, not as the only identity, because natural keys change.
- Model relationships explicitly: foreign keys with deliberate
  `ON DELETE` behavior (`RESTRICT` by default; `CASCADE` only when the child
  is meaningless without the parent; `SET NULL` only when null is a real
  state).
- Timestamps: store instants in UTC (`timestamptz` in PostgreSQL), display in
  the user's timezone. Store dates that are truly dates (birthdate, due date)
  as `date`, not midnight timestamps.
- Money: integer minor units (cents) or `numeric(precision, scale)`; never
  binary float. Currency is a separate column, never implied.
- Status/enums: `CHECK (status IN (...))` or a lookup table when the set
  grows or needs metadata. Avoid magic integers without a legend.
- Soft delete (`deleted_at`) only when recovery/audit is a real requirement;
  it complicates every query and uniqueness rule. Otherwise delete, with
  backups and audit logs covering mistakes.
- JSON/JSONB for genuinely schemaless payloads (webhook bodies, settings),
  with the fields you query promoted to real columns or indexed expressions.
  A whole domain model inside one JSON column is a schema you refused to
  design.
- Migrations are versioned, ordered, and reviewed like code. Prefer
  expand → migrate → contract for changes that must not break running code
  (add column, backfill, switch reads, drop old).

### Types and constraints (concrete)

- Choose the most specific type that models the value: `boolean` not
  `'yes'/'no'` text, `date`/`timestamptz` not formatted strings, `numeric`
  for money, `text` with a `CHECK` for bounded formats when needed.
- `NOT NULL` is the default; a nullable column needs a reason ("unknown yet"
  is a state — say so in a comment).
- `UNIQUE` on every natural identifier the business treats as unique
  (email per tenant, slug, external ID per provider).
- `CHECK` for invariants the row itself can prove: `price >= 0`,
  `ends_at > starts_at`, `quantity > 0`. Cross-row invariants need unique
  indexes, exclusion constraints, triggers, or transactions — say which.
- Indexes follow queries: index foreign keys and the columns in `WHERE` /
  `JOIN` / `ORDER BY` of real, measured queries. Do not index everything;
  each index taxes writes.
- SQLite specifics: foreign keys are parsed but **not enforced** unless
  `PRAGMA foreign_keys = ON` runs on every connection; WAL mode improves
  concurrent reads; back up with the backup API / `.backup`, never by copying
  a live database file.
- PostgreSQL specifics: constraints and types are enforced by the server;
  use `pg_dump`/`pg_restore` (or managed equivalents) and test restores;
  check the current documentation version, not an old release's pages.

### SQL and queries

- **Always parameterize.** Values go through bind parameters / prepared
  statements, never string concatenation or f-string interpolation — in SQL,
  and equally in shell, LDAP, and template queries. Identifiers (table/column
  names) cannot be bound; allow-list them from a fixed set.
- `SELECT` explicit columns in application code; `SELECT *` is for
  exploration, and it breaks silently when schemas change.
- `UPDATE`/`DELETE` discipline: write the `WHERE` first, run the matching
  `SELECT` with the same predicate, check the row count, then mutate —
  inside a transaction when the change is not trivially reversible.
- Aggregates: state the grain ("one row per order" vs "per order item")
  before `GROUP BY`; joins multiply rows, so count distinct keys when the
  question is about entities, and verify totals against a known control sum.
- `NULL` is not zero and not empty string: `COUNT(col)` skips nulls,
  comparisons with `NULL` are unknown, `NOT IN` with a null in the list
  returns no rows. Handle nulls explicitly (`COALESCE`, `IS NULL`) and say
  what missing means in the report.
- Pagination: keyset/cursor pagination for large or changing sets; `OFFSET`
  drifts and slows down. Always paginate with a deterministic `ORDER BY`
  including a unique tiebreaker.
- Performance claims need `EXPLAIN (ANALYZE)` output on representative data,
  not intuition. Fix the query/index before reaching for a cache.

### Spreadsheets

- One header row, one record per row, one variable per column (tidy shape);
  no merged cells, no blank separator rows, no totals mixed into the data
  block. Presentation sheets link to data sheets, never the reverse.
- Raw import tab stays untouched; cleaning happens in formulas/queries on
  other tabs so the path from source to result is auditable.
- Dates and numbers stored as typed values, not text; IDs that look numeric
  (leading zeros) stored as text on purpose and labeled.
- Formulas over hard-coded results; a pasted value where a formula belongs
  must carry a comment saying why and when.
- Data validation lists for categorical columns; protect formula ranges when
  other people edit the file; keep a change note (who, when, what) for
  shared operational sheets.
- A spreadsheet holding personal data follows the same rules as a database:
  minimum fields, restricted sharing, no public link, defined deletion.

### Analysis

- Start from the question and the decision it informs; write both down before
  querying. Exploratory analysis is labeled exploratory.
- Profile first: row counts, date range, missingness per column, duplicate
  keys, value distributions, outliers. Surprises here invalidate everything
  downstream.
- Define cohorts, windows, and exclusions explicitly; report the denominator
  and the sample size next to every rate or average.
- Averages hide distributions: show median/spread or the distribution when
  the mean could mislead; segment before concluding (Simpson's paradox is
  real in product and school data alike).
- Correlation is not causation; before/after without a control is a story,
  not proof. State the limitation in the same breath as the finding.
- Keep the analysis reproducible: versioned query/script, pinned input
  snapshot or extraction date, and output that regenerates end to end.

### Visualization

- Match chart to question: bars for category comparison, lines for time,
  scatter for relationship, histogram/box for distribution. Pie only for a
  few parts of one whole, and rarely.
- Bar charts start at zero — bar length is the encoding. Line charts may zoom,
  but the axis range must be visible and the choice justified.
- No dual y-axes to imply correlation; use two panels or normalize with the
  method stated.
- Color encodes meaning, never decoration: colorblind-safe palettes
  (e.g. Okabe–Ito for categories, viridis for continuous), never red/green as
  the only distinction, and never color alone — pair with labels or shapes.
- Title states the finding or the measure; subtitle/notes state source,
  period, n, and definition. Direct labels beat legends when feasible.
- Show uncertainty or raw points when a mean of few observations is plotted.
- Provide the data table (or alt text with the key values) alongside the
  chart; a chart nobody can read with a screen reader is unfinished.

### Pipelines and data quality

- Pipeline stages: land raw → validate → transform → publish. Each stage is
  restartable; a failed run leaves the previous published version intact.
- Contracts at boundaries: expected columns, types, key uniqueness, freshness
  (max age), and volume sanity (row count within an agreed band). Violations
  fail loudly or quarantine rows with reasons — never silently coerce.
- Idempotent loads: upsert on natural key, or delete-and-reload a partition;
  record load id, source, and timestamp on every batch.
- Deduplication rule is explicit (which key, which record wins, what happens
  to the loser) and its effect is counted in the run log.
- Schema changes upstream are detected (new/missing/renamed column) and
  alerted, not absorbed by `SELECT *` until something breaks downstream.
- Quality checks run where the data lives and report counts, not vibes:
  null rate, duplicate rate, orphan foreign keys, out-of-range values,
  late-arriving data.
- Lineage: for any published table/report, a person can answer "which source,
  which code version, which run produced this?" without archaeology.

### Privacy and LGPD basics (engineering hygiene)

- Map personal data: what fields, whose, why (purpose/legal basis), where
  stored, who accesses, how long kept, how deleted. If you cannot fill this
  table, you are not ready to collect the field.
- Minimize: do not collect document numbers, exact location, or sensitive
  data (health, biometrics, beliefs, etc.) unless the purpose truly requires
  it; sensitive data gets stricter handling and explicit justification.
- Pseudonymize/anonymize for analysis and sharing: replace identifiers with
  tokens, aggregate small groups (a group of one is a person), and remember
  that removing the name column is not anonymization when other fields
  re-identify.
- Access control and audit: named accounts, least privilege, logs of who read
  or exported personal data; exports are events, not conveniences.
- Retention and deletion are implemented, not promised: a job or procedure
  that actually deletes/anonymizes after the period, including backups'
  expiry, and a tested path for a data-subject request (access, correction,
  deletion).
- Never put personal data in logs, URLs, error messages, analytics events,
  prompts to external services, or test fixtures copied from production.
  Synthetic data for tests and demos.
- Children/adolescents' data and school data deserve extra care and consent
  handling; when in doubt, collect less and ask.
- Incidents: if personal data may have leaked, stop, preserve evidence,
  inform the responsible human immediately; do not quietly "fix and forget".

### Backup, export, and recovery

- 3-2-1 as a floor for anything irreplaceable: three copies, two media, one
  off-site/off-account. Encrypt backups that contain personal or secret data.
- Exports for users are a feature: documented format (CSV/JSON), complete,
  and generated without exposing other people's records.
- Restore drills on a schedule, into an isolated environment, with row-count
  and checksum verification; record date, duration, and result.
- Destructive operations (drop, truncate, mass delete, overwrite import)
  require: named target, row count before, backup/snapshot confirmed,
  explicit human approval, and a written rollback or "no rollback" statement.

## Anti-patterns

- **SQL built by concatenation** with user input — injection, however
  "internal" the tool claims to be.
- **Money or quantities in float**, dates as `DD/MM/YYYY` text, booleans as
  `'S'/'N'` without a constraint: sorting, math, and validation all break.
- **The god table / god spreadsheet**: one wide structure holding several
  entities, repeated groups (`phone1`, `phone2`, `phone3`), and meaning
  encoded in column names or cell colors.
- **Editing the only copy**: cleaning data in place, manual fixes in
  production, "just updating this one row" without a record.
- **Silent coercion**: parsers that turn invalid dates into null, truncate
  long text, or drop rows on join without counting them.
- **Join fan-out**: totals inflated because a one-to-many join multiplied
  rows before aggregation; nobody reconciled against the source total.
- **The lying chart**: truncated bar axis, cherry-picked date range, dual
  axes, 3D bars, rainbow scale, mean without n or spread.
- **Average of averages**, percentages without denominators, growth rates on
  tiny bases presented as trends.
- **Production data in dev/test/prompts/screenshots**, including "just for
  debugging" dumps shared in chat.
- **Public link sharing** of a sheet/dump containing personal data; access
  "anyone with the link" is publication.
- **Backup never restored**, backup stored only next to the original, backup
  containing secrets in plain text.
- **Pipeline that only works once**: appends duplicates on retry, depends on
  manual steps, or overwrites published data before validation passes.
- **Collecting "just in case"**: fields with no purpose, indefinite retention,
  tracking identifiers nobody uses — liability without value.
- **`eval`/formula injection from data**: spreadsheet cells or imported text
  beginning with `=`, `+`, `-`, `@` executed as formulas on open; sanitize
  exports accordingly.

## Workflow

1. **Frame.** Write the question/decision, the entities involved, and what
   "done" looks like. Identify personal data and its purpose up front.
2. **Inventory.** Locate sources, owners, formats, volumes, update cadence,
   and existing definitions. Check the ATLAS catalog/protocols before
   inventing a method.
3. **Profile.** Counts, ranges, missingness, duplicates, key integrity.
   Record surprises; confirm grain and keys with evidence, not assumption.
4. **Model/design.** Schema or tidy layout, types, constraints, keys,
   retention, access. Review destructive or irreversible parts with the
   human before building.
5. **Build in layers.** Raw landing untouched → validated staging →
   modeled/published. Parameterized queries; versioned migrations/scripts.
6. **Validate.** Quality checks with counts; reconcile totals to source;
   test constraints by attempting a bad insert and watching it fail.
7. **Analyze/visualize.** Definitions next to numbers; honest charts with
   source, period, n; limitations stated with findings.
8. **Protect.** Least-privilege access, secrets out of code/chat, personal
   data minimized, exports controlled. Run the security review in
   `professions/security.md` when data is personal or exposed.
9. **Back up and prove restore.** Snapshot before destructive steps; restore
   drill for anything irreplaceable; record the evidence.
10. **Document and hand off.** Data dictionary (field, meaning, source,
    owner), run instructions, known limitations, next review date.

## Verification checklist

| Claim | Evidence required |
|---|---|
| "Schema enforces the rules" | Constraint list from the database itself plus a rejected bad-insert test |
| "Import is complete" | Source row count vs loaded row count, rejected/quarantined count with reasons |
| "No duplicates" | Duplicate-key query result (zero rows) on the published table |
| "Totals are right" | Reconciliation against an independent control total from the source |
| "Query is safe from injection" | Code inspection showing bind parameters; no concatenated values |
| "Chart is honest" | Axis ranges, source, period, n, and definition visible on the artifact |
| "Pipeline is idempotent" | Second run output: same row counts, no duplicates |
| "Backup works" | Dated restore drill into scratch environment with counts/checksums |
| "Personal data is minimized" | Field-by-field map: purpose, retention, access, deletion path |
| "Deletion actually happens" | Post-deletion query showing absence, including export/backup expiry note |
| "Metric means what we say" | Written definition: numerator, denominator, window, timezone, source |
| "Access is least-privilege" | Account/role list with permissions, reviewed against need |

## Sources & credits

Synthesis in ATLAS's own words; no source text is reproduced. Verify current
editions before relying on normative details.

| Source | URL | License | What was adapted |
|---|---|---|---|
| PostgreSQL documentation (constraints, backup/restore) | https://www.postgresql.org/docs/8.4/ddl-constraints.html and https://www.postgresql.org/docs/current/app-pgrestore.html | PostgreSQL License (permissive, BSD/MIT-like) | Types/constraints as server-enforced truth; dump/restore discipline. Note: the 8.4 page is an old release — prefer current docs. |
| SQLite documentation (foreign keys, WAL, backup API) | https://www.sqlite.org/docs.html , https://www.sqlite.org/wal.html , https://www.sqlite.org/backup.html | Public domain (code and documentation) | `PRAGMA foreign_keys = ON` per connection; WAL concurrency; backup API instead of copying live files. |
| Wickham, "Tidy Data", Journal of Statistical Software 59(10), 2014 | http://vita.had.co.nz/papers/tidy-data.pdf | unknown | One variable per column, one observation per row, one observational unit per table; spreadsheet/data layout rules. |
| LGPD principles (gov.br, Ministério do Desenvolvimento e Assistência Social) | https://www.gov.br/mds/pt-br/acesso-a-informacao/lgpd/principios-da-lgpd | unknown | Purpose, adequacy, necessity, transparency, security, accountability translated into engineering hygiene. |
| OWASP Cheat Sheet Series — Secure Application Development | https://cheatsheetseries.owasp.org/cheatsheets/Secure_Application_Development_Cheat_Sheet.html | CC BY-SA 4.0 | Parameterization, input validation, secrets and privacy boundaries at data interfaces. |
| Principles of Data Visualization (IDEEEP) | http://id3es.com/programming/data-visualization-principles.html | unknown | Honest axes, perceptual encoding order, colorblind-safe palettes, uncertainty display (secondary source; cross-checked against common practice). |
| ATLAS protocol: security-and-consent | `protocols/security-and-consent.md` (in this pack) | CC BY 4.0 (ATLAS original) | Consent at consequential boundaries, data minimization, untrusted-content handling. |
| ATLAS knowledge: web-studio/07-security | `knowledge/web-studio/07-security.md` (in this pack) | CC BY 4.0 (ATLAS original) | Minimum design questions for data collection, access, retention. |

Honest limits: LGPD content here is basic engineering hygiene, not legal
advice; chart guidance summarizes widely taught practice rather than a single
normative standard; database specifics must be re-checked against the current
vendor documentation for the version in use.
