# Changelog (Python package)

## 1.18.1 (2026-12-17)

**Changes chart output:** yes, for horizontal bars with a value below 0 only, matching the JavaScript package byte for byte. Those used to draw an empty track for every negative value. Every other chart, horizontal bars with no negative values included, is unchanged.

- **Fixed: negative values on horizontal bars.** With `horizontal=True` and any value below 0, the scale runs from the lowest value to the highest through 0, with a zero line. Positive bars grow right from it and negative bars grow left, each drawn to its true length. Tracks still span the full width, and a goal uses the same scale, so `goal=0` sits on the zero line. Works for single, grouped and stacked bars.
- **Docs:** how horizontal bars show negative values, in the bars section and the options table.
- Tests: parity fixtures for all-negative, mixed, grouped mixed and stacked horizontal bars, goals at 0 and below 0, missing values and animation.

## 1.18.0 (2026-12-17)

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.17.0 unless you pass a custom theme, matching the JavaScript package byte for byte.

- **Custom themes:** `theme` takes a dict as well as `"light"` and `"dark"`, such as `theme={"tile": "#0b0b0d", "palette": ["#ffb000"]}`. It starts from `base` (`"dark"` when left out) and replaces only the colours you set. Colours must be `#rgb` or `#rrggbb`; an unknown key or a bad colour raises a `ValueError` naming the key.
- **Gauge zones:** the default middle zone no longer assumes six palette colours. Built-in themes draw exactly as before.
- **Data snapshots:** a custom theme is saved with its keys sorted, and a tuple palette becomes a list.
- **Docs:** custom themes in the options table, with an example. The pie example image is redrawn with the 1.16.1 pie, so it no longer shows the old dashed-stroke drawing.
- Tests: parity fixtures for custom themes on every chart, and theme and snapshot tests.

## 1.17.0 (2026-12-15)

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.16.2 unless you use the new option, matching the JavaScript package byte for byte.

- **`x_years=True` on `bc.scatter()`:** the x values are years. Ticks are whole years with no separator (`2020`, not `2,020`), the axis spans the data instead of rounding out past it, and tooltips write each year the same way.
- **Docs:** the option in the options table and the scatter section.
- Tests: parity fixtures for the new option, and an API test.

## 1.16.2 (2026-12-10)

**Changes chart output:** no. Every chart draws exactly the same SVG as in 1.16.1, matching the JavaScript package byte for byte.

- Version bump to stay in step with the JavaScript package, whose 1.16.2 updates its npm description and a test-only dependency. No changes to the Python package itself.

## 1.16.1 (2026-12-10)

**Changes chart output:** yes, for `bc.pie()` only, matching the JavaScript package byte for byte. Every other chart, `bc.donut()` included, is unchanged.

- **Pie slices:** each slice is now a filled wedge instead of a dashed circle stroke as wide as the radius, which Chrome could draw with a stray square at a slice edge. A single slice is a filled circle.
- **Static SVG:** `to_svg()` and `hide_values` strip the pie's hover wedges too, so a saved pie carries no invisible shapes.
- **Docs:** the README describes the package as 20+ charts.
- Tests: pie parity fixtures regenerated.

## 1.16.0 (2026-12-09)

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.15.0 unless you use a new option, matching the JavaScript package byte for byte.

- **Pie:** `bc.pie()`, a donut with no hole, taking the same data as `bc.donut()`.
- **Pictogram:** `bc.pictogram(data, per=2, key_label="children")`, rows of icons each worth `per`, with a key. Part icons are cut to the exact leftover. `icon=` picks a built-in icon (one, or a list with one per row) and `icon_path=` takes your own SVG path. A row needing more than 20 icons raises a `UserWarning` suggesting a bigger `per`.
- **Radar:** `bc.radar(df, x="skill")`, one spoke per label and one shape per column, as with grouped bars. `max=` sets the top of the scale.
- **`axis` and `step`:** `axis=True` gives upright bars a value axis, and `step=5` sets the gap between axis numbers on bars, line, area and radar charts, with the ends moved out to whole steps. A step that isn't positive, or would draw more than 21 gridlines, raises a `UserWarning` and is ignored.
- **`hide_values`:** draws any chart without its values, for quizzes and worksheets, keeping the scales. `chart.alt` gives just the neutral name, such as "Pets: bar chart".
- That makes twenty-one charts, and `bc.types` lists twenty types.
- **Docs:** README sections and example charts for the pie, pictogram and radar, the bars' value axis and hiding values.
- Tests: parity cases for every new option and chart and for `hide_values` on every chart, and API tests for each.

## 1.15.0 (2026-12-03)

**Changes chart output:** yes, in two places, matching the JavaScript package byte for byte.

- **Treemap shares:** values that already are shares (`suffix="%"` and a total of 100) are no longer followed by the same number as a share. `share=True` always shows it, `share=False` never does.
- **Axis numbers:** once an axis reaches 10,000, its thousands are written short too (`0, 5k, 10k, 15k`), so an axis never mixes `5,000` with `10k`.
- Tests: new parity cases for both.


## 1.14.0 (2026-12-02)

**Changes chart output:** no. Every existing chart draws exactly the same SVG as in 1.13.0.

- **Matrix:** `bc.matrix()`, the eighteenth chart: a grid heatmap of rows by columns, matching `<bezel-matrix>` byte for byte. It takes a wide DataFrame as it is (the index names the rows, unless it's the default 0, 1, 2, and the columns name the columns), so `bc.matrix(df.corr(), min=-1, max=1, decimals=2, show_values=True)` works straight away. A long DataFrame takes `x=` for the columns, `y=` for the rows and `value=`, keeping the order they first appear in; a combination with no row is a missing cell. A list of rows works too.
- **Repeated cells:** in a long table, rows that land on the same cell are added up, which suits counts and sales, with a warning that names the cells, since adding up is wrong for averages and rates.
- **Levels:** `levels=["Not held", "Dropped", "Held"]` names the values. A cell can be a level's position or its name, and with levels a repeated cell raises an error, as names can't be added up.
- **Docs:** a Matrices section in the README, with a new example chart.
- Tests: 30 new parity cases against the JavaScript, and API tests for wide and long tables, repeated cells and levels.

## 1.13.0 (2026-12-02)

**Changes chart output:** no. Every chart draws exactly the same SVG as in 1.12.1.

- **Data snapshots:** `chart.save("charts/revenue.svg", spec=True)` also writes `revenue.spec.json`: the chart's type and the exact data and options it was given, so CI can tell a change to the data apart from a change in how Bezel Charts draws. `chart.spec` and `bc.to_spec(type, **options)` give the same JSON text. It matches `toSpec()` in JavaScript byte for byte, numbers included (`33`, not `33.0`). `None`, `NaN`, `pd.NA` and infinities become `null`, NumPy arrays and tuples become lists, and the Bezel Charts version is left out, so a new release never changes a snapshot.
- **Tests:** the parity tests now cover the treemap, and every chart's snapshot is checked against JavaScript.

## 1.12.1 (2026-12-02)

**Changes chart output:** no. Every chart draws exactly the same SVG as in 1.12.0.

- **Committed charts:** if your project commits its saved charts and checks them in CI, a shared workflow can now redraw them on Dependabot's pull requests and commit them for you. A patch release never changes how a chart looks; a minor release may, and says so in its changelog. See [Keeping committed charts up to date](https://github.com/ShazMoghaddam/bezel-charts#keeping-committed-charts-up-to-date).

## 1.12.0 (2026-11-27)

Fan charts, a treemap, shaded spans, and missing values shown as gaps instead of 0. Everything matches the web components byte for byte.

- **Fan charts:** `bc.line(df, x="year", y="revenue", bands=[{"name": "Good", "low": "p10", "mid": "p50", "high": "p90"}])` adds shaded ranges with a dashed middle line, for forecast scenarios and percentile ranges. Each of `low`, `high` and `mid` is a column name or a list. Columns used by bands are left out of the default `y`, and a single line takes its column's name.
- **Treemap:** `bc.treemap(df, x="holding", y="weight", by="sector")`, the seventeenth chart. `by=` is a column name or a list; without it, each tile has its own colour.
- **Spans:** `notes={2020: "2020 shock", ("2022", "2023"): "Rate rises"}`, where a pair of keys shades the span between them. Notes and spans now work on bars, combo and waterfall charts too, and crowded labels move down a row instead of overlapping.
- **`fill`:** `fill=False` turns off the shading under a line chart's first line, and `fill="all"` shades every line (line, spark).
- **Missing values:** `None`, `NaN`, `pd.NA` and anything that isn't a number used to be drawn as 0 with a warning. They're now gaps, exactly as in the web components: lines break, bars leave a marked empty slot, histograms, box plots and scatter plots leave them out, and so on for every chart. There's no warning any more, since nothing is changed behind your back. `chart.alt` says "No data" for each gap.
- **Waterfall:** a blank (`NaN`) total row shows the running total, so there's no need for `.fillna(0)` on totals. A blank change draws a dashed "No data" step.
- **Heatmap from dates:** a day whose rows are all missing is a gap; days with no rows are still 0, as nothing happened.
- **Changed:** bullet charts call the bar "Value" by default instead of "Actual". `series=["This quarter", "Plan"]` names the bar and the target line.
- **Docs:** `bc.heatmap()` is described as a calendar heatmap (days, not a grid of rows by columns). New README examples for the fan chart and the treemap.
- Tests: 79 new parity cases against the JavaScript, and new API tests for bands, spans, treemaps and missing values.

## 1.11.0 (2026-11-16)

- **Stable SVGs:** the same data and options now give the same SVG, byte for byte. Ids used to be random, so `chart.save()` rewrote unchanged charts and notebooks showed changes that weren't there. They're now worked out from the chart, so different charts in one notebook still never clash. Pass `id="sales"` to name them yourself (`sales-g1`).
- **Goal labels:** on vertical bars the label moves clear of the bar values, and horizontal bars now show it, above the first row.
- **Changed:** compact numbers in British English use `2.2M`, `3.4B` and `5T` instead of `2.2m`, `3.4bn` and `5tn`, so millions can't be read as metres. Thousands stay `15k`, and `lang="en-US"` is unchanged.
- **Donut centre:** a long `center_label` shrinks, wraps onto two lines, then shortens to fit inside the hole, and a wide total shrinks too.
- All of it matches the web components byte for byte. The parity tests now compare the SVG as it is, ids included, with 17 new cases.

## 1.10.1 (2026-11-11)

- Version bump only, to stay in step with the npm package, whose README image was fixed. No code changes.

## 1.10.0 (2026-11-10)

- Hover areas carry `data-i`, `data-s` and `data-v` markers, matching the web components' new click events byte for byte. Saved SVGs are a little larger and otherwise unchanged. Nothing else changes for Python users; the version moves with the web components.

## 1.9.0 (2026-11-10)

- `bc.waterfall()`: from a list, dict, Series or DataFrame with `x=` and `y=`, with `totals=` by name or position. `chart.alt` reads totals as the running total they show and changes as signed steps.
- `bc.bullet()`: from a list, dict, Series or DataFrame, with `target=` as a column name, a list or one number, plus `zones=` and `zone_labels=`.
- Both match `<bezel-waterfall>` and `<bezel-bullet>` byte for byte, with 25 parity cases. The test of `bc.types` now reads the list from the JavaScript source, so a chart added to one package and not the other fails.

## 1.8.0 (2026-11-10)

- **Changed:** when `x=` or the index holds real dates (a `datetime64` column, `datetime.date` or `Timestamp` values), `bc.line()` and `bc.area()` now space the points in time, with date steps on the axis and full dates in tooltips. Before, the dates became evenly spaced labels. Charts of irregular dates will look different, and correct. `x_format` still names the points; pass `dates=None` to keep the old even spacing. Text that only looks like a date is unchanged.
- `min=`, `max=` and `log=True`, matching the web components, with 26 parity cases covering dates, ranges and log scales.

## 1.7.0 (2026-11-10)

- `bc.combo()`: bars and lines on two axes, from a DataFrame with `x=`, `bars=` and `line=`, or from lists. Single columns keep their names for the legend. Matches `<bezel-combo>` byte for byte, with 12 parity cases.
- The histogram now uses the package's existing `toFixed` helper rather than a second copy of it.

## 1.6.0 (2026-11-09)

- `bc.boxplot()`: box plots from a list, Series, dict, DataFrame columns, or a long DataFrame with `y=` and `by=`. Quartiles match pandas. `whiskers="range"`, `mark="mean"` and `horizontal=True`. Matches `<bezel-boxplot>` byte for byte, with 13 parity cases.

## 1.5.0 (2026-11-09)

- `bc.histogram()`: counts raw values from a Series, list, DataFrame or dict into round ranges, with `bins=`, `bin_width=`, `mark="mean,median"` and `percent=True`. Counts and edges match `<bezel-histogram>` exactly, including values on an edge, with 18 parity cases.

## 1.4.0 (2026-11-09)

The Python package skips 1.3.0, which only changed how the web components load, so both packages are 1.4.0 again.

- `bc.area()`: filled areas over time from a DataFrame, Series, dict or lists. `stacked=True` piles the series up and `stacked="percent"` shows each column as shares of 100%. Matches `<bezel-area>` byte for byte, with 15 parity cases.
- `chart.alt` lists the values for single-series area charts too.

## 1.2.0 (2026-11-09)

- `dash`, `markers` and `patterns` tell series apart without relying on colour, matching the web components. Pass `True` to hand out styles in turn, or a list with one per series: `dash=["solid", "dashed"]`.
- `chart.alt` gives ready-made alt text for a saved SVG: the title, the summary and up to 12 values with their labels.
- 16 more parity cases against the JavaScript.

## 1.1.0 (2026-11-07)

- `stacked=True` piles several series into one bar per group, matching the web components' new `stacked` option.
- `angle_labels=True` slants labels under vertical bars when they don't fit, so every one shows.
- 11 more parity cases against the JavaScript.

## 1.0.1 (2026-11-02)

- Notes now work on charts whose labels are numbers, such as years. `notes={"1980": "Boycott"}` used to be read as position 1980, so the note silently disappeared. A label now wins, and a whole number that matches no label is still a position. If your labels are numbers and you used a note like `{1: "Text"}` to mean a position, it now points at the label `1`.
- 3 more parity cases against the JavaScript.

## 1.0.0 (2026-10-30)

All ten charts, matching the web components.

- `bc.gauge()`: a half-circle gauge for one value, with `zones=` for green, amber and red bands, a `goal=` marker and a `label=` under the number.
- `bc.progress()`: a progress bar from one number, or stacked parts with a legend from a list, dict, Series or DataFrame.
- 23 more parity cases against the JavaScript: 119 chart cases across the ten charts, each checked static, interactive and animated, plus 689 number formatting and scale cases.
- The "coming in a later release" errors are gone, since every chart type is now here.

## 0.4.0 (2026-10-30)

- `bc.ring()`: progress rings, a single large ring or several nested ones with a legend, out of 100 unless you set `max`.
- `bc.donut()`: parts of a whole with the total in the middle. More than six parts keep the five largest and group the rest as "Other".
- Both take a list, a dict of name to value, a Series such as `value_counts()`, or a DataFrame with `x=` and `y=`.
- 23 more parity cases against the JavaScript.

## 0.3.0 (2026-10-30)

- `bc.scatter()`: scatter plots from two DataFrame columns or two lists, with `by=` for coloured groups, `label=` for naming points, and `trend=True` for a least-squares line labelled with Pearson's r. Column names become the axis titles. Points with a missing x or y are left out, with a warning.
- `bc.heatmap()`: calendar heatmaps from a Series with a date index, a DataFrame date column, a list of dates (each day counts its rows) or plain daily numbers. Missing days are filled with 0.
- Dates in heatmap tooltips follow `en-GB` or `en-US`, matching the browser exactly (including "Sept").
- 24 more parity cases against the JavaScript, plus a check of the trend line against NumPy.

## 0.2.0 (2026-10-30)

- `bc.bars()`: vertical and horizontal bar charts, single or grouped. Several DataFrame columns, a dict or a list of lists become grouped bars with a legend, and a Series such as `value_counts()` uses its index as labels.
- The highest bar is highlighted unless you pass `highlight="none"`, and several colours give each bar its own.
- 19 more parity cases against the JavaScript, covering negatives, goals, long labels, emoji, compact numbers and wrapping legends.

## 0.1.0 (2026-10-30)

First release of the Python companion to Bezel Charts.

- `bc.spark()` and `bc.line()` take a pandas DataFrame or Series, a NumPy array, a dict or a plain list, and return a `Chart` that shows up in Jupyter, saves as an `.svg` file and converts to an SVG string.
- `bc.to_svg()` and `bc.render()` mirror the JavaScript functions of the same names and take the same options, in snake_case, kebab-case or camelCase.
- The output matches the web components byte for byte, checked against fixtures generated from the JavaScript on every pull request.
- Zero dependencies. Python 3.10 or newer.
