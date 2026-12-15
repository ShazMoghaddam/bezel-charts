"""The friendly layer: DataFrames, Series, arrays, dicts and lists in, Chart objects out."""

from __future__ import annotations

import datetime as dt
import re
from pathlib import Path

import pytest

import bezel_charts as bc

pd = pytest.importorskip("pandas")
np = pytest.importorskip("numpy")


def ids(svg: str) -> str:
    """Ids are worked out from the whole SVG, so ignore them when comparing charts that differ elsewhere."""
    return re.sub(r"bzc[gc][0-9a-z]+", "id", svg)


def texts(svg: str) -> list[str]:
    return re.findall(r"<text[^>]*>([^<]*)</text>", svg)


def test_list_and_kwargs_match_render():
    chart = bc.spark([4, 6, 5, 8], heading="Signups", show_values=True)
    assert ids(chart.svg) == ids(bc.to_svg("spark", values=[4, 6, 5, 8], heading="Signups", show_values=True))


def test_option_spellings_are_equivalent():
    a = bc.to_svg("line", values="1,2,3", show_values=True, goal_label="Aim", goal=2)
    b = bc.to_svg("line", {"values": "1,2,3", "show-values": True, "goal-label": "Aim", "goal": 2})
    c = bc.to_svg("line", values="1,2,3", showValues=True, goalLabel="Aim", goal=2)
    assert ids(a) == ids(b) == ids(c)


def test_dataframe_with_x_and_several_y_columns():
    df = pd.DataFrame({"month": ["Jan", "Feb", "Mar"], "sales": [10, 14, 12], "costs": [8, 9, 11]})
    svg = bc.line(df, x="month", y=["sales", "costs"]).svg
    assert {"sales", "costs", "Jan", "Mar"} <= set(texts(svg))


def test_dataframe_defaults_to_numeric_columns():
    df = pd.DataFrame({"name": ["a", "b"], "x": [1, 2], "y": [3.5, 4.5]})
    chart = bc.line(df)
    assert "2 series" in chart.svg


def test_a_datetime_index_puts_points_in_time():
    # Since 1.8.0, real dates space the points in time and the axis picks its own date steps.
    idx = pd.DatetimeIndex(["2026-01-01", "2026-01-02", "2026-06-01"])
    s = pd.Series([1, 2, 3], index=idx)
    chart = bc.line(s)
    assert chart.options["dates"] == ["2026-01-01", "2026-01-02", "2026-06-01"]
    assert "labels" not in chart.options
    assert "Jan 2026" in texts(chart.svg)
    assert ids(chart.svg) == ids(bc.to_svg("line", values="1,2,3", dates="2026-01-01,2026-01-02,2026-06-01"))
    # x_format still names the points, for tooltips, and the axis keeps its date steps.
    named = bc.line(s, x_format="%d %B")
    assert named.options["labels"] == ["01 January", "02 January", "01 June"] and "dates" in named.options


def test_datetimes_keep_their_times_and_text_dates_stay_labels():
    times = pd.DataFrame({"t": pd.to_datetime(["2026-11-10 06:00", "2026-11-10 18:00"]), "v": [1, 2]})
    assert bc.line(times, x="t").options["dates"] == ["2026-11-10T06:00:00", "2026-11-10T18:00:00"]
    text = pd.DataFrame({"t": ["2026-01-01", "2026-02-01"], "v": [1, 2]})
    assert "dates" not in bc.line(text, x="t").options
    assert bc.area(times, x="t").options["dates"] == ["2026-11-10T06:00:00", "2026-11-10T18:00:00"]
    assert bc.line(times, x="t", dates=None).options["dates"] is None, "an explicit dates= wins"


def test_series_numpy_and_list_draw_the_same():
    a = bc.spark([1.5, 2.5, 2.0]).svg
    b = bc.spark(np.array([1.5, 2.5, 2.0])).svg
    c = bc.spark(pd.Series([1.5, 2.5, 2.0])).svg
    assert ids(a) == ids(b) == ids(c)


def test_dict_and_list_of_lists_make_series():
    assert "Team A" in texts(bc.line({"Team A": [1, 2], "Team B": [2, 1]}).svg)
    assert "2 series" in bc.line([[1, 2, 3], [3, 2, 1]]).svg


def test_missing_values_are_gaps_not_zeros():
    import warnings

    with warnings.catch_warnings():
        warnings.simplefilter("error")
        chart = bc.spark(pd.Series([1.0, None, 3.0]))
    assert "latest 3, 1 missing" in chart.svg
    # NaN, None, pd.NA and NaT all draw the same gap as null does in JavaScript.
    js = bc.to_svg("line", values="1,,3,4")
    for gap in (float("nan"), None, pd.NA, np.nan):
        assert bc.line([1, gap, 3, 4]).svg == js
    df = pd.DataFrame({"m": ["Jan", "Feb", "Mar"], "a": [1.0, np.nan, 3.0], "b": [2.0, 2.0, np.nan]})
    svg = bc.line(df, x="m", y=["a", "b"]).svg
    assert ", 2 missing" in svg
    assert "M" in svg and "NaN" not in svg


def test_missing_values_in_every_chart():
    gaps = [4.0, np.nan, 6.0]
    for chart in (bc.spark, bc.line, bc.area, bc.bars, bc.histogram, bc.boxplot, bc.ring, bc.donut, bc.progress, bc.bullet, bc.waterfall):
        svg = chart(gaps).svg
        assert "NaN" not in svg and "None" not in svg, chart.__name__
    assert "1 missing" in bc.waterfall(gaps).svg
    assert "No data" in bc.ring(gaps).svg


def test_fill_turns_the_line_shading_off_or_on_for_every_line():
    df = pd.DataFrame({"a": [1, 3, 2], "b": [2, 2, 4]})
    assert bc.line(df).svg.count('fill="url(#') == 1
    assert bc.line(df, fill=False).svg.count('fill="url(#') == 0
    assert bc.line(df, fill="all").svg.count('fill="url(#') == 2
    assert bc.line(df, fill=False).svg == bc.to_svg("line", values="1,3,2|2,2,4", series="a,b", fill="none")


def _forecast():
    return pd.DataFrame({
        "year": [2022, 2023, 2024, 2025, 2026, 2027],
        "revenue": [10.0, 12.0, 13.0, 15.0, np.nan, np.nan],
        "bad_lo": [np.nan, np.nan, np.nan, 15, 13, 11], "bad": [np.nan, np.nan, np.nan, 15, 14, 13], "bad_hi": [np.nan, np.nan, np.nan, 15, 15.5, 16],
        "good_lo": [np.nan, np.nan, np.nan, 15, 16, 17], "good": [np.nan, np.nan, np.nan, 15, 17, 19], "good_hi": [np.nan, np.nan, np.nan, 15, 18, 21],
    })


BANDS = [{"name": "Bad", "low": "bad_lo", "mid": "bad", "high": "bad_hi"}, {"name": "Good", "low": "good_lo", "mid": "good", "high": "good_hi"}]


def test_bands_from_dataframe_columns():
    chart = bc.line(_forecast(), x="year", bands=BANDS)
    # Band columns aren't drawn as lines too, and the one line takes its column's name.
    assert "1 series and 2 bands over 6 points" in chart.svg
    assert "revenue" in texts(chart.svg) and "Bad" in texts(chart.svg) and "Good" in texts(chart.svg)
    # The forecast years after the history ends aren't counted as missing.
    assert "missing" not in chart.svg


def test_bands_match_javascript():
    js = bc.to_svg(
        "line", values="10,12,13,15,null,null", series="revenue", labels="2022,2023,2024,2025,2026,2027",
        band_low=",,,15,13,11|,,,15,16,17", band_mid=",,,15,14,13|,,,15,17,19", band_high=",,,15,15.5,16|,,,15,18,21",
        band_series="Bad,Good",
    )
    assert bc.line(_forecast(), x="year", y="revenue", bands=BANDS).svg == js


def test_bands_from_lists_and_bad_input():
    chart = bc.line([1, 2, 3], bands={"low": [None, None, 3, 2], "high": [None, None, 3, 5], "name": "Range"})
    assert "1 series and 1 band over 4 points" in chart.svg
    with pytest.raises(TypeError, match="names a column"):
        bc.line([1, 2, 3], bands=[{"low": "p10", "high": "p90"}])
    with pytest.raises(KeyError, match="nope"):
        bc.line(_forecast(), x="year", bands=[{"low": "nope", "high": "bad_hi"}])
    with pytest.raises(TypeError, match="not \\['lo'\\]"):
        bc.line([1, 2], bands=[{"lo": [1, 2]}])


def test_blank_waterfall_total_shows_the_running_total():
    df = pd.DataFrame({"step": ["Start", "Sales", "Costs", "Profit"], "v": [120, 30, -12, np.nan]})
    chart = bc.waterfall(df, x="step", y="v", totals=["Start", "Profit"])
    assert "Profit total 138" in chart.alt
    assert "missing" not in chart.svg


def test_bullet_names_default_to_value_and_target():
    assert "Value" in texts(bc.bullet([182], target=200).svg)
    svg = bc.bullet({"Revenue": 182}, target=200, series=["This quarter", "Plan"]).svg
    assert "This quarter" in texts(svg) and "Plan" in texts(svg) and "Value" not in texts(svg)


def test_treemap_groups_from_a_column():
    df = pd.DataFrame({
        "holding": ["Apple", "Microsoft", "Nvidia", "JPMorgan", "Visa"],
        "weight": [31, 22, 18, 9, 7],
        "sector": ["Tech", "Tech", "Tech", "Finance", "Finance"],
    })
    chart = bc.treemap(df, x="holding", y="weight", by="sector", suffix="%")
    assert chart.svg == bc.to_svg(
        "treemap", values="31,22,18,9,7", labels="Apple,Microsoft,Nvidia,JPMorgan,Visa", groups="Tech,Tech,Tech,Finance,Finance", suffix="%"
    )
    assert "Tech" in texts(chart.svg) and "Finance" in texts(chart.svg)
    assert "in 2 groups" in chart.svg
    # by= also takes a list, and without it each item has its own colour.
    assert "in 2 groups" in bc.treemap({"a": 3, "b": 1}, by=["X", "Y"]).svg
    assert "groups" not in bc.treemap({"a": 3, "b": 1}).svg
    with pytest.raises(KeyError, match="nope"):
        bc.treemap(df, x="holding", y="weight", by="nope")
    with pytest.raises(TypeError, match="names a column"):
        bc.treemap([1, 2], by="sector")


def test_treemap_leaves_out_what_it_cant_draw():
    svg = bc.treemap(pd.Series([5.0, 0.0, -2.0, np.nan, 3.0], index=list("abcde"))).svg
    assert "total 8 across 2 items, largest a (63%), 3 not shown" in svg


def test_matrix_from_a_wide_table():
    df = pd.DataFrame({"a": [1, 2, 3, 4], "b": [2, 1, 4, 3], "c": [4, 3, 2, 1]})
    chart = bc.matrix(df.corr(), min=-1, max=1, decimals=2)
    assert chart.options["rows"] == ["a", "b", "c"] and chart.options["labels"] == ["a", "b", "c"]
    assert chart.svg == bc.to_svg("matrix", values="1,0.6,-1|0.6,1,-0.6|-1,-0.6,1", rows="a,b,c", labels="a,b,c", min=-1, max=1, decimals=2)
    # A default index has no names worth showing, so the rows aren't named.
    assert "rows" not in bc.matrix(pd.DataFrame({"Jan": [1, 2], "Feb": [3, 4]})).options
    assert bc.matrix(np.array([[1, 2], [3, 4]])).options["values"] == [[1.0, 2.0], [3.0, 4.0]]
    assert bc.matrix([1, 2, 3]).options["values"] == [[1.0, 2.0, 3.0]]


def test_matrix_from_a_long_table_adds_up_cells():
    sales = pd.DataFrame({
        "month": ["Jan", "Feb", "Jan", "Jan"],
        "region": ["North", "North", "South", "North"],
        "revenue": [1, 2, 3, 4.5],
    })
    with pytest.warns(UserWarning, match=r"1 cell had more than one row and was added up \(North · Jan\)"):
        chart = bc.matrix(sales, x="month", y="region", value="revenue", prefix="£")
    assert chart.options["rows"] == ["North", "South"] and chart.options["labels"] == ["Jan", "Feb"]
    v = chart.options["values"]
    assert v[0] == [5.5, 2.0] and v[1][0] == 3.0 and v[1][1] != v[1][1]
    assert "1 missing" in chart.svg and "South · Feb: No data" in bc.render("matrix", chart.options)
    many = pd.DataFrame({"x": list("abcdabcd"), "y": ["r"] * 8, "v": range(8)})
    with pytest.warns(UserWarning, match=r"4 cells .* were added up \(r · a, r · b, r · c and 1 more\)"):
        bc.matrix(many, x="x", y="y", value="v")
    with pytest.raises(TypeError, match="together"):
        bc.matrix(sales, x="month", y="region")
    with pytest.raises(TypeError, match="DataFrame"):
        bc.matrix(x="month")
    with pytest.raises(KeyError, match="nope"):
        bc.matrix(sales, x="month", y="region", value="nope")


def test_matrix_levels_by_name_or_position():
    by_name = bc.matrix([["At Paris", "Not held"], ["Dropped", "nonsense"]], levels=["Not held", "Dropped", "At Paris"])
    assert by_name.options["values"][0] == [2.0, 0.0] and by_name.options["values"][1][0] == 1.0
    assert "Not held 1, Dropped 1, At Paris 1, 1 missing" in by_name.svg
    assert bc.matrix([[1, 0]], levels="No,Yes").options["values"] == [[1.0, 0.0]]
    long = pd.DataFrame({"year": [2020, 2020], "sport": ["Golf", "Golf"], "status": ["Held", "Held"]})
    with pytest.raises(ValueError, match="more than once"):
        bc.matrix(long, x="year", y="sport", value="status", levels=["Held"])


def test_alt_text_says_no_data():
    assert bc.bars([4, None, 6], labels=["a", "b", "c"]).alt.endswith("a 4, b No data, c 6")
    assert "b no data" in bc.waterfall([4, None, 6], labels=["a", "b", "c"]).alt


def test_heatmap_day_with_only_missing_values_is_a_gap():
    df = pd.DataFrame({"d": pd.to_datetime(["2026-01-01", "2026-01-02", "2026-01-02", "2026-01-04"]), "n": [1.0, np.nan, 2.0, np.nan]})
    from bezel_charts import _data

    values, start = _data.daily(df, x="d", y="n")
    # 2 January keeps its real value, 3 January had no rows so it's 0, and 4 January is missing.
    assert values[:3] == [1.0, 2.0, 0.0] and values[3] != values[3]
    svg = bc.heatmap(df, x="d", y="n").svg
    assert "3 across 4 days, 1 missing" in svg
    assert svg.count('fill="none" stroke=') == 1


def test_notes_on_year_labels():
    years = ["1976", "1980", "1984"]
    assert "Boycott" in str(bc.line([1, 2, 3], labels=years, notes={"1980": "Boycott"}))
    assert "Boycott" in str(bc.line([1, 2, 3], labels=[1976, 1980, 1984], notes={1980: "Boycott"}))
    assert "Third" in str(bc.line([1, 2, 3], labels=years, notes={2: "Third"}))
    df = pd.DataFrame({"year": years, "n": [1, 2, 3]})
    assert "Boycott" in str(bc.line(df, x="year", y="n", notes={"1980": "Boycott"}))


def test_span_notes_from_a_dict():
    years = [2019, 2020, 2021, 2022, 2023, 2024]
    chart = bc.line([3, 1, 4, 5, 6, 7], labels=years, notes={2020: "2020 shock", (2022, 2023): "Rate rises"})
    assert "Rate rises" in texts(chart.svg) and "2020 shock" in texts(chart.svg)
    assert chart.svg == bc.to_svg("line", values="3,1,4,5,6,7", labels="2019,2020,2021,2022,2023,2024", notes="2020:2020 shock;2022..2023:Rate rises")
    assert 'fill-opacity=".07"' in chart.svg
    for chart_type in (bc.bars, bc.waterfall, bc.area, bc.spark):
        svg = chart_type([3, 1, 4, 5, 6, 7], labels=years, notes={(2022, 2023): "Rate rises"}).svg
        assert "Rate rises" in texts(svg), chart_type.__name__
    svg = bc.combo(bars=[3, 1, 4, 5, 6, 7], line=[1, 2, 3, 2, 3, 4], labels=years, notes={(2022, 2023): "Rate rises", 2020: "Dip"}).svg
    assert "Rate rises" in texts(svg) and "Dip" in texts(svg)
    with pytest.raises(ValueError, match="two points"):
        bc.line([1, 2, 3], notes={(1, 2, 3): "Too many"})


def test_notes_from_a_dict():
    chart = bc.line([1, 3, 2], labels=["Jan", "Feb", "Mar"], notes={"Feb": "Launch", 2: "Calm"})
    assert {"Launch", "Calm"} <= set(texts(chart.svg))
    with pytest.raises(ValueError):
        bc.line([1, 2], notes={"a": "b;c"})


def test_sparkline_needs_one_column():
    df = pd.DataFrame({"a": [1, 2], "b": [3, 4]})
    with pytest.raises(ValueError, match="one column"):
        bc.spark(df)
    assert "latest 4" in bc.spark(df, y="b").svg


def test_unknown_columns_and_types():
    df = pd.DataFrame({"a": [1, 2]})
    with pytest.raises(KeyError):
        bc.line(df, y="nope")
    with pytest.raises(ValueError, match="unknown chart type"):
        bc.to_svg("sankey")
    with pytest.raises(AttributeError):
        bc.sankey  # noqa: B018


def test_chart_object(tmp_path):
    chart = bc.line([1, 2, 3], heading="Demo", theme="light")
    assert chart._repr_svg_() == str(chart) == chart.svg
    assert repr(chart) == f"<bezel_charts.Chart line {chart.width}x{chart.height}>"
    out = chart.save(tmp_path / "demo")
    assert out.name == "demo.svg" and out.read_text(encoding="utf-8") == chart.svg
    assert 'class="bzc-hit"' not in chart.svg and "data-tip" not in chart.svg


def test_dates_as_python_objects():
    chart = bc.line(pd.DataFrame({"d": [dt.date(2026, 3, 1), dt.date(2026, 3, 2)], "v": [1, 2]}), x="d")
    assert chart.options["dates"] == ["2026-03-01", "2026-03-02"]
    assert "1 Mar" in texts(chart.svg)


def test_the_same_chart_gives_byte_identical_svg_twice():
    for type_ in bc.types:
        opts = {"values": "4,9,6|3,7,8", "series": "A,B", "patterns": "dots,stripes", "x": "1,2,3", "y": "3,1,2"}
        assert bc.to_svg(type_, **opts) == bc.to_svg(type_, **opts), type_
        assert bc.render(type_, animate=True, **opts) == bc.render(type_, animate=True, **opts), type_
        assert "\u0001" not in bc.render(type_, **opts)
    df = pd.DataFrame({"m": ["Jan", "Feb"], "a": [1, 2], "b": [3, 4]})
    assert bc.bars(df, x="m", patterns=True).svg == bc.bars(df, x="m", patterns=True).svg


def test_ids_differ_between_charts_so_notebooks_dont_clash():
    a = re.findall(r' id="([^"]+)"', bc.spark([1, 2]).svg)
    b = re.findall(r' id="([^"]+)"', bc.spark([1, 3]).svg)
    assert len(a) == 1 and re.fullmatch(r"bzcg[0-9a-z]{7}1", a[0])
    assert a != b


def test_id_option_names_the_ids():
    opts = {"values": "4,9,6|3,7,8", "series": "A,B", "patterns": "dots,stripes"}
    assert re.findall(r' id="([^"]+)"', bc.to_svg("bars", id="oldest trees", **opts)) == ["oldest-trees-g1", "oldest-trees-g2"]
    assert re.findall(r' id="([^"]+)"', bc.progress([3, 4], id="2026").svg) == ["bzc-2026-c1"]


def test_goal_label_moves_clear_of_bar_values():
    svg = bc.to_svg("bars", values="40,72,55,90,66", labels="A,B,C,D,E", goal=70, show_values=True)
    assert re.search(r'<text x="24" [^>]*text-anchor="start"[^>]*>Goal 70</text>', svg), "moved to the left, clear of 66"
    blocked = bc.to_svg("bars", values="80,72,85,90,96", goal=70, show_values=True)
    assert re.search(r'paint-order="stroke"[^>]*>Goal 70<', blocked)


def test_horizontal_bars_label_the_goal():
    plain = bc.bars([40, 72, 55], horizontal=True)
    goal = bc.bars([40, 72, 55], horizontal=True, goal=50, goal_label="Target")
    assert goal.height - plain.height == 16
    assert "Target 50" in texts(goal.svg)


def test_compact_numbers_use_capital_m_b_and_t():
    def show(v, **o):
        return [t for t in texts(bc.to_svg("bars", values=str(v), compact=True, show_values=True, **o)) if re.search(r"\d", t)][0]

    assert [show(v) for v in (15000, 2200000, 3.4e9, 5e12)] == ["15k", "2.2M", "3.4B", "5T"]
    assert [show(v, lang="en-US") for v in (15000, 2200000, 3.4e9, 5e12)] == ["15K", "2.2M", "3.4B", "5T"]


def test_donut_centre_label_fits_the_hole():
    v = {"values": "2200000,1500000,900000", "compact": True}

    def centre(svg):
        return re.findall(r'letter-spacing="1">([^<]*)<', svg)

    assert centre(bc.to_svg("donut", center_label="Total", **v)) == ["TOTAL"]
    assert centre(bc.to_svg("donut", center_label="Square kilometres of forest", **v)) == ["SQUARE KILOMETRES", "OF FOREST"]
    cut = centre(bc.to_svg("donut", values="12500000000,3", prefix="£", center_label="Revenue across all regions and years", height=110))
    assert cut[0] == "REVENUE" and cut[1].endswith("…")
    assert centre(bc.to_svg("donut", center_label="Antidisestablishmentarianism", **v))[0].endswith("…")


def test_unsupported_lang_warns_once_and_falls_back():
    with pytest.warns(UserWarning, match="fr-FR"):
        bc.to_svg("spark", values="1,2", lang="fr-FR")


def test_bars_from_value_counts():
    s = pd.Series(["Python", "Go", "Python", "Rust", "Python", "Go"]).value_counts()
    svg = bc.bars(s, horizontal=True).svg
    assert {"Python", "Go", "Rust"} <= set(texts(svg))
    assert "highest Python 3" in svg


def test_grouped_bars_from_a_dataframe():
    df = pd.DataFrame({"quarter": ["Q1", "Q2", "Q3"], "2026": [4, 9, 6], "2025": [3, 7, 8]})
    chart = bc.bars(df, x="quarter", show_values=True)
    assert "2 series across 3 groups" in chart.svg
    assert {"2026", "2025", "Q1", "Q3"} <= set(texts(chart.svg))
    assert ids(chart.svg) == ids(
        bc.to_svg("bars", values="4,9,6|3,7,8", series="2026,2025", labels="Q1,Q2,Q3", show_values=True)
    )


def test_bars_highlight_and_colours():
    single = bc.bars([2, 5, 3]).svg
    assert single.count('fill-opacity="0.5"') == 2 and single.count('fill-opacity="1"') == 1
    assert 'fill-opacity="0.5"' not in bc.bars([2, 5, 3], highlight="none").svg
    assert "#ff0000" in bc.bars([1, 2], color=["#ff0000", "#00ff00"]).svg


def test_scatter_from_a_dataframe_with_groups_labels_and_trend():
    df = pd.DataFrame({
        "hours": [1, 2, 3, 4, 5, 2.5], "score": [52, 61, 70, 68, 85, None],
        "team": ["A", "A", "B", "B", "B", "A"], "name": list("pqrstu"),
    })
    with pytest.warns(UserWarning, match="1 point with a missing x or y was left out"):
        chart = bc.scatter(df, x="hours", y="score", by="team", label="name", trend=True, notes={"t": "Best"})
    assert "5 points in 2 groups" in chart.svg
    assert {"A", "B", "hours", "score", "Best", "r = 1.00", "r = 0.81"} <= set(texts(chart.svg))
    titled = bc.scatter(df.dropna(), x="hours", y="score", x_label="Study hours")
    assert "Study hours" in texts(titled.svg)


def test_scatter_from_lists_matches_render():
    chart = bc.scatter(x=[1, 2, 3, 4, 5], y=[2, 4, 5, 4, 6], trend=True)
    assert ids(chart.svg) == ids(bc.to_svg("scatter", x="1,2,3,4,5", y="2,4,5,4,6", trend=""))
    grouped = bc.scatter(x=[[1, 2], [3, 4]], y=[[5, 6], [7, 8]], series=["Red", "Blue"])
    assert "4 points in 2 groups" in grouped.svg


def test_scatter_needs_both_axes():
    with pytest.raises(TypeError):
        bc.scatter(x=[1, 2])
    with pytest.raises(TypeError):
        bc.scatter(pd.DataFrame({"a": [1]}), x="a")


def test_fit_matches_numpy():
    from bezel_charts.charts.scatter import fit

    xs, ys = [1.0, 2.0, 4.0, 7.0], [2.0, 3.5, 4.0, 9.0]
    f = fit(xs, ys)
    slope, intercept = np.polyfit(xs, ys, 1)
    assert f["slope"] == pytest.approx(slope) and f["intercept"] == pytest.approx(intercept)
    assert f["r"] == pytest.approx(np.corrcoef(xs, ys)[0, 1])
    assert fit([1, 1], [2, 3]) is None and fit([1], [1]) is None


def test_heatmap_counts_dates_and_fills_gaps():
    dates = pd.Series(pd.to_datetime(["2026-10-01", "2026-10-01", "2026-10-03"]))
    chart = bc.heatmap(dates)
    assert "3 across 3 days" in chart.svg
    assert ids(chart.svg) == ids(bc.to_svg("heatmap", values=[2, 0, 1], start="2026-10-01"))


def test_heatmap_from_dataframe_series_and_list():
    df = pd.DataFrame({"day": ["2026-03-01", "2026-03-04"], "km": [5.0, 8.0]})
    by_column = bc.heatmap(df, x="day", y="km", suffix=" km")
    assert "13 km across 4 days" in by_column.svg
    indexed = bc.heatmap(pd.Series([5.0, 8.0], index=pd.to_datetime(["2026-03-01", "2026-03-04"])), suffix=" km")
    assert ids(indexed.svg) == ids(by_column.svg)
    plain = bc.heatmap([1, 2, 3], start=dt.date(2026, 1, 5))
    assert ids(plain.svg) == ids(bc.to_svg("heatmap", values="1,2,3", start="2026-01-05"))
    rows = bc.heatmap(pd.DataFrame({"when": pd.to_datetime(["2026-05-01 09:00", "2026-05-01 17:30"])}), x="when")
    assert "2 across 1 days" in rows.svg


def test_heatmap_dates_follow_the_locale():
    gb = bc.render("heatmap", values="1", start="2026-09-07")
    us = bc.render("heatmap", values="1", start="2026-09-07", lang="en-US")
    assert "Mon, 7 Sept 2026: 1" in gb and "Mon, Sep 7, 2026: 1" in us
    with pytest.raises(ValueError, match="real date"):
        bc.to_svg("heatmap", values="1", start="2026-13-01")


def test_ring_from_a_dict_and_a_single_value():
    chart = bc.ring({"Move": 72, "Focus": 45, "Sleep": 90})
    assert ids(chart.svg) == ids(bc.to_svg("ring", values="72,45,90", labels="Move,Focus,Sleep"))
    assert "64%" in texts(bc.ring([64], labels=["Battery"]).svg)
    assert "3 h" in texts(bc.ring([3, 5], max=8, suffix=" h").svg)


def test_donut_from_value_counts_groups_the_tail():
    s = pd.Series(list("aaaaabbbbccccdddeefgh")).value_counts()
    chart = bc.donut(s, center_label="Letters")
    assert "Other" in texts(chart.svg) and "LETTERS" in texts(chart.svg)
    assert "total 21 across 6 parts" in chart.svg


def test_donut_from_a_dataframe():
    df = pd.DataFrame({"category": ["Rent", "Food", "Travel"], "spend": [900, 300, 150], "count": [1, 30, 6]})
    chart = bc.donut(df, x="category", y="spend", prefix="£")
    assert {"Rent", "Food", "Travel", "67%"} <= set(texts(chart.svg))
    with pytest.raises(ValueError, match="one column"):
        bc.donut(df)


def test_all_types_match_the_javascript_list():
    # Read from src/render.js, so a chart added to one package and not the other fails here.
    js = (Path(__file__).parents[2] / "src" / "render.js").read_text(encoding="utf-8")
    assert bc.types == re.findall(r"'(\w+)'", re.search(r"NAMES = \[([^\]]*)\]", js).group(1))
    for t in bc.types:
        assert bc.to_svg(t).startswith("<svg")


def test_gauge_from_a_number_with_zones_and_label():
    chart = bc.gauge(63, label="CPU", zones=[60, 85], goal=80)
    assert ids(chart.svg) == ids(bc.to_svg("gauge", values="63", labels="CPU", zones="60,85", goal=80))
    assert {"63%", "CPU"} <= set(texts(chart.svg))
    assert 'stroke="#FFC857"' in chart.svg  # 63 sits in the middle zone, drawn amber
    assert "no data" in bc.gauge().svg
    assert "42%" in texts(bc.gauge(pd.Series([42, 99])).svg)


def test_progress_single_and_stacked():
    assert "72%" in texts(bc.progress(72, labels=["Upload"]).svg)
    stacked = bc.progress({"Done": 30, "Review": 20, "Blocked": 10}, max=100, goal=75)
    assert ids(stacked.svg) == ids(
        bc.to_svg("progress", values="30,20,10", labels="Done,Review,Blocked", max=100, goal=75)
    )
    assert "60 of 100" in texts(stacked.svg)


def test_dash_markers_and_patterns_take_python_values():
    # True is the same as the bare HTML attribute: every style in turn.
    assert ids(bc.line([[1, 2], [3, 4]], dash=True, markers=True).svg) == ids(
        bc.to_svg("line", values="1,2|3,4", dash="", markers="")
    )
    assert 'stroke-dasharray="1 5"' in bc.line([[1, 2], [3, 4]], dash=["dotted", "dashed"]).svg
    assert "<pattern " in bc.bars(pd.DataFrame({"a": [1, 2], "b": [3, 4]}), patterns=True).svg
    assert "<pattern " not in bc.bars([1, 2], patterns=True).svg
    assert ids(bc.line([[1, 2], [3, 4]], dash=False).svg) == ids(bc.line([[1, 2], [3, 4]]).svg)


def test_alt_text_names_the_chart_and_lists_its_values():
    chart = bc.bars([4, 9, 6], labels=["Mon", "Tue", "Wed"], heading="Commits <&>")
    assert chart.alt == "Commits <&>: highest Tue 9. Mon 4, Tue 9, Wed 6"
    assert bc.spark(list(range(20))).alt.endswith("10, 11 and 8 more")
    assert bc.line([[1, 2], [3, 4]]).alt == "2 series over 2 points"
    assert bc.ring([72, 45], labels=["Move", "Focus"]).alt == "Move 72%, Focus 45%"
    assert bc.gauge().alt == "no data"


def test_area_from_a_dataframe_stacked_and_as_shares():
    df = pd.DataFrame({"year": [2024, 2025, 2026], "gas": [120, 130, 125], "wind": [40, 60, 85]})
    stacked = bc.area(df, x="year", stacked=True, heading="Energy")
    assert ids(stacked.svg) == ids(
        bc.to_svg("area", values="120,130,125|40,60,85", series="gas,wind", labels="2024,2025,2026", stacked=True, heading="Energy")
    )
    assert "Energy: 2 series stacked over 3 points" == stacked.alt
    shares = bc.area(df, x="year", stacked="percent")
    assert "100%" in texts(shares.svg)
    assert bc.area([1, 2, 3]).alt == "1 series filled over 3 points. 1, 2, 3"


def test_histogram_from_a_series_a_dataframe_and_lists():
    ages = pd.Series([23, 25, 31, 34, 35, 36, 38, 41, 42, 44, 45, 47, 48, 52, 55], name="age")
    chart = bc.histogram(ages, mark="mean", heading="Ages")
    assert ids(chart.svg) == ids(bc.to_svg("histogram", values=",".join(map(str, ages)), mark="mean", heading="Ages"))
    assert chart.alt.startswith("Ages: 15 values in")
    df = pd.DataFrame({"a": [1, 2, 3], "b": [2, 3, 4], "label": ["x", "y", "z"]})
    two = bc.histogram(df, bins=3)
    assert ids(two.svg) == ids(bc.to_svg("histogram", values="1,2,3|2,3,4", series="a,b", bins=3))
    assert ids(bc.histogram(df, y="b").svg) == ids(bc.to_svg("histogram", values="2,3,4", bins=None))
    # bin_width from Python sets the edge decimals too: 1.00, 1.25, 1.50.
    assert {"1.00", "1.25", "1.50"} <= set(texts(bc.histogram([1, 1.25, 1.5], bin_width=0.25).svg))


def test_boxplot_quartiles_match_pandas():
    pay = pd.Series([1, 2, 3, 4, 5, 6, 7, 8, 9, 100])
    q1, med, q3 = pay.quantile([0.25, 0.5, 0.75])
    assert bc.boxplot(pay).alt == f"median {med:g}, middle half {q1:g} to {q3:g}"


def test_boxplot_from_columns_a_dict_and_a_long_frame():
    wide = pd.DataFrame({"North": [1, 2, 3], "South": [4, 5, 6]})
    expected = ids(bc.to_svg("boxplot", values="1,2,3|4,5,6", series="North,South"))
    assert ids(bc.boxplot(wide).svg) == expected
    assert ids(bc.boxplot({"North": [1, 2, 3], "South": [4, 5, 6]}).svg) == expected
    long = pd.DataFrame({"team": ["North"] * 3 + ["South"] * 3, "pay": [1, 2, 3, 4, 5, 6]})
    assert ids(bc.boxplot(long, y="pay", by="team").svg) == expected
    assert bc.boxplot(long, y="pay", by="team", heading="Pay").alt == "Pay: 2 groups, medians from 2 to 5"


def test_combo_from_a_dataframe_and_from_lists():
    df = pd.DataFrame({"month": ["Jan", "Feb", "Mar"], "sales": [182, 214, 236], "conversion": [3.1, 3.4, 3.6]})
    expected = ids(bc.to_svg("combo", values="182,214,236", line="3.1,3.4,3.6", series="sales", line_series="conversion",
                             labels="Jan,Feb,Mar", line_suffix="%"))
    assert ids(bc.combo(df, x="month", bars="sales", line="conversion", line_suffix="%").svg) == expected
    lists = bc.combo(bars=[182, 214, 236], line=[3.1, 3.4, 3.6], labels=["Jan", "Feb", "Mar"], line_suffix="%")
    assert ids(lists.svg) == ids(bc.to_svg("combo", values="182,214,236", line="3.1,3.4,3.6", labels="Jan,Feb,Mar", line_suffix="%"))
    two = bc.combo(df, x="month", bars=["sales"], line=["conversion", "sales"], stacked=True)
    assert two.alt == "1 bar series and 2 lines over 3 points"


def test_log_min_and_max_from_python():
    assert "10k" in texts(bc.line([120, 2_400_000], log=True).svg)
    assert texts(bc.line([40, 90, 60], min=50, max=80).svg)[-1] != "90"
    assert "clipPath" in bc.line([40, 90, 60], min=50, max=80).svg


def test_waterfall_from_a_dict_a_series_and_a_dataframe():
    steps = {"Revenue": 420, "Costs": -160, "Tax": -38, "Profit": 0}
    chart = bc.waterfall(steps, totals=["Revenue", "Profit"], prefix="£")
    assert ids(chart.svg) == ids(bc.to_svg("waterfall", values="420,-160,-38,0", labels="Revenue,Costs,Tax,Profit", totals="Revenue,Profit", prefix="£"))
    assert "ends at £222 after 4 steps" in chart.svg
    assert "+£" not in "".join(texts(chart.svg)).replace("−", "")
    df = pd.DataFrame({"step": list(steps), "change": list(steps.values())})
    assert ids(bc.waterfall(df, x="step", y="change", totals=["Revenue", "Profit"], prefix="£").svg) == ids(chart.svg)
    assert ids(bc.waterfall(pd.Series(steps), totals=["Revenue", "Profit"], prefix="£").svg) == ids(chart.svg)
    assert ids(bc.waterfall([5, 2, 0], totals=2).svg) == ids(bc.to_svg("waterfall", values="5,2,0", totals="2"))
    assert chart.alt.endswith("Revenue total £420, Costs −£160, Tax −£38, Profit total £222")


def test_bullet_targets_from_a_column_a_list_or_one_number():
    df = pd.DataFrame({"kpi": ["Revenue", "Margin"], "actual": [182, 64], "plan": [200, 60]})
    chart = bc.bullet(df, x="kpi", y="actual", target="plan", zones=[[150, 180], [40, 55]], zone_labels=["Poor", "Fair", "Good"])
    expected = bc.to_svg("bullet", values="182,64", targets="200,60", labels="Revenue,Margin", zones="150,180|40,55", **{"zone-labels": "Poor,Fair,Good"})
    assert ids(chart.svg) == ids(expected)
    assert "1 of 2 measures at or above target" in chart.svg
    assert ids(bc.bullet({"Revenue": 182, "Margin": 64}, target=[200, 60], zones=[[150, 180], [40, 55]], zone_labels=["Poor", "Fair", "Good"]).svg) == ids(expected)
    one = bc.bullet([70, 90], target=80)
    assert ids(one.svg) == ids(bc.to_svg("bullet", values="70,90", targets="80"))
    assert "1 of 2 measures at or above target" in one.svg


def test_bars_axis_from_python():
    with_axis = bc.bars([7, 12, 4], labels=["Mon", "Tue", "Wed"], axis=True).svg
    assert texts(with_axis)[:4] == ["0", "5", "10", "15"]
    assert 'stroke-dasharray="2 4"' not in bc.bars([7, 12, 4], labels=["Mon", "Tue", "Wed"]).svg


def test_step_from_python():
    assert texts(bc.bars([3, 23, 11], step=5).svg)[:6] == ["0", "5", "10", "15", "20", "25"]
    assert texts(bc.line([12, 18, 15], zero=True, step=5).svg)[:5] == ["0", "5", "10", "15", "20"]


def test_an_unusable_step_warns_and_falls_back():
    auto = bc.bars([1, 500], axis=True).svg
    with pytest.warns(UserWarning, match=r'step="1" would draw 501 gridlines, more than 21'):
        assert bc.bars([1, 500], step=1).svg == auto
    with pytest.warns(UserWarning, match=r'step="-2" is not a positive number'):
        bc.line([3, 8], step=-2)


def test_hide_values_from_python():
    chart = bc.bars([7, 12, 4], labels=["Cats", "Dogs", "Fish"], heading="Pets", show_values=True, hide_values=True)
    assert chart.alt == "Pets: bar chart", "the alt text lists no values"
    assert texts(chart.svg) == ["PETS", "Cats", "Dogs", "Fish"] and "data-tip" not in chart.svg
    assert texts(bc.donut([5, 3, 2], labels=["A", "B", "C"], hide_values=True).svg) == ["A", "B", "C"]
    assert bc.bars([7, 12], hide_values=False).svg == bc.bars([7, 12]).svg


def test_pie_from_python():
    chart = bc.pie({"Cats": 7, "Dogs": 12, "Fish": 4}, heading="Pets")
    assert chart.type == "pie"
    assert texts(chart.svg) == ["PETS", "Cats", "30%", "Dogs", "52%", "Fish", "17%"], "no total in the middle"
    assert chart.alt.startswith("Pets: total 23 across 3 parts")
    assert texts(bc.pie(pd.Series([5, 3], index=["A", "B"]), hide_values=True).svg) == ["A", "B"]


def test_pictogram_from_python():
    chart = bc.pictogram({"Cats": 7, "Dogs": 12}, per=2, key_label="children", heading="Pets")
    assert chart.type == "pictogram"
    assert texts(chart.svg) == ["PETS", "Cats", "Dogs", "= 2 children"]
    assert chart.alt.startswith("Pets: 2 rows, each icon 2 children, highest Dogs 12. Cats 7, Dogs 12")
    assert bc.pictogram(pd.Series([3, 5], index=["A", "B"]), icon="star").svg.count('fill="') > 4
    with pytest.warns(UserWarning, match="needs 24 icons"):
        bc.pictogram([120, 45], per=5)


def test_radar_from_python():
    chart = bc.radar([8, 6, 9], labels=["Speed", "Strength", "Skill"], max=10, heading="Player")
    assert chart.type == "radar"
    assert texts(chart.svg) == ["PLAYER", "Speed", "Strength", "Skill", "5", "10"]
    assert chart.alt.startswith("Player: 3 spokes, highest Skill 9. Speed 8, Strength 6, Skill 9")
    df = pd.DataFrame({"skill": ["Speed", "Strength", "Skill"], "Ana": [8, 6, 9], "Ben": [5, 9, 6]})
    assert "Ana" in texts(bc.radar(df, x="skill").svg)


def test_x_years_from_python():
    films = {"x": [1963, 1988, 1997, 2007, 2023], "y": [165, 128, 194, 158, 140]}
    assert [t for t in texts(bc.scatter(**films, x_years=True).svg) if t.isdigit() and len(t) == 4] == [
        "1980", "2000", "2020",
    ]
    assert "1,960" in texts(bc.scatter(**films).svg)
