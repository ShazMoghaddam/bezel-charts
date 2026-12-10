"""Pure rendering: options in, SVG string out. Ported from src/render.js."""

from __future__ import annotations

import re

from ._tile import THEMES
from ._util import Opts, bool_, reset_ids, stable_ids
from .charts import TYPES


def _camel(key: str) -> str:
    """show-values and show_values both become showValues, matching the HTML attribute names."""
    return re.sub(r"[-_]([a-z])", lambda m: m.group(1).upper(), key)


# What each chart is called when hide-values leaves only a neutral name for screen readers.
KINDS = {
    "spark": "sparkline", "line": "line chart", "area": "area chart", "bars": "bar chart", "pictogram": "pictogram", "combo": "bar and line chart",
    "waterfall": "waterfall chart", "histogram": "histogram", "boxplot": "box plot", "scatter": "scatter chart", "radar": "radar chart", "ring": "ring chart",
    "donut": "donut chart", "pie": "pie chart", "gauge": "gauge", "progress": "progress bar", "bullet": "bullet chart", "heatmap": "calendar heatmap",
    "treemap": "treemap", "matrix": "matrix",
}


def render(type: str, options: dict | None = None) -> str:
    """Renders a chart to an SVG string, hover targets included, exactly like render() in JavaScript."""
    if type not in TYPES:
        raise ValueError(f'Bezel Charts: unknown chart type "{type}". Choose one of: {", ".join(TYPES)}.')
    o = Opts()
    for k, v in (options or {}).items():
        o[_camel(k)] = v
    o.animate = bool_(o.animate)
    o.frame = "none" if o.frame == "none" else "bezel"
    mode = o.theme if o.theme in ("light", "dark") else (o.autoTheme or "dark")
    if mode not in THEMES:
        raise ValueError(f'bezel_charts: theme must be "light" or "dark", not "{mode}".')
    # hide-values draws the chart but none of its numbers: no value labels, headline or tooltips, and a neutral name.
    hide = bool_(o.hideValues)
    if hide:
        o.hideValues = True
        o.showValues = False
        o.stat = "none"
        o.kind = KINDS.get(type, "chart")
    else:
        o.hideValues = None
    reset_ids()
    svg = stable_ids(TYPES[type](o, THEMES[mode]), o.id)
    return _hide_data(svg) if hide else svg


def _hide_data(svg: str) -> str:
    """Takes out everything that holds a value: hover targets, tooltip text and the data attributes click events read."""
    return re.sub(r' data-(?:i|s|v|skip)="[^"]*"', "", to_static(svg))


def to_static(svg: str) -> str:
    """Strips hover targets and tooltip data so the SVG is a clean static image."""
    svg = re.sub(r'<rect class="bzc-hit"[^>]*/>', "", svg)
    svg = re.sub(r'<(?:circle|path)[^>]* class="bzc-hit"[^>]*/>', "", svg)
    return re.sub(r' data-tip="[^"]*"', "", svg)


def to_svg(type: str, options: dict | None = None) -> str:
    """Renders a static SVG ready for a README, Notion page or slide."""
    return to_static(render(type, {**(options or {}), "animate": False}))
