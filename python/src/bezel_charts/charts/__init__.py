"""Chart renderers. Each one takes options and a theme and returns an SVG string."""

from .area import area
from .bars import bars
from .boxplot import boxplot
from .bullet import bullet
from .combo import combo
from .donut import donut
from .gauge import gauge
from .heatmap import heatmap
from .histogram import histogram
from .line import line
from .matrix import matrix
from .pictogram import pictogram
from .pie import pie
from .progress import progress
from .radar import radar
from .ring import ring
from .scatter import scatter
from .spark import spark
from .treemap import treemap
from .waterfall import waterfall

# Same order as NAMES in src/render.js.
TYPES = {
    "spark": spark, "line": line, "area": area, "bars": bars, "pictogram": pictogram, "combo": combo, "waterfall": waterfall, "histogram": histogram, "boxplot": boxplot, "scatter": scatter, "radar": radar, "ring": ring, "donut": donut, "pie": pie,
    "gauge": gauge, "progress": progress, "bullet": bullet, "heatmap": heatmap, "treemap": treemap, "matrix": matrix,
}

__all__ = ["TYPES"]
