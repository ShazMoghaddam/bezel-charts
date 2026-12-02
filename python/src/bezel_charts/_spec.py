"""Data snapshots: what a chart was asked to show, as stable JSON.

``to_svg()`` gives how a chart looks; ``to_spec()`` gives what it says: its type and the exact options and data it
was given. Saved next to a committed SVG, it lets CI tell a change to the data apart from a change in how Bezel
Charts draws. The Bezel Charts version is left out on purpose, so a new release never changes a spec.

The text matches ``toSpec()`` in JavaScript byte for byte, checked in CI. That takes some care, because Python and
JavaScript write JSON differently: numbers follow JavaScript's rules (``33`` not ``33.0``, ``1e-7`` not ``1e-07``),
and, as in JavaScript, keys that look like array indexes ("2020") come first in number order.
"""

from __future__ import annotations

import json
import math
from collections.abc import Mapping
from numbers import Integral, Real

from ._js import js_str
from ._render import _camel

FORMAT = "bezel-charts/1"


def _plain(v, path: str):
    if v is None or type(v).__name__ in ("NAType", "NaTType"):  # pandas.NA and pandas.NaT
        return None
    if isinstance(v, bool):
        return v
    if isinstance(v, str):
        return v
    if isinstance(v, Integral):
        return int(v)
    if isinstance(v, Real):
        x = float(v)
        return x if math.isfinite(x) else None
    if isinstance(v, Mapping):
        return {str(k): _plain(x, f"{path}.{k}") for k, x in v.items()}
    if hasattr(v, "tolist") and not isinstance(v, (list, tuple)):  # NumPy arrays and scalars
        return _plain(v.tolist(), path)
    if isinstance(v, (list, tuple)):
        return [_plain(x, f"{path}[{i}]") for i, x in enumerate(v)]
    raise TypeError(
        f"bezel_charts: to_spec() can't save {path}, which isn't a number, string, True/False, list or dict."
    )


def _key_order(k: str):
    # JavaScript puts integer-like keys first, in number order, then the rest in the (sorted) order they were added.
    if k.isdigit() and str(int(k)) == k and int(k) < 2**32 - 1:
        return (0, int(k), "")
    return (1, 0, k)


def _num(x) -> str:
    if isinstance(x, int) and abs(x) < 2**53:
        return str(x)
    return js_str(x)


def _dump(v, indent: str) -> str:
    if v is None:
        return "null"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if isinstance(v, (int, float)):
        return _num(v)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    inner = indent + "  "
    if isinstance(v, list):
        if not v:
            return "[]"
        return "[\n" + ",\n".join(inner + _dump(x, inner) for x in v) + "\n" + indent + "]"
    if not v:
        return "{}"
    keys = sorted(v, key=_key_order)
    return "{\n" + ",\n".join(f"{inner}{json.dumps(k, ensure_ascii=False)}: {_dump(v[k], inner)}" for k in keys) + "\n" + indent + "}"


def to_spec(type: str, options: dict | None = None) -> str:
    """The chart's data snapshot as JSON text: its type and options, keys sorted, 2-space indent and a final
    newline, ready to save next to the SVG. Missing values (None, NaN, pd.NA) become null."""
    opts = {}
    for k, v in (options or {}).items():
        key = _camel(str(k))
        opts[key] = _plain(v, key)
    return _dump({"options": opts, "spec": FORMAT, "type": type}, "") + "\n"
