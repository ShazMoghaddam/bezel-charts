# Bezel Charts

**Charts that look finished the moment you add them.**

[![Web components release](https://img.shields.io/github/v/release/ShazMoghaddam/bezel-charts?filter=v*&label=web%20components&color=6E70F0)](https://github.com/ShazMoghaddam/bezel-charts/releases)
[![npm](https://img.shields.io/npm/v/bezel-charts?label=npm&color=CB3837)](https://www.npmjs.com/package/bezel-charts)
[![PyPI](https://img.shields.io/pypi/v/bezel-charts?label=PyPI&color=16A884)](https://pypi.org/project/bezel-charts/)
[![CI](https://github.com/ShazMoghaddam/bezel-charts/actions/workflows/ci.yml/badge.svg)](https://github.com/ShazMoghaddam/bezel-charts/actions/workflows/ci.yml)
[![Python](https://github.com/ShazMoghaddam/bezel-charts/actions/workflows/python.yml/badge.svg)](https://github.com/ShazMoghaddam/bezel-charts/actions/workflows/python.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-D99A0E)](LICENSE)

Bezel Charts is a set of free, open-source web components: 20+ customisable SVG chart tiles drawn in pure SVG, so they stay sharp on a phone, a 4K screen or a printed report. Build one in the Studio, paste one line of HTML into any site, or save any chart as a static SVG for a README, Notion page or slide, where JavaScript can't run.

![All 20+ Bezel Charts in light and dark tiles: a sparkline, a progress bar, rings, a gauge and a donut; a pictogram of favourite pets with a circle for every 2 children, a radar chart comparing two players, a pie chart and quiz bars on an axis going up in 2s with every value hidden; a line chart with a launch day note and a bars-and-line chart on two axes; a fan chart forecasting revenue under bad, middling and good scenarios with a shaded span for rate rises, and a treemap of a portfolio grouped by sector; a waterfall from revenue to profit, a bullet scorecard and bars with a target; stacked areas and a histogram with its median; a scatter plot with a trend line, box plots and grouped bars; a correlation matrix in two colours either side of 0 and a matrix of which sports were held at each Olympic Games; and an activity heatmap](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/docs/bezel-charts-21.png)

**[Open the Studio](https://shazmoghaddam.github.io/bezel-charts/site/#studio)** to build a chart and copy its code.

- **One tag per chart.** `<bezel-bars values="4,9,6">` is a finished, labelled, animated chart.
- **Yours to style.** Any colour, light and dark themes that follow the viewer's setting, your own theme to match your page, rounder or squarer corners, with or without the bezel frame.
- **Made for READMEs.** Every chart exports as a clean static SVG, so a GitHub README can show a real chart.
- **Data science friendly.** Scatter plots with a least-squares trend line and Pearson's r, fan charts for forecasts and percentile ranges, histograms, box plots, waterfalls, treemaps, matrix heatmaps such as correlation matrices, bullet charts, grouped series, goal lines, notes and shaded spans, and missing values shown as gaps, never as 0.
- **Made for teaching.** Value axes that go up in 2s, 5s or 10s, pictograms with a key, pie charts, and `hide-values`, which draws a chart without giving its numbers away, for quizzes and worksheets.
- **Speaks your language.** Numbers and dates follow any locale, including Persian.
- **Light.** About 39 kB gzipped for all 20+ charts, or 9 to 16 kB for a page that loads just one. No dependencies and no build step.
- **Accessible.** Tab to any chart and step through its values with the arrow keys. Screen readers hear each value and get a hidden table of the data. Dashes, shapes and patterns tell series apart without relying on colour, and animation respects reduced-motion settings.
- **Python too.** `pip install bezel-charts` draws the same charts straight from a pandas DataFrame, for notebooks, reports and READMEs.

A sibling of [Bezel](https://github.com/ShazMoghaddam/bezel), the clock, calendar and weather tiles.

## Contents

- [Quick start](#quick-start)
- [Load only the charts you use](#load-only-the-charts-you-use)
- [The Studio](#the-studio)
- [The charts](#the-charts)
- [Options for every chart](#options-for-every-chart)
- [Missing values](#missing-values)
- [Colours and dark mode](#colours-and-dark-mode)
- [Custom themes](#custom-themes)
- [Accessibility](#accessibility)
- [Charts in a README](#charts-in-a-readme)
- [Keeping committed charts up to date](#keeping-committed-charts-up-to-date)
- [JavaScript API](#javascript-api)
- [Python](#python)
- [Frameworks](#frameworks)
- [Development](#development)

## Quick start

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/ShazMoghaddam/bezel-charts@1/dist/bezel-charts.min.js"></script>

<bezel-bars heading="Commits this week" values="4,9,6,3,8,5,3" labels="M,T,W,T,F,S,S" stat="total"></bezel-bars>
```

`@1` always loads the latest 1.x release, so you get fixes without changing anything. To pin an exact version, use `@v1.18.1` instead.

That's all. Charts fill the width of whatever they sit in and redraw when it changes, so they work in a sidebar, a card grid or a full-width section without extra CSS.

Prefer a classic script tag? `dist/bezel-charts.iife.js` registers the same elements and exposes a `BezelCharts` global.

With npm:

```sh
npm install bezel-charts
```

```js
import 'bezel-charts';                      // registers every element
import { render, toSVG } from 'bezel-charts'; // draw charts as SVG strings, even in Node
```

## Load only the charts you use

Each chart also comes as its own file, so a page with a single chart loads less than half the full bundle. The files share their common code, so a page with two or three charts downloads that part once.

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/ShazMoghaddam/bezel-charts@1/dist/charts/line.js"></script>
<script type="module" src="https://cdn.jsdelivr.net/gh/ShazMoghaddam/bezel-charts@1/dist/charts/bars.js"></script>
```

```js
import 'bezel-charts/line';
import 'bezel-charts/bars';
import { toSVG } from 'bezel-charts/line'; // render and toSVG work for every chart loaded so far
```

| Page | Gzipped |
| --- | --- |
| One sparkline, ring, donut, pie, gauge, progress bar or calendar heatmap | 9.5 to 10.5 kB |
| One bullet, pictogram, box plot, radar, scatter, treemap, histogram, waterfall or matrix | 11.4 to 12.5 kB |
| One bar or bars-and-line chart | 13.8 to 14.8 kB |
| One line or area chart | 16.2 to 17.0 kB |
| A line and a bar chart | 20.9 kB |
| Every chart: the full bundle | 39.2 kB |

Once a page needs four or five different charts, load the full bundle instead. `<bezel-chart type="…">` works with whichever charts are loaded, and tells you which file to add if its type isn't one of them. The classic `iife.js` script always has every chart, because a classic script can't load the shared file.

## The Studio

The [Studio](https://shazmoghaddam.github.io/bezel-charts/site/#studio) is the easiest way to make a chart. No data to hand? Press one of the three sample files under **Import a file** to see a finished chart straight away, or download them from [`site/samples`](site/samples). Then pick a chart type then work through the tabs while the preview updates beside them:

- **Data:** the title, your numbers, labels and series. **Import a file** (CSV, Excel .xlsx or JSON), drop one onto the Studio, or paste cells straight from Excel, Numbers or Google Sheets, and it fills the values, series names and labels in one go.
- **Style:** theme, frame, corners, height, colours and how numbers are written.
- **Extras:** headline number, goal line, notes on key points, and the options that suit that chart, such as a trend line on a scatter plot.

The Studio only offers settings that change the chart you're editing. When you're done, **Copy HTML** gives you the script line and your chart's tag, ready to paste into a page. Untick **Include the script line** when the page already has it. **Save SVG** gives you an image file, and **Copy link** opens your exact chart in the Studio for someone else. The **Customise** button under every example on the site opens that example in the Studio.

### Importing data

The Studio reads the first sheet of an Excel file, CSV (comma or semicolon separated, quoted cells are fine) and JSON. It looks at your columns and fills in the chart for you:

- A text column becomes the labels, and number columns become the values. Line and bar charts take up to six number columns as series; Bars switches to Grouped bars when there's more than one.
- A scatter plot uses the first two number columns for across and up. A text column with a few repeated values, like a team name, splits the points into groups.
- A heatmap uses a date column (2026-03-01, 01/03/2026 or Excel dates) and adds up the values for each day.
- A matrix makes a row of cells from each row of the file, named from its text column, and a column from each number column, up to 50 rows and 40 columns. For data in long form (one row per region and month), shape it into one row per region first, or use `bc.matrix(df, x=, y=, value=)` in Python, which does it for you.
- Currency signs and thousands separators are understood, so `£1,200` reads as 1200.

Units are picked up too: a column called `Distance (km)` gets " km" after its numbers, and cells like `£1,200` or `45%` set the £ or %. Dates used as labels are shortened to "1 Jan".

The imported data stays when you switch chart type, so you can try it as a line, then bars, then a donut. **Start over with sample data** clears it. Files stay in your browser: nothing is uploaded.

No file to hand? The Studio has three to try, which you can also download from [`site/samples`](site/samples): monthly sales (grouped bars), study hours against exam scores (a scatter plot with trend lines) and a year of daily runs (a heatmap).

```json
[
  { "month": "Jan", "sales": 1200, "costs": 800 },
  { "month": "Feb", "sales": 1500, "costs": 900 }
]
```

## The charts

Values can be separated with commas, spaces or new lines. Labels are separated with commas.

### `<bezel-spark>`

A sparkline with the latest value up front and its change since the start.

```html
<bezel-spark heading="London · 7 day high" values="17,16,15,15,13,12,14" labels="Mon,Tue,Wed,Thu,Fri,Sat,Sun" suffix="°C"></bezel-spark>
```

| Attribute     | Values                                      | Default |
| ------------- | ------------------------------------------- | ------- |
| `values`      | numbers                                     |         |
| `labels`      | one per value, shown in tooltips            |         |
| `height`      | chart height in px                          | `64`    |
| `straight`    | boolean, straight lines instead of curves   | off     |

Also takes `stat`, `goal`, `notes` and `show-values` from [the shared options](#options-for-every-chart). `stat` is `last` by default here. `fill="none"` removes the shading under the line.

### `<bezel-line>`

One or more lines over time, with an axis, a legend and notes on key moments. Separate series with `|`.

```html
<bezel-line heading="Site visitors"
  values="420,460,510,580,620,900|380,400,430,450,470,490"
  series="2026,2025" labels="Jan,Feb,Mar,Apr,May,Jun" notes="Jun:Launch day"></bezel-line>
```

| Attribute     | Values                                      | Default |
| ------------- | ------------------------------------------- | ------- |
| `values`      | numbers, series separated by `\|`           |         |
| `series`      | series names for the legend                 |         |
| `labels`      | one per point, along the bottom             |         |
| `height`      | chart height in px                          | `170`   |
| `zero`        | boolean, start the axis at zero             | off     |
| `straight`    | boolean, straight lines instead of curves   | off     |
| `fill`        | the soft shading underneath: `first` line, `all` lines, or `none` | `first` |
| `dash`        | a line style per series: `solid`, `dashed`, `dotted`, `dashdot`. On its own, gives each series the next style | off |
| `markers`     | a shape on each point, per series: `circle`, `square`, `triangle`, `diamond`, `none`. On its own, gives each series the next shape | off |
| `dates`       | one date per point, `2026-01-05` or `2026-01-05T14:30`: points sit where they fall in time | evenly spaced |
| `min`, `max`  | fix the value axis; anything beyond is clipped at the edge, and the tooltip keeps the true value | from the data |
| `step`        | the gap between axis numbers and gridlines, such as `5`. See [Steps](#steps) | automatic |
| `log`         | boolean, a log scale: each power of ten gets the same height | off |

**Dates.** With `dates`, a reading on 1 January, one on 2 January and one on 1 March sit where they fall, instead of evenly spaced. The axis picks its own step for the span and the width: hours (`14:00`), days or weeks (`5 Jan`), months (`Jan 2026`, then `Feb`, `Mar`), or years. Tooltips and the data table show the full date, and `labels`, if you give them, still name the points. Dates are read as written, with no time zone conversion.

**Fan charts.** Bands add shaded ranges, each with an optional dashed middle line: forecast scenarios that carry on from a history line, or percentile ranges such as 10th to 90th. Give each band's low and high values, and its middle if it has one, with bands separated by `|`. A band is blank where it has no value, so history and forecast can share one set of labels. To join the forecast onto the history, start each band at the last actual value:

```html
<bezel-line heading="Revenue forecast" series="Actual" prefix="$"
  labels="2021,2022,2023,2024,2025,2026,2027,2028"
  values="37,34,41,47,52,null,null,null"
  band-series="Bad,Middling,Good"
  band-low="  ,,,,52,48,45,42 | ,,,,52,52,53,54 | ,,,,52,55,59,63"
  band-mid="  ,,,,52,50,49,47 | ,,,,52,54,56,59 | ,,,,52,56,61,66"
  band-high=" ,,,,52,52,52,53 | ,,,,52,56,60,64 | ,,,,52,58,64,70"></bezel-line>
```

| Attribute     | Values                                                         | Default |
| ------------- | -------------------------------------------------------------- | ------- |
| `band-low`, `band-high` | each band's range, bands separated by `\|`          |         |
| `band-mid`    | each band's middle line, optional                              |         |
| `band-series` | band names for the legend and tooltips                         | `Band 1` |
| `band-color`  | one colour per band. Give nested percentile bands the same colour so they deepen towards the middle | the colours after the lines' |

From JavaScript, set `chart.data = { bands: [{ name, low, high, mid, color }] }` instead. Each band is shaded with a faint edge, and middle lines take turns at dashed, dotted and dash-dot, so bands differ by more than colour. The soft fill under the first line is off when there are bands, unless you set `fill`. Tooltips give each band's range and middle, such as "Good: 54.6 to 57.9, mid 56.2", the data table gets low, middle and high columns, and the years a line stops for its forecast aren't counted as missing.

<a id="steps"></a>**Steps.** By default the axis picks round steps that give about four gridlines. `step` sets them yourself, such as `step="2"`, `step="5"` or `step="0.1"`, which suits charts people read values from, like worksheets. Both ends of the axis move out to whole steps, so values up to 23 in steps of 5 give an axis from 0 to 25, and its top line is never below the highest value. `step` works with `min` and `max`, and is ignored on a log scale. A step that isn't a positive number, or one that would draw more than 21 gridlines (such as `step="1"` for values up to 500), is ignored with a warning in the browser console, and the axis picks its own steps. 21 gridlines allows 0 to 20 in 1s.

**Log scale.** `log` suits values that grow fast, like users or prices over years: 100, 1,000, 10k and 100k sit evenly apart. Zero and negative values have no place on a log scale, so the line leaves a gap there, and the tooltip and data table still show them.

### `<bezel-area>`

Filled areas over time. Several series overlap as see-through fills, or add `stacked` to pile them up so the top edge is the total, or `stacked="percent"` to show how each total splits. The axis always starts at zero, since an area's height reads as an amount.

```html
<bezel-area heading="Energy mix · GWh" values="120,130,125,140,150,160|80,85,90,88,95,100|40,45,60,70,85,110"
  series="Gas,Nuclear,Wind" labels="2021,2022,2023,2024,2025,2026" stacked></bezel-area>
```

| Attribute     | Values                                                   | Default |
| ------------- | -------------------------------------------------------- | ------- |
| `values`      | numbers, series separated by `\|`                        |         |
| `series`      | series names for the legend                              |         |
| `labels`      | one per point, along the bottom                          |         |
| `stacked`     | with several series: on its own to pile them up, or `percent` to scale each column to 100% | off |
| `height`      | chart height in px                                       | `170`   |
| `straight`    | boolean, straight edges instead of curves                | off     |
| `dash`, `markers` | styles for each series' top edge, as on line charts  | off     |
| `patterns`    | a fill per series, as on bars                            | off     |
| `dates`       | one date per point, as on line charts                    | evenly spaced |
| `max`, `min`  | fix the value axis, as on line charts; `min` only at or below zero, so areas keep their base | from the data |
| `step`        | the gap between axis numbers and gridlines, as on line charts | automatic |

The tooltip lists every series, plus the total when stacked, and each series' share in a percent stack. `show-values` writes each value, or the total above each column of a stack. Negative values stack below zero, as stacked bars do, but stacks read best when every value is positive: bands that swing between positive and negative cross over each other.

### `<bezel-bars>`

Bars, vertical or horizontal. Give it more than one series and you get **grouped bars**, side by side with a legend, or add `stacked` to pile each group's series into one bar.

```html
<bezel-bars heading="Revenue by quarter" values="182000,214000,236000,268000|151000,170000,198000,205000"
  series="2026,2025" labels="Q1,Q2,Q3,Q4" prefix="£" compact></bezel-bars>
```

| Attribute     | Values                                                   | Default |
| ------------- | -------------------------------------------------------- | ------- |
| `values`      | numbers, series separated by `\|`                        |         |
| `series`      | series names for the legend                              |         |
| `labels`      | one per bar or group                                     |         |
| `horizontal`  | boolean, bars run left to right with labels beside them. Negative values grow left from a zero line | off |
| `stacked`     | boolean, with several series, piles them into one bar per group | off |
| `angle-labels` | boolean, slants labels under vertical bars when they don't fit side by side, so every one shows | off |
| `patterns`    | with several series, a fill per series: `solid`, `stripes`, `dots`, `grid`. On its own, gives each series the next pattern | off |
| `highlight`   | `none` to stop the highest bar standing out              | on      |
| `axis`        | boolean, upright bars get a value axis with gridlines, like the line chart's | off |
| `step`        | the gap between axis numbers and gridlines, such as `5`. Turns the axis on by itself. See [Steps](#steps) | automatic |
| `height`      | chart height in px (vertical bars)                       | `140`   |

With a single series and several colours in `color`, each bar takes its own colour.

**A value axis.** Upright bars normally show only their labels, with values in tooltips or written on the bars. `axis` adds numbers up the left and dashed gridlines, so a reader can work out each bar's value from the scale. It runs from 0 (or the lowest negative value) to a round number at or above the tallest bar, and covers stacks and the goal line too. Its numbers are written the same way as the line chart's, such as `£10k`. Horizontal bars ignore `axis` and `step`, as they already write each value beside its bar.

```html
<bezel-bars heading="Favourite pets in Year 3" values="7,12,4,9" labels="Cats,Dogs,Fish,Birds" step="2"
  color="#7c6cff,#ff6b9a,#2ec4b6,#ffb703"></bezel-bars>
```

Stacked bars put positive parts above zero and negative parts below it. The tooltip lists every part and the total, and `show-values` writes the total at the end of each bar. Horizontal stacked bars always show the total.

**Negative values on horizontal bars.** When any value is below 0, the scale runs from the lowest value to the highest, through 0, and a solid zero line marks where 0 falls. Positive bars grow right from the line and negative bars grow left, each drawn to its true length. Each row's track still spans the full width, and a goal uses the same scale, so `goal="0"` sits on the zero line. Stacked horizontal bars work the same way: positive parts run right from the line and negative parts left. When every value is 0 or more, horizontal bars start at the left edge as before, with no zero line.

```html
<bezel-bars heading="Change in temperature" values="40,-15,-29" labels="Doha,Hong Kong,Beijing"
  horizontal show-values></bezel-bars>
```

```html
<bezel-bars heading="Land in a flood zone" values="18.4,16.6,0.1|6.6,24.8,33"
  series="Low or higher,Very Low" labels="Barking and Dagenham,Newham,Southwark"
  suffix="%" decimals="1" stacked angle-labels></bezel-bars>
```

Without `angle-labels`, labels that don't fit take turns, so only every few are shown. With it, they lean at 40 degrees and every one shows, shortened after 24 characters. The tooltip always has the full label.

### `<bezel-pictogram>`

A row of icons per label, each icon standing for an amount, with a key underneath. A leftover part is a cut icon, so 7 with each icon worth 2 is three and a half icons.

```html
<bezel-pictogram heading="Favourite pets in Year 3" values="7,12,4,9" labels="Cats,Dogs,Fish,Birds"
  per="2" key-label="children"></bezel-pictogram>
```

| Attribute     | Values                                                         | Default  |
| ------------- | -------------------------------------------------------------- | -------- |
| `values`      | one number per row                                             |          |
| `labels`      | one per row, on the left                                       |          |
| `per`         | what one icon is worth                                         | `1`      |
| `key-label`   | what the icons count, written in the key: `= 2 children`       |          |
| `icon`        | `circle`, `square`, `star`, `heart`, `person` or `tick`; one for every row, or a comma list with one per row | `circle` |
| `icon-path`   | your own icon, as an SVG path in a 24 by 24 box, such as `M4 4h16v16H4Z`. Wins over `icon` |  |

How it reads:

- **Parts.** The last icon in a row is cut from left to right to the exact leftover, and the rest of it shows faintly, so half an icon reads as half of something. Parts are never rounded, so the chart is always right, even for a third or a tenth. For worksheets, pick numbers that give halves and quarters.
- **The key.** It shows the first row's icon and what it's worth, such as `● = 2 children`, with any `prefix` or `suffix`. With mixed icons, every icon is worth the same, and the key shows the first.
- **Size.** Icons are as big as fits the longest row, up to 22px, so short rows don't stretch. A row that needs more than 20 icons still draws, but the browser console suggests a bigger `per`, such as `per="20"` for values up to 120. A `per` that isn't a positive number counts as 1, with a warning.
- **Colours.** Each row takes the next colour, or set one per row in `color`. Give one colour to make every row match.
- **Missing values** show "No data" on their row. Negative values draw no icons. `show-values` writes each row's number at the end.

### `<bezel-combo>`

Bars and lines with different units on one chart, such as sales in pounds as bars and conversion in percent as a line. Bars read against the left axis and lines against the right.

```html
<bezel-combo heading="Sales and conversion" values="182,214,236,268" line="3.1,3.4,3.6,4.2"
  series="Sales" line-series="Conversion" labels="Q1,Q2,Q3,Q4" prefix="£" suffix="k" line-suffix="%"></bezel-combo>
```

| Attribute       | Values                                                        | Default |
| --------------- | ------------------------------------------------------------- | ------- |
| `values`        | bar numbers, series separated by `\|`                         |         |
| `line`          | line numbers, lines separated by `\|`                         |         |
| `series`, `line-series` | names for the bars and the lines                       |         |
| `labels`        | one per column, along the bottom                              |         |
| `stacked`       | with several bar series, pile them up                         | side by side |
| `line-prefix`, `line-suffix`, `line-decimals` | number formatting for the right axis and the line values | |
| `y-label`, `line-label` | titles above the left and right axes                  |         |
| `line-zero`     | boolean, start the right axis at zero                         | off     |
| `dash`, `markers`, `patterns` | styles for the lines and the bars               | off     |
| `height`        | chart height in px                                            | `200`   |

Two scales on one chart are easy to misread, so the right axis always has the same number of steps as the left: every gridline reads on both sides. A rule down each side takes its data's colour, so it's clear which axis belongs to what. The bar axis always includes zero; the line axis fits its data unless you add `line-zero`. The tooltip gives every value in its own units, with the total when stacked.

### `<bezel-waterfall>`

How a starting value rises and falls, step by step, to where it ends up: revenue down to profit, or a budget across the year. Give it the changes, and name the bars that show the running total.

```html
<bezel-waterfall heading="Revenue to profit" values="420,85,-160,-95,0,-38,0"
  labels="Revenue,Services,Costs,Overheads,EBIT,Tax,Profit" totals="Revenue,EBIT,Profit" prefix="£" suffix="k"></bezel-waterfall>
```

| Attribute     | Values                                                          | Default |
| ------------- | --------------------------------------------------------------- | ------- |
| `values`      | the changes, in order: rises positive, falls negative           |         |
| `labels`      | one per step, along the bottom                                  |         |
| `totals`      | the bars that show the running total, by label or by position counting from `0` | none |
| `series`      | names for the legend: rise, fall and total                      | `Rise,Fall,Total` |
| `color`       | up to three colours: rise, fall and total                       | the theme's up, down and first colours |
| `goal`        | a reference line                                                |         |
| `height`      | chart height in px                                              | `200`   |

A total adds its own value first, then shows the running total from zero. So give the opening amount for a start bar and `0` for a subtotal or the end. Changes float from the previous level, joined by a thin step line. Every bar carries a signed label (`+£85k`, `−£160k`), so rises and falls read without relying on colour; if any label would overlap its neighbour, they all hide and the tooltips and data table still give each change and running total. A label that looks like a number, such as a year, wins over a position in `totals`.

### `<bezel-histogram>`

How raw values spread out. Give it the values themselves, such as 500 customers' ages, and it counts how many fall into each range. The ranges get round edges (20, 30, 40, not 19.7, 31.4) and a sensible number for the amount of data.

```html
<bezel-histogram heading="Commute times · minutes" values="34,28,41,22,37,30,45,26,33,52,29,38" mark="median"></bezel-histogram>
```

| Attribute     | Values                                                     | Default |
| ------------- | ---------------------------------------------------------- | ------- |
| `values`      | raw numbers, series separated by `\|`                      |         |
| `series`      | series names for the legend                                |         |
| `bins`        | roughly how many ranges                                    | about log₂(n) + 1 |
| `bin-width`   | an exact width for each range, such as `5`                 | automatic |
| `mark`        | `mean`, `median` or `mean,median`: a labelled line for each | none    |
| `percent`     | boolean, shares instead of counts, so groups of different sizes compare | off |
| `patterns`    | with several series, a fill each, as on bars               | off     |
| `height`      | chart height in px                                         | `190`   |

Each range includes its lower edge but not its upper one, except the last, which includes both, so the largest value always counts. Several series share the same ranges and overlap, so their spreads compare directly. `prefix`, `suffix` and `decimals` format the range edges. If you have already counted, use `<bezel-bars>` instead.

### `<bezel-boxplot>`

Box plots compare spreads side by side: one box per group of raw values. The box runs from the lower to the upper quartile, so it holds the middle half of the values, with a line at the median. The whiskers reach the furthest values within one and a half box heights, and anything further out is drawn as a dot.

```html
<bezel-boxplot heading="Salaries by team · £k" values="58,62,64,71,66,95|44,47,52,49,22|50,55,61,57" series="Engineering,Marketing,Product" prefix="£" suffix="k" mark="mean"></bezel-boxplot>
```

| Attribute     | Values                                                         | Default |
| ------------- | -------------------------------------------------------------- | ------- |
| `values`      | raw numbers, one group per series, separated by `\|`           |         |
| `series`      | a name for each group                                          |         |
| `whiskers`    | `range` to reach the lowest and highest values, with no outlier dots | 1.5 × the box |
| `mark`        | `mean` for a diamond at the mean                               | none    |
| `horizontal`  | boolean, lay the boxes on their side                           | off     |
| `color`       | one colour, or one per box                                     | theme   |
| `height`      | chart height in px                                             | `200`   |

Quartiles are calculated the way pandas, NumPy and Excel's `QUARTILE.INC` do, so the numbers match `df.describe()`. The tooltip gives each group's median, middle half, range, outliers and count, and the hidden table lists every figure.

### `<bezel-scatter>`

How two measures move together. Pass matching `x` and `y` lists; separate groups with `|`.

```html
<bezel-scatter heading="Study hours vs exam score"
  x="2,3,4,5,6,7,8,9,10" y="48,52,55,63,70,72,75,82,88"
  x-label="Hours studied" y-label="Score" suffix="%" trend></bezel-scatter>
```

| Attribute     | Values                                                         | Default |
| ------------- | -------------------------------------------------------------- | ------- |
| `x`, `y`      | numbers, one of each per point, groups separated by `\|`       |         |
| `series`      | group names for the legend                                     |         |
| `labels`      | point names, shown in tooltips                                 |         |
| `x-label`, `y-label` | axis titles                                             |         |
| `x-years`     | boolean, the x values are years. See below                     | off     |
| `trend`       | boolean, a least-squares line per group with Pearson's r      | off     |
| `markers`     | a point shape per group: `circle`, `square`, `triangle`, `diamond`. On its own, gives each group the next shape | circles |
| `zero`        | boolean, start the y axis at zero                              | off     |
| `height`      | chart height in px                                             | `210`   |

`prefix`, `suffix` apply to y. Notes point at a point by its position, counting from 0 across all groups, or by its label.

**Years on the x axis.** Without `x-years`, x is an amount, so years read as `1,960` and `2,040`, and the axis rounds out past the data to whole steps. With `x-years`, the axis spans the data (1963 to 2023), its ticks are whole years with no separator (`1980`, `2000`, `2020`), and tooltips and the data table write each point's year the same way. `decimals`, `compact` and `lang` don't apply to x then. If every point is in the same year, the axis runs from the year before to the year after.

```html
<bezel-scatter heading="Year against running time" x="1963,1988,1997,2007,2023" y="165,128,194,158,140"
  x-label="Year" y-label="Minutes" x-years trend></bezel-scatter>
```

### `<bezel-radar>`

Scores across several qualities, one spoke each, such as a player's skills or how products rate. Separate series with `|` to compare them as overlapping shapes.

```html
<bezel-radar heading="Player ratings" values="8,6,9,5,7|5,9,6,8,6" series="Ana,Ben"
  labels="Speed,Strength,Skill,Stamina,Teamwork" max="10"></bezel-radar>
```

| Attribute     | Values                                                         | Default |
| ------------- | -------------------------------------------------------------- | ------- |
| `values`      | one number per spoke, series separated by `\|`                  |         |
| `series`      | series names for the legend                                    |         |
| `labels`      | one per spoke, starting at the top and going clockwise         |         |
| `max`         | the top of the scale, rounded out to a whole step              | the highest value |
| `step`        | the gap between rings, as on [line charts](#steps)             | automatic |
| `height`      | chart height in px                                             | `260`   |

Values start at 0 in the middle, or at the lowest value if any are negative. Rings mark the scale like gridlines, with their numbers up the top spoke, outlined so they stay readable over the shapes. Each series is a see-through shape with a dot at each value. A missing value leaves its spoke out of the shape, so the neighbouring points join up, and the summary counts it. With fewer than three spokes the rings are circles. Spoke labels are shortened after 18 characters, and hovering a spoke lists every series' value. Radar charts read best with 3 to 8 spokes and up to about 4 series.

### `<bezel-ring>`

A progress ring, or several nested like an activity tracker.

```html
<bezel-ring heading="Today" values="72,45,90" labels="Move,Focus,Sleep"></bezel-ring>
```

| Attribute     | Values                                      | Default |
| ------------- | ------------------------------------------- | ------- |
| `values`      | one number per ring                         |         |
| `labels`      | one per ring                                |         |
| `max`         | the value that fills a ring                 | `100`   |
| `height`      | chart height in px                          | `140`   |

With `max` at 100 and no `prefix` or `suffix`, values show as percentages.

### `<bezel-donut>`

How a total splits into parts. More than six slices are grouped into "Other".

```html
<bezel-donut heading="Monthly budget" values="1200,420,210,160,140" labels="Rent,Food,Bills,Travel,Fun" prefix="£"></bezel-donut>
```

| Attribute      | Values                       | Default  |
| -------------- | ---------------------------- | -------- |
| `values`       | one number per slice         |          |
| `labels`       | one per slice                |          |
| `center-label` | the words under the total. Long ones shrink, wrap onto two lines, then shorten to fit the hole | `Total` |
| `height`       | chart height in px           | `150`    |

### `<bezel-pie>`

A donut with no hole: parts of a whole as slices of a full circle, with percentages beside the legend. It takes the same attributes as the donut, apart from `center-label`, as there's no hole to write in.

```html
<bezel-pie heading="Favourite pets" values="7,12,4,9" labels="Cats,Dogs,Fish,Birds"></bezel-pie>
```

Slices start at the top and go clockwise, with thin lines in the tile colour between them. Like the donut, it groups more than six slices into "Other", counts negative values as 0, and leaves missing ones out of the circle and the legend.

### `<bezel-treemap>`

Parts of a whole as tiles sized by value, for when there are too many parts for a donut: holdings by sector, spending by category, traffic by page. Each group is a block in its own colour with its items inside, so a sector's holdings stay together.

```html
<bezel-treemap heading="Portfolio by holding" suffix="%" decimals="1"
  values="7.1,6.4,5.9,3.8,4.1,3.2,2.6,3.3,2.8,2.9,2.1"
  labels="Apple,Microsoft,Nvidia,Alphabet,JPMorgan,Visa,Mastercard,UnitedHealth,Eli Lilly,Amazon,Tesla"
  groups="Tech,Tech,Tech,Tech,Finance,Finance,Finance,Health,Health,Consumer,Consumer"></bezel-treemap>
```

| Attribute | Values                                                        | Default |
| --------- | ------------------------------------------------------------- | ------- |
| `values`  | one number per tile                                           |         |
| `labels`  | one per tile, written on the tile when it fits                |         |
| `groups`  | one per tile. Each group is a block in its own colour, in the order they first appear, with a legend | a colour per tile |
| `color`   | one colour per group, or per tile without groups              | theme   |
| `height`  | chart height in px                                            | `260`   |
| `share`   | boolean, writes each tile's share of the whole after its value. Left out, it's shown unless the values already are shares: a `%` suffix and a total of 100. `share="false"` hides it | automatic |

Tiles are laid out squarified, so they stay close to square and easy to compare, biggest first. Within a group, smaller tiles step down a little in strength, so neighbours stay easy to tell apart. Each tile shows its name and its value and share when they fit (just the value when the values already are shares, so `57%` is never followed by `· 57%`), shortened if needed, in white or near-black, whichever stands out more against that tile. Zero, negative and missing values can't be drawn as an area, so they're left out, and the summary and data table say so. The arrow keys move from the biggest tile to the smallest.

### `<bezel-gauge>`

A reading on a scale, optionally coloured by zone.

```html
<bezel-gauge heading="Server load" values="63" labels="CPU" zones="60,85" goal="80"></bezel-gauge>
```

| Attribute     | Values                                                          | Default |
| ------------- | --------------------------------------------------------------- | ------- |
| `values`      | the reading                                                     |         |
| `labels`      | a caption under the reading                                     |         |
| `min`, `max`  | the ends of the scale                                           | `0`, `100` |
| `zones`       | breakpoints, e.g. `60,85`: green, then amber, then red          |         |
| `goal`        | a marker on the scale                                           |         |
| `height`      | chart height in px                                              | `130`   |

Pass several colours in `color` to choose the zone colours yourself.

### `<bezel-progress>`

A progress bar, or stacked parts against a target.

```html
<bezel-progress heading="Sprint 14" values="18,6,3" labels="Done,In review,Blocked" max="34" goal="27"></bezel-progress>
```

| Attribute     | Values                                       | Default |
| ------------- | -------------------------------------------- | ------- |
| `values`      | one number, or one per segment               |         |
| `labels`      | one per segment                              |         |
| `max`         | the full length of the bar                   | `100` for one value, otherwise the total |
| `goal`        | a marker on the bar                          |         |

### `<bezel-bullet>`

Bullet charts: one row per measure, comparing each value with its target against bands for poor, fair and good. A compact choice for a KPI scorecard.

```html
<bezel-bullet heading="Q3 scorecard" values="182,64,7.4" targets="200,60,8" labels="Revenue £k,Margin %,NPS"
  zones="150,180|40,55|6,7" zone-labels="Poor,Fair,Good" series="This quarter,Plan"></bezel-bullet>
```

| Attribute     | Values                                                          | Default |
| ------------- | --------------------------------------------------------------- | ------- |
| `values`      | the values, one per row, drawn as bars                          |         |
| `targets`     | one per row, or one number for every row, drawn as an upright line |      |
| `labels`      | one per row, on the left                                        |         |
| `zones`       | band edges, the same as the gauge: `150,180` makes three bands. Give each row its own with `\|` |  |
| `zone-labels` | names for the bands, shown in tooltips and the data table       | `2 of 3` |
| `max`         | the same end for every row                                      | each row fits its own numbers |
| `series`      | two names: the bar, then the target line. Used in the legend, tooltips and data table | `Value,Target` |
| `color`       | one colour, or one per row                                      | theme   |

Each row has its own scale from zero, so measures in different units sit together. The bands use one grey, darkest at the low end, so they read in greyscale and in print. The summary counts how many measures meet their target, and the tooltip and data table give the value, target, difference and band, under the names from `series`.

### `<bezel-heatmap>`

A calendar heatmap: one square per day, in weeks running left to right with Monday at the top, like a GitHub contributions chart. Use it for anything counted per day, such as commits, runs, sales or sign-ups.

```html
<bezel-heatmap heading="Contributions" start="2026-01-01" values="0,3,5,1,0,2,8,4" suffix=" commits"></bezel-heatmap>
```

| Attribute     | Values                                      | Default |
| ------------- | ------------------------------------------- | ------- |
| `values`      | one number per day, in date order           |         |
| `start`       | the first day, `YYYY-MM-DD`                 | so the last value is today |
| `color`       | the colour the squares deepen towards       | theme   |

Squares deepen in four steps up to the largest value. A day of 0 is a plain grey square, and a missing day is an empty dashed outline, so the two can't be confused. Month names run along the top, and the total and the Less to More key along the bottom. On narrow screens the heatmap shows the most recent weeks that fit rather than shrinking the squares.

**Days, not grids.** Every value is one day in a calendar, so this isn't a heatmap of rows by columns. For a correlation matrix or sales by region and month, use [`<bezel-matrix>`](#bezel-matrix).

### `<bezel-matrix>`

A grid heatmap: rows by columns of cells, each shaded by its value. Use it for anything with two categories and a number, such as sales by region and month, a correlation matrix, or which sports were at which Olympics.

```html
<bezel-matrix heading="Sales by region · £k" prefix="£" show-values
  rows="North,South,East" labels="Jan,Feb,Mar,Apr"
  values="42,38,45,51|31,29,35,40|25,27,,33"></bezel-matrix>
```

| Attribute     | Values                                                          | Default |
| ------------- | --------------------------------------------------------------- | ------- |
| `values`      | one row of numbers after another, separated by `\|`. A blank between commas is a missing cell |  |
| `rows`        | one name per row, down the left                                 | unnamed |
| `labels`      | one name per column, along the top                              | unnamed |
| `min`, `max`  | the values the lightest and strongest colours stand for         | the lowest and highest values |
| `levels`      | names for the values instead of numbers: `0` is the first level, `1` the second | numbers |
| `color`       | one colour, a second for values below 0, or one per level       | theme   |
| `show-values` | write each value in its cell, when it fits                      | off     |
| `height`      | chart height in px, which sets how tall the cells are           | from the width |

**How the colours work.** By default the lightest colour is the lowest value in the data and the strongest is the highest, so small differences are easy to see. That also means the lightest cell isn't 0: set `min="0"` to start the scale at zero instead. When the values cross 0, negatives and positives get a colour each (the second and first in `color`), strongest furthest from 0, and the legend runs from minus to plus the furthest value. For a correlation matrix, set `min="-1" max="1"` so the colours mean the same in every chart:

```html
<bezel-matrix heading="Correlation" min="-1" max="1" decimals="2" show-values
  rows="Price,Size,Age" labels="Price,Size,Age"
  values="1,0.82,-0.35|0.82,1,-0.22|-0.35,-0.22,1"></bezel-matrix>
```

If every cell holds the same value, they all show at full strength. `min` and `max` the wrong way round are swapped.

**Levels.** For categories rather than amounts, name them in `levels`. Each value then picks a level by its position, starting from 0, and each level gets its own colour and a place in the legend. A value that isn't a level (a fraction, a negative, or a number past the last level) shows as missing. `show-values`, `min` and `max` don't apply to levels.

```html
<bezel-matrix heading="Every sport at every Games" levels="Not held,Dropped since,Still held"
  color="#eceaf2,#a9a7b8,#16a884" rows="Athletics,Polo,Golf" labels="1900,1904,1908,1912"
  values="2,2,2,2|1,0,1,0|2,2,0,0"></bezel-matrix>
```

**Layout.** Cells fill the width and are as tall as they are wide, from 16 to 40px, unless `height` is set. Column names sit side by side when they fit. When they don't, they lean over and are shortened to 24 characters, and on very crowded grids only every second or third name shows, though every cell is still drawn. Row names take up to 30% of the width and are shortened to fit. A row shorter than the others is filled out with missing cells, which are empty dashed outlines, so a gap can't be mistaken for a low value. With `show-values`, each value is written in white or near-black, whichever stands out more against its cell, big numbers are shortened (1.2M), and a cell too small for its number is left blank.

**Keys and clicks.** Left and Right move one cell and Up and Down move a row. Tooltips and screen readers give the row, column and value ("North · Mar: £45"). In [`bezel-click`](#clicks), `index` and `label` are the cell's column, and `series` and `seriesName` its row.

### `<bezel-chart>`

Any of the above, picked with `type`: `<bezel-chart type="donut" values="3,2,1">`. Handy when the chart type comes from data.

## Options for every chart

| Attribute       | Values                                                          | Default       |
| --------------- | --------------------------------------------------------------- | ------------- |
| `heading`       | a title above the chart                                         |               |
| `prefix`        | text before numbers, e.g. `£`                                   |               |
| `suffix`        | text after numbers, e.g. `%` or ` kg`                           |               |
| `decimals`      | decimal places, `0` to `6`                                      | automatic     |
| `compact`       | boolean, writes big numbers short: `12.5k`, `2.2M`, `3.4B`, `5T` | off           |
| `lang`          | a locale for numbers and dates, e.g. `fr-FR`, `fa-IR`           | `en-GB`       |
| `theme`         | `auto`, `dark`, `light`, or your own colours as JSON ([custom themes](#custom-themes)) | `auto` |
| `frame`         | `bezel`, `none`                                                 | `bezel`       |
| `corners`       | corner radius in px                                             | `22`          |
| `color`         | one colour, or a comma list for series, slices or zones         | theme palette |
| `background`    | the tile colour                                                 | from theme    |
| `stat`          | a headline number: `last`, `total`, `average`, `max`, `min`, `none` | `none`    |
| `delta`         | with `stat="last"`: `inverse` when falling is good, `none` to hide the change |  |
| `delta-label`   | wording after the change                                        | `since start` |
| `goal`          | a dashed goal line, or a marker on gauges and progress bars     |               |
| `goal-label`    | wording for the goal line. Its label moves to stay clear of bars and values | `Goal` |
| `notes`         | `point:text` pairs separated by `;`, e.g. `Jun:Launch;9:Peak`, for a dashed marker. `from..to:text` shades a span, e.g. `2022..2023:Rate rises`. A point is a label or, if no label matches, a position counted from 0 | |
| `show-values`   | boolean, writes each value on the chart                         | off           |
| `hide-values`   | boolean, draws the chart without giving away any of its values. See [Hiding values](#hiding-values) | off |
| `width`         | a fixed width in px instead of filling the container            |               |
| `no-tooltips`   | boolean, turns off hover, tap and keyboard values, and leaves the chart out of the Tab order | off |
| `static`        | boolean, skips the entrance animation                           | off           |
| `clickable`     | boolean, a pointer over each value and an Enter hint for screen readers, when you handle `bezel-click` | off |

Not every option suits every chart: `hide-values` works on all of them, `step` on upright bars, line, area and radar, `notes` works on spark, line, area, bars (upright), combo, waterfall and scatter, and spans on all of those but scatter; `show-values` on spark, line, area, bars, pictogram and radar; `goal-label` on spark, line, area, bars and scatter; `stat` on everything except the gauge and scatter. The Studio only shows what applies.

<a id="hiding-values"></a>**Hiding values.** `hide-values` draws the chart but leaves out every one of its values, for quizzes, worksheets and anywhere readers should work the numbers out for themselves. It works on every chart, and takes out:

- **What's on the chart:** value labels and the headline number (it wins over `show-values` and `stat`), plus each chart's own numbers: values beside horizontal bars, the donut's total and every percentage, ring and gauge centres, progress, bullet and waterfall values, treemap value lines, the calendar heatmap's total, the scatter trend's r, and the numbers on histogram mean and median lines.
- **What's in the page:** tooltips, the hover targets and the data click events read. A screen reader or the browser's "inspect" finds no values either.
- **What screen readers get:** the chart is named for what it is, not what it shows, such as "Pets: bar chart", there's no hidden data table, and the chart leaves the Tab order, as there are no values to step through. The Python package's `chart.alt` gives the same neutral name.

It keeps the scales, because reading them is the point: axis numbers, radar rings, the pictogram's key, the gauge's range and the matrix's colour key. The matrix key shows the lowest and highest values, so don't use a matrix to ask which is highest. `hide-values="false"` draws the chart as normal.

```html
<bezel-bars heading="Favourite pets in Year 3" values="7,12,4,9" labels="Cats,Dogs,Fish,Birds" step="2" hide-values></bezel-bars>
```

**Numbers on axes.** Axis numbers are written short from 10,000 up (`25k`, `3.4M`), so they stay narrow. When an axis reaches 10,000, its thousands are written short too, so one axis reads `0, 5k, 10k, 15k` and never mixes `5,000` with `10k`. An axis that stays below 10,000 keeps its commas: `2,500`, `5,000`, `7,500`. Tooltips and the data table always show the full number.

**Notes and spans.** Mark events on any chart with an x-axis: `notes="2020:2020 shock;2022..2023:Rate rises"` draws a dashed marker at 2020 and shades 2022 to 2023, each labelled along the top. Labels that would overlap move down a row, up to three, and long ones stay inside the chart. On bars, combo charts and waterfalls a span covers whole columns, and the labels get their own strip above the bars so they never sit on one. A span's end that doesn't match a label is a position, so one past the end runs to the last point.

## Missing values

A missing value is never drawn as 0. Leave the slot blank, or write `null`, `NaN` or `-`:

```html
<bezel-line heading="Readings" values="12,14,,15,null,18" labels="Mon,Tue,Wed,Thu,Fri,Sat"></bezel-line>
```

From JavaScript, `null`, `undefined` and `NaN` in an array do the same, and from Python so do `None`, `NaN` and `pd.NA`. Anything else that isn't a number is a gap too. A trailing comma is ignored, so to leave the last value out, end with `null`.

Each chart shows a gap in the way that suits it, and the tooltip says "No data":

| Chart | A missing value |
| --- | --- |
| Spark, line, combo lines | The line breaks. A value on its own between two gaps gets a small dot. |
| Area | The area breaks. In a stack, the whole column breaks, since its total isn't known. |
| Bars, combo bars | No bar, and a short dash on the zero line so the slot doesn't read as 0. A stacked total with a missing part shows as unknown. |
| Waterfall | A dashed "No data" step that keeps the level where it was. Totals after it say how many steps they leave out. A blank total just shows the running total. |
| Histogram, box plot, scatter | Left out, and the summary says how many. A scatter point needs both its x and its y. |
| Ring, progress, bullet | That item shows "No data" and draws nothing. A bullet row keeps its target and bands. |
| Donut | The slice is left out, and the data table lists it. |
| Gauge | "No data yet", as with no value at all. |
| Calendar heatmap | An empty dashed outline, so it can't be mistaken for a day of 0. |
| Matrix | An empty dashed outline, so it can't be mistaken for a low value. A row shorter than the others is filled out the same way. With `levels`, so is any value that isn't a level. |

The summary screen readers hear counts the gaps ("1 series over 6 points, 2 missing"), the data table shows "–" for each one, and `bezel-click` gives `null` as its value. The Studio keeps blank cells from a file as gaps too.

## Colours and dark mode

With `theme="auto"` (the default) a chart follows the viewer's light or dark setting, and redraws when it changes. A page can also force one by setting `data-theme="light"` or `data-theme="dark"` on `<html>`. Each theme has its own palette, picked to read well on its background:

| Theme | Palette |
| ----- | ------- |
| Dark  | `#9FA1FF` `#F675A8` `#5EE6C8` `#FFC857` `#7CC4FF` `#FF8A5B` |
| Light | `#6E70F0` `#E2508C` `#16A884` `#D99A0E` `#2F8FE0` `#EE6431` |

Set `color` to use your own. Colours you set stay the same in both themes, so choose ones with enough contrast against both tile colours, or set `theme` to fix one. To change the tile, text and grid as well, use a [custom theme](#custom-themes).

## Custom themes

To make charts match your own page, give `theme` an object instead of a name. It starts from `"dark"` or `"light"` and replaces only the colours you set, so a theme can be one colour or all of them.

![A stacked bar chart of departures today by terminal, on time, delayed and cancelled, in amber, cream and coral on a black tile, like an airport departures board](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/custom-theme.svg)

In HTML, write the theme as JSON. Wrap the attribute in single quotes so the JSON's double quotes don't clash:

```html
<bezel-bars heading="Departures today" values="82,76,88|14,19,9" labels="T1,T2,T3" series="On time,Delayed" stacked suffix="%"
  theme='{"base": "dark", "tile": "#0b0b0d", "fg": "#f4efe6", "muted": "#9a948a", "grid": "#26231f", "palette": ["#ffb000", "#ff6b5b"]}'>
</bezel-bars>
```

From JavaScript, set an object. One theme can dress every chart on a page:

```js
const board = { tile: '#0b0b0d', fg: '#f4efe6', muted: '#9a948a', grid: '#26231f', palette: ['#ffb000', '#f4efe6', '#ff6b5b'] };
document.querySelectorAll('.board bezel-bars, .board bezel-line').forEach((chart) => (chart.theme = board));

toSVG('line', { values: [3, 5, 4], theme: board }); // the same in render() and toSVG()
```

`chart.theme` reads the theme back (a name, the object, or `null` when it isn't set), and setting `null` goes back to `auto`. A theme in [`data`](#data-from-javascript) works too, and wins over the attribute like any other option. In Python, pass a dict: `bc.bars(df, theme=board)`.

| Key | What it colours | Dark | Light |
| --- | --- | --- | --- |
| `base` | the theme to start from: `"dark"` or `"light"` | `"dark"` when left out | |
| `tile` | the chart's background | `#15151d` | `#ffffff` |
| `bezel` | the frame around the tile (not drawn with `frame="none"`) | `#000000` | `#000000` |
| `fg` | the headline number, values and row labels written on the chart, goal lines, axis titles and the keyboard focus outline | `#f2f1f7` | `#17161f` |
| `muted` | headings, axis numbers, legends, small print and "No data yet" | `#8c8aa0` | `#6b6980` |
| `grid` | gridlines, radar rings and the pictogram's empty icons | `#2a2935` | `#e8e6ef` |
| `up` | a rise: the headline change, waterfall rises and a gauge's good zone | `#5EE6C8` | `#12a383` |
| `down` | a fall: the headline change, waterfall falls and a gauge's bad zone | `#F675A8` | `#d63f7c` |
| `palette` | series, slices and groups, in order | the dark palette above | the light palette above |

**How it works**

- **Only what you set changes.** `{"tile": "#0b0b0d"}` is the dark theme on a darker tile. Leave out `base` and it starts from dark.
- **Colours are hex:** `#rgb` or `#rrggbb`, in either case. Names like `amber` and `rgb()` aren't accepted, because theme colours go straight into the SVG and the text on treemap and matrix cells is worked out from them.
- **`palette` replaces the whole list,** and needs at least one colour. Series take colours in order and start again from the first once they run out, so give one colour per series if you want them all to differ.
- **`color` and `background` still win** over the theme, as they do over `dark` and `light`.
- **A custom theme stays as set.** It doesn't follow the viewer's dark mode or `data-theme` on `<html>`; only charts on `auto` do. `chart.resolvedTheme` gives its `base`.
- **Mistakes give a clear error naming the key,** such as `the theme has no "tiles" key` or `the theme's "fg" must be a hex colour like #0b0b0d, not "amber"`. In the browser it shows where the chart would be; `render()`, `toSVG()` and Python raise it.
- **Data snapshots save the theme as you gave it,** so changing a theme counts as a change to the chart's data, not to how Bezel Charts draws.
- **Not themed:** the tooltip keeps its near-black box, which reads well on any tile.

Choose `fg` and `muted` with enough contrast against `tile`: at least 4.5:1 for text, the [WCAG](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) minimum. The built-in themes meet it.

## Accessibility

Every chart works without a mouse and without seeing it.

**Keyboard.** Press Tab to reach a chart. A focus ring shows where you are, then:

| Key | Does |
| --- | --- |
| Right or Down | The next value |
| Left or Up | The previous value |
| Home, End | The first or last value |
| Enter, Space | Selects the value, firing `bezel-click` |
| Escape | Hides the tooltip |

The value you're on is outlined, with its tooltip showing. On a calendar heatmap, Left and Right move a week and Up and Down move a day, following the grid. On a matrix, Left and Right move a cell and Up and Down move a row. A chart keeps its place when it redraws, for example when the window resizes.

**Screen readers** hear the chart's name and summary, a hint about the arrow keys, and each value as you move, such as "Tue: 9. 2 of 7". Each chart also carries a hidden table of its data, with every value, including the small donut slices grouped as "Other" and the early weeks a narrow heatmap leaves out.

**Telling series apart.** Colour alone isn't enough for everyone, so lines can have their own dash, points their own shape, and grouped or stacked bars their own pattern. Use the attribute on its own to hand out styles in turn, or list one per series, in the same order as `color`:

```html
<bezel-line values="420,460,510|380,400,430" series="2026,2025" dash markers></bezel-line>
<bezel-bars values="4,9,6|3,7,8" series="2026,2025" labels="Q1,Q2,Q3" patterns="solid,stripes"></bezel-bars>
```

The legend shows each style, so it still matches the chart in black and white.

**Fewer tab stops.** A page with many charts gets a tab stop for each. Add `no-tooltips` to a chart that doesn't need exact values, such as a decorative sparkline: it drops the tooltips and the tab stop, and keeps the name and the hidden table.

**Charts that keep their values back.** With `hide-values`, screen readers hear the chart's neutral name, such as "Pets: bar chart", and nothing that gives an answer away, so a quiz is fair for everyone. Put what the reader needs, such as the question, in the page around the chart. See [Hiding values](#hiding-values).

**Images.** An exported SVG is a picture, so give it alt text that says what it shows: `![Commits this week: highest Tue 9](docs/commits.svg)`. The Python package writes this for you with `chart.alt`.

## Charts in a README

GitHub doesn't run scripts in a README, but it shows SVG images. So:

1. Build your chart in the [Studio](https://shazmoghaddam.github.io/bezel-charts/site/#studio) and press **Save SVG**. The image is drawn at the preview width.
2. Commit the file to your repository, e.g. `docs/commits.svg`.
3. Add it to your README:

```md
![Commits this week: highest Tue 9](docs/commits.svg)
```

Make the alt text say what the chart shows, since that's all a screen reader gets from an image.

The SVG is self-contained: no scripts, no fonts to load, no tooltips. It uses the system font, so it looks at home on GitHub, in Notion and in slides.

## Keeping committed charts up to date

If your project commits its charts and CI checks they match the code, a new Bezel Charts version that draws a chart even slightly differently fails that check. Here's how to stay up to date without redrawing by hand.

**What each release can change.** The same options draw the same SVG, byte for byte, every time.

- A **patch** release (1.12.0 to 1.12.1) never changes how a chart looks. It's checked before every patch release, against the SVGs the charts draw for a wide set of inputs.
- A **minor** release (1.12 to 1.13) may change how some charts look. Each changelog entry says so under **Changes chart output**.

**Pin the exact version**, so a new release can't fail an unrelated pull request: `bezel-charts==1.18.1` in `requirements.txt`, or an exact version in `package.json` (or a lockfile with `npm ci`). Let Dependabot bring new versions as pull requests of their own:

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: pip # or npm
    directory: /
    schedule:
      interval: monthly
    groups:
      bezel-charts:
        patterns: ["bezel-charts"]
      others:
        patterns: ["*"]
        exclude-patterns: ["bezel-charts"]
```

**Redraw on those pull requests automatically.** This repository has a shared workflow that redraws your charts on Dependabot's pull requests, commits them to the same pull request and runs your checks again, so the pull request is ready to review. If the redraw changes anything other than the charts, such as data or findings, it stops without committing, as that needs a person to look at it.

```yaml
# .github/workflows/redraw-charts.yml
name: Redraw charts
on:
  pull_request:
    paths: ["requirements*.txt"] # or ["package.json", "package-lock.json"]
  workflow_dispatch:

concurrency:
  group: redraw-charts-${{ github.head_ref || github.ref_name }}
  cancel-in-progress: true

jobs:
  redraw:
    uses: ShazMoghaddam/bezel-charts/.github/workflows/redraw-charts.yml@v1.18.1
    permissions:
      contents: write # to commit the redrawn charts
      actions: write # to run your checks on that commit
    with:
      build: python make_charts.py # the commands that redraw your charts, one per line
```

| Input | Default | What it's for |
|---|---|---|
| `build` | (required) | The commands that redraw your charts, one per line |
| `chart-paths` | `charts` | Where the charts are, as git paths separated by spaces, such as `charts docs/charts` or `charts assets/*.svg` |
| `language` | `python` | `python` or `node` |
| `install` | `pip install -r requirements.txt` or `npm ci` | How to install your packages |
| `python-version`, `node-version` | `3.13`, `22` | |
| `checks-workflow` | `checks.yml` | The workflow file that checks your charts, run again on the new commit |

Your checks workflow needs `workflow_dispatch` in its `on:` list. A commit made by a workflow doesn't start other workflows by itself, but a run by hand does, and that's how the checks run on the redrawn charts.

To redraw on any other branch, open **Actions**, pick **Redraw charts**, press **Run workflow** and choose your branch under **Use workflow from**. It never commits to your default branch.

**Data snapshots.** Save each chart's data next to it, and a redraw can tell a change in how a chart looks apart from a change in what it says:

```python
chart.save("charts/revenue.svg", spec=True)  # also writes charts/revenue.spec.json
```

```js
writeFileSync('charts/revenue.spec.json', toSpec('bars', options));
```

The `.spec.json` file holds the chart's type and the exact options and data it was given, with keys sorted and missing values as `null`. It never includes the Bezel Charts version, so a new release never changes it. If a redraw changes a spec, the data behind that chart changed (for example, a release reads blank values differently), so the workflow stops and asks for a look instead of committing. Python and JavaScript write the same text for the same inputs, checked in CI.

**When to expect the pull request.** Dependabot waits until a release is three days old before it opens a version update, to give time for a bad release to be caught. So a new Bezel Charts version shows up on your next scheduled check at least three days after it's published, not straight away. To check sooner once those three days have passed, open **Insights**, then **Dependency graph**, then **Dependabot**, and press **Check for updates**.

It's safe to use: the job that runs your code and the new packages can only read the repository, and the job that commits runs none of them. It checks again that only the charts changed, and no data snapshot, before committing. Keep `@v1.18.1` pinned to a release, and Dependabot's `github-actions` updates will move it forward with each release.

## JavaScript API

Every chart element has:

- `toSVG()`: the chart as a static SVG string.
- `download(name)`: saves the chart as an `.svg` file.
- `data`: options as real arrays and numbers, set from JavaScript (below).
- `options`: the current settings as a plain object.
- `refresh()`: redraws without replaying the animation.

It fires a `bezel-render` event each time it draws, and `bezel-click` when someone picks a value.

### Data from JavaScript

Attributes are text, so from JavaScript it's simpler to hand the chart real arrays. `data` takes any options, and the chart redraws:

```js
const chart = document.querySelector('bezel-bars');
chart.data = { values: [[182, 214, 236], [151, 170, 198]], labels: ['Q1', 'Q2', 'Q3'], series: ['2026', '2025'] };
```

Several series are nested arrays. Anything in `data` wins over the matching attribute, so HTML can set the look (`heading`, `prefix`, `theme`) and JavaScript the numbers. Keys can be camelCase (`showValues`) or as written in HTML (`'show-values'`). Set `chart.data = null` to go back to the attributes alone. Large datasets skip the round trip through text, and `data` set before the chart's script has loaded is kept.

### Clicks

Clicking a bar, point, slice, row, day or cell fires `bezel-click`. So does pressing Enter or Space on the value the arrow keys are on, so keyboard users can do the same as mouse users.

```js
chart.addEventListener('bezel-click', (e) => {
  const { index, label, value } = e.detail;
  showDetails(label, value); // for example, open the month someone picked
});
```

| `e.detail` | Holds |
| --- | --- |
| `type` | the chart type, such as `bars` |
| `index` | the item's position, counting from 0: the column, bar, slice, row or day. On a scatter, the point's position across all groups, the same as `labels` and `notes` use. On a matrix, the cell's column, and `label` that column's name |
| `series`, `seriesName` | the series index and name when the item belongs to one series (scatter points, box plots), otherwise `null`. On a matrix, the cell's row: its position and its name from `rows` |
| `label` | the item's label, if it has one |
| `value` | the number. Where an item covers several series, such as a column on a line chart, one per series, with `null` for a series that's shorter. A scatter point gives `[x, y]`, a box plot its median, a histogram its count per series, a waterfall the change, and bars and a line the bars then the lines |
| `text` | the tooltip text, with everything the chart shows for that item |

A chart can't tell whether anything is listening, so it doesn't change the cursor on its own. Add `clickable` to show a pointer over each value and tell screen reader users they can press Enter to select one.

The module also exports `render(type, options)` and `toSVG(type, options)`, which return SVG strings without touching the DOM. They take the same option names as the attributes and run anywhere, including Node:

```js
import { toSVG } from 'bezel-charts';
import { writeFileSync } from 'node:fs';

writeFileSync('downloads.svg', toSVG('bars', { heading: 'Downloads', values: [120, 340, 410], labels: 'Jan,Feb,Mar', width: 480 }));
```

`toSpec(type, options)` gives the chart's [data snapshot](#keeping-committed-charts-up-to-date): its type and the options and data it was given, as JSON text to save next to the SVG.

The same options always give the same SVG, byte for byte, so a CI job can rebuild your charts and fail if a committed file is out of date. Gradients, patterns and clip paths get ids worked out from the chart itself, so different charts on one page never clash. To choose the ids yourself, pass `id`: `toSVG('bars', { id: 'downloads', ... })` names them `downloads-g1`, `downloads-c1` and so on.

## Python

The [Python package](python/) draws the same charts from a pandas DataFrame, a NumPy array or a plain list, with no dependencies. Charts show up in Jupyter and save as static SVGs:

```sh
pip install bezel-charts
```

```python
import bezel_charts as bc

bc.line(df, x="month", y=["sales", "costs"], heading="Sales", prefix="£")
bc.spark(df["signups"], heading="Signups").save("docs/signups.svg")
```

All 20+ charts are available, and the Python output matches the JavaScript byte for byte, checked in CI. `chart.alt` gives ready-made alt text for the saved image. See the [Python README](python/README.md).

## Frameworks

Bezel Charts are standard custom elements, so they work anywhere HTML does. Pass arrays through `data`, set everything else as attributes, and listen for `bezel-click`.

**React 19+**

```jsx
import 'bezel-charts';

<bezel-line heading="Sales" data={{ values: sales, labels: months }} onbezel-click={(e) => setMonth(e.detail.label)} />
```

React 19 sets `data` as a property because the element has one, so import Bezel Charts before the chart first renders. React 18 and earlier pass everything as text: use `values={sales.join(',')}` there.

**Vue**

```vue
<bezel-donut heading="Budget" :data.prop="{ values: parts, labels: names }" @bezel-click="pick" />
```

In Vue, tell the compiler these are custom elements with `compilerOptions.isCustomElement: (tag) => tag.startsWith('bezel-')`.

## Development

```sh
git clone https://github.com/ShazMoghaddam/bezel-charts.git
cd bezel-charts
npm install
npm run serve        # http://localhost:4173/site/
npm run check        # build, run the tests, and check the size budget
npm run test:browser # click through every Studio control in a real browser (needs Python and Playwright)
```

```
src/
  core/        shared helpers, the bezel frame and the colour themes; series.js has the extras for line, area, bars
               and scatter, and xy.js the axis frame line and area charts share
  charts/      one file per chart type: options in, SVG string out
  render.js    picks the chart and returns its SVG
  element.js   the custom element: sizing, theme, tooltips, keyboard and export
  entries/     one file per chart that registers it and defines its tag, for per-chart imports
site/          the website and Studio, with sample files in site/samples
python/        the Python package, with parity tests against the JavaScript
docs/          the README image and social preview, with the pages that render them
test/          node:test suites, plus a Playwright browser test
```

Each chart is a pure function that takes its options and a theme and returns an SVG string, which keeps them easy to test and lets the same code run in Node. The full bundle and each chart file have their own gzip budget, set in `scripts/size.mjs` and checked in CI by `npm run size`, and the [size table](#load-only-the-charts-you-use) above shows the current figures. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

Found a security problem? Please report it privately through GitHub rather than in an issue. [SECURITY.md](SECURITY.md) explains how, and which versions get fixes.

## Credits

Typeface Geist (SIL Open Font License) on the website; the charts themselves use the system font.

## Licence

[MIT](LICENSE)

---

Created by **Shaz Moghaddam** · London\
[Website](https://shazmoghaddam.github.io/) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam/)
