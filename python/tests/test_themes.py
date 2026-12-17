"""Custom themes: a dict that starts from "light" or "dark" and replaces any of its colours.

Mirrors test/themes.test.js; the byte-for-byte match with JavaScript is checked in test_parity.py.
"""

from __future__ import annotations

import json
import re

import pytest

from bezel_charts import render, themes, to_svg
from bezel_charts._render import TYPES
from bezel_charts._tile import THEME_KEYS, resolve_theme

BOARD = {
    "base": "dark", "tile": "#0b0b0d", "bezel": "#000000", "fg": "#f4efe6", "muted": "#9a948a", "grid": "#26231f",
    "up": "#7bd88f", "down": "#ff6b5b", "palette": ["#ffb000", "#f4efe6", "#ff6b5b"],
}


def test_built_in_names_and_fallbacks_are_unchanged():
    assert resolve_theme("dark") is themes["dark"]
    assert resolve_theme("light") is themes["light"]
    assert resolve_theme(None) is themes["dark"]
    assert resolve_theme("auto", "light") is themes["light"]
    # An unknown name still quietly follows the viewer's setting, so no existing chart starts to fail.
    assert resolve_theme("drak", "light") is themes["light"]


@pytest.mark.parametrize("type_", list(TYPES))
def test_custom_theme_with_no_overrides_matches_its_base(type_):
    for base in ("dark", "light"):
        assert to_svg(type_, {"values": "3,5,2", "theme": {"base": base}}) == to_svg(type_, {"values": "3,5,2", "theme": base})


def test_base_defaults_to_dark_and_partial_overrides_keep_the_rest():
    assert resolve_theme({"tile": "#0b0b0d"}) == {**themes["dark"], "tile": "#0b0b0d"}
    assert resolve_theme({"base": "light", "palette": ["#ffb000"]}) == {**themes["light"], "palette": ["#ffb000"]}


def test_custom_theme_ignores_the_viewer_setting():
    assert resolve_theme({"base": "dark"}, "light")["tile"] == themes["dark"]["tile"]


def test_every_colour_reaches_the_chart():
    svg = to_svg("bars", {"values": "4,9,6|3,7,8", "series": "A,B", "heading": "Departures", "theme": BOARD})
    for c in ("#0b0b0d", "#000000", "#f4efe6", "#9a948a", "#26231f", "#ffb000"):
        assert c in svg, c
    assert themes["dark"]["tile"] not in svg


def test_json_text_matches_a_dict():
    assert to_svg("line", {"values": "1,3,2", "theme": json.dumps(BOARD)}) == to_svg("line", {"values": "1,3,2", "theme": BOARD})


def test_color_and_background_still_win():
    svg = to_svg("bars", {"values": "1,2", "color": "#123456", "background": "#abcdef", "theme": BOARD})
    assert "#123456" in svg and "#abcdef" in svg
    assert "#ffb000" not in svg and "#0b0b0d" not in svg


@pytest.mark.parametrize("type_", list(TYPES))
def test_short_palette_never_draws_a_missing_colour(type_):
    svg = to_svg(type_, {"values": "3,5,2|1,4,6", "theme": {"palette": ["#ffb000"]}, "zones": "2,4"})
    assert not re.search(r"undefined|None|null", svg)


def test_shared_themes_are_never_changed():
    before = json.dumps(themes)
    t = resolve_theme({"palette": ["#111111"]})
    t["palette"].append("#222222")
    t["tile"] = "#333333"
    resolve_theme({"base": "light"})["palette"].append("#444444")
    assert json.dumps(themes) == before


BAD = [
    ({"tiles": "#000"}, f'the theme has no "tiles" key. Choose from: {", ".join(THEME_KEYS)}.'),
    ({"base": "auto"}, 'the theme\'s "base" must be "light" or "dark", not "auto".'),
    ({"base": None}, 'the theme\'s "base" must be "light" or "dark", not null.'),
    ({"fg": "amber"}, 'the theme\'s "fg" must be a hex colour like #0b0b0d, not "amber".'),
    ({"grid": "#12345"}, 'the theme\'s "grid" must be a hex colour like #0b0b0d, not "#12345".'),
    ({"tile": '#000"/><script>'}, 'the theme\'s "tile" must be a hex colour like #0b0b0d, not "#000"/><script>".'),
    ({"up": 5}, 'the theme\'s "up" must be a hex colour like #0b0b0d, not 5.'),
    ({"down": None}, 'the theme\'s "down" must be a hex colour like #0b0b0d, not null.'),
    ({"palette": []}, 'the theme\'s "palette" must be a list of at least one hex colour.'),
    ({"palette": "#ffb000"}, 'the theme\'s "palette" must be a list of at least one hex colour.'),
    ({"palette": ["#ffb000", "red"]}, 'the theme\'s "palette[1]" must be a hex colour like #0b0b0d, not "red".'),
]


@pytest.mark.parametrize(("theme", "message"), BAD, ids=[m.split(" must")[0].split(" key")[0][-20:] for _, m in BAD])
def test_mistakes_name_the_key(theme, message):
    with pytest.raises(ValueError) as err:
        render("bars", {"values": "1,2", "theme": theme})
    assert str(err.value) == "Bezel Charts: " + message


@pytest.mark.parametrize("text", ['{"base": "dark",}', "{"])
def test_bad_json_is_explained(text):
    with pytest.raises(ValueError, match=r"^Bezel Charts: the theme isn't valid JSON \("):
        render("bars", {"values": "1,2", "theme": text})


def test_both_hex_lengths_and_cases():
    assert resolve_theme({"tile": "#ABC", "fg": "#a1B2c3"})["tile"] == "#ABC"
