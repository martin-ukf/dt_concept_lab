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
| D | Remembering history (`history-scd`) | A dimension row is a claim about a period. | Change an attribute; Type 1 vs Type 2 on a timeline |
| E | **The next batch arrives (`next-batch`)** — ready | Every incoming record is new, changed, a duplicate or late. | Classify records; strategy lab with timeline; schema drift policies |
| E | **Idempotency and restart (`idempotency`)** — ready | Running a step twice equals running it once. | Kill a run at any step and rerun; append vs upsert vs replace |
| F | Serving and speed (`serving-performance`) | Pay for an answer at query time or in advance. | Row-count slider, scan vs index, aggregate table freshness |
| F | Alternative shapes and patterns (`alternative-shapes`) | Star, snowflake, wide table, Vault, Mesh and feature tables solve problems at different levels. | Compare shapes on joins/duplication/maintenance; sort patterns by level of abstraction |
| F | Lineage (`lineage`) | What does this number depend on, and what depends on it? | Trace a field back; rename a source column and see what breaks |

Decisions recorded: ELT and cleaning were merged into one chapter; the former "performance and alternative patterns" chapter was split in two (serving and speed; alternative shapes and patterns). No real PostgreSQL is used anywhere; all pages simulate their data in the browser.

Decisions for `grain-and-star`: key reuse is covered in a short version (history of changing attributes stays in `history-scd`); dimension types discussed here are regular, date (role-playing) and degenerate; snowflake, bridge tables and conformed dimensions stay in `alternative-shapes`.
