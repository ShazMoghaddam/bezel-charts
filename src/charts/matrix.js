import { esc, r2, num, has, list, series, tw, trunc, bool, fmt, fmtv, ok, real, clamp, text, small, anim, palette, emptyState, ref, statOf, MONO } from '../core/util.js';
import { legend } from '../core/series.js';
import { tile, dims } from '../core/tile.js';
import { inkOn } from '../core/ink.js';

/** How far column names lean when they don't fit side by side, and the longest name they show before shortening it. */
var ANGLE = 40, MAX_CHARS = 24;

/**
 * Matrix (grid heatmap): rows by columns of cells shaded by value, such as sales by region and month or a correlation
 * matrix. values="4,9,6|3,7,8" rows="North,South" labels="Jan,Feb,Mar", one row per "|".
 * Values shade one colour from light to strong; when they cross 0, negatives and positives get a colour each, strongest
 * furthest from 0. min and max fix the range, such as -1 to 1 for correlations. levels="Low,Medium,High" makes the
 * values names instead: 0 is the first level, 1 the second, each in its own colour, with a legend.
 */
export default function matrix(o, th) {
  var g = gridOf(o), pal = palette(o, th), sc = scaleOf(o, g, pal, th), d0 = dims(o);
  if (!g.R || !g.C || !sc.any) return tile(o, th, 120, function (x0, y0, w, h) { return emptyState(th, x0, y0, w, h); }, { summary: 'no data' });
  var lay = layout(o, g, sc, pal, th, d0.w), st = statOf(g.flat, o, '');

  return tile(o, th, lay.h, function (x0, y0, w) {
    var s = '', gx = x0 + lay.left, gy = y0 + lay.top, px = lay.px, py = lay.py, rad = ANGLE * Math.PI / 180;
    g.cols.forEach(function (l, c) {
      if (!l || c >= g.C || c % lay.cEvery) return;
      var cx = gx + (c + 0.5) * px;
      s += lay.angled
        ? text(cx, gy - 6, trunc(l, MAX_CHARS), small(th, 10, 'transform="rotate(-' + ANGLE + ' ' + r2(cx) + ' ' + r2(gy - 6) + ')"'))
        : text(cx, y0 + 11, l, small(th, 10, 'text-anchor="middle"'));
    });
    g.rows.forEach(function (l, r) {
      if (l && r < g.R && r % lay.rEvery === 0) s += text(gx - 8, gy + (r + 0.5) * py + 3.5, trunc(l, lay.rowChars), small(th, 10, 'text-anchor="end"'));
    });
    var gap = Math.min(px, py) < 10 ? 1 : 2, cw = px - gap, ch = py - gap, rx = r2(Math.min(4, cw * 0.2, ch * 0.2));
    var showV = bool(o.showValues) && !sc.levels && ch >= 14;
    for (var r = 0; r < g.R; r++) {
      for (var c = 0; c < g.C; c++) {
        var i = r * g.C + c, v = g.flat[i], k = sc.at(v), x = gx + c * px + gap / 2, y = gy + r * py + gap / 2;
        // A missing cell is an empty outline, so it can't be mistaken for a low value.
        var look = k ? '" fill="' + k.c + '"' + (k.op < 1 ? ' fill-opacity="' + r2(k.op) + '"' : '')
          : '" fill="none" stroke="' + th.muted + '" stroke-opacity=".6" stroke-width="1" stroke-dasharray="2 2"';
        s += '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(cw) + '" height="' + r2(ch) + '" rx="' + rx + look +
          anim(o, 'bzc-a', Math.min(0.6, (r + c) * 0.02)) + ' data-tip="' + esc(g.name(i) + ': ' + sc.say(v, o)) + '"' + ref(c, v, r) + '/>';
        if (showV && k) {
          var t = fmt(v, o, true);
          if (tw(t, 10, true) <= cw - 4) {
            s += text(x + cw / 2, y + ch / 2 + 3.5, t, 'text-anchor="middle" fill="' + inkOn(k.c, k.op, th) + '" font-family="' + MONO + '" font-size="10"' + anim(o, 'bzc-a', Math.min(0.6, (r + c) * 0.02)));
          }
        }
      }
    }
    return s + key(o, g, sc, pal, th, x0, gy + g.R * py + 8, w);
  }, { stat: st, summary: sc.summary(o, g) });
}

/** The cells as one list, row by row. A short row is padded with missing cells, so every row is as long as the longest. */
function gridOf(o) {
  var S = series(o.values), C = Math.max.apply(null, [0].concat(S.map(function (s) { return s.length; }))), flat = [];
  var cols = list(o.labels), rows = list(o.rows);
  S.forEach(function (s) { for (var c = 0; c < C; c++) flat.push(c < s.length ? s[c] : NaN); });
  return {
    R: S.length, C: C, flat: flat, cols: cols, rows: rows,
    // "North · Mar": a cell's row and column names, or its position when they aren't given.
    name: function (i) {
      var r = Math.floor(i / C), c = i % C;
      return (rows[r] || '#' + (r + 1)) + ' · ' + (cols[c] || '#' + (c + 1));
    },
  };
}

/**
 * How a value is shaded: at(v) gives { c: colour, op: opacity }, or null for a missing cell; say(v) is its tooltip text.
 * With levels, a value is a level's position. Otherwise it's a number on a scale: one colour from faint to strong, or a
 * colour each side of 0 when the range crosses it.
 */
function scaleOf(o, g, pal, th) {
  var levels = list(o.levels);
  if (levels.length) {
    var isLevel = function (v) { return ok(v) && v % 1 === 0 && v >= 0 && v < levels.length; };
    return {
      levels: levels, any: g.flat.some(isLevel),
      at: function (v) { return isLevel(v) ? { c: pal[v % pal.length], op: 1 } : null; },
      say: function (v) { return isLevel(v) ? levels[v] : 'No data'; },
      summary: function (o, g) {
        return g.R + ' rows by ' + g.C + ' columns: ' + levels.map(function (l, k) {
          return l + ' ' + g.flat.filter(function (v) { return v === k; }).length;
        }).join(', ') + missingNote(g.flat.filter(function (v) { return !isLevel(v); }).length);
      },
    };
  }
  var vals = real(g.flat), lo = has(o.min) ? num(o.min, 0) : Math.min.apply(null, vals), hi = has(o.max) ? num(o.max, 0) : Math.max.apply(null, vals);
  if (lo > hi) { var t = lo; lo = hi; hi = t; }
  var both = lo < 0 && hi > 0, m = Math.max(-lo, hi);
  var shade = function (t) { return 0.12 + 0.88 * clamp(t, 0, 1); };
  return {
    levels: null, any: vals.length > 0, lo: lo, hi: hi, both: both, m: m,
    at: function (v) {
      if (!ok(v)) return null;
      if (both) return { c: v < 0 ? pal[1 % pal.length] : pal[0], op: shade(Math.abs(v) / m) };
      return { c: pal[0], op: hi > lo ? shade((v - lo) / (hi - lo)) : 1 };
    },
    say: fmtv,
    // A swatch along the legend, at t from 0 (lowest) to 1 (highest).
    swatch: function (t) {
      if (!both) return { c: pal[0], op: shade(t) };
      var x = t * 2 - 1;
      return x ? { c: x < 0 ? pal[1 % pal.length] : pal[0], op: shade(Math.abs(x)) } : { c: th.grid, op: 0.7 };
    },
    summary: function (o, g) {
      var vs = g.flat.map(function (v) { return ok(v) ? v : NaN; }), lo = vs.indexOf(Math.min.apply(null, vals)), hi = vs.indexOf(Math.max.apply(null, vals));
      return g.R + ' rows by ' + g.C + ' columns, from ' + fmt(vs[lo], o) + ' (' + g.name(lo) + ') to ' + fmt(vs[hi], o) + ' (' + g.name(hi) + ')' +
        missingNote(g.flat.length - vals.length);
    },
  };
}

function missingNote(n) { return n ? ', ' + n + ' missing' : ''; }

/**
 * Where everything goes. Cells fill the width; they're as tall as they are wide, from 16 to 40px, unless height is set.
 * Column names sit above the grid, side by side when they fit and leaning over when they don't, with room on the right
 * for the last ones. Row names sit on the left, up to a third of the width.
 */
function layout(o, g, sc, pal, th, W) {
  var rowW = 0, rad = ANGLE * Math.PI / 180;
  g.rows.forEach(function (l, r) { if (r < g.R) rowW = Math.max(rowW, tw(l, 10, true)); });
  var left = rowW ? Math.min(Math.ceil(rowW) + 10, Math.round(W * 0.3)) : 0;
  var slot0 = (W - left) / g.C, labMax = 0, tail = 0;
  g.cols.forEach(function (l, c) { if (c < g.C) labMax = Math.max(labMax, tw(l, 10, true)); });
  var angled = labMax > 0 && labMax + 6 > slot0;
  if (angled) {
    g.cols.forEach(function (l, c) { if (c < g.C) tail = Math.max(tail, Math.cos(rad) * tw(trunc(l, MAX_CHARS), 10, true) + 4 - (g.C - c - 0.5) * slot0); });
    tail = Math.min(tail, W * 0.25);
  }
  var px = (W - left - tail) / g.C;
  var top = !labMax ? 0 : angled ? Math.ceil(Math.sin(rad) * Math.min(labMax, tw('x'.repeat(MAX_CHARS), 10, true))) + 12 : 18;
  var keyH = sc.levels ? legend(sc.levels, pal, th, 0, 0, W, null, 15).height : 22;
  var py = has(o.height) ? Math.max(4, (num(o.height, 0) - top - keyH - 8) / g.R) : clamp(px, 16, 40);
  return {
    left: left, px: px, py: py, top: top, angled: angled, h: top + g.R * py + 8 + keyH,
    rowChars: Math.max(1, Math.floor((left - 10) / 6)),
    cEvery: angled ? Math.max(1, Math.ceil(11 / px)) : 1, rEvery: Math.max(1, Math.ceil(12 / py)),
  };
}

function square(pal) {
  return function (k, x, y) { return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2.5" fill="' + pal[k % pal.length] + '"/>'; };
}

/** The legend: named swatches for levels, or low to high for a scale, with how many cells are missing. */
function key(o, g, sc, pal, th, x0, y, w) {
  if (sc.levels) {
    return legend(sc.levels, pal, th, x0, y, w, square(pal), 15).svg;
  }
  var miss = g.flat.length - real(g.flat).length, s = miss ? text(x0, y + 8, miss + ' missing', small(th, 10)) : '';
  var loT = fmt(sc.both ? -sc.m : sc.lo, o, true), hiT = fmt(sc.both ? sc.m : sc.hi, o, true);
  var lc = 10, hx = x0 + w - tw(hiT, 9, true), lx = hx - 6 - 5 * (lc + 3);
  s += text(lx - 6, y + 8, loT, small(th, 9, 'text-anchor="end"'));
  for (var j = 0; j < 5; j++) {
    var k = sc.swatch(j / 4);
    s += '<rect x="' + r2(lx + j * (lc + 3)) + '" y="' + r2(y) + '" width="' + lc + '" height="' + lc + '" rx="2.5" fill="' + k.c + '"' + (k.op < 1 ? ' fill-opacity="' + r2(k.op) + '"' : '') + '/>';
  }
  return s + text(hx, y + 8, hiT, small(th, 9));
}

// One row per row of the grid, one column per column, numbers formatted as on the chart; level names with levels.
matrix.table = function (o) {
  var g = gridOf(o), levels = list(o.levels), rows = [];
  for (var r = 0; r < g.R; r++) {
    var row = [g.rows[r] || '#' + (r + 1)];
    for (var c = 0; c < g.C; c++) {
      var v = g.flat[r * g.C + c];
      row.push(levels.length ? (ok(v) && v % 1 === 0 && v >= 0 && v < levels.length ? levels[v] : '–') : fmt(v, o));
    }
    rows.push(row);
  }
  var head = [''];
  for (var k = 0; k < g.C; k++) head.push(g.cols[k] || '#' + (k + 1));
  return { head: head, rows: rows };
};
