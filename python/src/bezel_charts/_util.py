"""Shared helpers, ported from src/core/util.js.

Each function mirrors its JavaScript namesake, including the order of
floating point operations, so the SVG output matches exactly.
"""

from __future__ import annotations

import math
import re
import warnings

from ._js import (
    INF,
    NAN,
    finite,
    intl_format,
    is_num,
    jmax,
    jmin,
    js_round,
    js_str,
    parse_float,
    parse_int,
    pow10,
    to_fixed_number,
    to_number,
    to_string,
    truthy,
    utf16_len,
)

SANS = "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"


class Opts:
    """Options with JavaScript-style access: a missing key reads as None (undefined).

    Not a dict subclass, so option names such as "values" never collide with dict methods.
    """

    __slots__ = ("_d",)

    def __init__(self, d=None):
        object.__setattr__(self, "_d", dict(d or {}))

    def __getattr__(self, key):
        return self._d.get(key)

    def __setattr__(self, key, value):
        self._d[key] = value

    def __getitem__(self, key):
        return self._d.get(key)

    def __setitem__(self, key, value):
        self._d[key] = value


# Gradient, pattern and clip path ids. While a chart draws, new_id() hands out placeholders; once the SVG is finished,
# stable_ids() swaps them for ids worked out from the SVG itself, exactly as in JavaScript, so the same chart always
# gives the same bytes. An `id` option names them instead: id="sales" gives sales-g1, sales-c1.
_seq = 0
_MARK = "\u0001"
_B36 = "0123456789abcdefghijklmnopqrstuvwxyz"
_PLACEHOLDER = re.compile("\u0001bzc([a-z])(\\d+)\u0001")


def _base36(n: int) -> str:
    s = ""
    while True:
        n, r = divmod(n, 36)
        s = _B36[r] + s
        if not n:
            return s


def new_id(p: str) -> str:
    """A placeholder id, made stable by stable_ids() once the chart is drawn."""
    global _seq
    _seq += 1
    return _MARK + "bzc" + p + str(_seq) + _MARK


def hash_id(s: str) -> str:
    """FNV-1a over UTF-16 code units, as 7 base-36 digits, matching hash() in JavaScript."""
    h = 0x811C9DC5
    b = s.encode("utf-16-le", errors="surrogatepass")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 16777619) & 0xFFFFFFFF
    return _base36(h).rjust(7, "0")


def reset_ids() -> None:
    global _seq
    _seq = 0


def stable_ids(svg: str, id=None) -> str:
    if _MARK + "bzc" not in svg:
        return svg
    pre = ""
    if has(id):
        pre = re.sub(r"[^A-Za-z0-9_-]", "-", to_string(id).strip())
        if not re.match(r"[A-Za-z_]", pre):
            pre = "bzc-" + pre
        pre += "-"
    h = "" if pre else hash_id(svg)
    return _PLACEHOLDER.sub(lambda m: pre + m.group(1) + m.group(2) if pre else "bzc" + m.group(1) + h + m.group(2), svg)


_ESC = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}


def esc(s) -> str:
    return re.sub(r"[&<>\"']", lambda m: _ESC[m.group(0)], "" if s is None else to_string(s))


def r2(n: float) -> float:
    return js_round(n * 100) / 100


def R(n: float) -> str:
    """String(r2(n)), the most common way a coordinate reaches the SVG."""
    return js_str(r2(n))


N = js_str


def clamp(n, a, b):
    return jmax(a, jmin(b, n))


def num(v, d):
    n = parse_float(v) if v is not None else NAN
    return n if math.isfinite(n) else d


def has(v) -> bool:
    return not (v is None or (isinstance(v, str) and v == ""))


def _as_list(v):
    if hasattr(v, "tolist") and not isinstance(v, str):
        v = v.tolist()
    return v if isinstance(v, (list, tuple)) else None


def _num_of(x) -> float:
    """A number, or NaN for a gap: None and "" as well as anything that isn't a number."""
    return NAN if x is None or (isinstance(x, str) and x == "") else to_number(x)


_SPLIT = re.compile(r"\s*[,;]\s*|\s+")


def nums(v) -> list:
    """Numbers from a list or a string. A missing value stays missing as NaN, and is never drawn as 0: in a string
    that's a blank slot (4,,6), null, NaN, a dash or anything else that isn't a number; in a list it's also None.
    Blanks at the very end are ignored, so a trailing comma doesn't add a gap."""
    arr = _as_list(v)
    if arr is not None:
        return [_num_of(x) for x in arr]
    if not has(v):
        return []
    t = _SPLIT.split(_js_trim(to_string(v)))
    while t and t[-1] == "":
        t.pop()
    return [_num_of(x) for x in t]


def _js_trim(s: str) -> str:
    return s.strip(" \t\n\r\v\f\u00a0\ufeff\u2028\u2029")


def ok(v) -> bool:
    """Whether a value is a real number, not a gap."""
    return finite(v)


def real(v) -> list:
    """The real numbers in a list, gaps left out."""
    return [x for x in v if finite(x)]


def fmtv(n, o) -> str:
    """A number for a tooltip or label: "No data" for a gap."""
    return fmt(n, o) if finite(n) else "No data"


def fill_of(o) -> str:
    """Which lines get the soft fill underneath: "first" (the default), "all", or "none" (also False, "false" and "off")."""
    f = o.fill
    if f is False or f in ("false", "none", "off"):
        return "none"
    return "all" if f == "all" else "first"


def gap_note(v) -> str:
    """For summaries: ", 2 missing" when a list has gaps, otherwise nothing."""
    m = len(v) - len(real(v))
    return ", " + str(m) + " missing" if m else ""


def runs_of(P) -> list:
    """Splits [x, y] points into runs wherever a point can't be placed, so a line breaks at a gap (or, on a log
    scale, at zero and below) instead of joining across it."""
    runs = [[]]
    for p in P:
        if math.isfinite(p[1]):
            runs[-1].append(p)
        elif runs[-1]:
            runs.append([])
    return [r for r in runs if r]


def lst(v) -> list:
    arr = _as_list(v)
    if arr is not None:
        return [to_string(x) for x in arr]
    if not has(v):
        return []
    return [s.strip() for s in to_string(v).split(",")]


def series(v) -> list:
    arr = _as_list(v)
    if arr is not None:
        if arr and _as_list(arr[0]) is not None:
            return [nums(s) for s in arr]
        return [nums(arr)]
    if not has(v):
        return []
    return [s for s in (nums(part) for part in to_string(v).split("|")) if s]


def total(v) -> float:
    s = 0
    for x in v:
        s = s + x
    return s


def tw(s, size, mono=False) -> float:
    return utf16_len(to_string(s)) * size * (0.6 if mono else 0.56)


def trunc(s, mx) -> str:
    s = to_string(s)
    if utf16_len(s) <= mx:
        return s
    units = s.encode("utf-16-le")
    keep = int(jmax(1, mx - 1))
    return units[: keep * 2].decode("utf-16-le", errors="ignore") + "…"


def bool_(v) -> bool:
    return v is True or (isinstance(v, str) and v in ("", "true", "1"))


def axis_short(ticks) -> object:
    """How to shorten the numbers on one axis, passed to fmt as its third argument. Big numbers (10,000 and up) are
    written short, such as 25K. When an axis reaches that far, its thousands are shortened too, so one axis never
    mixes 5,000 with 10K."""
    return 1000 if any(finite(t) and abs(t) >= 10000 for t in ticks) else True


def fmt(n, o, short=False) -> str:
    """A number as text. ``short`` writes big numbers in short form (25K, 3.4M): True for 10,000 and up, or a number
    to shorten from that size up (axis_short gives one per axis). The compact option does the same for 10,000 and up."""
    if not finite(n):
        return "–"
    a = abs(n)
    if has(o.decimals):
        p = parse_int(o.decimals)
        d = int(clamp(p if truthy(p) else 0, 0, 6))
        min_fd = d
    else:
        d = 0 if math.fmod(n, 1) == 0 else 2 if a < 10 else 1 if a < 100 else 0
        min_fd = 0
    start = short if (isinstance(short, (int, float)) and not isinstance(short, bool)) else 10000
    compact = (bool_(o.compact) and a >= 10000) or (bool(short) and a >= start)
    s = intl_format(a, o.lang if truthy(o.lang) else "en-GB", 1 if compact else d, 0 if compact else min_fd, compact)
    prefix = to_string(o.prefix) if truthy(o.prefix) else ""
    suffix = to_string(o.suffix) if truthy(o.suffix) else ""
    return ("−" if n < 0 else "") + prefix + s + suffix


class Scale:
    __slots__ = ("lo", "hi", "ticks")

    def __init__(self, lo, hi, ticks):
        self.lo, self.hi, self.ticks = lo, hi, ticks


def nice_scale(mn, mx, count=4) -> Scale:
    if mn == mx:
        if mn == 0:
            mx = 1
        else:
            p = abs(mn) * 0.1
            mn -= p
            mx += p
    step0 = (mx - mn) / (count or 4)
    mag = pow10(math.floor(math.log10(step0)))
    err = step0 / mag
    step = (1 if err <= 1 else 2 if err <= 2 else 5 if err <= 5 else 10) * mag
    lo = math.floor(mn / step) * step
    hi = math.ceil(mx / step) * step
    ticks = []
    t = lo
    while t <= hi + step / 2:
        ticks.append(to_fixed_number(t, 10))
        t += step
    return Scale(float(lo), float(hi), ticks)


# The most steps a step you set may give an axis. More than that and the axis picks its own.
MAX_STEPS = 20


def step_scale(lo, hi, step):
    """An axis that goes up in a step you set. None, with a warning, when it can't be used. See stepScale in JavaScript."""
    st = to_number(step)
    shown = js_str(step) if is_num(step) else str(step)
    if not (st > 0) or not math.isfinite(st):
        warnings.warn(f'bezel-charts: step="{shown}" is not a positive number, so the axis picks its own steps.', stacklevel=2)
        return None
    # The small allowance stops rounding errors, such as 0.3 / 0.1 = 2.9999..., adding a step.
    a = math.floor(lo / st + 1e-9) * st
    b = math.ceil(hi / st - 1e-9) * st
    if b <= a:
        b = a + st
    count = js_round((b - a) / st)
    if count > MAX_STEPS:
        warnings.warn(
            f'bezel-charts: step="{shown}" would draw {int(count) + 1} gridlines, more than {MAX_STEPS + 1}, so the axis picks its own steps.',
            stacklevel=2,
        )
        return None
    ticks = [to_fixed_number(a + i * st, 10) for i in range(int(count) + 1)]
    return Scale(ticks[0], ticks[-1], ticks)


def path_of(pts, straight) -> str:
    if not pts:
        return ""
    d = "M" + R(pts[0][0]) + "," + R(pts[0][1])
    for i in range(1, len(pts)):
        a, b = pts[i - 1], pts[i]
        if straight:
            d += "L" + R(b[0]) + "," + R(b[1])
        else:
            cx = (a[0] + b[0]) / 2
            d += "C" + R(cx) + "," + R(a[1]) + " " + R(cx) + "," + R(b[1]) + " " + R(b[0]) + "," + R(b[1])
    return d


def text(x, y, s, attrs=None) -> str:
    return '<text x="' + R(x) + '" y="' + R(y) + '" ' + (attrs or "") + ">" + esc(s) + "</text>"


def small(th, size=None, extra=None, fill=None) -> str:
    return (
        'fill="' + (fill or th["muted"]) + '" font-family="' + MONO + '" font-size="' + N(size or 10) + '"'
        + (" " + extra if extra else "")
    )


def ref(i, v, s=None) -> str:
    """Which item a hover area stands for: its position, its series when it has just one, and its numbers."""
    vals = v if isinstance(v, list) else [v]
    return (
        ' data-i="' + str(i) + '"' + ("" if s is None else ' data-s="' + str(s) + '"')
        + ' data-v="' + ",".join(x if isinstance(x, str) else "" if is_num(x) and not math.isfinite(x) else js_str(x) for x in vals) + '"'
    )


def at(S, i) -> list:
    """Each series' value at position i, kept in series order, blank where a series is shorter."""
    return [ser[i] if i < len(ser) else "" for ser in S]


def hit(x, y, w, h, tip, i=None, v=None, s=None) -> str:
    return (
        '<rect class="bzc-hit" x="' + R(x) + '" y="' + R(y) + '" width="' + R(jmax(1, w)) + '" height="'
        + R(jmax(1, h)) + '" fill="#000" fill-opacity="0" data-tip="' + esc(tip) + '"' + ("" if i is None else ref(i, v, s)) + "/>"
    )


def anim(o, cls, delay=None) -> str:
    if not o.animate:
        return ""
    return ' class="' + cls + '"' + (' style="animation-delay:' + R(delay) + 's"' if truthy(delay) else "")


def palette(o, th) -> list:
    c = [x for x in lst(o.color) if x]
    return c if c else th["palette"]


def empty_state(th, x, y, w, h) -> str:
    return text(
        x + w / 2, y + h / 2 + 4, "No data yet",
        'text-anchor="middle" fill="' + th["muted"] + '" font-family="' + SANS + '" font-size="13"',
    )


def parse_notes(o, labels) -> list:
    """Notes as {i, text} for a point, or {i, j, text} for a span from point i to point j: "Jun:Launch;2022..2023:Rate
    rises". A point is a label or, if no label matches, a position counting from 0."""
    if not has(o.notes):
        return []
    names = [to_string(label) for label in labels]

    # A label wins, so a note on "1976" finds the year. Otherwise a whole number is a position.
    def find(key):
        i = names.index(key) if key in names else -1
        return int(parse_int(key)) if i < 0 and js_str(parse_int(key)) == key else i

    out = []
    for part in to_string(o.notes).split(";"):
        k = part.find(":")
        if k < 0:
            continue
        key, t = part[:k].strip(), part[k + 1:].strip()
        i, dots = find(key), key.find("..")
        if not t:
            continue
        # A span, unless the whole key is a label that happens to contain "..".
        if i < 0 and dots > 0:
            a, b = find(key[:dots].strip()), find(key[dots + 2:].strip())
            if a >= 0 and b >= 0:
                out.append({"i": min(a, b), "j": max(a, b), "text": t})
            continue
        if i >= 0:
            out.append({"i": int(i), "text": t})
    return out


def goal_line(o, th, x1, x2, y, at=None) -> str:
    """The dashed goal line and its label, above the line at its right end, or at (x, y, anchor, extra attributes)."""
    at = at or (x2, y - 5, "end", "")
    return (
        '<line x1="' + R(x1) + '" x2="' + R(x2) + '" y1="' + R(y) + '" y2="' + R(y) + '" stroke="' + th["fg"]
        + '" stroke-opacity=".55" stroke-width="1.25" stroke-dasharray="4 4"/>'
        + text(at[0], at[1], goal_text(o), small(th, 10, 'text-anchor="' + at[2] + '"' + at[3]))
    )


def goal_text(o) -> str:
    return (to_string(o.goalLabel) if has(o.goalLabel) else "Goal") + " " + fmt(num(o.goal, 0), o)


def stat_of(v, o, fallback=None):
    """The headline number. Gaps are left out, so "last" is the last real value and its change runs from the first."""
    k = to_string(o.stat if has(o.stat) else (fallback or "")).lower()
    v = real(v)
    if not k or k == "none" or not v:
        return None
    s = total(v)
    table = {
        "last": v[-1], "total": s, "sum": s, "average": s / len(v), "avg": s / len(v),
        "max": jmax(*v), "min": jmin(*v),
    }
    if k not in table:
        return None
    delta = None
    if k == "last" and len(v) > 1 and o.delta != "none":
        delta = v[-1] - v[0]
    return {"val": table[k], "delta": delta}


def legend(names, pal, th, x0, y0, w, key=None, kw=None):
    """A wrapping row of coloured dots and series names. Returns the SVG and the height it used.

    key(k, x, y) draws a different swatch, such as a dashed line, and kw is the room it takes before the name.
    """
    x, y, s = x0, y0, ""
    off = kw or 13
    for k, nm in enumerate(names):
        wd = off + tw(nm, 12) + 16
        if x > x0 and x + wd - 16 > x0 + w:
            x = x0
            y += 20
        s += (
            (key(k, x, y) if key else '<circle cx="' + R(x + 4) + '" cy="' + R(y + 6) + '" r="4" fill="' + pal[k % len(pal)] + '"/>')
            + text(x + off, y + 10, nm, 'fill="' + th["fg"] + '" font-family="' + SANS + '" font-size="12"')
        )
        x += wd
    return {"svg": s, "height": y - y0 + 24}


#: Line dashes, marker shapes and bar patterns, so series differ by more than colour. "auto" hands them out in this order.
DASHES = {"solid": "", "dashed": "7 5", "dotted": "1 5", "dashdot": "9 4 1 4"}
SHAPES = ["circle", "square", "triangle", "diamond"]
PATTERNS = ["solid", "stripes", "dots", "grid"]


def style_of(v, names, off):
    """Reads dash, markers or patterns. True, "" or "auto" hands out every style in turn; a list sets one per series,
    repeating like colours do. Returns a function from series index to style name, or None when the option is off."""
    if v is None or v is False or v == "none" or v == "false":
        return None
    styles = list(names) if v is True or v == "" or v == "auto" else [x if x in names else off for x in lst(v)]
    if not styles:
        return None
    return lambda k: styles[k % len(styles)]


def marker(kind, x, y, r, attrs) -> str:
    """A point marker centred on x, y. attrs carries the fill and stroke."""
    a, b = r * 1.15, r * 0.85
    if kind == "square":
        return '<rect x="' + R(x - b) + '" y="' + R(y - b) + '" width="' + R(2 * b) + '" height="' + R(2 * b) + '" rx="1"' + attrs + "/>"
    if kind == "triangle":
        return (
            '<path d="M' + R(x) + "," + R(y - a) + "L" + R(x + a) + "," + R(y + b) + "L" + R(x - a) + "," + R(y + b)
            + 'Z"' + attrs + "/>"
        )
    if kind == "diamond":
        return (
            '<path d="M' + R(x) + "," + R(y - a * 1.1) + "L" + R(x + a) + "," + R(y) + "L" + R(x) + "," + R(y + a * 1.1)
            + "L" + R(x - a) + "," + R(y) + 'Z"' + attrs + "/>"
        )
    return '<circle cx="' + R(x) + '" cy="' + R(y) + '" r="' + R(r) + '"' + attrs + "/>"


def pattern(pid, kind, c, bg) -> str:
    """A fill pattern in colour c, with stripes, dots or a grid drawn in the tile colour so they show on any colour."""
    ink = ' stroke="' + bg + '" stroke-opacity=".55" stroke-width="1.5"'
    return (
        '<pattern id="' + pid + '" width="6" height="6" patternUnits="userSpaceOnUse"'
        + ("" if kind == "dots" else ' patternTransform="rotate(45)"')
        + '><rect width="6" height="6" fill="' + c + '"/>'
        + (
            '<circle cx="3" cy="3" r="1.3" fill="' + bg + '" fill-opacity=".55"/>' if kind == "dots"
            else '<path d="M3,0V6' + ("M0,3H6" if kind == "grid" else "") + '"' + ink + "/>"
        )
        + "</pattern>"
    )


__all__ = [
    "DASHES", "INF", "NAN", "MONO", "PATTERNS", "SANS", "SHAPES", "N", "Opts", "R", "anim", "bool_", "clamp", "empty_state", "esc", "finite",
    "fill_of", "fmt", "fmtv", "gap_note", "goal_line", "goal_text", "has", "hash_id", "hit", "is_num", "jmax", "jmin", "legend", "lst", "marker", "new_id", "nice_scale", "num",
    "nums", "ok", "palette", "parse_notes", "path_of", "pattern", "r2", "real", "runs_of", "series", "small", "stat_of", "style_of", "text", "to_number",
    "to_string", "total", "trunc", "truthy", "tw",
]
