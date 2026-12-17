"""Data snapshots from Python inputs that JSON fixtures can't carry: floats, NumPy, pandas, tuples and dict notes."""

from __future__ import annotations

import json
import math

import pytest

import bezel_charts as bc
from bezel_charts import to_spec


def test_floats_are_written_the_javascript_way():
    assert to_spec("bars", values=[33.0, 1e-07, 1e21]) == to_spec("bars", values=[33, 1e-7, 1e21])
    assert '"values": [\n      33,\n      1e-7,\n      1e+21\n    ]' in to_spec("bars", values=[33.0, 1e-07, 1e21])


def test_missing_values_become_null():
    spec = json.loads(to_spec("line", values=[1, None, math.nan, math.inf, 4]))
    assert spec["options"]["values"] == [1, None, None, None, 4]


def test_option_spellings_give_one_spec():
    assert to_spec("bars", values=[1], show_values=True) == to_spec("bars", {"show-values": True, "values": [1]})
    assert to_spec("bars", values=[1], show_values=True) == to_spec("bars", values=[1], showValues=True)


def test_tuples_and_numpy_become_lists():
    np = pytest.importorskip("numpy")
    a = to_spec("bars", values=np.array([1.0, 2.5, np.nan]), labels=("a", "b", "c"))
    b = to_spec("bars", values=[1, 2.5, None], labels=["a", "b", "c"])
    assert a == b
    assert to_spec("gauge", value=np.int64(7)) == to_spec("gauge", value=7)


def test_pandas_missing_values_become_null():
    pd = pytest.importorskip("pandas")
    assert json.loads(to_spec("line", values=[1, pd.NA, 3]))["options"]["values"] == [1, None, 3]


def test_unsupported_values_say_where():
    with pytest.raises(TypeError, match=r"values\[1\]"):
        to_spec("bars", values=[1, object()])


def test_chart_spec_is_what_it_was_given_not_how_it_looks():
    pd = pytest.importorskip("pandas")
    s = pd.Series([4, 9, 6], index=["Mon", "Tue", "Wed"])
    chart = bc.bars(s, heading="Commits", notes={"Tue": "Release"})
    spec = json.loads(chart.spec)
    assert spec["type"] == "bars"
    assert spec["options"]["values"] == [[4, 9, 6]]  # one series
    assert spec["options"]["labels"] == ["Mon", "Tue", "Wed"]
    assert spec["options"]["notes"] == "Tue:Release"
    assert set(spec) == {"options", "spec", "type"}  # no Bezel Charts version, so a release never changes it
    assert bc.__version__ not in chart.spec


def test_same_chart_same_spec_whatever_the_styling_code_does():
    a = bc.bars([1, 2, 3], heading="A")
    b = bc.bars([1, 2, 3], heading="A")
    assert a.spec == b.spec


def test_save_writes_the_spec_next_to_the_svg(tmp_path):
    chart = bc.spark([3, 5, 4], heading="Signups")
    p = chart.save(tmp_path / "signups.svg", spec=True)
    assert p.read_text(encoding="utf-8") == chart.svg
    assert (tmp_path / "signups.spec.json").read_text(encoding="utf-8") == chart.spec
    chart.save(tmp_path / "plain.svg")
    assert not (tmp_path / "plain.spec.json").exists()


def test_spec_is_stable_json():
    spec = to_spec("line", values=[[1, 2], [3, 4]], series=["A", "B"], notes={2020: "x"})
    assert spec.endswith("}\n")
    assert json.loads(spec)["spec"] == "bezel-charts/1"


def test_custom_theme_tuples_become_lists():
    a = to_spec("bars", values=[1, 2], theme={"palette": ("#ffb000", "#f4efe6"), "tile": "#0b0b0d"})
    b = to_spec("bars", values=[1, 2], theme={"tile": "#0b0b0d", "palette": ["#ffb000", "#f4efe6"]})
    assert a == b
    assert json.loads(a)["options"]["theme"] == {"palette": ["#ffb000", "#f4efe6"], "tile": "#0b0b0d"}
