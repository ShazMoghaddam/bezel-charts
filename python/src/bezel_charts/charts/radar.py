"""A radar chart: one spoke per label, each series a shape joining its values. Ported from src/charts/radar.js."""

from __future__ import annotations

import math

from .._tile import tile
from .._util import (
    R, anim, at, axis_short, bool_, empty_state, fmt, fmtv, gap_note, has, hit, jmax, jmin, legend, lst, nice_scale, num,
    ok, palette, real, series, small, stat_of, step_scale, text, to_number, to_string, trunc, truthy, tw,
)


def radar(o, th) -> str:
    S = series(o.values)
    names = lst(o.series)
    labels = lst(o.labels)
    pal = palette(o, th)
    k = len(S)
    n = int(jmax(0, *[len(s) for s in S]))
    flat = [x for s in S for x in s]
    all_ = real(flat)
    h = num(o.height, 260)
    multi = k > 1 or len(names) > 0

    def name_of(j):
        return names[j] if j < len(names) and names[j] else "Series " + str(j + 1)

    def label_of(i):
        return labels[i] if i < len(labels) and labels[i] else "#" + str(i + 1)

    def tip_of(i):
        if not multi:
            return label_of(i) + ": " + fmtv(S[0][i], o)
        return label_of(i) + "".join("\n" + name_of(j) + ": " + fmtv(s[i], o) for j, s in enumerate(S) if i < len(s))

    v0 = S[0] if S else []
    best = -1
    for i, x in enumerate(v0):
        if ok(x) and (best < 0 or x > v0[best]):
            best = i

    def draw(x0, y0, w, h):
        if not all_:
            return empty_state(th, x0, y0, w, h)
        s = ""
        top = y0
        bg = to_string(o.background if truthy(o.background) else th["tile"])
        if multi:
            lg = legend([name_of(j) for j in range(k)], pal, th, x0, top, w)
            s += lg["svg"]
            top += lg["height"]
        # The scale: 0 (or the lowest value) in the middle, up to the highest value or max, in round steps.
        lo = jmin(0, *all_)
        mx = to_number(o.max) if has(o.max) else math.nan
        hi = mx if has(o.max) and mx > lo else jmax(*all_)
        if hi <= lo:
            hi = lo + 1
        sc = (step_scale(lo, hi, o.step) if has(o.step) else None) or nice_scale(lo, hi, 4)
        lo, hi = sc.lo, sc.hi
        sh = axis_short(sc.ticks)
        # Room around the chart for the spoke labels, which sit just outside it.
        lab_max = jmax(*[tw(trunc(lb, 18), 11) for lb in labels]) if labels else 0
        ph = h - (top - y0)
        Rr = jmax(20, jmin(ph / 2 - 18, w / 2 - jmin(lab_max, w * 0.25) - 14))
        cx = x0 + w / 2
        cy = top + ph / 2

        def ang(i):
            return -math.pi / 2 + i * 2 * math.pi / n

        def pt(i, v):
            rr = (jmin(hi, jmax(lo, v)) - lo) / (hi - lo) * Rr
            a = ang(i)
            return (cx + rr * math.cos(a), cy + rr * math.sin(a))

        # Rings: a polygon through every spoke, or a circle when there are fewer than three spokes.
        for t in sc.ticks:
            if t <= lo:
                continue
            dash = "" if t == hi else ' stroke-dasharray="2 4"'
            if n < 3:
                s += (
                    '<circle cx="' + R(cx) + '" cy="' + R(cy) + '" r="' + R((t - lo) / (hi - lo) * Rr) + '" fill="none" stroke="'
                    + th["grid"] + '"' + dash + "/>"
                )
            else:
                d = ""
                for i in range(n):
                    p = pt(i, t)
                    d += ("L" if i else "M") + R(p[0]) + "," + R(p[1])
                s += '<path d="' + d + 'Z" fill="none" stroke="' + th["grid"] + '"' + dash + "/>"
        for i in range(n):
            e = pt(i, hi)
            a = ang(i)
            c = math.cos(a)
            sn = math.sin(a)
            s += '<line x1="' + R(cx) + '" y1="' + R(cy) + '" x2="' + R(e[0]) + '" y2="' + R(e[1]) + '" stroke="' + th["grid"] + '"/>'
            anchor = "start" if c > 0.3 else "end" if c < -0.3 else "middle"
            dy = 12 if sn > 0.3 else -3 if sn < -0.3 else 4
            s += text(cx + (Rr + 8) * c, cy + (Rr + 8) * sn + dy, trunc(label_of(i), 18), small(th, 11, 'text-anchor="' + anchor + '"', th["fg"]))
        # The ring numbers go up the top spoke, just to its right and inside each ring, clear of the spoke's label. They're
        # drawn last, outlined in the tile colour, so they stay readable over the shapes.
        ring_text = ""
        for t in sc.ticks:
            if t <= lo:
                continue
            ring_text += text(
                cx + 6, cy - (t - lo) / (hi - lo) * Rr + 10, fmt(t, o, sh),
                small(th, 9, 'stroke="' + bg + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"'),
            )
        for j, ser in enumerate(S):
            col = pal[j % len(pal)]
            P = [pt(i, x) for i, x in enumerate(ser) if ok(x)]
            if len(P) > 1:
                s += (
                    '<path d="' + "".join(("L" if m else "M") + R(p[0]) + "," + R(p[1]) for m, p in enumerate(P)) + 'Z" fill="' + col
                    + '" fill-opacity="' + (".16" if multi else ".24") + '" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"'
                    + anim(o, "bzc-a", j * 0.1) + "/>"
                )
            for p in P:
                s += (
                    '<circle cx="' + R(p[0]) + '" cy="' + R(p[1]) + '" r="3" fill="' + col + '" stroke="' + bg + '" stroke-width="1.5"'
                    + anim(o, "bzc-a", j * 0.1) + "/>"
                )
            if bool_(o.showValues):
                for i, x in enumerate(ser):
                    if ok(x):
                        p = pt(i, x)
                        s += text(p[0], p[1] - 7, fmt(x, o, True), small(th, 9, 'text-anchor="middle"', th["fg"]))
        s += ring_text
        for i in range(n):
            tp = pt(i, hi)
            s += hit(tp[0] - 22, tp[1] - 22, 44, 44, tip_of(i), i, at(S, i))
        return s

    summary = "no data" if not n else (
        (str(k) + " series across " if multi else "") + str(n) + " spokes"
        + (", highest " + label_of(best) + " " + fmt(v0[best], o) if not multi and best >= 0 else "") + gap_note(flat)
    )
    return tile(o, th, h, draw, {"stat": stat_of(v0, o, ""), "summary": summary})
