# AngularTS documentation

Terlan generates the site from the Markdown in [content](content/) and the
layout in [templates/docs.terl.html](templates/docs.terl.html). Read the
[style guide](STYLE_GUIDE.md) before changing prose or examples.

## Build and preview

Install Node.js 24 and [Terlan 0.0.10](https://github.com/terlan-lang/terlan/releases/tag/v0.0.10).
Place `terlc` on your PATH or set `TERLC` to its absolute path. Run these
commands from the repository root.

| Command | Purpose |
| --- | --- |
| `make docs-serve` | Build and preview at http://localhost:4173/ |
| `make docs-build` | Generate the static site in `docs/public/` |
| `make docs-check` | Run renderer tests, build the site and check published local links and fragments |
| `make docs-requirement` | Regenerate TypeDoc and run the framework documentation checks |

Rebuild after editing. Run `make release-build` first if the examples need
changes from the framework source. The site uses the checked-in distribution
and TypeDoc output by default.

To reproduce the GitHub Pages checks locally, run the following in `docs/`.

```bash
npm ci
npx playwright install chromium
export DOCS_URL=https://angular-wave.github.io/angular.ts/
npm test
npm run test:browser
```

The browser test serves the generated files on an ephemeral loopback port.
The [Pages workflow](../.github/workflows/gh-pages.yml) supplies the deployment
URL and verifies the Terlan archive against a pinned SHA-256 digest.

## Write pages

Keep YAML metadata at the start of each Markdown file. Use `title`,
`description`, and a numeric `weight` for ordered pages. Set `linkTitle` for
a shorter menu label and `aliases` for old routes. An `_index.md` file defines
a section. A file such as `content/docs/guides/server-first.md` publishes at
`/docs/guides/server-first/`.

Use ordinary Markdown links such as `[Introduction](/docs/get-started/introduction/)`.
The builder applies the deployment prefix. Use `@package-version@` for the
current AngularTS package version in install instructions.

To show a source file and its running example, put each link in a separate
paragraph with the labels below.

```md
[Source](/examples/counter/counter.html)

[Live demo](/examples/counter/counter.html)
```

Keep example files under `static/examples/<name>/`. A demo runs in its own
iframe. For HTML fragments the build loads AngularTS and any adjacent script
with the same basename. Full HTML documents control their own startup.
Use fenced code blocks for inline samples.

## How the site builds

[The build script](scripts/build.mjs) converts page metadata to Terlan
`@page` declarations and generates Markdown imports in a temporary project.
`terlc static emit --docs` renders the pages, navigation, breadcrumbs, page
outline, pagination, redirects and search index. The Markdown helper handles
literal code, syntax highlighting, pipe tables and example links. The final
step adds the static assets, example runtime, TypeDoc pages, sitemap and 404
page. The link checker reads each HTML document's base path independently.
