"""Matrix (grid heatmap): rows by columns of cells shaded by value. Ported from src/charts/matrix.js."""

from __future__ import annotations

import math

from .._ink import ink_on
from .._js import jmax, jmin, js_round, to_string
from .._tile import dims, tile
from .._util import (
    MONO, N, R, anim, bool_, clamp, empty_state, esc, fmt, fmtv, has, legend, lst, num, ok, palette, r2, real, ref,
    series, small, stat_of, text, trunc, tw,
)

#: How far column names lean when they don't fit side by side, and the longest name they show before shortening it.
ANGLE = 40
MAX_CHARS = 24
_RAD = ANGLE * math.pi / 180


class _Grid:
    """The cells as one list, row by row. A short row is padded with missing cells."""

    def __init__(self, o):
        S = series(o.values)
        self.C = int(jmax(0, *[len(s) for s in S]))
        self.R = len(S)
        self.flat = [s[c] if c < len(s) else math.nan for s in S for c in range(self.C)]
        self.cols, self.rows = lst(o.labels), lst(o.rows)

    def name(self, i) -> str:
        """"North · Mar": a cell's row and column names, or its position when they aren't given."""
        r, c = i // self.C, i % self.C
        rn = self.rows[r] if r < len(self.rows) and self.rows[r] else "#" + str(r + 1)
        cn = self.cols[c] if c < len(self.cols) and self.cols[c] else "#" + str(c + 1)
        return rn + " · " + cn


def _missing_note(n) -> str:
    return ", " + str(n) + " missing" if n else ""


def _shade(t) -> float:
    return 0.12 + 0.88 * clamp(t, 0, 1)


class _Levels:
    """Values are a level's position: 0 is the first level, each level in its own colour."""

    def __init__(self, levels, g, pal):
        self.levels, self.pal = levels, pal
        self.any = any(self.is_level(v) for v in g.flat)

    def is_level(self, v) -> bool:
        return ok(v) and v % 1 == 0 and 0 <= v < len(self.levels)

    def at(self, v):
        return {"c": self.pal[int(v) % len(self.pal)], "op": 1} if self.is_level(v) else None

    def say(self, v, o) -> str:
        return self.levels[int(v)] if self.is_level(v) else "No data"

    def summary(self, o, g) -> str:
        counts = ", ".join(lv + " " + str(sum(1 for v in g.flat if v == k)) for k, lv in enumerate(self.levels))
        return str(g.R) + " rows by " + str(g.C) + " columns: " + counts + _missing_note(sum(1 for v in g.flat if not self.is_level(v)))


class _Scale:
    """One colour from faint to strong, or a colour each side of 0 when the range crosses it."""

    levels = None

    def __init__(self, o, g, pal, th):
        self.pal, self.th = pal, th
        self.vals = real(g.flat)
        self.any = len(self.vals) > 0
        if not self.any:
            return
        lo = num(o.min, 0) if has(o.min) else jmin(*self.vals)
        hi = num(o.max, 0) if has(o.max) else jmax(*self.vals)
        if lo > hi:
            lo, hi = hi, lo
        self.lo, self.hi = lo, hi
        self.both = lo < 0 and hi > 0
        self.m = jmax(-lo, hi)

    def _neg(self):
        return self.pal[1 % len(self.pal)]

    def at(self, v):
        if not ok(v):
            return None
        if self.both:
            return {"c": self._neg() if v < 0 else self.pal[0], "op": _shade(abs(v) / self.m)}
        return {"c": self.pal[0], "op": _shade((v - self.lo) / (self.hi - self.lo)) if self.hi > self.lo else 1}

    def say(self, v, o) -> str:
        return fmtv(v, o)

    def swatch(self, t):
        """A swatch along the legend, at t from 0 (lowest) to 1 (highest)."""
        if not self.both:
            return {"c": self.pal[0], "op": _shade(t)}
        x = t * 2 - 1
        if x:
            return {"c": self._neg() if x < 0 else self.pal[0], "op": _shade(abs(x))}
        return {"c": self.th["grid"], "op": 0.7}

    def summary(self, o, g) -> str:
        vs = [v if ok(v) else math.nan for v in g.flat]
        mn, mx = jmin(*self.vals), jmax(*self.vals)
        lo = next(i for i, v in enumerate(vs) if v == mn)
        hi = next(i for i, v in enumerate(vs) if v == mx)
        return (
            str(g.R) + " rows by " + str(g.C) + " columns, from " + fmt(vs[lo], o) + " (" + g.name(lo) + ") to "
            + fmt(vs[hi], o) + " (" + g.name(hi) + ")" + _missing_note(len(g.flat) - len(self.vals))
        )


def _layout(o, g, sc, pal, th, W) -> dict:
    """Cells fill the width; they're as tall as they are wide, from 16 to 40px, unless height is set."""
    row_w = 0
    for r, lb in enumerate(g.rows):
        if r < g.R:
            row_w = jmax(row_w, tw(lb, 10, True))
    left = jmin(math.ceil(row_w) + 10, js_round(W * 0.3)) if row_w else 0
    slot0 = (W - left) / g.C
    lab_max, tail = 0, 0
    for c, lb in enumerate(g.cols):
        if c < g.C:
            lab_max = jmax(lab_max, tw(lb, 10, True))
    angled = lab_max > 0 and lab_max + 6 > slot0
    if angled:
        for c, lb in enumerate(g.cols):
            if c < g.C:
                tail = jmax(tail, math.cos(_RAD) * tw(trunc(lb, MAX_CHARS), 10, True) + 4 - (g.C - c - 0.5) * slot0)
        tail = jmin(tail, W * 0.25)
    px = (W - left - tail) / g.C
    top = 0 if not lab_max else math.ceil(math.sin(_RAD) * jmin(lab_max, tw("x" * MAX_CHARS, 10, True))) + 12 if angled else 18
    key_h = legend(sc.levels, pal, th, 0, 0, W, None, 15)["height"] if sc.levels else 22
    py = jmax(4, (num(o.height, 0) - top - key_h - 8) / g.R) if has(o.height) else clamp(px, 16, 40)
    return {
        "left": left, "px": px, "py": py, "top": top, "angled": angled, "h": top + g.R * py + 8 + key_h,
        "row_chars": int(jmax(1, math.floor((left - 10) / 6))),
        "c_every": int(jmax(1, math.ceil(11 / px))) if angled else 1, "r_every": int(jmax(1, math.ceil(12 / py))),
    }


def _square(pal):
    def key(k, x, y):
        return '<rect x="' + R(x) + '" y="' + R(y + 1) + '" width="10" height="10" rx="2.5" fill="' + pal[k % len(pal)] + '"/>'
    return key


def _key(o, g, sc, pal, th, x0, y, w) -> str:
    """The legend: named swatches for levels, or low to high for a scale, with how many cells are missing."""
    if sc.levels:
        return legend(sc.levels, pal, th, x0, y, w, _square(pal), 15)["svg"]
    miss = len(g.flat) - len(real(g.flat))
    s = text(x0, y + 8, str(miss) + " missing", small(th, 10)) if miss else ""
    lo_t = fmt(-sc.m if sc.both else sc.lo, o, True)
    hi_t = fmt(sc.m if sc.both else sc.hi, o, True)
    lc = 10
    hx = x0 + w - tw(hi_t, 9, True)
    lx = hx - 6 - 5 * (lc + 3)
    s += text(lx - 6, y + 8, lo_t, small(th, 9, 'text-anchor="end"'))
    for j in range(5):
        k = sc.swatch(j / 4)
        s += (
            '<rect x="' + R(lx + j * (lc + 3)) + '" y="' + R(y) + '" width="' + N(lc) + '" height="' + N(lc) + '" rx="2.5" fill="'
            + k["c"] + '"' + (' fill-opacity="' + R(k["op"]) + '"' if k["op"] < 1 else "") + "/>"
        )
    return s + text(hx, y + 8, hi_t, small(th, 9))


def matrix(o, th) -> str:
    g = _Grid(o)
    pal = palette(o, th)
    levels = lst(o.levels)
    sc = _Levels(levels, g, pal) if levels else _Scale(o, g, pal, th)
    if not g.R or not g.C or not sc.any:
        return tile(o, th, 120, lambda x0, y0, w, h: empty_state(th, x0, y0, w, h), {"summary": "no data"})
    lay = _layout(o, g, sc, pal, th, dims(o)["w"])
    st = stat_of(g.flat, o, "")

    def draw(x0, y0, w, h):
        s = ""
        gx, gy, px, py = x0 + lay["left"], y0 + lay["top"], lay["px"], lay["py"]
        for c, lb in enumerate(g.cols):
            if not lb or c >= g.C or c % lay["c_every"]:
                continue
            cx = gx + (c + 0.5) * px
            if lay["angled"]:
                s += text(cx, gy - 6, trunc(lb, MAX_CHARS), small(th, 10, 'transform="rotate(-' + N(ANGLE) + " " + R(cx) + " " + R(gy - 6) + ')"'))
            else:
                s += text(cx, y0 + 11, lb, small(th, 10, 'text-anchor="middle"'))
        for r, lb in enumerate(g.rows):
            if lb and r < g.R and r % lay["r_every"] == 0:
                s += text(gx - 8, gy + (r + 0.5) * py + 3.5, trunc(lb, lay["row_chars"]), small(th, 10, 'text-anchor="end"'))
        gap = 1 if jmin(px, py) < 10 else 2
        cw, ch = px - gap, py - gap
        rx = R(jmin(4, cw * 0.2, ch * 0.2))
        show_v = bool_(o.showValues) and not sc.levels and ch >= 14
        for r in range(g.R):
            for c in range(g.C):
                i = r * g.C + c
                v = g.flat[i]
                k = sc.at(v)
                x, y = gx + c * px + gap / 2, gy + r * py + gap / 2
                # A missing cell is an empty outline, so it can't be mistaken for a low value.
                look = (
                    '" fill="' + k["c"] + '"' + (' fill-opacity="' + R(k["op"]) + '"' if k["op"] < 1 else "") if k
                    else '" fill="none" stroke="' + th["muted"] + '" stroke-opacity=".6" stroke-width="1" stroke-dasharray="2 2"'
                )
                s += (
                    '<rect x="' + R(x) + '" y="' + R(y) + '" width="' + R(cw) + '" height="' + R(ch) + '" rx="' + rx + look
                    + anim(o, "bzc-a", jmin(0.6, (r + c) * 0.02)) + ' data-tip="' + esc(g.name(i) + ": " + sc.say(v, o)) + '"' + ref(c, v, r) + "/>"
                )
                if show_v and k:
                    t = fmt(v, o, True)
                    if tw(t, 10, True) <= cw - 4:
                        s += text(x + cw / 2, y + ch / 2 + 3.5, t,
                                  'text-anchor="middle" fill="' + ink_on(k["c"], k["op"], th) + '" font-family="' + MONO + '" font-size="10"' + anim(o, "bzc-a", jmin(0.6, (r + c) * 0.02)))
        return s + _key(o, g, sc, pal, th, x0, gy + g.R * py + 8, w)

    return tile(o, th, lay["h"], draw, {"stat": st, "summary": sc.summary(o, g)})
