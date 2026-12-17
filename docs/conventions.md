# Conventions

## Rules every chapter follows
- **One mental model per chapter**, stated in one sentence at the top.
- **Predict, then reveal.** Before a widget shows its result, the student commits to a guess where it makes sense.
- **A "break it" control** (inject a duplicate, a late record, a crash, a renamed column) wherever a concept protects against a failure.
- **Everything is simulated.** No real database runs in the page. The engine is plain JavaScript on a few dozen made-up rows, labelled "Sample data" where it first appears.
- **Both languages from the start.** Every visible string lives in `strings.en.js` and `strings.sk.js`. Code identifiers (column names, SQL, dbt names) are not translated.
- **A bridge line to the real tool** (dbt, PostgreSQL) at the end, one or two sentences.
- **Colour is never the only signal.** Class and status chips also carry a symbol and a label.

## Where things go
| What | Where |
|---|---|
| Colours, fonts, shared components | `shared/css/theme.css` |
| Language, helpers, start-up | `shared/js/lab.js` |
| Reusable widgets (self-check) | `shared/js/widgets.js` |
| Translated terms used across chapters (`{$term}` placeholders) | `shared/js/terms.js` (load it after widgets.js in each page) |
| Text used on several pages | `shared/js/strings.en.js`, `strings.sk.js` |
| Chapter order, parts, titles | `chapters.js` (order of the array = chapter order) |
| Chapter data and logic (testable) | `chapters/<slug>/engine.js` |
| Chapter UI | `chapters/<slug>/chapter.js`, `chapter.css`, `index.html` |
| Chapter text | `chapters/<slug>/strings.en.js`, `strings.sk.js` |
| Tests | `tests/<slug>.engine.test.js` |

## Adding a chapter
1. Copy `chapters/_template/` to `chapters/<slug>/`.
2. In `chapters.js`, set the entry's `status` to `"ready"` (entries for all chapters already exist).
3. Set `data-chapter` in `index.html` to the slug.
4. Put data and logic in `engine.js`, write tests, then build the UI.
5. Run `npm test`, open the page in both languages, commit on a branch `chapter/<slug>`.

## Renumbering
Chapter numbers are computed from the order of `LAB_CHAPTERS`. To renumber, move entries. No file or folder is renamed, because folders use slugs.

## Running locally
Open `index.html` in a browser (works from disk), or run `npm run serve` and visit http://localhost:8000.

## Quiz answer order
Write each quiz question with the correct answer first (`a: 0`). `LAB.makeQuiz` shuffles the options when the page loads and again on Reset, and keeps the order when the language changes. Do not write options that refer to their position ("all of the above").

## Colour theme
- `theme.css` defines light and dark tokens. Auto follows the system; `LAB.setTheme("light"|"dark"|"auto")` overrides it and saves the choice in `localStorage` (`lab.theme`).
- The switch is injected into `.top` by `LAB.syncTheme()`, so chapters need no markup for it. Every `index.html` has a small script in `<head>` that applies the saved theme before the page paints (the template has it).
- Use theme variables only. For text on an accent or status colour, use `var(--accent-ink)`, not `#fff`.
