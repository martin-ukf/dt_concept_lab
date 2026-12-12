# Data Engineering Concept Lab

An interactive, bilingual (English / Slovak) guide to the ideas behind a data pipeline. Every chapter teaches one mental model through widgets students can poke, drag and break. It accompanies the hands-on labs (SQL, PostgreSQL, dbt) and does not replace them.

**Status:** prototype. One chapter is ready: *The next batch arrives*. See `docs/chapter-plan.md` for the rest.

## Try it
Open `index.html` in a browser, or run `npm run serve` and visit http://localhost:8000. There is no build step and nothing to install.

## Structure
```
index.html            contents page (built from chapters.js)
chapters.js           chapter order, parts, titles, mental models
shared/               theme.css, lab.js (language + helpers), widgets.js, shared strings
chapters/<slug>/      one folder per chapter: index.html, chapter.js, chapter.css, engine.js, strings.{en,sk}.js
chapters/_template/   copy this to start a new chapter
tests/                unit tests for chapter engines (npm test)
docs/                 chapter plan, conventions, glossary
```

## Develop
- `npm test` runs the engine tests (Node 18+, no dependencies).
- Add a chapter: see `docs/conventions.md`.
- Work on a branch per chapter, `chapter/<slug>`, and merge through a pull request.

## Publish with GitHub Pages
Repository **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)`**. The site is then at `https://<your-user>.github.io/<repo-name>/`. (Pages on a private repository needs a paid GitHub plan; a public repository works on the free plan.)

## License
Not chosen yet. Decide before making the repository public. A common split is MIT for the code and CC BY-SA 4.0 for the text and images.
