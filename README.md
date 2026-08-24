# Loop

> **Describe it. Get a designed site, every time.**

Loop turns a single sentence into a complete, self-contained website. Type
"a landing page for a coffee subscription called Roastly" and get back a
designed, versioned page you can preview live and export as one HTML file.
No build step, no dependencies, no lock-in.

**TL;DR** — Loop is a managed generation harness built on SolidStart. You
describe a site in plain language; it generates a full page, stores every
version in a local SQLite database, and lets you preview or export anytime.

&nbsp;

## How the loop works

> **Describe → generate → ship, on repeat.**

Each generation is a new, immutable version. Nothing is ever lost — roll back
to any prior version from the sidebar. One SQLite file (`loop.db`) is the
single source of truth for every project, version, and prompt.

**TL;DR** — The product loop is describe, generate, preview, version, export.
State lives in a local SQLite store, so your work survives restarts and is
inspectable on the **Database** tab.

&nbsp;

## Getting started

> **One command to generate.**

Loop runs on [SolidStart](https://solidjs.com/) with a native SQLite driver.
You need Node 18+ and pnpm.

**TL;DR** — Install with `pnpm install`, then `pnpm dev` to start the app.

```bash
cd solidstart
pnpm install
pnpm dev      # vinxi dev server
pnpm build    # production build via vinxi
pnpm start    # serve the built app
```

The first request creates `loop.db` automatically. All generated sites are
written there; the **Database** tab in the UI shows every row.

&nbsp;

## Architecture

> **SolidStart front, SQLite back, pure generator in the middle.**

The codebase is three clean layers with no hidden state: a typed domain core,
a thin API surface, and reactive SolidJS components that render it.

**TL;DR** — `src/lib/` holds pure logic (types, prompt parsing, HTML
generation, SQLite access, data mapping); `src/routes/api/` exposes it over
HTTP; `src/components/` and `src/routes/` render the UI.

| Layer        | Path                       | Role                                                        |
|--------------|----------------------------|-------------------------------------------------------------|
| Domain core  | `src/lib/types.ts`         | `Project`, `Version`, `Palette`, `ParsedIntent`             |
| Generation   | `src/lib/generate.ts`      | Pure `prompt → full HTML document`                          |
| Parsing      | `src/lib/parse.ts`         | Extracts product, type, palette, features from a sentence   |
| Persistence  | `src/lib/sqlite.ts`        | `better-sqlite3` connection + schema migration              |
| Data access  | `src/lib/repo.ts`          | SQL rows ↔ domain shapes (the single mapping layer)         |
| API client   | `src/lib/api.ts`           | Thin `fetch` wrapper for the browser                        |
| Server API   | `src/routes/api/projects/*`| CRUD + generate endpoints backed by SQLite                  |
| UI           | `src/components/*`         | `Header`, `Harness` (prompt + preview), `DatabasePanel`     |

Generated HTML is fully self-contained — inline styles, inline copy, no
external assets — so an exported file opens anywhere.

&nbsp;

## Versioning & releases

> **Conventional commits, automatic changelog.**

This repo uses [Husky](https://typicode.github.io/husky/) +
[commitlint](https://commitlint.js.org/) to enforce
[Conventional Commits](https://www.conventionalcommits.org/), and
[semantic-release](https://semantic-release.gitbook.io/) to turn those commits
into version bumps, a changelog, and GitHub Releases.

**TL;DR** — Write commits like `feat: add export button` or `fix: palette
contrast`. Push to `main` and semantic-release does the rest automatically.

```bash
# hooks run automatically on commit / push
git commit -m "docs: add README"        # ✅ passes commitlint
git commit -m "added readme"            # ❌ rejected — needs a type:

# release (run by CI on main)
pnpm release                            # semantic-release → tag + changelog + GitHub Release
```

Commit types driving versions: `fix:` → patch, `feat:` → minor,
`BREAKING CHANGE` → major. The `pre-commit` hook runs `pnpm build` so a broken
tree never lands.

&nbsp;

## The generated aesthetic

> **White canvas, black ink, quiet hierarchy.**

Every output follows a restrained editorial system: generous whitespace, a
single type family, numbered features, and a muted palette chosen per
generation. No gradients, no saturation, no emoji — the structure carries the
design.

**TL;DR** — Pages use a Scandinavian-inspired system (Inter typography, ink at
varied alpha, restrained radii). Six palettes (`indigo`, `emerald`, `rose`,
`amber`, `slate`, `sky`) are rotated per generation for variety.

&nbsp;

## Config

> **One file, one schema, no secrets.**

Loop keeps configuration to a minimum. Environment-specific values live in
`;` rather than the repo.

**TL;DR** — There is no `.env`. The only persistent artifact is `loop.db` at
the package root. Add `loop.db*` to your global gitignore if you fork it.

| Setting          | Where                | Default                          |
|------------------|----------------------|----------------------------------|
| Database path    | `src/lib/sqlite.ts`  | `loop.db` (package root)         |
| Server preset    | `app.config.ts`      | `node-server`                    |
| Typography       | `generate.ts`        | System UI / Inter stack          |

&nbsp;

## Roadmap

> **From one page to owned DOM.**

This is the foundation: a fast, local, versioned harness that makes generating
a designed page as easy as describing it. Next is making every block a thing
you can place, price, and own.

**TL;DR** — Coming soon: a visual, block-by-block editor where each DOM
element is a movable, billboard-style unit — drag to arrange, click to edit,
and a built-in economy so placements cost and earn. No PhD required; a child or
a grandma composes "PhD-level" sites from simple rules, while the emitter
handles verified rendering and the money logic behind it.

&nbsp;

## License

> **The work is yours.**

Export a site and it belongs to you — a single HTML file with zero runtime
dependencies.

**TL;DR** — Generated output is yours, unconditionally. The harness itself is
provided as-is; see LICENSE (add one when you ship).
