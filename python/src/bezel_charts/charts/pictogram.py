"""A pictogram: rows of icons, each standing for an amount. Ported from src/charts/pictogram.js."""

from __future__ import annotations

import math
import warnings

from .._js import js_str
from .._tile import dims, tile
from .._util import (
    MONO, SANS, R, anim, bool_, empty_state, esc, fmt, fmtv, gap_note, has, hit, jmax, jmin, lst, new_id, num, nums, ok,
    palette, r2, real, small, stat_of, text, to_string, trunc, tw,
)

# Built-in icons, each drawn solid in a 24 by 24 box.
ICONS = {
    "circle": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z",
    "square": "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
    "star": "M12 2l2.94 6.26 6.86.84-5.06 4.7 1.32 6.8L12 17.27l-6.06 3.33 1.32-6.8L2.2 9.1l6.86-.84Z",
    "heart": "M12 21L3.6 12.6A5.5 5.5 0 0 1 12 5.6A5.5 5.5 0 0 1 20.4 12.6Z",
    "person": "M12 2.5a4 4 0 1 1 0 8a4 4 0 1 1 0-8ZM4 21.5c0-4.4 3.6-8 8-8s8 3.6 8 8Z",
    "tick": "M3.5 12.5l2.8-2.8 3.7 3.7 7.7-7.7 2.8 2.8L10 19Z",
}

# The most icons a row should need. Past that the chart still draws, but a warning suggests a bigger per.
MAX_ICONS = 20


def _nice_ten(x):
    m = 10 ** math.floor(math.log10(x))
    e = x / m
    return (1 if e <= 1 else 2 if e <= 2 else 5 if e <= 5 else 10) * m


def pictogram(o, th) -> str:
    v = nums(o.values)
    labels = lst(o.labels)
    pal = palette(o, th)
    n = len(v)
    per = num(o.per, 1)
    if not (per > 0):
        warnings.warn(f'bezel-charts: per="{to_string(o.per)}" is not a positive number, so each icon stands for 1.', stacklevel=3)
        per = 1
    icons = lst(o.icon)
    path = to_string(o.iconPath) if has(o.iconPath) else ""

    def icon_of(i):
        return path or (ICONS.get(icons[i % len(icons)]) if icons else ICONS["circle"]) or ICONS["circle"]

    counts = [jmax(0, x) / per if ok(x) else 0 for x in v]
    most = math.ceil(jmax(0, *counts) - 1e-9)
    if most > MAX_ICONS:
        warnings.warn(
            f'bezel-charts: the longest row needs {most} icons. A bigger per, such as per="{js_str(_nice_ten(per * most / 10))}", '
            "keeps rows easy to count.",
            stacklevel=3,
        )

    def label_of(i):
        return labels[i] if i < len(labels) and labels[i] else "#" + str(i + 1)

    # Icons are as big as fits the widest row, up to 22px, with a quarter of their size between them.
    w0 = dims(o)["w"]
    show_v = bool_(o.showValues)
    lab_w = jmin(w0 * 0.4, jmax(*[tw(lb, 12) for lb in labels]) + 12) if labels else 0
    val_w = jmax(0, *[tw(fmt(x, o), 11, True) for x in v]) + 10 if show_v else 0
    size = jmin(22, jmax(6, (w0 - lab_w - val_w) / jmax(1, most * 1.25 - 0.25)))
    pitch = size * 1.25
    row_h = jmax(size, 16) + 10
    key_h = 26
    h = n * row_h - 10 + key_h if n else 60

    def draw(x0, y0, w, h):
        if not real(v):
            return empty_state(th, x0, y0, w, h)
        s = ""
        ix = x0 + lab_w
        k = size / 24

        def icon(x, y, d, fill, extra=""):
            return (
                '<path transform="translate(' + R(x) + " " + R(y) + ") scale(" + js_str(r2(k * 1000) / 1000) + ')" d="' + esc(d)
                + '" fill="' + fill + '"' + extra + "/>"
            )

        for i, x in enumerate(v):
            ry = y0 + i * row_h
            cy = ry + jmax(size, 16) / 2
            iy = cy - size / 2
            c = pal[i % len(pal)]
            d = icon_of(i)
            if labels:
                s += text(x0, cy + 4, trunc(label_of(i), math.floor(lab_w / 6.7)), 'fill="' + th["fg"] + '" font-family="' + SANS + '" font-size="12"')
            if not ok(x):
                s += text(ix, cy + 4, "No data", small(th, 11))
            else:
                whole = math.floor(counts[i] + 1e-9)
                part = counts[i] - whole
                if part < 1e-9:
                    part = 0
                for j in range(whole):
                    s += icon(ix + j * pitch, iy, d, c, anim(o, "bzc-a", jmin(0.8, (i * 4 + j) * 0.03)))
                if part:
                    # The rest of the last icon shows faintly, so a half reads as half of something.
                    px = ix + whole * pitch
                    cid = new_id("c")
                    s += (
                        icon(px, iy, d, th["grid"], ' fill-opacity=".9"')
                        + '<clipPath id="' + cid + '"><rect x="' + R(px) + '" y="' + R(iy - 1) + '" width="' + R(size * part)
                        + '" height="' + R(size + 2) + '"/></clipPath>'
                        + '<g clip-path="url(#' + cid + ')">' + icon(px, iy, d, c, anim(o, "bzc-a", jmin(0.8, (i * 4 + whole) * 0.03))) + "</g>"
                    )
                if show_v:
                    s += text(x0 + w, cy + 4, fmt(x, o), 'text-anchor="end" fill="' + th["fg"] + '" font-family="' + MONO + '" font-size="11" font-weight="600"')
            s += hit(x0, ry - 5, w, row_h, label_of(i) + ": " + fmtv(x, o), i, x)
        # The key is the chart's scale, so it stays with hide-values.
        ky = y0 + n * row_h
        kd = path or (ICONS.get(icons[0]) if icons else None) or ICONS["circle"]
        ks = 14
        s += (
            '<path transform="translate(' + R(x0) + " " + R(ky) + ") scale(" + js_str(r2(ks / 24 * 1000) / 1000) + ')" d="' + esc(kd)
            + '" fill="' + th["muted"] + '"/>'
            + text(x0 + ks + 6, ky + 11, "= " + fmt(per, o) + (" " + to_string(o.keyLabel) if has(o.keyLabel) else ""), small(th, 11, "", th["fg"]))
        )
        return s

    best = -1
    for i, x in enumerate(v):
        if ok(x) and (best < 0 or x > v[best]):
            best = i
    highest = "none" if best < 0 else label_of(best) + " " + fmt(v[best], o)
    summary = "no data" if not n else (
        str(n) + (" row" if n == 1 else " rows") + ", each icon " + fmt(per, o)
        + (" " + to_string(o.keyLabel) if has(o.keyLabel) else "") + ", highest " + highest + gap_note(v)
    )
    return tile(o, th, h, draw, {"stat": stat_of(v, o, ""), "summary": summary})
