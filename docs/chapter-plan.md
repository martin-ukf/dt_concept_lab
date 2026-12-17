# Chapter plan

The order below is the order in `chapters.js`. Numbers are computed, so they can change.
Scope: the mental models behind the labs. Tool work (dbt CLI, Git, PostgreSQL setup) happens in the real labs, not here.

| Part | Chapter (slug) | Mental model | Main interactions |
|---|---|---|---|
| A | Two workloads, two shapes (`workloads`) | The same data is arranged differently for writing one row and reading a million. | Row vs column layout, cells touched per query, table-size slider |
| A | Data has shapes (`data-shapes`) | Structure decides how much work you do before you can use the data. | Flatten nested JSON, predict the row count (first sight of grain) |
| B | Layers have jobs and promises (`layers`) | Each layer promises something to the next. | Drag operations into the layer where they belong |
| B | ELT and cleaning decisions (`elt-and-cleaning`) | Where work happens decides what survives; every cleaning rule is a business decision. | ETL/ELT toggle with "business rule changed"; choose a rule per dirty value, totals update |
| C | Dependencies and materialization (`dependencies`) | A pipeline is a graph; `ref()` is an edge. | Shuffle script order vs DAG; edit a node, downstream lights up; view vs table cost timeline |
| C | Data quality as executable claims (`data-quality`) | A test is a query returning the violating rows. | Inject bad rows, see which test fires; fail vs quarantine gate |
| D | **Grain, facts and dimensions (`grain-and-star`)** — ready | The grain is "one row per ___". | Pick a grain and see which questions survive; predict row counts; fan-out inflates a fee (naive, DISTINCT, separate table, allocate); sort columns into a star with three dimension types (regular, date used twice, degenerate); natural vs surrogate key when the source reuses a code |
| D | **Remembering history (`history-scd`)** — ready | A dimension row is a claim about a period. | Anna moves: Type 1 vs Type 2 with a timeline and two reports (city at sale vs today); predict revenue; break the history join (id only doubles, current flag loses history, date range and stored surrogate key are correct); per-attribute choice (city, segment, email, typo fix) with the questions that survive |
| E | **The next batch arrives (`next-batch`)** — ready | Every incoming record is new, changed, a duplicate or late. | Classify records; strategy lab with timeline; schema drift policies |
| E | Incremental loading and change capture (`incremental-cdc`) | A pipeline can only load what it can recognise as changed. | Change the source (insert, update, hard delete, bulk fix) and see which method catches it: full reload, watermark column, log-based capture |
| E | **Idempotency and restart (`idempotency`)** — ready | Running a step twice equals running it once. | Kill a run at any step and rerun; append vs upsert vs replace |
| E | Orchestration and backfill (`orchestration-backfill`) | A schedule is a dependency graph over time; a backfill is many reruns. | Calendar of daily runs; break one job, retry it, fix a rule and backfill a date range; see which runs repeat |
| E | Batch, micro-batch and streaming (`batch-streaming`) | Lower latency costs complexity; event time is not processing time. | Latency-needs slider; shuffle arrival order and compare counts by event time vs processing time; late events and windows |
| F | Serving and speed (`serving-performance`) | Pay for an answer at query time or in advance. | Row-count slider, scan vs index, aggregate table freshness |
| F | Alternative shapes and patterns (`alternative-shapes`) | Star, snowflake, wide table, Vault, Mesh and feature tables solve problems at different levels. | Compare shapes on joins/duplication/maintenance; sort patterns by level of abstraction |
| F | Lineage (`lineage`) | What does this number depend on, and what depends on it? | Trace a field back; rename a source column and see what breaks |
| F | *Optional:* Semantic layer and metric definitions (`semantic-layer`) | A metric is a definition, not a query. | The same "revenue" computed five ways; define it once, change the definition, every report follows |
| F | *Optional:* Observability and freshness (`observability`) | Tests check claims you thought of; monitoring notices what you did not. | Stream of daily loads with late, missing and oddly sized data; set thresholds and see what a test misses and a monitor catches |
| F | *Optional:* Governance and personal data (`governance`) | Every column has an owner, a sensitivity and a lifetime. | Label columns; pick mask, hash or drop per role; a deletion request travels through the layers |
| F | *Optional:* File formats and partitioning (`file-formats-partitioning`) | How data is laid out in files decides how much a query must read. | Choose row-based text vs columnar files and a partition key; run a query and see files and bytes read; pick a partition key that does not match the query |

Decisions recorded: ELT and cleaning were merged into one chapter; the former "performance and alternative patterns" chapter was split in two (serving and speed; alternative shapes and patterns). No real PostgreSQL is used anywhere; all pages simulate their data in the browser.

Decisions for `grain-and-star`: key reuse is covered in a short version (history of changing attributes stays in `history-scd`); dimension types discussed here are regular, date (role-playing) and degenerate; snowflake, bridge tables and conformed dimensions stay in `alternative-shapes`.

Decisions for the extended outline (December 2026):
- New chapters, in Part E: `incremental-cdc` (after `next-batch`: how the pipeline learns what changed), `orchestration-backfill` (after `idempotency`: a backfill is a rerun) and `batch-streaming` (last in Part E: late data and event time). Conceptual only; no Kafka, Airflow or Spark.
- Optional chapters in Part F, built only if the lectures cover them: `semantic-layer`, `observability`, `governance` and `file-formats-partitioning`. The last one extends `workloads` conceptually; it sits in Part F so the optional chapters stay together and the numbers of the main chapters stay stable. It can move to Part A if you prefer. They show as "Optional" on the contents page.
- Folded into existing chapters instead of becoming chapters: medallion architecture (bronze, silver, gold) as a "same idea, other names" panel in `layers`; reverse ETL as a closing section of `serving-performance` (ties to idempotency and freshness); lake vs warehouse vs lakehouse as a comparison in `alternative-shapes`.

Decisions for `history-scd`: only Type 1 and Type 2 are modelled (Types 3 to 6 are not shown); a per-attribute decision section was added; late-arriving changes are left to `incremental-cdc` and `orchestration-backfill`. Validity periods are half-open: the end date belongs to the next row, as in dbt snapshots.

## Decisions for `workloads` (built)
- Simplified block model (12 values per block in the small table, 100 in the scale model); no compression, indexes or caching.
- Slovak terms riadkové úložisko, stĺpcové úložisko and blok are confirmed and kept in the central dictionary `shared/js/terms.js`.
- `data-shapes` section 4 (schema on write vs on read) stays distinct from the schema drift in `next-batch`.

## Decisions for `data-shapes` (built)
- Order 1001 in four shapes (CSV, nested JSON, JSON Lines, wide table); a fourth line is lost only in the wide table.
- Flatten and explode: predict the row count, then an inner vs left unpack with an empty-list order (order 1004).
- Schema on write vs on read stays distinct from the schema drift in `next-batch` (a bad value in a record, not a changed source column).

## Decisions for `layers` (built)
- Medallion names are a toggle inside section 1, not a separate section.
- Section 3 was reworked into six changes (two loud, two silent, two harmless). The student predicts what happens and where the edit goes; a graph shows the effect in a one-script and in a layered design. No SQL is simulated.

## Decisions for `elt-and-cleaning` (built)
- The "quarantine or drop" comparison is a toggle inside the cleaning lab (section 3), not a separate section.
- Cleaning is a fixed rule table, not real SQL. For the negative quantity, "fix as a return" and "quarantine" are both sound; "drop" is marked as changing the numbers.
- Rule change in section 2: the source keeps only the latest day, so ETL can rebuild 1 of 3 days and ELT all 3.

## Decisions for `dependencies` (built)
- "View or table" stays a separate section 4, not a toggle in the graph section.
- Costs are made-up units. A table is read at cost 1 and rebuilt at each refresh; a view is recomputed with its whole chain on every read.
- Section 3 offers three added dependencies: two create a cycle, one is harmless. Removing the newly added edge is the sound repair; cutting a real edge breaks the loop but the page marks it as wrong.

## Decisions for `data-quality` (built)
- "What happens when a test fails?" stays a separate section 4, not merged into the incidents section.
- Tests are shown as query text with results from a fixed rule table; no real SQL or dbt. Quarantining a duplicate removes only the extra copy; quarantining everything loses real sales, which the page shows as a revenue error.
- Incidents reuse problems from earlier chapters (duplicates, missing customer, cents instead of euros).

## Decisions for `incremental-cdc` (built)
- Four methods (full reload, watermark on updated_at, watermark on id, log-based CDC) run over three days against a source with three awkward behaviours: a late commit, a silent bulk update and a hard delete.
- Section 3 lets the student switch each behaviour on and off and add a one-day lookback to the timestamp method; the lookback links to `idempotency` (re-reading rows must be harmless).
- Section 4 sorts four sources into the method that fits.

## Decisions for `orchestration-backfill` (built)
- One week, three jobs a day (load, transform, report). A "depends on past" switch makes each day's transform need the previous day's, so a failure cascades and a backfill must reach later days.
- Retry prediction: 3 runs when days are independent, 11 with depends on past. Backfill lab: a rerun can fix, double (append instead of replace), leave stale or waste days. Raw data is kept, so no new load.
- Section 4 separates the run time from the logical date (the day a run processes).

## Decisions for `batch-streaming` (built)
- Freshness need picks the simplest approach (daily, hourly, micro-batch, streaming); complexity is a rough 1-5 scale, not a measurement.
- Event time versus processing time is shown on ten purchases in three arrival scenarios, with five-minute windows.
- Allowed lateness is a separate section: waiting longer makes windows complete but later (4 minutes completes the late scenario).

## Decisions for `serving-performance` (built)
- Cost is counted in blocks read: scan, index and column read, with a small penalty for rebuilding whole rows from columns. Views and stored tables are compared in one section (a view stores nothing, a stored table pays per rebuild); reverse ETL closes the chapter with insert versus upsert.

## Decisions for `alternative-shapes` (built)
- Five shapes of one dataset (star, snowflake, wide table, Data Vault, feature table). Data Vault has a full panel in section 1 (hub, link, satellite and a history demo). Data Mesh is one card in section 3. Lake, warehouse and lakehouse is a short comparison table in section 4.

## Decisions for `lineage` (built)
- Column-level graph over a small dbt-style project. Section 2 (impact of a change) and section 3 (model-level versus column-level) are kept separate, because the over-reporting contrast is the lesson.

## Decisions for the four optional chapters (built)
- `semantic-layer`: three sections (one word with several definitions; define once and see drift; ratio metrics cannot be averaged).
- `observability`: which check sees which incident (usual tests versus monitors), freshness against a promise, and alert thresholds on a series with a weekly pattern.
- `governance`: classify columns, a report inherits the highest sensitivity (hashing does not make data anonymous), and erasure across six copies. Not legal advice.
- `file-formats-partitioning`: row versus columnar, partition key that matches the filter, and partitions that are too fine.
