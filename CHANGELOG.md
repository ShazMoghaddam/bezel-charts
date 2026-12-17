# Changelog

## 1.18.1 (2026-12-17)

A fix for negative values on horizontal bars, which drew as empty tracks.

**Changes chart output:** yes, for horizontal bars with a value below 0 only. Those charts drew an empty track for every negative value, so any committed copy is wrong and worth redrawing. Every other chart, horizontal bars with no negative values included, draws exactly the same SVG as in 1.18.0. Of the existing parity fixtures, only the two horizontal cases with negative values change.

### Fixed

- **Negative values on horizontal bars:** with `horizontal` and any value below 0, the scale runs from the lowest value (or goal) to the highest, through 0, and a solid zero line marks where 0 falls. Positive bars grow right from it and negative bars grow left, each drawn to its true length, so a short bar never overstates its value. Each row's track still spans the full width.
- **Goals on that scale:** a goal uses the same scale, so `goal="0"` sits on the zero line and a goal below 0 is drawn too. Before, horizontal bars only drew goals above 0.
- **Grouped and stacked:** grouped horizontal bars work the same way. In a horizontal stack, positive parts run right from the zero line and negative parts left, each with the usual hairline gap.
- **Animation:** with `animate`, negative bars grow leftwards out of the zero line. The shared animation CSS is unchanged, so animated charts with no negative values are byte for byte the same.
- **Python:** the same fix in `bc.bars(..., horizontal=True)`, drawing the same SVG byte for byte. See the [Python changelog](python/CHANGELOG.md).

### Docs

- README: how horizontal bars show negative values, with an example, in both READMEs.
- README: version pins in the examples move to 1.18.1.

### Size

- The fix adds about 0.3 kB gzipped to the bars file (14.8 kB, within its 15 kB budget) and to the full bundle (39.2 kB). The size table in the README shows the new figures.

### Tests

- New parity cases: all negative, mixed (the Doha, Hong Kong and Beijing example), grouped mixed, goals at 0 and below 0, a missing value, `hide-values`, stacked mixed and stacked all negative with patterns, animation, and a chart with no negative values but a negative goal, which draws as in 1.18.0. Python matches the JavaScript SVG byte for byte.

## 1.18.0 (2026-12-17)

Custom themes, so charts can match the page they sit on. Built for the black-and-amber "departures board" look of [Global Aviation in Charts](https://github.com/ShazMoghaddam/global-aviation-in-charts).

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.17.0 unless you pass a custom theme, and every existing parity fixture is unchanged.

### New

- **Custom themes:** `theme` takes an object as well as `"light"`, `"dark"` and `"auto"`. It starts from `base` (`"dark"` when left out) and replaces any of `tile`, `bezel`, `fg`, `muted`, `grid`, `up`, `down` and `palette`. See [Custom themes](README.md#custom-themes).
- **Checked up front:** colours must be `#rgb` or `#rrggbb`, and `palette` a list of at least one. An unknown key, a bad base, a bad colour or invalid JSON raises a clear error naming the key, worded the same in JavaScript and Python.
- **Web component:** the `theme` attribute takes the theme as JSON, and the new `chart.theme` property reads it back as an object or sets one. A theme set before the element's script loads is kept, and `data.theme` works too. A custom theme stays as set when the viewer switches dark mode or the page changes `data-theme`, and `resolvedTheme` gives its base. Focus outlines take the theme's text colour.
- **Python:** `theme={...}` on every chart, drawing the same SVG byte for byte. See the [Python changelog](python/CHANGELOG.md).

### Fixes

- **Gauge zones:** the default middle zone no longer assumes a palette of six colours, so a short custom palette can't leave it without one. Built-in themes draw exactly as before.

### Docs

- README: a "Custom themes" section listing every key, what it colours and its default in dark and light, how partial overrides work, and a departures-board example, in both READMEs.
- README: the size table shows the new figures, and version pins in the examples move to 1.18.0.
- Python README: the pie example image is redrawn with the 1.16.1 pie, so it no longer shows the old dashed-stroke drawing.

### Size

- The theme code adds about 0.5 kB gzipped to each chart file. Budgets for the full bundle, line, area, histogram, scatter, radar and treemap go up by 1 kB, following the rule in `scripts/size.mjs`.

### Tests

- New parity cases draw every chart type in a custom theme, plus a light base, JSON text, `color` and `background` over a theme, an empty theme, a one-colour palette on gauge zones, waterfall rises and falls, and text on a custom tile in treemaps and matrices. Python matches the JavaScript SVG byte for byte.
- `test/themes.test.js` and `python/tests/test_themes.py` check the merging, the errors, that the built-in themes are never changed, and that a theme with no overrides draws exactly like its base on every chart.
- Element tests for the JSON attribute, the `theme` property, `data.theme`, errors and a theme set before the element loads. Snapshot tests check a custom theme is saved with its keys sorted.

## 1.17.0 (2026-12-15)

Years on a scatter plot's x axis. Found while charting films by year and running time for [taste-in-charts](https://github.com/ShazMoghaddam/taste-in-charts).

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.16.2 unless you use the new option, and every existing parity fixture is unchanged.

### New

- **`x-years` on scatter plots:** the x values are years. Ticks are whole years with no thousands separator (`1980`, `2000`, `2020`, where before they read `1,960` to `2,040`), and the axis spans the data instead of rounding out past it to whole steps. Tooltips and the data table write each year the same way, and `decimals`, `compact` and `lang` don't apply to x. If every point is in the same year, the axis runs from the year before to the year after. See [`<bezel-scatter>`](README.md#bezel-scatter).
- **Studio:** a "The x values are years" toggle for scatter plots.
- **Python:** `x_years=True` on `bc.scatter()`, drawing the same SVG byte for byte. See the [Python changelog](python/CHANGELOG.md).

### Docs

- README: what `x-years` changes, with an example, in both READMEs.
- README: version pins in the examples move to 1.17.0.

### Tests

- New parity cases for `x-years` (a spread of years with a trend line, three years in a row, and every point in one year), checked in Python against the JavaScript SVG.
- `test/scatter-years.test.js` checks the ticks, tooltips and data table, and that charts without the option are unchanged.

## 1.16.2 (2026-12-10)

A docs and dependencies release, so the npm page lists every chart.

**Changes chart output:** no. Every chart draws exactly the same SVG as in 1.16.1, and every parity fixture is unchanged.

### Docs

- **npm page:** the package description lists all 20+ chart types, including pies, radar charts, pictograms, scatter plots and matrices, and the keywords add `pie-chart`, `radar-chart`, `pictogram` and `scatter-plot` ([#46](https://github.com/ShazMoghaddam/bezel-charts/pull/46)).
- **README:** the note on size budgets no longer quotes an old 28 kB figure. It points to `scripts/size.mjs` and the size table, so it stays right as budgets change ([#46](https://github.com/ShazMoghaddam/bezel-charts/pull/46)).
- **README:** version pins in the examples move to 1.16.2.

### Dependencies

- **css-what 8.0.0 to 8.1.0** (dev only, through linkedom), fixing a Dependabot alert: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 and GHSA-9j36-46c5-8qff. It's used in tests and isn't shipped, so nothing users install is affected ([#47](https://github.com/ShazMoghaddam/bezel-charts/pull/47)).

## 1.16.1 (2026-12-10)

A fix for pie charts drawn in Chrome.

**Changes chart output:** yes, for the pie only. Every other chart, the donut included, draws exactly the same SVG as in 1.16.0, and every other parity fixture is unchanged.

### Fixed

- **Pie slices:** each slice was drawn as a dashed circle stroke as wide as the radius. At some sizes Chrome drew that badly, leaving a stray square at a slice edge, such as under the bottom-left slice of four equal quarters. Each slice is now a filled wedge (`<path>`) from the centre round to the edge, so the shape no longer depends on how a browser draws dashes. A pie with a single slice is a filled circle. Slices still fade in one after another when animated, and the thin lines between slices are unchanged.
- **Hover areas:** the invisible hover area on each pie slice is the same wedge, so tooltips line up exactly with the slice.
- **Static SVG:** `toSVG()` (and `hide-values`) now strip hover wedges as well as hover circles, so a saved pie carries no invisible shapes.

### Docs

- The README describes Bezel Charts as 20+ customisable SVG charts, so the count doesn't need changing with each new chart.

### Tests

- New pie tests: four equal quarters meet at the centre and at each quarter point with no gaps or overlaps, a single slice is a circle, a slice over half takes the long arc, and the static SVG keeps no hover wedges.
- Pie parity fixtures regenerated and checked in Python against the JavaScript SVG.
- Checked in Chromium: four equal quarters at widths from 320 to 360 px, 340 px included, in light and dark tiles. 1.16.0 showed the stray square; 1.16.1 doesn't.

## 1.16.0 (2026-12-09)

Charts people read values from, made for teaching: a value axis on bars, axes in steps you choose, a way to hide every value for quizzes, and three new charts: pie, pictogram and radar. Built for the Statistics strand of [Mathling](https://github.com/ShazMoghaddam/mathling), a KS2 maths app, and useful anywhere.

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.15.0 unless you use a new option, and every existing parity fixture is unchanged. The only new output is the new options' and the new charts'.

### New

- **A value axis on bars:** `axis` gives upright bars numbers up the left and dashed gridlines, like the line chart, so readers can work out each bar's value. It covers negative values, stacks and the goal line, and writes numbers like the line chart (`£10k`). Horizontal bars ignore it, as they already write each value beside its bar. See [`<bezel-bars>`](README.md#bezel-bars).
- **Steps:** `step` sets the gap between axis numbers and gridlines on bars, line, area and radar charts, such as `step="5"`. Both ends of the axis move out to whole steps, so values up to 23 in steps of 5 run from 0 to 25. On bars it turns the axis on by itself. It works with `min` and `max`, and is ignored on a log scale. A step that isn't a positive number, or one that would draw more than 21 gridlines, is ignored with one console warning, and the axis picks its own steps as before. See [Steps](README.md#steps).
- **Hiding values:** `hide-values` draws any chart without giving its values away, for quizzes and worksheets. It takes out value labels, the headline number, tooltips, the data click events read, the hidden data table and the arrow-key read-out, plus each chart's own numbers, such as the donut's total and percentages or the values beside horizontal bars. The chart's name says what it is, not what it shows ("Pets: bar chart"). It keeps the scales: axis numbers, radar rings, the pictogram's key, the gauge's range and the matrix's colour key. It wins over `show-values` and `stat`. See [Hiding values](README.md#hiding-values).
- **Pie:** `<bezel-pie>`, a donut with no hole and no total in the middle, with thin lines between slices. It shares the donut's options and drawing code. See [`<bezel-pie>`](README.md#bezel-pie).
- **Pictogram:** `<bezel-pictogram>`, a row of icons per label, each icon worth `per`, with a key such as "= 2 children" (`key-label`). A leftover is a cut icon to the exact part, with the rest of it shown faintly. Six built-in icons (`circle`, `square`, `star`, `heart`, `person`, `tick`), one for all rows or one per row, or your own with `icon-path`. A row needing more than 20 icons suggests a bigger `per` in the console. See [`<bezel-pictogram>`](README.md#bezel-pictogram).
- **Radar:** `<bezel-radar>`, one spoke per label and one shape per series, for scores across several qualities. Rings mark the scale, with `max` for the top and `step` for the gap. A missing value leaves its spoke out of the shape. See [`<bezel-radar>`](README.md#bezel-radar).
- That makes twenty-one charts: twenty chart types, plus grouped bars.
- **Python:** `bc.pie()`, `bc.pictogram()` and `bc.radar()`, and `axis`, `step` and `hide_values` everywhere they apply, drawing the same SVG byte for byte. See the [Python changelog](python/CHANGELOG.md).

### Fixed

- Two tests used "pie" as their example of a chart type that doesn't exist. They now use "sankey".

### Docs

- README sections for the new charts and options, with what each does in edge cases: awkward steps, too many gridlines, part icons, mixed icons, missing values and what `hide-values` keeps.
- Four new example charts in the Python README.

### Tests

- New parity cases for every new option and chart, and `hide-values` on every chart type, each checked in Python against the JavaScript SVG.
- `test/teaching.test.js`, `test/pie.test.js`, `test/pictogram.test.js` and `test/radar.test.js` check what the README promises, and the element tests cover `hide-values` taking out the table and the tab stop.

### Size

The full bundle is 38.0 kB gzipped, up from 34.8 kB, and its budget moves to 39 kB. A page with one chart loads 8.9 to 16.4 kB.

- The new chart files: pie 9.8 kB (11 kB budget), pictogram 11.0 kB (12 kB) and radar 11.2 kB (12 kB).
- Every chart file grows by about 0.3 kB, mostly for the shared `hide-values` code. That leaves some under the 0.3 kB of room the budgets keep, so by the usual rule: spark 11 kB, waterfall 13 kB, ring 10 kB, bullet 12 kB, matrix 13 kB, donut 11 kB.
- Bars, line and area also load the step code, in a small file of its own so other charts don't: bars 15 kB, line 17 kB, area 16 kB.

## 1.15.0 (2026-12-03)

Two fixes found while drawing the charts for [Website Blueprint](https://github.com/ShazMoghaddam/website-blueprint): treemaps no longer repeat a number, and an axis never mixes two styles of number.

**Changes chart output:** yes, in two places, both noted below. Every other chart draws exactly the same SVG as in 1.14.0.

### Fixed

- **Treemap shares:** when the values already are shares of a whole (a `%` suffix and a total of 100), each tile showed its value and then the same number again as its share, such as `57.2% · 57%`. Now it shows the value alone, and the tooltip, summary and data table drop the repeat too. A new `share` attribute overrides it either way: `share` always shows the share, `share="false"` never does. Other treemaps are unchanged.
- **Axis numbers:** an axis that reached 10,000 wrote its smaller numbers in full and its bigger ones short, so it could read `5,000` then `10k`. Now, once an axis reaches 10,000, its thousands are short too: `0, 5k, 10k, 15k`. Axes below 10,000 keep their commas. This applies to every axis: line, area, combo (both sides), waterfall, histogram, box plot and scatter (both axes). On a log scale, `1,000` next to `10k` becomes `1k`.

### Docs

- The README explains how axis numbers are written, and the treemap's new `share` attribute.

### Tests

- New parity cases for both fixes, checked in Python against the JavaScript SVG.
- Tests for treemap shares (automatic, forced on and off) and for axes either side of 10,000.


## 1.14.0 (2026-12-02)

A matrix chart: a grid heatmap of rows by columns, for sales by region and month, a correlation matrix, or which sports were at which Games.

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.13.0, and their parity fixtures are unchanged. The only new output is the new chart's.

### New

- **Matrix:** `<bezel-matrix>`, a grid of cells each shaded by its value. `values` holds one row after another, separated by `|`, `rows` names the rows and `labels` the columns. By default the scale runs from the lowest value (lightest) to the highest (strongest); `min="0"` starts it at zero. When values cross 0, negatives and positives get a colour each, strongest furthest from 0, and `min="-1" max="1"` keeps a correlation matrix's colours the same in every chart. `levels="Not held,Dropped,Held"` names the values instead, each level in its own colour with a legend. Missing cells and short rows are empty dashed outlines, `show-values` writes each value in white or near-black when it fits, and long column names lean over. Tooltips, the data table, the summary and screen readers give the row, column and value. Left and Right move a cell and Up and Down a row, and `bezel-click` gives the column as `index` and `label` and the row as `series` and `seriesName`. In the Studio, with a sample and file import, and on its own as `bezel-charts/matrix`. That makes eighteen charts. See [`<bezel-matrix>`](README.md#bezel-matrix).
- **Python:** `bc.matrix()` draws the same SVG byte for byte. A wide DataFrame drops straight in, so `bc.matrix(df.corr(), min=-1, max=1)` works as it is; a long one takes `x=`, `y=` and `value=`. See the [Python changelog](python/CHANGELOG.md).

### Docs

- The calendar heatmap's note about a grid heatmap now points to the matrix.
- A new README image, `docs/bezel-charts-18.png`, and social preview, both with the matrix. `bezel-charts-16.png` and `bezel-charts-17.png` stay, as the READMEs of earlier npm versions still point at them.
- The size table is measured again.

### Tooling

- esbuild 0.28.2, up from 0.24.2, which closes a Dependabot alert in the build tool (it was never part of the published package). The rebuilt `dist/` files differ in how they're bundled, not in what they draw.
- Five size budgets go up by 1 kB (bars, combo and treemap to 14, 14 and 12 kB, boxplot to 12 kB, progress to 10 kB). Each had less than the 0.3 kB of room the budgets are meant to keep, hidden by the size report rounding to one decimal place. The charts themselves didn't grow.
- CI and the Python tests can be started by hand from the Actions tab.

### Tests

- 30 new parity cases for the matrix, each checked in Python against the JavaScript SVG and data snapshot.
- `test/matrix.test.js` checks what the README promises about the matrix, and the element tests cover its arrow keys and clicks. The Studio browser test covers its import and levels.

### Size

The full bundle is 34.6 kB gzipped, up from 32.8 kB, and its budget moves to 35 kB. The matrix on its own is 11.6 kB, with a 12 kB budget. Every other chart file grows by about 0.05 kB for the shared arrow-key and click code, which leaves the gauge under 0.3 kB of room, so its budget moves to 10 kB. The treemap file grows by 0.2 kB because its text-colour code now lives in a file it shares with the matrix. None of them draws anything differently.

## 1.13.0 (2026-12-02)

Data snapshots: save what each chart says next to how it looks, so CI can tell the two apart.

**Changes chart output:** no. Every chart draws exactly the same SVG as in 1.12.1.

### New

- **Data snapshots:** `toSpec(type, options)` gives a chart's type and the exact options and data it was given, as JSON text to save next to its SVG (`revenue.spec.json` next to `revenue.svg`). Keys are sorted, `show-values`, `show_values` and `showValues` all become `showValues`, and missing values (`null`, `undefined`, `NaN`) become `null`. The Bezel Charts version is left out on purpose, so a new release never changes a snapshot. The Python package writes the same text for the same inputs, byte for byte, checked in CI across every test case. See [Keeping committed charts up to date](README.md#keeping-committed-charts-up-to-date).
- **Redraw charts workflow:** stops without committing if a redraw changes any `.spec.json` file, as that means the data behind a chart changed, not just how it looks. Projects without snapshots aren't affected.

### Docs

- The guide now says when to expect Dependabot's pull request: Dependabot waits until a release is three days old before opening a version update, so a new Bezel Charts version doesn't show up straight away.
- The grid heatmap moves to 1.14.0, so this release could ship on its own.

### Tests

- The Python parity tests now cover the treemap too. Its fixtures were always written, but the test list stopped at the heatmap; all ten cases already matched.

### Size

The full bundle is 32.8 kB gzipped, up from 32.4 kB for `toSpec()`. Its budget moves to 34 kB to keep at least 0.3 kB of room. The per-chart files don't include `toSpec()` and are unchanged.

## 1.12.1 (2026-12-02)

A shared workflow that keeps committed charts up to date, and a promise about which releases change how charts look.

**Changes chart output:** no. Every chart draws exactly the same SVG as in 1.12.0.

- **Redraw charts workflow:** projects that commit their charts and check them in CI can call `ShazMoghaddam/bezel-charts/.github/workflows/redraw-charts.yml@v1.12.1`. On Dependabot's pull requests it redraws the charts, commits them to the same pull request and runs the project's checks again. It stops without committing if anything other than the charts changes. The job that runs the project's code can only read the repository, and the job that commits runs none of it. It can also be run by hand on any branch except the default one. See [Keeping committed charts up to date](README.md#keeping-committed-charts-up-to-date).
- **Which releases change output:** a patch release never changes how a chart looks, and is checked against the SVGs the charts draw for a wide set of inputs before it's released. A minor release may, and its changelog entry says so under **Changes chart output**.
- **Docs:** a new README section on pinning the exact version, grouping Bezel Charts into its own Dependabot pull request and redrawing automatically.

## 1.12.0 (2026-11-27)

Fan charts, a treemap, shaded spans, and missing values shown as gaps instead of 0.

### New

- **Fan charts:** bands on line charts, each a shaded range between a low and a high series with an optional dashed middle line. Made for forecast scenarios (bad, middling, good) that carry on from a history line, and percentile ranges such as 10th to 90th. Set them with `band-low`, `band-high`, `band-mid`, `band-series` and `band-color`, bands separated by `|`, or from JavaScript as `bands: [{ name, low, high, mid, color }]`. Bands sit under the lines with a faint edge, and middle lines take turns at dashed, dotted and dash-dot, so bands differ by more than colour. The legend, tooltips ("Good: 54.6 to 57.9, mid 56.2"), summary and data table all include them, and the years a line stops for its forecast aren't counted as missing. In the Studio too. See [Fan charts](README.md#bezel-line).
- **Treemap:** a new chart, `<bezel-treemap>`, for parts of a whole with too many parts for a donut, such as holdings by sector. `groups` puts each group in a block of its own colour with its items inside, with a legend. Tiles are squarified so they stay easy to compare, smaller tiles in a group step down a little in strength, and each tile shows its name, value and share when they fit, in white or near-black, whichever stands out more. Zero, negative and missing values are left out and counted. Tooltips, the data table, the summary and the arrow keys (biggest to smallest) work as on the other charts. In the Studio, with a sample portfolio and file import that groups by a text column, and on its own as `bezel-charts/treemap`. That makes seventeen charts.
- **Shaded spans:** `notes` can shade a stretch as well as mark a point: `notes="2020:2020 shock;2022..2023:Rate rises"`. Spans sit behind the data, with a faint edge so they show in greyscale and print.
- **Notes on more charts:** upright bars, combo charts and waterfalls now take `notes` and spans. A span covers whole columns, and labels get their own strip above the bars so none sits on a bar.
- **`fill` on line charts:** `fill="none"` (or `false`) turns off the soft shading under the first line, `fill="all"` shades every line, more lightly so they stay readable together, and `fill="first"` is the default. Sparklines take `fill="none"` too. In the Studio as "Shading under the line".

### Missing values are gaps, never 0

Every chart used to draw a missing value as 0, which made a gap in the data look like a real drop. Now a blank slot (`4,,6`), `null`, `NaN`, `-` or anything else that isn't a number is a gap, as are `null`, `undefined` and `NaN` in arrays. Each chart shows it in its own way:

- lines and areas break, with a dot on a value alone between gaps; a stacked area breaks the whole column, since its total isn't known
- bars leave a dashed slot on the zero line, and a stacked total with a missing part is unknown rather than smaller
- a waterfall draws a dashed "No data" step that keeps the level, and later totals say how many steps they leave out; a blank total just shows the running total
- histograms, box plots and scatter plots leave gaps out and say how many
- rings, progress bars and bullet rows say "No data", donuts drop the slice, and the heatmap draws an empty dashed outline

Tooltips say "No data", summaries count the gaps, the data table shows "–" and `bezel-click` gives `null`. The Studio keeps blank cells from a file as gaps and keeps `4,,6` typed into a field. See [Missing values](README.md#missing-values).

### Changed

These change how some existing charts look. None changes the API.

- `4,,6` used to be read as `4,6`, which quietly moved every later value onto the wrong label. The blank is now a gap. A trailing comma is still ignored.
- A word in a number list (such as `targets="7,nope"`) used to count as 0. It's now a gap, so that bullet row has no target.
- Bullet charts call the bar "Value" by default instead of "Actual", which read oddly for scores, forecasts and budgets. `series="This quarter,Plan"` names both, now documented properly.
- Bars used to ignore `notes`, and so did the combo chart. They now draw them.
- Notes that would overlap move down a row, up to three, and a long label stays inside the chart. Notes that never overlapped are drawn exactly as before.

### Docs

- The heatmap is described as what it is: a calendar heatmap, one square per day, with how its shading works, its `color` option, and a note that it isn't a grid of rows by columns. A grid heatmap is planned as its own chart for 1.13.0. The Studio and gallery call it "Calendar heatmap"; the tag stays `<bezel-heatmap>`.
- New README image (`docs/bezel-charts-17.png`) and social preview, with the fan chart and treemap. The old `bezel-charts-16.png` stays, as the READMEs of published versions point at it.
- The gallery said "Fourteen" chart types; it now says seventeen.

### Size

The full bundle is 32.4 kB gzipped, up from 27.3 kB: about 1.4 kB for gap handling across every chart, 1.5 kB for the treemap, 1.2 kB for bands, which only line charts load, and 0.7 kB for notes and spans, shared by the six charts that use them. A page that loads one chart takes 8.5 to 15.3 kB. Every budget is now the next whole kB with at least 0.3 kB of room.

## 1.11.0 (2026-11-16)

Stable SVGs, clearer goal labels, capital M and a donut centre that fits.

- **Stable ids:** the same options now give the same SVG, byte for byte, every time. Gradients, patterns and clip paths used to get random ids, so a rebuilt chart always looked changed and CI couldn't check that committed charts were up to date. Ids are now worked out from the chart itself (`bzcg` plus a short hash), so different charts on one page still never clash.
- `id`: names the ids yourself. `toSVG('bars', { id: 'oldest-trees', ... })` gives `oldest-trees-g1`, `oldest-trees-c1` and so on. Anything other than letters, digits, `-` and `_` becomes `-`, and an id that doesn't start with a letter gets `bzc-` in front.
- **Goal label on vertical bars:** it no longer sits on top of `show-values` numbers. It takes the first free spot of above right, below right, above left and below left. If every spot is taken, it gets an outline in the tile colour so it still reads.
- **Goal label on horizontal bars:** the dashed line had no label at all. It now has one above the first row, centred on the line and kept inside the bar area. The chart is 16px taller when it has a goal.
- **Changed, compact numbers:** British English wrote millions as `2.2m`, which reads like metres, and billions and trillions as `bn` and `tn`. They're now `2.2M`, `3.4B` and `5T`, with thousands still `15k`. US English is unchanged (`15K`, `2.2M`, `3.4B`, `5T`), as are other languages. This changes how existing `en-GB` charts look wherever numbers are shortened: `compact`, the values on bars and the donut total.
- **Donut centre:** a long `center-label` used to spill out of the hole. It now shrinks to as small as 7px, then wraps onto two lines, then is shortened with "…". The total in the middle also shrinks if it's too wide, which mostly helps narrow donuts.
- The Python package matches all of this byte for byte. Its parity tests now compare the raw SVG, ids included, instead of renaming ids first.
- Size: about 1 kB more for the full bundle (27.5 kB), mostly the donut and goal label code. The bars budget is now 12 kB and the area budget 14 kB, as the shared code both load grew.

## 1.10.1 (2026-11-11)

README image fix for npm.

- The README image on npm was broken. npm resolves relative image paths against the repository, and the image was renamed to `docs/bezel-charts-16.png` after 1.10.0 was published, so the 1.10.0 page still pointed at the old name. The README now uses the full GitHub address, so npm, PyPI mirrors and any other site that shows it load the same image.
- No code changes. The version moves in step across npm and Python, as the version test expects.

## 1.10.0 (2026-11-10)

Data from JavaScript and click events.

- `data`: set any options from JavaScript as real arrays and numbers, such as `chart.data = { values: [[4, 9], [3, 5]], labels: ['Mon', 'Tue'] }`, and the chart redraws. It wins over the matching attributes, takes camelCase or HTML names, and `null` goes back to the attributes. Data set before the chart's script loads is kept. React 19 and Vue (`:data.prop`) pass it straight through.
- `bezel-click`: fires when someone clicks a bar, point, slice, row or day, with the chart type, the item's index, series, label, value and tooltip text in `e.detail`. Enter or Space on the value the arrow keys are on fires it too, so keyboard users can do the same as mouse users.
- `clickable`: a pointer cursor over each value, and a hint for screen reader users that Enter selects one. Charts don't show a pointer by default, since they can't tell whether anything handles the click.
- Hover areas now carry `data-i`, `data-s` and `data-v` markers saying which item they stand for. They're in static SVGs too, and the Python package draws them identically.
- Size: about 0.5 kB more per chart, as the new code is shared by all of them. The histogram, box plot and scatter budgets are now 11 kB. The full bundle is 26.4 kB.

## 1.9.0 (2026-11-10)

Waterfall and bullet charts.

- `<bezel-waterfall>`: the changes from a starting value to where it ends up. Rises and falls float from the previous level, joined by thin step lines, and `totals` names the bars that show the running total from zero, by label or position. A total adds its own value first, so a start bar takes the opening amount and a subtotal takes `0`.
- Rises, falls and totals use the theme's up, down and first colours, with a legend, and `color="rise,fall,total"` changes them. Every bar carries a signed label (`+£85k`, `−£160k`) so the chart reads without relying on colour; when any label would overlap, they all hide. Tooltips and the data table give each change and the running total.
- `<bezel-bullet>`: one row per measure, with the actual value as a bar, the target as an upright line (`targets`, one per row or one for all) and grey bands behind from `zones`, the same as the gauge. `zone-labels` names the bands, and each row can have its own with `|`.
- Each bullet row has its own scale, so measures in different units sit together; `max` sets one end for every row. The summary counts the measures at or above target, and the tooltip and data table give the actual, target, difference and band.
- In the Studio (with presets, totals, targets, band edges and names, and CSV import), the Python package as `bc.waterfall()` and `bc.bullet()`, and on their own as `bezel-charts/waterfall` (9.0 kB) and `bezel-charts/bullet` (9.1 kB).
- A test now fails if the npm package, the Python package, the library's `version` and the built files disagree on the version number. The 1.8.0 npm release needed a second tag because of exactly that.
- Size: the full bundle is 25.9 kB, and its budget is now 28 kB. Pages that load only some charts are unchanged.

## 1.8.0 (2026-11-10)

Line and area axes: real dates, fixed ranges and log scales.

- `dates`: one date per point (`2026-01-05`, or `2026-01-05T14:30`) places points where they fall in time instead of evenly. The axis picks its own step for the span and the width (hours, days, weeks, months or years) and labels it to suit: `14:00`, `5 Jan`, `Jan 2026` then `Feb`, or `2026`. Tooltips and the data table show the full date, and hover columns reach halfway to each neighbour. Without a valid date for every point, the points stay evenly spaced.
- `min` and `max` fix the value axis. Anything beyond is clipped at the edge, and the tooltip keeps the true value. On area charts, `min` applies only at or below zero, so areas keep their base.
- `log` (line charts): each power of ten gets the same height, with 2 and 5 between when the range is short. Zero and negative values leave gaps in the line but keep their tooltips. The soft fill under the first line is left out on a log scale.
- In the Studio: a Dates field, Axis from and to, and a log toggle. Importing a CSV with a date column into a line or area chart now uses it as dates.
- Size: the line chart file is 12.0 kB (from 9.9 kB) and area 12.3 kB, as dates, fixed ranges and log scales live in the shared line and area code. Their budgets are now 13 kB. The bars-and-line chart moved its line helpers out of that code and is now 10.5 kB (from 11.1 kB). The full bundle is 23.8 kB, budget 26 kB.

## 1.7.0 (2026-11-10)

Bars and a line on two axes.

- `<bezel-combo>`: bars read against the left axis and one or more lines against the right, for two measures with different units. Several bar series sit side by side, or pile up with `stacked`, with negative parts below zero.
- The right axis always has the same number of steps as the left, so every gridline reads on both sides. A rule down each side takes its data's colour, and `y-label` and `line-label` add titles above the axes.
- `line-prefix`, `line-suffix` and `line-decimals` format the right axis and the line values. `line-zero` starts it at zero; otherwise it fits the data.
- Tooltips give each value in its own units, with the total when stacked, and the data table has a column for every bar series and line. `dash`, `markers` and `patterns` work as on line and bar charts.
- In the Studio (with the line's values, names, units and axis titles), the Python package as `bc.combo()`, and on its own as `bezel-charts/combo` (11.1 kB).
- The full bundle's budget is now 24 kB (the bundle is 22.1 kB).

## 1.6.0 (2026-11-09)

Box plots.

- `<bezel-boxplot>`: one box per group of raw values, from the lower to the upper quartile, with a line at the median. Whiskers reach the furthest values within 1.5 times the box's height, and anything further out is an outlier dot. `whiskers="range"` reaches the lowest and highest values instead.
- Quartiles use linear interpolation, as pandas, NumPy and Excel's `QUARTILE.INC` do, so the numbers match `df.describe()`.
- `mark="mean"` adds a diamond at the mean, `horizontal` lays the boxes on their side, `goal` draws a reference line and `color` can give each box its own colour. Long group names are shortened to fit.
- Tooltips give each group's median, middle half, range, outliers and count, and the data table lists every figure. Keyboard and screen reader support work as on every chart.
- In the Studio, the Python package as `bc.boxplot()` (with `by=` for long DataFrames), and on its own as `bezel-charts/boxplot` (9.4 kB).
- The full bundle's budget is now 22 kB (the bundle is 20.4 kB). It will rise a little with each new chart, so it keeps catching growth nobody meant.
- Studio: a toggle can now set a value, such as `mark="mean"`, and toggles with the same name on different charts no longer mix up.

## 1.5.0 (2026-11-09)

Histograms.

- `<bezel-histogram>`: give it raw values and it counts how many fall into each range. Ranges get round edges (1, 2, 2.5 or 5 times a power of ten), about log₂(n) + 1 of them by default. `bins` sets roughly how many and `bin-width` an exact width.
- Each range includes its lower edge and not its upper one, except the last, which includes both. Edges are rounded to the width's decimals, so a value typed as 0.3 starts the 0.3 range rather than ending the one before.
- Several series share the same ranges and overlap, with `patterns` available. `mark="mean,median"` adds labelled lines, and `percent` shows shares instead of counts, so groups of different sizes compare.
- Tooltips and the data table give each range's count and share. Keyboard and screen reader support work as on every chart.
- In the Studio (with range, line and share controls), the Python package as `bc.histogram()`, and on its own as `bezel-charts/histogram` (9.8 kB).
- The full bundle is 19.0 kB, close to its 20 kB budget. v1.6.0 will need to revisit it.

## 1.4.0 (2026-11-09)

Area charts.

- `<bezel-area>`: filled areas over time. Several series overlap as see-through fills; `stacked` piles them up so the top edge is the total, and `stacked="percent"` scales each column to 100% to show how it splits. The axis always starts at zero.
- Tooltips list every series, plus the total when stacked and each share in a percent stack. `show-values` writes each value, or the total above each column of a stack. Negative values stack below zero, as on stacked bars.
- Areas take `labels`, `series`, `notes`, `goal`, `straight`, `dash` and `markers` for the top edges, and `patterns` for the fills. Keyboard, screen reader announcements and the hidden data table work as on every chart, with a Total column when stacked.
- In the Studio, with a stacking choice, in the Python package as `bc.area()`, and on its own as `bezel-charts/area` (10.3 kB).
- Line and area charts now share their axis code. Line charts draw exactly as before, checked against the Python parity fixtures.

## 1.3.0 (2026-11-09)

Load only the charts you use.

- Every chart comes as its own file: `dist/charts/line.js` from the CDN, or `import 'bezel-charts/line'` with npm. A page with one chart loads 7.2 to 10.1 kB instead of 15.9 kB. The chart files share one common file, so a page with a line and a bar chart loads 12.0 kB.
- `<bezel-chart type="…">` works with whichever charts are loaded, and says which file to add when a type isn't loaded.
- The full bundle, the `@1` script line and `import 'bezel-charts'` work exactly as before. The classic `iife.js` script still has every chart.
- Size budgets: 20 kB for the full bundle, and one per chart file, counting the shared file it loads.
- No change to how charts draw, and no new Python release: the Python package stays at 1.2.0.

## 1.2.0 (2026-11-09)

Accessibility. Every chart now works without a mouse and without seeing it.

- Keyboard: Tab to a chart, then step through its values with the arrow keys, or jump with Home and End. The value you're on is outlined with its tooltip showing, and Escape hides it. On a heatmap, Left and Right move a week and Up and Down a day. Charts keep focus and their place when they redraw.
- Screen readers hear the chart's name once, a hint about the arrow keys, and each value as you move ("Tue: 9. 2 of 7"). The tooltip is no longer read out as the mouse passes over a chart.
- A hidden data table on every chart lists every value, including the small donut slices grouped as "Other" and the early weeks a narrow heatmap leaves out. Exported SVGs don't include it.
- `dash` gives each line its own style (`solid`, `dashed`, `dotted`, `dashdot`) and `markers` puts a shape on each point (`circle`, `square`, `triangle`, `diamond`), on line charts and scatter groups. `patterns` fills grouped and stacked bars with stripes, dots or a grid. Use the attribute on its own to hand out styles in turn, or list one per series. Legends show each style. Dashed lines fade in rather than drawing in.
- `no-tooltips` now also takes a chart out of the Tab order.
- All three options are in the Studio, the Python package and the README. Charts that don't use them draw exactly as before.
- The size budget is now 16 kB gzipped (the bundle is 15.8 kB). Version 1.3.0 adds per-chart imports, so pages can load only the charts they use.

## 1.1.1 (2026-11-09)

No changes to the charts. This release puts the package on npm properly.

- Bezel Charts is on npm: `npm install bezel-charts`. New releases publish there automatically from GitHub, with a provenance statement showing each package was built from this repository.
- A security policy in [SECURITY.md](SECURITY.md), with private reporting through GitHub.
- Dependabot checks npm, Python and GitHub Actions dependencies every week.

## 1.1.0 (2026-11-07)

- Stacked bars: add `stacked` to bars with several series to pile them into one bar per group, vertical or horizontal. Negative parts stack below zero. The tooltip lists every part and the total, and `show-values` writes the total on each bar.
- Angled labels: add `angle-labels` to vertical bars and labels that don't fit side by side lean at 40 degrees, so every one shows instead of every few. Long labels are shortened after 24 characters, and the tooltip keeps the full text. Charts whose labels already fit don't change.
- Both options are in the Studio, the Python package and the README. Charts that don't use them draw exactly as before.

## 1.0.2 (2026-11-02)

- Notes now work on charts whose labels are numbers, such as years. `notes="1980:Boycott"` used to be read as position 1980, so the note silently disappeared. A label now wins, and a whole number that matches no label is still a position. If your labels are numbers and you used a note like `1:Text` to mean a position, it now points at the label `1`.

## 1.0.1 (2026-10-28)

- Live charts no longer show the browser's own tooltip on top of the chart's tooltip. Screen readers still get the chart's name, and exported SVGs keep their title.
- The script line in the README, the site and the Studio now loads `@1`, the latest 1.x release, so fixes reach every page automatically.
- Studio: three sample files to try, units read from imported files (km, £, %), cleaner imports, and the header shows every link on phones.

## 1.0.0 (2026-10-26)

First release.

- Ten chart types as web components: `<bezel-spark>`, `<bezel-line>`, `<bezel-bars>` (including grouped bars), `<bezel-scatter>`, `<bezel-ring>`, `<bezel-donut>`, `<bezel-gauge>`, `<bezel-progress>` and `<bezel-heatmap>`, plus `<bezel-chart type="...">`.
- Shared options for headings, number formatting, locales, colours, light and dark themes, frames, corners, headline numbers with change since the start, goal lines, notes on points and value labels.
- Scatter plots with axis titles and an optional least-squares trend line showing Pearson's r.
- Static SVG export from every chart (`toSVG()` and `download()`), and `render()` / `toSVG()` functions that run without a DOM, including in Node.
- Charts fill their container and redraw on resize; heatmaps keep the most recent weeks on narrow screens.
- The Studio: build any chart without code, import a CSV, Excel or JSON file (or paste cells from a spreadsheet, or try one of three sample files), pick colours, then copy the HTML with the script line, save an SVG or share a link.
- About 12 kB gzipped with no dependencies, a 14 kB size budget checked in CI, unit tests and a Playwright browser test.
