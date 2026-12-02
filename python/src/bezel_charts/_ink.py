"""Text colour on a coloured shape, for the charts that write inside their tiles and cells: treemap and matrix.
Ported from src/core/ink.js."""

from __future__ import annotations

import re

from ._js import to_string

_HEX = re.compile(r"^#([0-9a-f]{3}|[0-9a-f]{6})$", re.I)


def _rgb(c):
    m = _HEX.match(to_string(c).strip())
    if not m:
        return None
    hx = m.group(1)
    if len(hx) == 3:
        hx = "".join(ch * 2 for ch in hx)
    return [int(hx[k:k + 2], 16) / 255 for k in (0, 2, 4)]


def _lin(x):
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def ink_on(c, op, th):
    """White or near-black text, whichever stands out more against the tile as it shows."""
    a, b = _rgb(c), _rgb(th["tile"])
    if not a or not b:
        return th["fg"]
    mix = [x * op + b[k] * (1 - op) for k, x in enumerate(a)]
    L = 0.2126 * _lin(mix[0]) + 0.7152 * _lin(mix[1]) + 0.0722 * _lin(mix[2])
    return "#ffffff" if 1.05 / (L + 0.05) >= (L + 0.05) / 0.058 else "#14131a"
