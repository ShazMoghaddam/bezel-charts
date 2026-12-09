import { r2, num, has, list, series, tw, trunc, fmt, fmtv, ok, real, gapNote, text, small, hit, anim, palette, emptyState, statOf, at, axisShort, bool } from '../core/util.js';
import { legend, seriesTable, niceScale } from '../core/series.js';
import { stepScale } from '../core/steps.js';
import { tile } from '../core/tile.js';

/**
 * A radar chart: one spoke per label, with each series drawn as a shape joining its values, for comparing scores across
 * several qualities. Values start at 0 in the middle (or the lowest value, if any are negative). Rings mark the scale
 * like gridlines, with their numbers up the top spoke; `step` sets the gap between them and `max` the top value, both
 * rounded out to whole steps like an axis. Separate series with "|" in values, as on bars.
 */
export default function radar(o, th) {
  var S = series(o.values), names = list(o.series), labels = list(o.labels), pal = palette(o, th);
  var k = S.length, n = Math.max.apply(null, [0].concat(S.map(function (s) { return s.length; })));
  var flat = [].concat.apply([], S), all = real(flat), h = num(o.height, 260), multi = k > 1 || names.length > 0;
  var nameOf = function (j) { return names[j] || 'Series ' + (j + 1); };
  var labelOf = function (i) { return labels[i] || '#' + (i + 1); };
  var tipOf = function (i) {
    if (!multi) return labelOf(i) + ': ' + fmtv(S[0][i], o);
    return labelOf(i) + S.map(function (s, j) { return i < s.length ? '\n' + nameOf(j) + ': ' + fmtv(s[i], o) : ''; }).join('');
  };
  var v0 = S[0] || [], best = -1;
  v0.forEach(function (x, i) { if (ok(x) && (best < 0 || x > v0[best])) best = i; });

  return tile(o, th, h, function (x0, y0, w, h) {
    if (!all.length) return emptyState(th, x0, y0, w, h);
    var s = '', top = y0, bg = o.background || th.tile;
    if (multi) {
      var lg = legend(S.map(function (_, j) { return nameOf(j); }), pal, th, x0, top, w);
      s += lg.svg;
      top += lg.height;
    }
    // The scale: 0 (or the lowest value) in the middle, up to the highest value or max, in round steps.
    var lo = Math.min(0, Math.min.apply(null, all)), hi = has(o.max) && +o.max > lo ? +o.max : Math.max.apply(null, all);
    if (hi <= lo) hi = lo + 1;
    var sc = has(o.step) && stepScale(lo, hi, o.step) || niceScale(lo, hi, 4);
    lo = sc.lo; hi = sc.hi;
    var sh = axisShort(sc.ticks);
    // Room around the chart for the spoke labels, which sit just outside it.
    var labMax = labels.length ? Math.max.apply(null, labels.map(function (l) { return tw(trunc(l, 18), 11); })) : 0;
    var ph = h - (top - y0), R = Math.max(20, Math.min(ph / 2 - 18, w / 2 - Math.min(labMax, w * 0.25) - 14));
    var cx = x0 + w / 2, cy = top + ph / 2;
    var ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / n; };
    var pt = function (i, v) {
      var rr = (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * R, a = ang(i);
      return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    };
    // Rings: a polygon through every spoke, or a circle when there are fewer than three spokes.
    sc.ticks.forEach(function (t) {
      if (t <= lo) return;
      var dash = t === hi ? '' : ' stroke-dasharray="2 4"';
      if (n < 3) {
        s += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2((t - lo) / (hi - lo) * R) + '" fill="none" stroke="' + th.grid + '"' + dash + '/>';
      } else {
        var d = '';
        for (var i = 0; i < n; i++) { var p = pt(i, t); d += (i ? 'L' : 'M') + r2(p[0]) + ',' + r2(p[1]); }
        s += '<path d="' + d + 'Z" fill="none" stroke="' + th.grid + '"' + dash + '/>';
      }
    });
    for (var i = 0; i < n; i++) {
      var e = pt(i, hi), a = ang(i), c = Math.cos(a), sn = Math.sin(a);
      s += '<line x1="' + r2(cx) + '" y1="' + r2(cy) + '" x2="' + r2(e[0]) + '" y2="' + r2(e[1]) + '" stroke="' + th.grid + '"/>';
      var anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle', dy = sn > 0.3 ? 12 : sn < -0.3 ? -3 : 4;
      s += text(cx + (R + 8) * c, cy + (R + 8) * sn + dy, trunc(labelOf(i), 18), small(th, 11, 'text-anchor="' + anchor + '"', th.fg));
    }
    // The ring numbers go up the top spoke, just to its right and inside each ring, clear of the spoke's label. They're
    // drawn last, outlined in the tile colour, so they stay readable over the shapes.
    var ringText = '';
    sc.ticks.forEach(function (t) {
      if (t <= lo) return;
      ringText += text(cx + 6, cy - (t - lo) / (hi - lo) * R + 10, fmt(t, o, sh),
        small(th, 9, 'stroke="' + bg + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"'));
    });
    S.forEach(function (ser, j) {
      var col = pal[j % pal.length], P = [];
      ser.forEach(function (x, i) { if (ok(x)) P.push(pt(i, x)); });
      if (P.length > 1) {
        s += '<path d="' + P.map(function (p, m) { return (m ? 'L' : 'M') + r2(p[0]) + ',' + r2(p[1]); }).join('') + 'Z" fill="' + col + '" fill-opacity="' + (multi ? '.16' : '.24') +
          '" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"' + anim(o, 'bzc-a', j * 0.1) + '/>';
      }
      P.forEach(function (p) {
        s += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="3" fill="' + col + '" stroke="' + bg + '" stroke-width="1.5"' + anim(o, 'bzc-a', j * 0.1) + '/>';
      });
      if (bool(o.showValues)) {
        ser.forEach(function (x, i) { if (ok(x)) { var p = pt(i, x); s += text(p[0], p[1] - 7, fmt(x, o, true), small(th, 9, 'text-anchor="middle"', th.fg)); } });
      }
    });
    s += ringText;
    for (i = 0; i < n; i++) {
      var tip = pt(i, hi);
      s += hit(tip[0] - 22, tip[1] - 22, 44, 44, tipOf(i), i, at(S, i));
    }
    return s;
  }, {
    stat: statOf(v0, o, ''),
    summary: !n ? 'no data' : (multi ? k + ' series across ' : '') + n + ' spokes' + (!multi && best >= 0 ? ', highest ' + labelOf(best) + ' ' + fmt(v0[best], o) : '') + gapNote(flat),
  });
}

radar.table = function (o) { return seriesTable(o); };
