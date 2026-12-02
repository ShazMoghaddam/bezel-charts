# Contributing to Bezel Charts

Thanks for helping. Bug reports, new options and new chart types are all welcome.

## Setup

```sh
npm install
npm run serve   # then open http://localhost:4173/site/
npm run check   # build, tests and the size budget
```

There's no build step for development: the site loads `src/` directly as ES modules. Run `npm run build` before you commit, so `dist/` matches `src/`. CI checks this.

The browser test needs Python and Playwright:

```sh
pip install playwright && python3 -m playwright install chromium
npm run test:browser
```

## Adding an option

1. Read it in the chart files that should use it. Options arrive camelCased, so `goal-label` is `o.goalLabel`.
2. Add the attribute name to `ATTRIBUTES` in `src/element.js`.
3. Add a control to `FIELDS` in `site/studio.js`, with `only` listing the charts it changes, and add it to `ORDER` so the generated code puts it in a sensible place.
4. Document it in the README.

## Adding a chart type

1. Create `src/charts/your-chart.js` exporting a function `(o, th) => svg string`. Use `tile()` from `src/core/tile.js` for the frame, heading and headline number, and the helpers in `src/core/util.js` for parsing, formatting and text.
2. Add its name to `NAMES` in `src/render.js`, create `src/entries/your-chart.js` like the others (it registers the chart and defines `<bezel-your-chart>`), import that entry in `src/index.js`, and add `./your-chart` to `exports` in `package.json`. Give it a budget in `scripts/size.mjs`.
3. Give it a data table: set `yourChart.table = function (o) { ... }` returning `{ head, rows }`, with every value the chart shows, formatted the same way. Screen readers get it as a hidden table.
4. Add cases to `test/render.test.js`, including empty data, one value, negatives and very large numbers.
5. If the chart exists in the Python package, add the same cases to `scripts/py-fixtures.mjs` and run `npm run fixtures`.
6. Add it to `CHARTS`, `PRESETS` and the relevant `FIELDS` in `site/studio.js`, and add an example card to `site/index.html`.

## The Python package

`python/` holds a line-by-line port of the renderers. Its tests compare the Python output with fixtures drawn by the JavaScript, so the two can't drift apart.

```sh
npm run fixtures                          # redraw python/tests/fixtures from src/
cd python && pip install -e ".[test]" && pytest
```

Change a chart in `src/charts/` and its port in `python/src/bezel_charts/charts/` in the same pull request. CI regenerates the fixtures and fails if they differ from the committed ones.

## Guidelines

- No runtime dependencies.
- Charts are pure: the same options and theme always give the same SVG.
- Escape any text that comes from attributes with `esc()`.
- Give every mark a `data-tip` or a `hit()` target so it has a tooltip, and a summary for screen readers. The arrow keys visit these in order, so add them in the order a reader would expect, and mark repeats with `data-skip`.
- Where several series share a chart, let `dash`, `markers` or `patterns` tell them apart as well as colour.
- Respect `prefers-reduced-motion`, and keep animation in the classes from `src/core/tile.js`.
- Check new work at phone, tablet and desktop widths, in light and dark.
- Keep the full bundle and each chart file within their budgets in `scripts/size.mjs`. Helpers only some charts use belong in their own module, like `src/core/series.js` or `src/core/xy.js`, so the other charts' files don't load them.
- Run `npm run check` before opening a pull request.

## Releasing

The web components and the Python package are released separately, each from its own tag.

**Web components (npm, jsDelivr and GitHub)**

1. Bump `version` in `package.json` and `package-lock.json` and `version` in `src/index.js`, and move the changelog's "Unreleased" notes under the new version in `CHANGELOG.md`. Start the entry with a **Changes chart output:** line, yes or no, and if yes, say which charts and how.
2. Run `npm run check`, commit (including `dist/`), and merge the pull request.
3. Tag the merge commit on `main` and push the tag: `git tag v1.2.0 && git push origin v1.2.0`.
4. The **Publish npm package** workflow checks the tag matches `package.json`, runs the checks again and publishes to npm. jsDelivr picks up the tag on its own.
5. Create the GitHub release from the tag, with the changelog notes.

**Python package (PyPI)**

1. Bump `__version__` in `python/src/bezel_charts/__init__.py` and update `python/CHANGELOG.md`.
2. Merge, then tag with a `py-` prefix: `git tag py-v1.2.0 && git push origin py-v1.2.0`.
3. The **Publish Python package** workflow tests, builds and publishes to PyPI.

Keep the two packages on matching versions when a release changes both.

**Which releases may change how charts look**

Projects commit charts drawn with Bezel Charts and check them byte for byte, so a change to the output fails their CI until they redraw. To keep that predictable:

- A **patch** release must not change any chart's SVG. Before tagging one, run `npm run fixtures` and check `git diff v1.12.1 -- python/tests/fixtures` (with the last release's tag) shows nothing. The fixtures are the SVGs the real charts draw for a wide set of inputs, so any change to the output shows up there.
- A **minor** release may change the output. Say which charts change and how under **Changes chart output** in both changelogs.
- `.github/workflows/redraw-charts.yml` is used by other projects at a release tag. Treat a change to its inputs as a change to the API: add, don't rename or remove, within a major version.
