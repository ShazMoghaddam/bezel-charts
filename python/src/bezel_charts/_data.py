"""Turns pandas, NumPy and plain Python data into the options the renderers read.

pandas and NumPy are never imported. Objects are recognised by what they can do
(a .columns attribute, a .tolist() method), so the package stays dependency free.
"""

from __future__ import annotations

import math
import warnings
from collections.abc import Mapping

from ._js import is_num, js_str, to_string


def _is_frame(obj) -> bool:
    return hasattr(obj, "columns") and hasattr(obj, "dtypes") and hasattr(obj, "__getitem__")


def _is_series(obj) -> bool:
    return hasattr(obj, "index") and hasattr(obj, "tolist") and not _is_frame(obj) and hasattr(obj, "name")


def _to_list(obj) -> list:
    if hasattr(obj, "tolist") and not isinstance(obj, str):
        out = obj.tolist()
        return out if isinstance(out, list) else [out]
    if isinstance(obj, (str, bytes)):
        raise TypeError("bezel_charts: pass numbers as a list, Series or array, not a string.")
    return list(obj)


def _is_default_index(index) -> bool:
    return type(index).__name__ == "RangeIndex"


def _number(v) -> float:
    if hasattr(v, "item") and not isinstance(v, (list, tuple)):
        try:
            v = v.item()
        except (TypeError, ValueError):
            pass
    if v is None or isinstance(v, bool):
        return float("nan") if v is None else float(v)
    try:
        return float(v)
    except (TypeError, ValueError):
        return float("nan")


def numbers(seq, what: str = "values") -> list:
    """Floats, with missing values (None, NaN, pd.NA, NaT or anything that isn't a number) kept as NaN.

    The charts draw a gap there, never a 0. ``what`` names the values in error messages.
    """
    return [_number(v) for v in _to_list(seq)]


def label(v, x_format: str | None = None) -> str:
    """A tidy text label: dates without midnight times, 2026.0 as 2026, missing as blank."""
    if hasattr(v, "item") and not hasattr(v, "strftime"):
        try:
            v = v.item()
        except (TypeError, ValueError):
            pass
    if v is None or (isinstance(v, float) and v != v):
        return ""
    if hasattr(v, "strftime"):
        if type(v).__name__ == "NaTType":
            return ""
        if x_format:
            return v.strftime(x_format)
        if any(getattr(v, part, 0) for part in ("hour", "minute", "second")):
            return v.strftime("%Y-%m-%d %H:%M")
        return v.strftime("%Y-%m-%d") if hasattr(v, "day") else str(v)
    if is_num(v):
        return js_str(v)
    return to_string(v)


def labels(seq, x_format: str | None = None) -> list:
    return [label(v, x_format) for v in _to_list(seq)]


def notes(value):
    """Accepts {"Mar": "Launch", 4: "Peak", ("2022", "2023"): "Rate rises"} or [(key, text), ...] as well as the
    "key:text;..." string. A pair of keys is a span, shaded from the first to the second."""
    if value is None or isinstance(value, str):
        return value
    items = value.items() if isinstance(value, Mapping) else value
    parts = []
    for key, text in items:
        if isinstance(key, (tuple, list)):
            if len(key) != 2:
                raise ValueError(f"bezel_charts: a span note needs two points, such as ('2022', '2023'), not {key!r}.")
            ends = [label(k) for k in key]
            key_s = ends[0] + ".." + ends[1]
        else:
            ends = [label(key)]
            key_s = ends[0]
        text_s = to_string(text)
        if any(":" in e or ";" in e for e in ends) or ";" in text_s:
            raise ValueError(
                f"bezel_charts: note {key_s!r}: {text_s!r} cannot contain ';', and its key cannot contain ':'."
            )
        parts.append(f"{key_s}:{text_s}")
    return ";".join(parts)


def _numeric_columns(df, exclude) -> list:
    cols = []
    for col, dtype in zip(df.columns, df.dtypes):
        if col != exclude and getattr(dtype, "kind", "") in "iuf":
            cols.append(col)
    return cols


def prepare(data, x=None, y=None, x_format=None, single=False):
    """Returns (series values, series names or None, labels or None) for any supported input."""
    if _is_frame(data):
        if x is not None and x not in data.columns:
            raise KeyError(f"bezel_charts: column {x!r} not found. Columns: {list(data.columns)}")
        if y is None:
            ys = _numeric_columns(data, x)
            if not ys:
                raise ValueError("bezel_charts: no numeric columns to plot. Pick one with y='column'.")
        else:
            ys = [y] if isinstance(y, (str, int)) or not hasattr(y, "__iter__") else list(y)
        for col in ys:
            if col not in data.columns:
                raise KeyError(f"bezel_charts: column {col!r} not found. Columns: {list(data.columns)}")
        if single and len(ys) > 1:
            raise ValueError(f"bezel_charts: this chart draws one column. Choose one with y=, from {ys}.")
        values = [numbers(data[col], f"values in {col!r}") for col in ys]
        if x is not None:
            lbls = labels(data[x], x_format)
        elif not _is_default_index(data.index):
            lbls = labels(data.index, x_format)
        else:
            lbls = None
        names = [label(c) for c in ys] if len(ys) > 1 else None
        return values, names, lbls

    if x is not None or y is not None:
        raise TypeError("bezel_charts: x= and y= pick DataFrame columns. For lists, pass labels= instead.")

    if _is_series(data):
        lbls = None if _is_default_index(data.index) else labels(data.index, x_format)
        return [numbers(data)], None, lbls

    if isinstance(data, Mapping):
        if single and len(data) > 1:
            raise ValueError("bezel_charts: this chart draws one series. Pass a single list.")
        names = [label(k) for k in data]
        return [numbers(v, f"values in {k!r}") for k, v in data.items()], names, None

    rows = _to_list(data)
    if rows and all(hasattr(r, "__iter__") and not isinstance(r, str) for r in rows):
        if single and len(rows) > 1:
            raise ValueError("bezel_charts: this chart draws one series. Pass a single list.")
        return [numbers(r) for r in rows], None, None
    return [numbers(rows)], None, None


# Scatter and heatmap take their data differently from the other charts --------------------

def _column(data, name):
    if name not in data.columns:
        raise KeyError(f"bezel_charts: column {name!r} not found. Columns: {list(data.columns)}")
    return _to_list(data[name])


def scatter_groups(data, x, y, by=None, label_col=None):
    """Returns (xs per group, ys per group, group names or None, point labels or None).

    Rows with a missing x or y are dropped, since a point needs both to have a place.
    """
    if _is_frame(data):
        if x is None or y is None:
            raise TypeError("bezel_charts: pass the column names, for example scatter(df, x='hours', y='score').")
        xs_all, ys_all = _column(data, x), _column(data, y)
        keys = _column(data, by) if by is not None else [None] * len(xs_all)
        lbls_all = _column(data, label_col) if label_col is not None else None
    else:
        if data is not None:
            raise TypeError("bezel_charts: pass a DataFrame with x= and y= columns, or the values as x= and y=.")
        if x is None or y is None:
            raise TypeError("bezel_charts: a scatter plot needs both x= and y=.")
        if by is not None or label_col is not None:
            raise TypeError("bezel_charts: by= and label= pick DataFrame columns.")
        xl, yl = _to_list(x), _to_list(y)
        if xl and all(hasattr(r, "__iter__") and not isinstance(r, str) for r in xl):
            groups_x = [_to_list(r) for r in xl]
            groups_y = [_to_list(r) for r in yl]
            out_x, out_y = [], []
            for gx, gy in zip(groups_x, groups_y):
                px, py = _paired(gx, gy)
                out_x.append(px)
                out_y.append(py)
            return out_x, out_y, None, None
        px, py = _paired(xl, yl)
        return [px], [py], None, None

    order, gx, gy, glab, dropped = [], {}, {}, {}, 0
    for i, (xv, yv) in enumerate(zip(xs_all, ys_all)):
        xn, yn = _number(xv), _number(yv)
        if not (math.isfinite(xn) and math.isfinite(yn)):
            dropped += 1
            continue
        key = keys[i]
        if key not in gx:
            order.append(key)
            gx[key], gy[key], glab[key] = [], [], []
        gx[key].append(xn)
        gy[key].append(yn)
        glab[key].append(label(lbls_all[i]) if lbls_all is not None else "")
    _warn_dropped(dropped)
    names = [label(k) for k in order] if by is not None else None
    lbls = [t for k in order for t in glab[k]] if lbls_all is not None else None
    return [gx[k] for k in order], [gy[k] for k in order], names, lbls


def _paired(xs, ys):
    out_x, out_y, dropped = [], [], 0
    for xv, yv in zip(xs, ys):
        xn, yn = _number(xv), _number(yv)
        if math.isfinite(xn) and math.isfinite(yn):
            out_x.append(xn)
            out_y.append(yn)
        else:
            dropped += 1
    _warn_dropped(dropped)
    return out_x, out_y


def _warn_dropped(dropped: int) -> None:
    if dropped:
        warnings.warn(
            f"bezel_charts: {dropped} point{'s' if dropped != 1 else ''} with a missing x or y "
            f"{'were' if dropped != 1 else 'was'} left out.",
            stacklevel=5,
        )


def iso_dates(data, x=None):
    """ISO dates for the points when x (a column) or the index holds real dates, else None.

    Only date and datetime values count, not text that looks like a date. Times are kept when any point has one,
    as wall-clock time.
    """
    if _is_frame(data):
        seq = _to_list(data[x]) if x is not None else (None if _is_default_index(data.index) else _to_list(data.index))
    elif _is_series(data):
        seq = None if _is_default_index(data.index) else _to_list(data.index)
    else:
        return None
    if not seq or not all(hasattr(v, "strftime") and type(v).__name__ != "NaTType" for v in seq):
        return None
    timed = any(any(getattr(v, part, 0) for part in ("hour", "minute", "second")) for v in seq)
    return [v.strftime("%Y-%m-%dT%H:%M:%S" if timed else "%Y-%m-%d") for v in seq]


def to_date(v):
    """A datetime.date from a date, datetime, pandas Timestamp or 'YYYY-MM-DD' string."""
    import datetime as dt

    if isinstance(v, str):
        return dt.date.fromisoformat(v[:10])
    if isinstance(v, dt.datetime) or (hasattr(v, "date") and callable(v.date) and not isinstance(v, dt.date)):
        return v.date()
    if isinstance(v, dt.date):
        return v
    raise TypeError(f"bezel_charts: {v!r} is not a date.")


def _is_datelike(v) -> bool:
    return hasattr(v, "strftime") or (isinstance(v, str) and len(v) >= 10 and v[4:5] == "-" and v[7:8] == "-")


def daily(data, x=None, y=None):
    """Values per day from dated data. Returns (values, start date) or None for plain numbers.

    Totals come from a value column or a Series with a date index; with dates alone, each day counts its rows.
    Days with no rows get 0, as nothing happened. A day whose rows are all missing values is missing (NaN), and
    shows as an empty outline; missing values beside real ones on the same day are left out of its total.
    """
    import datetime as dt

    if _is_frame(data):
        dates = _column(data, x) if x is not None else (
            _to_list(data.index) if not _is_default_index(data.index) else None
        )
        if dates is None:
            raise TypeError("bezel_charts: name the date column with x=, for example heatmap(df, x='date', y='commits').")
        amounts = numbers(_column(data, y), f"values in {y!r}") if y is not None else [1.0] * len(dates)
    elif _is_series(data) and not _is_default_index(data.index) and all(_is_datelike(i) for i in _to_list(data.index)[:5]):
        dates, amounts = _to_list(data.index), numbers(data)
    else:
        items = _to_list(data)
        if not items or not all(_is_datelike(i) for i in items if i is not None):
            return None
        dates, amounts = items, [1.0] * len(items)

    per_day: dict = {}
    for d, a in zip(dates, amounts):
        if d is None or type(d).__name__ == "NaTType":
            continue
        day = to_date(d)
        if math.isfinite(a):
            prev = per_day.get(day, 0.0)
            per_day[day] = (0.0 if prev != prev else prev) + a
        elif day not in per_day:
            per_day[day] = math.nan
    if not per_day:
        return [], None
    first, last = min(per_day), max(per_day)
    span = (last - first).days + 1
    return [per_day.get(first + dt.timedelta(days=i), 0.0) for i in range(span)], first


def parts(data, x=None, y=None, x_format=None):
    """Values and their names for rings and donuts. A dict maps each name to its value."""
    if isinstance(data, Mapping):
        if x is not None or y is not None:
            raise TypeError("bezel_charts: x= and y= pick DataFrame columns.")
        return numbers(list(data.values())), [label(k) for k in data]
    values, _, lbls = prepare(data, x, y, x_format, single=True)
    return values[0], lbls


# The matrix takes rows of cells, from a wide table, a long one or a list of rows ------------

def _cell(v, levels) -> float:
    """A cell as a number. With levels, a cell can also be a level's name, which becomes its position."""
    if levels and isinstance(v, str):
        return float(levels.index(v)) if v in levels else math.nan
    return _number(v)


def grid(data, x=None, y=None, value=None, x_format=None, levels=None):
    """Returns (rows of cells, row names or None, column names or None) for the matrix.

    A wide DataFrame is used as it is: its index names the rows and its columns name the columns. A long one needs
    x= (the column names), y= (the row names) and value=; rows that land on the same cell are added up, and a cell
    no row lands on is missing.
    """
    if isinstance(levels, str):
        levels = [lv.strip() for lv in levels.split(",")]
    levels = [to_string(lv) for lv in levels] if levels else None
    picked = [k for k in (x, y, value) if k is not None]
    if data is None:
        if picked:
            raise TypeError("bezel_charts: x=, y= and value= pick DataFrame columns, so pass a DataFrame as data.")
        return None, None, None
    if _is_frame(data):
        if picked and len(picked) < 3:
            raise TypeError("bezel_charts: for a long table pass x=, y= and value= together; for a wide one pass none.")
        if picked:
            return _pivot(data, x, y, value, x_format, levels)
        rows = data.to_numpy().tolist() if hasattr(data, "to_numpy") else [list(r) for r in data.values]
        names = None if _is_default_index(data.index) else labels(data.index, x_format)
        return [[_cell(v, levels) for v in r] for r in rows], names, labels(data.columns, x_format)
    if picked:
        raise TypeError("bezel_charts: x=, y= and value= pick DataFrame columns.")
    if isinstance(data, Mapping):
        raise TypeError("bezel_charts: pass the matrix as a DataFrame or a list of rows, not a dict.")
    rows = _to_list(data)
    if rows and not all(isinstance(r, (list, tuple)) or hasattr(r, "tolist") for r in rows):
        rows = [rows]
    return [[_cell(v, levels) for v in _to_list(r)] for r in rows], None, None


def _pivot(data, x, y, value, x_format, levels):
    xs, ys, vs = _column(data, x), _column(data, y), _column(data, value)
    cols, rows, cells, repeated = [], [], {}, []
    for cx, ry, v in zip(xs, ys, vs):
        c, r = label(cx, x_format), label(ry)
        if c not in cols:
            cols.append(c)
        if r not in rows:
            rows.append(r)
        n = _cell(v, levels)
        if (r, c) in cells:
            if levels:
                raise ValueError(f"bezel_charts: {r!r} and {c!r} appear more than once, and levels can't be added up.")
            if (r, c) not in repeated:
                repeated.append((r, c))
            if n == n:
                old = cells[(r, c)]
                cells[(r, c)] = n if old != old else old + n
        else:
            cells[(r, c)] = n
    if repeated:
        # Adding up suits counts and sales, not averages or rates, so say which cells it happened to.
        shown = ", ".join(f"{r} · {c}" for r, c in repeated[:3]) + (f" and {len(repeated) - 3} more" if len(repeated) > 3 else "")
        warnings.warn(
            f"bezel_charts: {len(repeated)} cell{'s' if len(repeated) != 1 else ''} had more than one row and "
            f"{'were' if len(repeated) != 1 else 'was'} added up ({shown}). If the values are averages or rates, "
            "work out one value per cell first, such as with df.groupby([y, x]).mean().",
            stacklevel=4,
        )
    return [[cells.get((r, c), math.nan) for c in cols] for r in rows], rows, cols
