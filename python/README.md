# Bezel Charts for Python

**Polished SVG charts straight from a pandas DataFrame.**

[![PyPI](https://img.shields.io/pypi/v/bezel-charts?label=PyPI&color=16A884)](https://pypi.org/project/bezel-charts/)
[![Python versions](https://img.shields.io/pypi/pyversions/bezel-charts?color=6E70F0)](https://pypi.org/project/bezel-charts/)
[![Tests](https://github.com/ShazMoghaddam/bezel-charts/actions/workflows/python.yml/badge.svg)](https://github.com/ShazMoghaddam/bezel-charts/actions/workflows/python.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-D99A0E)](https://github.com/ShazMoghaddam/bezel-charts/blob/main/LICENSE)

The Python companion to [Bezel Charts](https://github.com/ShazMoghaddam/bezel-charts). Pass in a DataFrame, a Series, a NumPy array or a plain list and get back a finished chart tile that shows up in Jupyter, saves as an `.svg` for a README, and drops into reports and slides. Zero dependencies.

![A line chart of revenue against costs from January to September, with a launch note in May](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/line.svg)

![A dark sparkline tile showing monthly revenue of £79k, up £37k since the start](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/spark.svg)

![Grouped bars comparing orders by quarter in 2026 and 2025](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/bars.svg)

- **Identical to the web components.** The renderers are a line-by-line port of the JavaScript ones, and the test suite checks they draw the same SVG, byte for byte.
- **pandas friendly.** Pick columns with `x=` and `y=`. Dates, indexes and column names become labels and legends.
- **Made for READMEs.** Every chart is a self-contained SVG with no scripts and no fonts to load, so GitHub shows it.
- **No dependencies.** pandas and NumPy work when you have them, and are never required.

## Install

```sh
pip install bezel-charts
```

Python 3.10 or newer.

## Quick start

```python
import pandas as pd
import bezel_charts as bc

df = pd.DataFrame({
    "month": pd.date_range("2026-01-01", periods=9, freq="MS"),
    "Revenue": [42, 48, 45, 53, 61, 58, 66, 72, 79],
    "Costs": [30, 31, 35, 34, 36, 41, 40, 43, 44],
})

bc.line(df, x="month", x_format="%b", heading="Revenue vs costs",
        prefix="£", suffix="k", notes={"May": "Launch"}, theme="light")
```

In a notebook the chart appears as the cell's output. Anywhere else:

```python
chart = bc.spark(df["Revenue"], heading="Monthly revenue", prefix="£", suffix="k")
chart.save("docs/revenue.svg")   # write an .svg file
chart.alt                        # "Monthly revenue: latest £79k. £42k, £48k, £45k, …"
svg = str(chart)                 # or use the SVG string directly
```

Then in your README, with `chart.alt` as the alt text:

```md
![Monthly revenue: latest £79k. £42k, £48k, £45k, £53k, £61k, £58k, £66k, £72k, £79k](docs/revenue.svg)
```

## The 20+ charts

| Function | What it draws |
| --- | --- |
| `bc.spark(data)` | A sparkline with the latest value and the change since the start. |
| `bc.line(data)` | A line chart with one or more series, a value axis, labels and a legend. |
| `bc.area(data)` | Filled areas over time, overlapping, stacked (`stacked=True`) or as shares of 100% (`stacked="percent"`). |
| `bc.bars(data)` | Bars, vertical or horizontal. Several columns or series become grouped bars side by side. `axis=True` or `step=` adds a value axis to upright bars. |
| `bc.pictogram(data, per=)` | Rows of icons, each standing for an amount, with a key such as "= 2 children". |
| `bc.combo(df, x=, bars=, line=)` | Bars on the left axis and lines on the right, for two measures with different units. |
| `bc.waterfall(data, totals=)` | How a starting value rises and falls, step by step, with totals that show the running total. |
| `bc.histogram(data)` | How raw values spread out: counts per range, with round edges, mean and median lines and shares. |
| `bc.boxplot(data)` | Box plots comparing spreads, with quartiles matching pandas, outliers and an optional mean. |
| `bc.scatter(df, x=, y=)` | A scatter plot with optional groups and a least-squares trend line showing Pearson's r. |
| `bc.radar(data)` | Scores across several qualities, one spoke each, with a shape per series. |
| `bc.heatmap(data)` | A calendar heatmap with one square per day, like a GitHub contributions chart. Days only: for a grid of rows by columns, use `bc.matrix()`. |
| `bc.matrix(data)` | A grid heatmap of rows by columns, such as sales by region and month or a correlation matrix, with named levels for categories. |
| `bc.ring(data)` | Progress rings, one per value, out of 100 unless you set `max`. |
| `bc.donut(data)` | Parts of a whole, with the total in the middle and percentages alongside. |
| `bc.pie(data)` | Parts of a whole as a full pie with no hole, with percentages alongside. |
| `bc.treemap(data, by=)` | Parts of a whole as tiles sized by value, grouped into coloured blocks, for when there are too many parts for a donut. |
| `bc.gauge(value)` | A half-circle gauge with optional coloured zones and a goal marker. |
| `bc.progress(data)` | A progress bar, single or stacked with a legend. |
| `bc.bullet(data, target=)` | Bullet charts: each measure's value against its target, with bands for poor, fair and good. |

Grouped bars are `bc.bars()` with several series. They are the same 20+ charts as the web components, and `bc.types` lists every type.

### Dates

When `x=` (or the index) holds real dates, such as a pandas `datetime64` column or `datetime.date` values, line and area charts space the points in time and the axis picks its own steps:

```python
bc.line(readings, x="taken_at", heading="Weight")   # irregular readings sit where they fall
bc.line(df.set_index("date")["users"], log=True)     # a date index works too
```

Tooltips show the full date. Pass `x_format` to name the points your way instead, and the axis keeps its date steps. Text that only looks like a date stays a label.

### Treemaps

```python
bc.treemap(holdings, x="holding", y="weight", by="sector", suffix="%")  # a block per sector, its holdings inside
bc.treemap(spend.groupby("category")["amount"].sum(), prefix="£")         # a Series: one tile per category
```

`by=` is a column name or a list with one group per item. Without it, each tile has its own colour. Zero, negative and missing values are left out and counted in the summary.

![A treemap of a portfolio's holdings in coloured blocks by sector: Tech, Finance, Health and Consumer, with each tile's name, weight and share](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/treemap.svg)

### Matrices

A matrix takes a wide table, a long one, or a list of rows:

```python
bc.matrix(df.corr(), min=-1, max=1, decimals=2, show_values=True)       # wide: the index names the rows, the columns name the columns
bc.matrix(sales, x="month", y="region", value="revenue", prefix="£")    # long: one row per region and month
bc.matrix([[42, 38, 45], [31, 29, None]], rows=["North", "South"], labels=["Jan", "Feb", "Mar"])
```

- **Wide tables** are drawn as they are. The index names the rows, unless it's pandas' default 0, 1, 2, which says nothing about the data, so the rows are left unnamed. Pass `rows=` to name them yourself.
- **Long tables** need all three of `x=` (the columns), `y=` (the rows) and `value=`. Rows and columns keep the order they first appear in, and a combination with no row is a missing cell, not 0.
- **Repeated cells are added up.** When two rows land on the same cell, such as two sales for North in January, their values are added together, which suits counts and sales. You get a warning naming the cells, because adding up is wrong for averages or rates: work those out first, for example with `df.groupby(["region", "month"])["rate"].mean().reset_index()`.
- **The scale** runs from the lowest value to the highest. Pass `min=0` to start at zero. When values cross 0, negatives and positives get a colour each.
- **Levels** name categories instead of amounts. Cells can be a level's position (0, 1, 2) or the level's name itself, and anything else is missing. With levels, repeated cells raise an error instead of being added up, since names can't be added.

```python
programme = pd.DataFrame({"sport": ["Golf", "Golf", "Polo"], "year": [1900, 1908, 1900], "status": ["Still held", "Not held", "Dropped since"]})
bc.matrix(programme, x="year", y="sport", value="status", levels=["Not held", "Dropped since", "Still held"])
```

![A matrix of sales by region and month, each cell shaded by its value with the value written in it](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/matrix.svg)

### Fan charts

Bands add shaded ranges with a dashed middle line, for forecast scenarios that carry on from a history line, or percentile ranges. Each band names its columns, or takes lists, with `NaN` where it has no value. Start each band at the last actual value to join it on:

```python
bc.line(df, x="year", y="revenue", prefix="$", bands=[
    {"name": "Bad", "low": "bad_lo", "mid": "bad", "high": "bad_hi"},
    {"name": "Middling", "low": "mid_lo", "mid": "mid", "high": "mid_hi"},
    {"name": "Good", "low": "good_lo", "mid": "good", "high": "good_hi"},
])

# Nested percentile bands in one colour deepen towards the middle
bc.line(history, bands=[
    {"name": "10th to 90th", "low": p10, "high": p90, "color": "#6E70F0"},
    {"name": "25th to 75th", "low": p25, "mid": p50, "high": p75, "color": "#6E70F0"},
])
```

Columns used by bands are left out of the default `y`, so they aren't drawn as lines too, and a single line takes its column's name for the legend.

![A fan chart of revenue from 2016 to 2025, then bad, middling and good forecast bands to 2030, each a shaded range with a dashed middle line, with a 2020 shock marker and a shaded span for rate rises](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/fan.svg)

### Area

```python
energy = pd.DataFrame({"year": [2021, 2022, 2023, 2024], "Gas": [120, 130, 125, 140], "Wind": [40, 45, 60, 70]})
bc.area(energy, x="year", stacked=True, heading="Energy mix · GWh")
bc.area(energy, x="year", stacked="percent", heading="Share of supply")
```

The value axis always starts at zero, and the tooltip shows each series, the total and, in a percent stack, each share.

### Bars and a line

```python
bc.combo(df, x="month", bars="sales", line="conversion", prefix="£", line_suffix="%", heading="Sales and conversion")
bc.combo(bars=[182, 214, 236], line=[3.1, 3.4, 3.6], labels=["Jan", "Feb", "Mar"])
```

`bars=` and `line=` can each be a list of columns. `stacked=True` piles several bar series up, and `line_prefix`, `line_suffix` and `line_decimals` format the right axis.

### Waterfall

```python
bc.waterfall({"Revenue": 420, "Services": 85, "Costs": -160, "Tax": -38, "Profit": 0}, totals=["Revenue", "Profit"], prefix="£", suffix="k")
bc.waterfall(df, x="step", y="change", totals=["Opening", "Closing"])  # from a DataFrame
bc.waterfall([120, 30, -12, 0], totals=[0, 3])                          # totals by position
```

A total adds its own value first, then shows the running total, so give the opening amount for a start and `0` for a subtotal. A missing value draws a dashed "No data" step that keeps the level, and later totals say how many steps they leave out. A total row can be left blank (`NaN`), as it just shows the running total. `color=[rise, fall, total]` changes the colours.

### Histogram

```python
bc.histogram(df["age"], mark="mean,median", heading="Customer ages")
bc.histogram(df[["before", "after"]], percent=True, bin_width=5)  # two groups on the same ranges
```

`bins=` sets roughly how many ranges and `bin_width=` an exact width. Python counts exactly like the web component, including values that sit on an edge, which belong to the range they start.

### Box plot

```python
bc.boxplot(df, y="salary", by="team", mark="mean", prefix="£")  # one box per team from a long DataFrame
bc.boxplot(df[["north", "south"]], horizontal=True)               # one box per column
```

Quartiles match `df.describe()`. `whiskers="range"` reaches the lowest and highest values instead of showing outliers.

### Bars

```python
# Grouped bars: one group per quarter, one bar per year
sales = pd.DataFrame({"quarter": ["Q1", "Q2", "Q3", "Q4"], "2026": [42, 51, 47, 63], "2025": [38, 44, 49, 52]})
bc.bars(sales, x="quarter", heading="Orders by quarter", suffix="k", show_values=True)

# Counts straight from value_counts(), as horizontal bars for long labels
bc.bars(df["language"].value_counts(), horizontal=True, heading="Languages", suffix=" people")
```

![Horizontal bars counting the languages used in a team, with Python highest](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/bars-horizontal.svg)

Horizontal bars handle negative values too. When any value is below 0, the scale runs through 0 with a solid zero line, positive bars grow right from it and negative bars grow left, and a goal uses the same scale (so `goal=0` sits on the line). With no negative values they start at the left edge as before:

```python
change = pd.Series({"Doha": 40, "Hong Kong": -15, "Beijing": -29})
bc.bars(change, horizontal=True, show_values=True, heading="Change in temperature")
```

With one series the highest bar is highlighted. Turn that off with `highlight="none"`, or pass several colours to give each bar its own.

`axis=True` gives upright bars a value axis with gridlines, and `step=` sets the gap between its numbers (turning it on by itself), such as `step=2` for a chart children read values from. Both ends of the axis move out to whole steps. With `hide_values=True` the chart keeps its axis but gives no values away, for quizzes and worksheets (see [Hiding values](#hiding-values)):

```python
pets = pd.Series({"Cats": 7, "Dogs": 12, "Fish": 4, "Birds": 9})
bc.bars(pets, step=2, hide_values=True, heading="Favourite pets in Year 3")
```

![Bars for cats, dogs, fish and birds against an axis going up in 2s, with no values written on them](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/bars-quiz.svg)

### Pictogram

```python
bc.pictogram({"Cats": 7, "Dogs": 12, "Fish": 4, "Birds": 9}, per=2, key_label="children",
             heading="Favourite pets in Year 3")
bc.pictogram(df["fruit"].value_counts(), per=5, icon="star")
```

![A pictogram of favourite pets with a circle for every 2 children, where cats and birds end on half a circle](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/pictogram.svg)

Each icon is worth `per` (1 unless set), and the key underneath says so, with `key_label` naming what's counted. A leftover is a cut icon to the exact part, so 7 with `per=2` is three and a half icons, with the rest of the last one shown faintly. `icon` is `circle`, `square`, `star`, `heart`, `person` or `tick`, one for all rows or a list with one per row, and `icon_path` takes your own SVG path in a 24 by 24 box. A row needing more than 20 icons warns with a suggested `per`.

### Scatter

```python
bc.scatter(study, x="Hours studied", y="Exam score", trend=True, heading="Study time vs results", suffix="%")
```

![A scatter plot of exam score against hours studied, with a dashed trend line and r = 0.98](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/scatter.svg)

`trend=True` draws the least-squares line and labels it with Pearson's r. `by="team"` splits the points into coloured groups, each with its own trend line, and `label="name"` names each point so `notes={"Ada": "Top scorer"}` can point at it. The column names become the axis titles unless you set `x_label` and `y_label`. Rows with a missing x or y are left out, with a warning. Without a DataFrame, pass the values: `bc.scatter(x=[1, 2, 3], y=[4, 6, 5])`.

When x is a year, add `x_years=True`: `bc.scatter(films, x="Year", y="Minutes", x_years=True)`. The ticks are whole years with no separator (`1980`, `2000`, `2020`, not `1,960` to `2,040`), the axis spans the data, and tooltips write each year the same way.

### Heatmap

```python
# Daily totals: a Series with a date index, or a DataFrame with a date column and a value column
bc.heatmap(runs, heading="Running", suffix=" km", stat="total")
bc.heatmap(df, x="date", y="km")

# Just dates: each day counts how many times it appears, such as commits or sign-ups
bc.heatmap(commits["timestamp"])

# Plain daily numbers, ending today unless you give a start date
bc.heatmap([0, 2, 5, 1], start="2026-10-01")
```

![A calendar heatmap of six months of running, with darker squares on longer days](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/heatmap.svg)

Days with nothing get 0, so the calendar has no gaps. On a narrow tile the most recent weeks are kept.

### Radar

```python
ratings = pd.DataFrame({"skill": ["Speed", "Strength", "Skill", "Stamina", "Teamwork"],
                        "Ana": [8, 6, 9, 5, 7], "Ben": [5, 9, 6, 8, 6]})
bc.radar(ratings, x="skill", max=10, heading="Player ratings")
```

![A radar chart comparing Ana and Ben across speed, strength, skill, stamina and teamwork, out of 10](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/radar.svg)

One spoke per label, starting at the top, and one shape per column, as with grouped bars. Values start at 0 in the middle; rings mark the scale, `max=` sets the top and `step=` the gap between rings. A missing value leaves its spoke out of the shape.

### Rings, donut and pie

```python
bc.ring({"Move": 72, "Exercise": 45, "Stand": 90}, heading="Today")
bc.ring([3, 5], labels=["Read", "Write"], max=8, suffix=" h")

bc.donut(budget, x="category", y="spend", heading="Monthly spending", prefix="£", center_label="Spent")
bc.donut(df["browser"].value_counts())
```

![Three nested progress rings for move, exercise and stand](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/ring.svg)

![A donut chart of monthly spending split into rent, food, travel, bills and fun](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/donut.svg)

`bc.pie()` takes the same data as the donut and draws a full pie with no hole and no total in the middle:

```python
bc.pie(budget, x="category", y="spend", heading="Monthly spending", prefix="£")
```

![A pie chart of monthly spending split into rent, food, travel, bills and fun](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/pie.svg)

All three take a list, a dict of name to value, a Series (its index gives the names) or a DataFrame with `x=` and `y=`. Rings are percentages unless you set `max`, `prefix` or `suffix`. A donut or pie with more than six parts keeps the five largest and adds the rest up as "Other".

### Gauge and progress

```python
bc.gauge(63, label="CPU", zones=[60, 85], goal=80, heading="Server load")
bc.gauge(18.5, min=10, max=30, suffix="°C", label="Office")

bc.progress(72, labels=["Upload"])
bc.progress({"Done": 46, "In review": 18, "Blocked": 6}, max=100, goal=75, heading="Sprint")
```

![A half-circle gauge reading 63% for CPU, in the amber zone, with a goal marker at 80](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/gauge.svg)

![A stacked progress bar for a sprint: done, in review and blocked, with a goal marker at 75](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/progress.svg)

`zones=[60, 85]` turns the gauge green below 60, amber up to 85 and red above; pass three colours with `color=` to use your own. One progress value is a percentage unless you set `max`; several stack up and fill to their total unless you set `max`.

### Bullet

```python
bc.bullet(df, x="kpi", y="actual", target="plan", zones=[[150, 180], [40, 55]], zone_labels=["Poor", "Fair", "Good"])
bc.bullet({"North": 72, "South": 95}, target=80, zones=[50, 75], suffix="%")  # one target and one set of bands for every row
bc.bullet(df, x="kpi", y="actual", target="plan", series=["This quarter", "Plan"])  # names for the bar and the target line ("Value" and "Target" if not set)
```

`target=` takes a column name, a list with one per row, or one number. `zones=` is one list for every row or one list per row.

## Alt text

A saved SVG is an image, so a screen reader only gets the alt text you give it. `chart.alt` writes it for you: the title, the summary, and up to 12 values with their labels.

```python
commits = pd.Series([4, 9, 6, 3, 8, 5, 3], index=["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
chart = bc.bars(commits, heading="Commits this week")
chart.save("docs/commits.svg")
print(f"![{chart.alt}](docs/commits.svg)")
# ![Commits this week: highest Tue 9. Mon 4, Tue 9, Wed 6, Thu 3, Fri 8, Sat 5, Sun 3](docs/commits.svg)
```

`dash`, `markers` and `patterns` help too: they tell series apart without relying on colour, and the legend shows each style.

## Charts committed to a repository

If your project commits its saved charts and CI checks they match the code, pin the exact version (`bezel-charts==1.14.0`) so a new release can't fail an unrelated pull request. Patch releases never change how a chart looks; minor releases may, and their changelog says so. Save each chart with `chart.save("charts/revenue.svg", spec=True)` to write its data snapshot, `revenue.spec.json`, next to it: the chart's type and the exact data and options it was given. A shared workflow can then redraw your charts on Dependabot's pull requests and commit them for you, and it stops to ask if a snapshot changes, since that means the data behind a chart changed, not just its look. See [Keeping committed charts up to date](https://github.com/ShazMoghaddam/bezel-charts#keeping-committed-charts-up-to-date).

## Your data

| You pass | You get |
| --- | --- |
| A list, tuple or NumPy array | One series. |
| A pandas Series | One series, with the index as labels unless it's the default 0, 1, 2. |
| A DataFrame | `y="col"` or `y=["a", "b"]` picks the series (by default every numeric column), `x="col"` the labels (by default the index). |
| A dict like `{"Team A": [...], "Team B": [...]}` | One series per key, named in the legend. |
| A list of lists | One series per inner list. |

Dates become `2026-03-01`, or anything you like with `x_format="%b %Y"`. Missing values (`None`, `NaN`, `pd.NA`) are never drawn as 0. Lines break, bars leave a marked empty slot, histograms and box plots leave them out, and tooltips say "No data", the same as the web components. See [Missing values](https://github.com/ShazMoghaddam/bezel-charts#missing-values) for every chart. Call `.fillna()` first if a gap really means 0.

## Options

Every option from the [web components](https://github.com/ShazMoghaddam/bezel-charts#options-for-every-chart) works as a keyword argument. Use snake_case: `show-values` becomes `show_values=True`.

| Option | Example | What it does |
| --- | --- | --- |
| `heading` | `heading="Sales"` | Small title at the top. |
| `prefix`, `suffix` | `prefix="£"`, `suffix=" kWh"` | Around every number. |
| `decimals` | `decimals=1` | Fixed decimal places. |
| `compact` | `compact=True` | 15,500 becomes 15.5k, and 2,200,000 becomes 2.2M. |
| `stat` | `stat="average"` | Headline number: `last`, `total`, `average`, `max`, `min` or `none`. |
| `delta`, `delta_label` | `delta="inverse"` | Change since the start. `inverse` makes a fall the good direction. |
| `goal`, `goal_label` | `goal=50, goal_label="Target"` | A dashed target line, labelled clear of bars and values. |
| `notes` | `notes={"May": "Launch", ("2022", "2023"): "Rate rises"}` | A dashed marker on a point, or a pair of keys for a shaded span, keyed by label or, if no label matches, position. Works on spark, line, area, bars, combo, waterfall and scatter (points only). |
| `show_values` | `show_values=True` | A label on every point. |
| `hide_values` | `hide_values=True` | Draws the chart without any of its values, for quizzes and worksheets. See [Hiding values](#hiding-values). |
| `axis` | `axis=True` | A value axis with gridlines on upright bars (bars). |
| `step` | `step=5` | The gap between axis numbers and gridlines, with the ends moved out to whole steps (bars, line, area, radar). A step that isn't positive, or would draw more than 21 gridlines, warns and is ignored. |
| `per`, `key_label` | `per=2, key_label="children"` | What one icon is worth, and what the key calls it (pictogram). |
| `icon`, `icon_path` | `icon="star"` | A built-in icon, one or one per row, or your own SVG path (pictogram). |
| `straight` | `straight=True` | Straight segments instead of curves. |
| `fill` | `fill=False` or `fill="all"` | The soft shading under the first line (the default), under every line (`"all"`), or none (`False`) (line, spark). |
| `zero` | `zero=True` | Start the axis at zero (line). |
| `horizontal` | `horizontal=True` | Bars run sideways, good for long labels (bars). With a value below 0, bars grow left and right from a zero line. |
| `stacked` | `stacked=True` or `stacked="percent"` | Pile several series up, with the total in the tooltip (bars, area). `"percent"` scales each column to 100% (area). |
| `angle_labels` | `angle_labels=True` | Slant labels under vertical bars when they don't fit, so every one shows (bars). |
| `bins` | `bins=12` | Roughly how many ranges (histogram). |
| `bin_width` | `bin_width=5` | An exact width for each range (histogram). |
| `mark` | `mark="mean,median"` | Labelled lines at the mean, the median or both (histogram), or a diamond at the mean (box plot). |
| `percent` | `percent=True` | Shares instead of counts (histogram). |
| `min`, `max` | `min=0, max=100` | Fix the value axis; values beyond it are clipped (line, area). |
| `log` | `log=True` | A log scale, for values that grow fast (line). |
| `dates` | `dates=["2026-01-05", ...]` | Space points in time (line, area). Set for you when `x=` or the index holds real dates. |
| `whiskers` | `whiskers="range"` | Whiskers reach the lowest and highest values, with no outlier dots (box plot). |
| `dash` | `dash=True` or `dash=["solid", "dashed"]` | A line style per series: `solid`, `dashed`, `dotted`, `dashdot` (line). |
| `markers` | `markers=True` or `markers=["circle", "square"]` | A shape on each point: `circle`, `square`, `triangle`, `diamond`, `none` (line, scatter). |
| `patterns` | `patterns=True` or `patterns=["solid", "stripes"]` | A fill per series: `solid`, `stripes`, `dots`, `grid` (grouped and stacked bars). |
| `highlight` | `highlight="none"` | Stop the highest bar standing out (bars). |
| `trend` | `trend=True` | Least-squares trend line with Pearson's r (scatter). |
| `x_label`, `y_label` | `x_label="Hours"` | Axis titles (scatter). |
| `x_years` | `x_years=True` | The x values are years: whole-year ticks with no separator (`2020`, not `2,020`), and an axis that spans the data instead of rounding out past it (scatter). |
| `start` | `start="2026-01-01"` | The first day (heatmap). |
| `max` | `max=8` | What a full ring means (ring), or the top of the scale (radar). |
| `center_label` | `center_label="Spent"` | The words under the total (donut). Long ones shrink, wrap onto two lines, then shorten to fit. |
| `min`, `zones` | `min=10, zones=[60, 85]` | The scale and coloured bands (gauge). |
| `labels`, `series` | `labels=["Q1", "Q2"]` | Set labels and series names by hand. |
| `color` | `color=["#ff6600", "#0066ff"]` | Series colours. |
| `theme` | `theme="light"` or `theme={"tile": "#0b0b0d"}` | `dark` (the default) or `light`, or a dict of your own colours. See [Custom themes](#custom-themes). |
| `width`, `height` | `width=560` | Size in pixels. The tile grows to fit its heading and headline. |
| `frame`, `corners`, `background` | `frame="none"` | Drop the bezel, change the corner radius or the tile colour. |
| `id` | `id="sales"` | Names the chart's gradient, pattern and clip path ids (`sales-g1`). Without it, they're worked out from the chart. |

<a id="custom-themes"></a>**Custom themes.** To match your own page, pass `theme` a dict. It starts from `"dark"` (or `"light"` with `"base": "light"`) and replaces only the colours you set:

```python
board = {"tile": "#0b0b0d", "fg": "#f4efe6", "muted": "#9a948a", "grid": "#26231f",
         "palette": ["#ffb000", "#f4efe6", "#ff6b5b"]}
bc.bars(gates, x="terminal", stacked=True, heading="Departures today", suffix="%", theme=board)
```

![A stacked bar chart of departures today by terminal, on time, delayed and cancelled, in amber, cream and coral on a black tile](https://raw.githubusercontent.com/ShazMoghaddam/bezel-charts/main/python/docs/custom-theme.svg)

The keys are `base`, `tile`, `bezel`, `fg`, `muted`, `grid`, `up`, `down` and `palette`. Colours are `#rgb` or `#rrggbb`, and `palette` is a list of at least one. A key it doesn't know or a colour it can't use raises a `ValueError` naming the key. The [web components README](https://github.com/ShazMoghaddam/bezel-charts#custom-themes) lists what each key colours and its default in each theme. The same theme draws the same SVG as in JavaScript, byte for byte.

<a id="hiding-values"></a>**Hiding values.** `hide_values=True` works on every chart. It leaves out value labels, the headline number, tooltips and each chart's own numbers (such as a donut's total and percentages), and names the chart for what it is rather than what it shows, so `chart.alt` is just "Pets: bar chart". It keeps the scales, which are what a reader works from: axis numbers, radar rings, the pictogram's key, the gauge's range and the matrix's colour key. It wins over `show_values` and `stat`. The [web components README](https://github.com/ShazMoghaddam/bezel-charts#hiding-values) lists everything it takes out.

Numbers are formatted for `en-GB` by default (`15k`, `1.5M`, `2B`), or `lang="en-US"` for `15K`, `1.5M`, `2B`. Other locales fall back to `en-GB` for now, with a warning.

The same data and options always give the same SVG, byte for byte, so charts saved in a repository only change when the chart does, and a CI job can check they're up to date.

## Lower level

`bc.to_svg(type, **options)` returns the static SVG string and `bc.render(type, **options)` returns it with the hover targets the browser uses. Both take the same options as the JavaScript functions of the same names, and accept a dict too:

```python
bc.to_svg("line", {"values": "1,2,3|3,2,1", "series": "A,B", "show-values": ""})
```

`bc.to_spec(type, **options)` and `chart.spec` give the chart's data snapshot as JSON text, the same as `toSpec()` in JavaScript, byte for byte.

## How it stays in step with the JavaScript

`scripts/py-fixtures.mjs` in the main repository runs the real JavaScript charts over a wide set of inputs (empty data, single values, negatives, huge and tiny numbers, notes, goals, both themes and custom ones) and saves the SVG they draw. The Python tests render the same inputs and check the output is identical, ids included. CI regenerates the fixtures on every pull request, so a change to one version that isn't made to the other fails the build.

## Development

```sh
git clone https://github.com/ShazMoghaddam/bezel-charts.git
cd bezel-charts/python
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[test]"
pytest
```

After changing a JavaScript chart, run `npm run fixtures` from the repository root and commit `python/tests/fixtures`.

## Licence

[MIT](https://github.com/ShazMoghaddam/bezel-charts/blob/main/LICENSE)

---

Created by **Shaz Moghaddam** · London\
[Website](https://shazmoghaddam.github.io/) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam/)
