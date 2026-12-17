# Concept Lab: context for Claude Code

## What this project is
An interactive, bilingual (English and Slovak) guide to the ideas behind a data pipeline, for undergraduate students of a Database Technologies course. Students already know SQL and normalised design. The guide teaches the mental models behind the hands-on labs (PostgreSQL, SQL, dbt). It does not replace the labs. Inspired by the style of https://learnai.robennals.org/ (a chapter per idea, widgets you can poke, drag and break).

## Agreements already made
- **Scope:** mental models and concepts only. Ignore the semester project. No tool work (dbt CLI, Git, PostgreSQL setup) in the guide.
- **No real PostgreSQL.** Every page simulates data in the browser with plain JavaScript on a few dozen made-up rows, labelled "Sample data".
- **Both languages from the start.** All visible text lives in `strings.en.js` and `strings.sk.js`. Code identifiers (column names, SQL, dbt names) are not translated.
- **Chapter list:** 20 entries in `chapters.js` (status "ready", "planned" or "optional") (the former "ELT" and "cleaning" chapters were merged; the former "performance and alternative patterns" chapter was split in two). The array order is the chapter order; numbers are computed. Folders use slugs, never numbers.
- **Numbering and Slovak terminology are deliberately postponed.** Slovak terms are provisional, see `docs/glossary.md`. Do not "fix" them silently; add open questions to the glossary.
- **Show a plan before building a chapter.** For each new chapter, first present the mental model, the visuals and the interactions, and wait for approval.
- **Each chapter:** one mental model stated in one sentence; predict-then-reveal where it fits; a "break it" control; a short bridge line to the real tool; a self-check. Details in `docs/conventions.md`.
- Where a widget's effect is not obvious, make cause and effect visible (see how "Choose a load strategy" in `next-batch` shows presets, steps, a live summary and a flow strip). An earlier version confused the author because presets changed the page without any visible cue.

## Structure
`index.html` contents page; `chapters.js` manifest; `shared/` theme, runtime, widgets, shared strings; `chapters/<slug>/` one chapter (`engine.js` pure logic, `chapter.js` UI, `chapter.css`, `strings.*.js`, `index.html`); `chapters/_template/` starting point; `tests/` engine tests; `docs/` plan, conventions, glossary.

## How to work
- Classic scripts only (no modules, no build step), so pages also open from disk.
- Put logic in `engine.js` and test it in `tests/`. Run `npm test` before every commit.
- Check each page in both languages and on a narrow screen.
- One branch per chapter: `chapter/<slug>`; merge through a pull request.
- Visual style: tokens in `shared/css/theme.css` (light and dark). Chips carry a symbol and a label, never colour alone.

## Status and next steps
- Ready: `workloads` (chapter 1), `data-shapes` (chapter 2), `layers` (chapter 3), `elt-and-cleaning` (chapter 4), `dependencies` (chapter 5), `data-quality` (chapter 6), `incremental-cdc` (chapter 10), `orchestration-backfill` (chapter 12), `batch-streaming` (chapter 13), `serving-performance` (chapter 14), `alternative-shapes` (chapter 15), `lineage` (chapter 16), `semantic-layer` (chapter 17), `observability` (chapter 18), `governance` (chapter 19), `file-formats-partitioning` (chapter 20), `grain-and-star` (chapter 7 in the current order), `history-scd` (chapter 8), `next-batch` (chapter 9) and `idempotency` (chapter 11).
- Shared styles for option groups, shortcut buttons, live summary and notes now live in `shared/css/theme.css`.
- Suggested next: all 20 chapters are built. Remaining work is review: Slovak terminology, chapter numbering, licence, and a read-through for tone and length.
- Open decisions: licence (suggested MIT for code, CC BY-SA 4.0 for text), Slovak terminology, whether to turn on GitHub Pages.
