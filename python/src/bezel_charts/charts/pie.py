"""A pie chart: a donut with no hole. Ported from src/charts/pie.js."""

from __future__ import annotations

from .donut import slices


def pie(o, th) -> str:
    return slices(o, th, True)
