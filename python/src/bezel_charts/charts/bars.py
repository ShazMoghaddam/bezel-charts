"""Bars, vertical or horizontal, single, grouped or stacked. Ported from src/charts/bars.js."""

from __future__ import annotations

import math

from .._notes import note_layout, note_marks
from .._tile import dims, tile
from .._util import (
    at, axis_short, nice_scale, step_scale, MONO, PATTERNS, SANS, N, R, anim, bool_, empty_state, fmt, fmtv, gap_note, goal_line, ok, real, goal_text, has, hit, jmax, jmin, legend, lst, new_id, parse_notes,
    num, palette, pattern, series, small, stat_of, style_of, text, to_number, to_string, trunc, truthy, tw,
)

# How far angled labels lean, and the longest label they show before shortening it.
ANGLE = 40
ANGLE_MAX_CHARS = 24


def bars(o, th) -> str:
    S = series(o.values)
    names = lst(o.series)
    labels = lst(o.labels)
    pal = palette(o, th)
    k = len(S)
    n = int(jmax(0, *[len(s) for s in S]))
    grouped = k > 1
    horiz = bool_(o.horizontal)
    stacked = grouped and bool_(o.stacked)
    many = not grouped and len([c for c in lst(o.color) if c]) > 1
    v0 = S[0] if S else []
    flat = [x for s in S for x in s]
    all_ = real(flat)

    # A stack's height is its parts added up, positive parts upwards and negative parts downwards.
    def sum_of(i, sign):
        t = 0
        for s in S:
            if i < len(s) and s[i] * sign > 0:
                t = t + s[i]
        return t

    ups = [sum_of(i, 1) for i in range(n)] if stacked else []
    downs = [sum_of(i, -1) for i in range(n)] if stacked else []
    # A stack with a missing part has no known total.
    def whole(i):
        return all(i >= len(s) or ok(s[i]) for s in S)

    totals = [ups[i] + downs[i] if whole(i) else math.nan for i in range(n)] if stacked else []
    scale = ups + downs if stacked else all_
    top = jmax(*scale) if scale else 0
    # Horizontal bars with a value below 0 get a scale through 0, with a zero line the bars grow left and right from.
    neg = horiz and len(scale) > 0 and jmin(*scale) < 0

    def name_of(j):
        return names[j] if j < len(names) and names[j] else "Series " + str(j + 1)

    # Patterns tell grouped and stacked series apart without relying on colour alone.
    pat_of = style_of(o.patterns, PATTERNS, "solid") if grouped else None
    defs = ""
    fills = {}
    bg = to_string(o.background if truthy(o.background) else th["tile"])
    for p in range(k if pat_of else 0):
        if pat_of(p) == "solid":
            continue
        pid = new_id("g")
        defs += pattern(pid, pat_of(p), pal[p % len(pal)], bg)
        fills[p] = "url(#" + pid + ")"

    def colour_of(j, i=0):
        return fills.get(j) or pal[j % len(pal)] if grouped else pal[i % len(pal)] if many else pal[0]

    def key(j, x, y):
        return '<rect x="' + R(x) + '" y="' + R(y + 1) + '" width="10" height="10" rx="2" fill="' + colour_of(j) + '"/>'

    lkey, lkw = (key, 15) if pat_of else (None, None)

    def opac(val):
        return 1 if grouped or many or o.highlight == "none" or val == top else 0.5

    # Sideways bars grow out from 0: rightwards for positive values, leftwards for negative ones. The origin goes inline so
    # the shared animation CSS, and every other chart's SVG, stays the same.
    def grow_x(val, delay):
        if not o.animate or not val < 0:
            return anim(o, "bzc-gx", delay)
        return ' class="bzc-gx" style="transform-origin:100% 50%' + (";animation-delay:" + R(delay) + "s" if truthy(delay) else "") + '"'

    def label_of(i):
        return labels[i] if i < len(labels) and labels[i] else "#" + str(i + 1)

    def tip_of(i):
        if not grouped:
            return label_of(i) + ": " + fmtv(v0[i], o)
        return label_of(i) + "".join(
            "\n" + name_of(j) + ": " + fmtv(s[i], o) if i < len(s) else "" for j, s in enumerate(S)
        ) + ("\nTotal: " + fmtv(totals[i], o) if stacked else "")

    # Horizontal rows need their height up front, and so does a legend that may wrap.
    d0 = dims(o)
    legend_h = legend([name_of(j) for j in range(k)], pal, th, 0, 0, d0["w"], lkey, lkw)["height"] if grouped or names else 0
    rows = 1 if stacked else k
    thin = grouped and not stacked
    sub_h = 10 if thin else 14
    sub_gap = 3
    row_h = rows * sub_h + (rows - 1) * sub_gap + (14 if thin else 16) if horiz else 0
    # Horizontal bars put the goal's label in a strip above the first row.
    goal_h = 16 if horiz and n and has(o.goal) and (to_number(o.goal) > 0 or neg) else 0

    h = legend_h + goal_h + jmax(1, n) * row_h - 6 if horiz else num(o.height, 140) + legend_h
    best_val = jmax(*(real(v0) if real(v0) else [0]))
    best = v0.index(best_val) if best_val in v0 else -1

    def draw(x0, y0, w, h):
        if not all_:
            return empty_state(th, x0, y0, w, h)
        s = "<defs>" + defs + "</defs>" if defs else ""
        top0 = y0
        if legend_h:
            s += legend([name_of(j) for j in range(k)], pal, th, x0, y0, w, lkey, lkw)["svg"]
            top0 += legend_h
        top0 += goal_h
        lo = jmin(0, jmin(*scale))
        hi = jmax(0, top)
        if has(o.goal):
            lo = jmin(lo, to_number(o.goal))
            hi = jmax(hi, to_number(o.goal))
        if hi == lo:
            hi = lo + 1

        # A horizontal stack: a track, then each positive part laid end to end with a hairline gap.
        def stack_row(i, bx, by, bw, span):
            out = (
                '<rect x="' + R(bx) + '" y="' + R(by) + '" width="' + R(bw) + '" height="' + N(sub_h) + '" rx="'
                + N(sub_h / 2) + '" fill="' + th["grid"] + '" fill-opacity=".6"/>'
            )
            at = 0
            for j, ser in enumerate(S):
                val = ser[i] if i < len(ser) else 0
                length = jmax(0, val) / span * bw
                if not length > 0:
                    continue
                gap_l = 1.5 if at > 0 else 0
                out += (
                    '<rect x="' + R(bx + at + gap_l) + '" y="' + R(by) + '" width="' + R(jmax(2, length - gap_l))
                    + '" height="' + N(sub_h) + '" rx="' + R(jmin(3, length / 2)) + '" fill="' + colour_of(j, i)
                    + '"' + anim(o, "bzc-gx", i * 0.06 + j * 0.03) + "/>"
                )
                at += length
            return out

        # A horizontal stack on a scale through 0: positive parts laid end to end rightwards from the zero line, negative
        # parts leftwards, each with a hairline gap on the side nearest 0.
        def stack_row_neg(i, bx, by, bw, span, zx):
            out = (
                '<rect x="' + R(bx) + '" y="' + R(by) + '" width="' + R(bw) + '" height="' + N(sub_h) + '" rx="'
                + N(sub_h / 2) + '" fill="' + th["grid"] + '" fill-opacity=".6"/>'
            )
            right = 0
            left = 0
            for j, ser in enumerate(S):
                val = ser[i] if i < len(ser) else 0
                length = abs(val) / span * bw
                if not length > 0:
                    continue
                done = left if val < 0 else right
                gap_l = 1.5 if done > 0 else 0
                x = zx - done - length if val < 0 else zx + done + gap_l
                out += (
                    '<rect x="' + R(x) + '" y="' + R(by) + '" width="' + R(jmax(2, length - gap_l))
                    + '" height="' + N(sub_h) + '" rx="' + R(jmin(3, length / 2)) + '" fill="' + colour_of(j, i)
                    + '"' + grow_x(val, i * 0.06 + j * 0.03) + "/>"
                )
                if val < 0:
                    left += length
                else:
                    right += length
            return out

        if horiz:
            lab_w = jmin(w * 0.4, jmax(*[tw(lb, 12) for lb in labels]) + 10) if labels else 0
            vals = [[fmt(x, o) for x in totals]] if stacked else [[fmt(x, o) for x in ser] for ser in S]
            # With hide-values the numbers beside the bars go, and the bars take their room.
            val_w = 4 if o.hideValues else jmax(*[tw(t, 10 if thin else 11, True) for row in vals for t in row]) + 10
            bx = x0 + lab_w
            bw = w - lab_w - val_w
            span = jmax(hi, 0)
            span = span if truthy(span) else 1
            zx = bx
            # With a negative value the scale runs from the lowest value (or goal) to the highest, and zx is where 0 falls.
            if neg:
                span = hi - lo
                zx = bx + (0 - lo) / span * bw
            for i in range(n):
                ry = top0 + i * row_h
                if i < len(labels):
                    s += text(
                        x0, ry + (row_h - 6) / 2 + 4, trunc(labels[i], math.floor(lab_w / 6.7)),
                        'fill="' + th["fg"] + '" font-family="' + SANS + '" font-size="12"',
                    )
                if stacked:
                    s += stack_row_neg(i, bx, ry + 5, bw, span, zx) if neg else stack_row(i, bx, ry + 5, bw, span)
                    s += "" if o.hideValues else text(
                        x0 + w, ry + 5 + sub_h / 2 + 3.8, vals[0][i],
                        'text-anchor="end" fill="' + th["fg"] + '" font-family="' + MONO
                        + '" font-size="11" font-weight="600"',
                    )
                for j, ser in enumerate(S):
                    if stacked or i >= len(ser):
                        continue
                    val = ser[i]
                    by = ry + (2 if grouped else 5) + j * (sub_h + sub_gap)
                    length = jmax(0, val) / span * bw
                    if not grouped:
                        s += (
                            '<rect x="' + R(bx) + '" y="' + R(by) + '" width="' + R(bw) + '" height="' + N(sub_h)
                            + '" rx="' + N(sub_h / 2) + '" fill="' + th["grid"] + '" fill-opacity=".6"/>'
                        )
                    if neg:
                        # On a scale through 0 every bar is drawn to its true length, so short bars don't overstate their values.
                        length = abs(val) / span * bw
                        if length > 0:
                            s += (
                                '<rect x="' + R(zx - length if val < 0 else zx) + '" y="' + R(by) + '" width="' + R(length)
                                + '" height="' + N(sub_h) + '" rx="' + R(jmin(sub_h / 2, length / 2)) + '" fill="'
                                + colour_of(j, i) + '" fill-opacity="' + N(opac(val)) + '"' + grow_x(val, i * 0.06 + j * 0.03) + "/>"
                            )
                    elif length > 0:
                        s += (
                            '<rect x="' + R(bx) + '" y="' + R(by) + '" width="' + R(jmax(sub_h, length)) + '" height="'
                            + N(sub_h) + '" rx="' + N(sub_h / 2) + '" fill="' + colour_of(j, i) + '" fill-opacity="'
                            + N(opac(val)) + '"' + anim(o, "bzc-gx", i * 0.06 + j * 0.03) + "/>"
                        )
                    s += "" if o.hideValues else text(
                        x0 + w, by + sub_h / 2 + 3.8, vals[j][i],
                        'text-anchor="end" fill="' + th["fg"] + '" font-family="' + MONO + '" font-size="'
                        + N(10 if grouped else 11) + '" font-weight="600"',
                    )
                s += hit(x0, ry, w, row_h - 6, tip_of(i), i, at(S, i))
            if neg:
                s += (
                    '<line x1="' + R(zx) + '" x2="' + R(zx) + '" y1="' + R(top0) + '" y2="' + R(y0 + h) + '" stroke="'
                    + th["muted"] + '" stroke-opacity=".7"/>'
                )
            if goal_h:
                # The label sits above the first row, centred on the line but kept inside the bar area.
                gx = bx + (to_number(o.goal) - lo) / span * bw if neg else bx + to_number(o.goal) / span * bw
                glab = goal_text(o)
                gw = tw(glab, 10, True)
                glx = jmax(bx + gw / 2, jmin(bx + bw - gw / 2, gx))
                s += text(glx, top0 - goal_h + 10, glab, small(th, 10, 'text-anchor="middle"'))
                s += (
                    '<line x1="' + R(gx) + '" x2="' + R(gx) + '" y1="' + R(top0 - 2) + '" y2="' + R(y0 + h + 2)
                    + '" stroke="' + th["fg"] + '" stroke-opacity=".55" stroke-dasharray="3 3"/>'
                )
            return s

        # The value axis runs from one round number to another, so its top line sits at or above the tallest bar.
        ticks = None
        tick_text = []
        axis_w = 0
        if bool_(o.axis) or has(o.step):
            sc = (step_scale(lo, hi, o.step) if has(o.step) else None) or nice_scale(lo, hi, 4)
            lo = sc.lo
            hi = sc.hi
            ticks = sc.ticks
            sh = axis_short(ticks)
            tick_text = [fmt(t, o, sh) for t in ticks]
            axis_w = jmax(*[tw(t, 10, True) for t in tick_text]) + 10
            x0 = x0 + axis_w
            w = w - axis_w

        # Labels that won't fit side by side either take turns (the default) or lean over so every one shows.
        lab_max = jmax(*[tw(lb, 10, True) for lb in labels]) if labels else 0
        every = int(jmax(1, math.ceil(n * (lab_max + 8) / w))) if labels else 1
        angled = bool_(o.angleLabels) and every > 1
        rad = ANGLE * math.pi / 180

        def lab_text(lb):
            return trunc(lb, ANGLE_MAX_CHARS) if angled else lb

        if angled:
            # Room on the left for the first labels, which lean past the start of the chart.
            slot0 = w / n
            lead = 0
            for c, lb in enumerate(labels):
                lead = jmax(lead, math.cos(rad) * tw(lab_text(lb), 10, True) + 4 - (c + 0.5) * slot0)
            # The axis numbers sit above the labels, so its strip is room the leaning labels can use too.
            lead = jmin(jmax(0, lead - axis_w), w * 0.25)
            x0 = x0 + lead
            w = w - lead
            every = 1
        neg_lab = 14 if bool_(o.showValues) and lo < 0 else 0
        lab_drop = (
            math.ceil(math.sin(rad) * jmin(lab_max, tw("x" * ANGLE_MAX_CHARS, 10, True))) + 18 if angled else 20
        )
        # Notes take a strip above the bars, one row per line of labels, so no label sits on a bar.
        slot_w = w / n
        nl = note_layout(
            parse_notes(o, labels), n, lambda i: {"c": x0 + slot_w * (i + 0.5), "l": x0 + slot_w * i, "r": x0 + slot_w * (i + 1)}, x0, w
        )
        bottom = (lab_drop if labels else 2) + neg_lab
        top_pad = (16 if bool_(o.showValues) else 4) + (nl["height"] + 4 if nl["rows"] else 0)
        ph = h - (top0 - y0) - bottom - top_pad
        py = top0 + top_pad

        def Y(x):
            return py + ph - (x - lo) / (hi - lo) * ph

        slot = w / n
        group_w = jmin(slot * (0.78 if thin else 0.62), k * 30 if thin else 56)
        gap = jmin(3, group_w / k * 0.15) if thin else 0
        bwid = group_w if stacked else (group_w - gap * (k - 1)) / k
        Y0 = Y(0)

        # A vertical stack: positive parts upwards from zero and negative parts downwards, with a hairline gap.
        def stack_column(c, x):
            out = ""
            up = 0
            down = 0
            for j, ser in enumerate(S):
                val = ser[c] if c < len(ser) else 0
                if not truthy(val):
                    continue
                frm = up if val > 0 else down
                to = frm + val
                if val > 0:
                    up = to
                else:
                    down = to
                ya = Y(jmax(frm, to))
                yb = Y(jmin(frm, to))
                bh = yb - ya
                # The gap goes on the side nearest zero, so the outermost part keeps its full height.
                gap_z = jmin(1.5, bh / 2) if frm != 0 else 0
                if val > 0:
                    yb = yb - gap_z
                else:
                    ya = ya + gap_z
                bh = yb - ya
                if bh > 0.5:
                    out += (
                        '<rect x="' + R(x) + '" y="' + R(ya) + '" width="' + R(bwid) + '" height="' + R(bh)
                        + '" rx="' + R(jmin(3, bwid / 2, bh / 2)) + '" fill="' + colour_of(j, c) + '"'
                        + anim(o, "bzc-gn" if val < 0 else "bzc-g", c * 0.05 + j * 0.03) + "/>"
                    )
                    boxes.append((x, ya, bwid, bh))
            if bool_(o.showValues):
                tot = totals[c]
                ty = Y(downs[c]) + 12 if tot < 0 else Y(ups[c]) - 5
                ts = fmt(tot, o, True) if ok(tot) else "–"
                out += text(
                    x + bwid / 2, ty, ts,
                    'text-anchor="middle" fill="' + th["fg"] + '" font-family="' + MONO
                    + '" font-size="10" font-weight="600"',
                )
                value_box(x + bwid / 2, ty, ts, 10)
            return out

        # Everything the goal label must keep clear of: the legend, the bars, their values and the labels underneath.
        boxes = [(x0, y0, w, legend_h)] if legend_h else []
        if labels:
            boxes.append((x0, py + ph + neg_lab + 4, w, h - (py + ph + neg_lab + 4 - y0)))

        def value_box(cx, ty, sv, size):
            vw = tw(sv, size, True)
            boxes.append((cx - vw / 2, ty - 9, vw, 12))

        if nl["rows"]:
            s += note_marks(th, nl, top0, py + ph)
        if ticks is not None:
            # Gridlines are dashed except at zero, where the bars stand, as on the line chart.
            for i, t in enumerate(ticks):
                ty = Y(t)
                s += (
                    '<line x1="' + R(x0) + '" x2="' + R(x0 + w) + '" y1="' + R(ty) + '" y2="' + R(ty) + '" stroke="'
                    + th["grid"] + '"' + ("" if t == 0 else ' stroke-dasharray="2 4"') + "/>"
                    + text(x0 - 8, ty + 3.5, tick_text[i], small(th, 10, 'text-anchor="end"'))
                )
        else:
            s += (
                '<line x1="' + N(x0) + '" x2="' + N(x0 + w) + '" y1="' + R(Y0) + '" y2="' + R(Y0) + '" stroke="'
                + th["grid"] + '"/>'
            )
        for c in range(n):
            gx0 = x0 + c * slot + (slot - group_w) / 2
            if stacked:
                s += stack_column(c, gx0)
            for j, ser in enumerate(S):
                if stacked or c >= len(ser):
                    continue
                val = ser[c]
                x = gx0 + j * (bwid + gap)
                y = jmin(Y(val), Y0)
                bh = abs(Y(val) - Y0)
                # A missing value gets a short dash on the zero line, so its empty slot doesn't read as 0.
                if not ok(val):
                    s += (
                        '<line x1="' + R(x + bwid * 0.3) + '" x2="' + R(x + bwid * 0.7) + '" y1="' + R(Y0 - 3) + '" y2="'
                        + R(Y0 - 3) + '" stroke="' + th["muted"] + '" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 3"/>'
                    )
                    continue
                if bh > 0.5:
                    s += (
                        '<rect x="' + R(x) + '" y="' + R(y) + '" width="' + R(bwid) + '" height="' + R(bh) + '" rx="'
                        + R(jmin(6, bwid / 2, bh / 2)) + '" fill="' + colour_of(j, c) + '" fill-opacity="'
                        + N(opac(val)) + '"' + anim(o, "bzc-gn" if val < 0 else "bzc-g", c * 0.05 + j * 0.03) + "/>"
                    )
                    boxes.append((x, y, bwid, bh))
                if bool_(o.showValues):
                    vy = Y(val) + 12 if val < 0 else Y(val) - 5
                    vs = fmt(val, o, True)
                    s += text(
                        x + bwid / 2, vy, vs,
                        'text-anchor="middle" fill="' + th["fg"] + '" font-family="' + MONO + '" font-size="'
                        + N(9 if grouped else 10) + '" font-weight="600"',
                    )
                    value_box(x + bwid / 2, vy, vs, 9 if grouped else 10)
            if c < len(labels) and c % every == 0:
                lx = gx0 + group_w / 2
                ly = py + ph + neg_lab + (12 if angled else 15)
                if angled:
                    s += text(
                        lx, ly, lab_text(labels[c]),
                        small(th, 10, 'text-anchor="end" transform="rotate(-' + N(ANGLE) + " " + R(lx) + " " + R(ly) + ')"'),
                    )
                else:
                    s += text(lx, ly, labels[c], small(th, 10, 'text-anchor="middle"'))
            s += hit(x0 + c * slot, top0, slot, h - (top0 - y0), tip_of(c), c, at(S, c))
        if has(o.goal):
            gy = Y(to_number(o.goal))
            s += goal_line(o, th, x0, x0 + w, gy, _goal_spot(o, th, x0, x0 + w, gy, boxes))
        return s

    if not n:
        summary = "no data"
    elif stacked:
        summary = str(k) + " series stacked across " + str(n) + " groups"
    elif grouped:
        summary = str(k) + " series across " + str(n) + " groups"
    else:
        best_label = labels[best] if 0 <= best < len(labels) and labels[best] else ""
        summary = "highest " + best_label + " " + fmt(v0[best] if 0 <= best < len(v0) else None, o) + gap_note(flat)
    return tile(o, th, h, draw, {"stat": stat_of(v0, o, ""), "summary": summary})


def _goal_spot(o, th, x1, x2, y, boxes):
    """Where the goal label goes on vertical bars: the first spot clear of the boxes drawn, as in JavaScript."""
    lw = tw(goal_text(o), 10, True)
    for sx, sy, anchor in ((x2, y - 5, "end"), (x2, y + 13, "end"), (x1, y - 5, "start"), (x1, y + 13, "start")):
        a = (sx - lw if anchor == "end" else sx, sy - 9, lw, 12)
        # Clear means at least 4px from every box.
        if not any(
            a[0] < b[0] + b[2] + 4 and b[0] < a[0] + a[2] + 4 and a[1] < b[1] + b[3] + 4 and b[1] < a[1] + a[3] + 4
            for b in boxes
        ):
            return (sx, sy, anchor, "")
    bg = to_string(o.background) if truthy(o.background) else th["tile"]
    return (x2, y - 5, "end", ' stroke="' + bg + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"')
