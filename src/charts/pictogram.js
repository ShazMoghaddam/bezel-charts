import { newId, r2, num, has, nums, list, tw, trunc, fmt, fmtv, ok, real, gapNote, text, small, hit, anim, palette, emptyState, statOf, esc, SANS, MONO, bool } from '../core/util.js';
import { seriesTable } from '../core/series.js';
import { tile, dims } from '../core/tile.js';
import { warnOnce } from '../core/warn.js';

/** Built-in icons, each drawn solid in a 24 by 24 box. */
export var ICONS = {
  circle: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z',
  square: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
  star: 'M12 2l2.94 6.26 6.86.84-5.06 4.7 1.32 6.8L12 17.27l-6.06 3.33 1.32-6.8L2.2 9.1l6.86-.84Z',
  heart: 'M12 21L3.6 12.6A5.5 5.5 0 0 1 12 5.6A5.5 5.5 0 0 1 20.4 12.6Z',
  person: 'M12 2.5a4 4 0 1 1 0 8a4 4 0 1 1 0-8ZM4 21.5c0-4.4 3.6-8 8-8s8 3.6 8 8Z',
  tick: 'M3.5 12.5l2.8-2.8 3.7 3.7 7.7-7.7 2.8 2.8L10 19Z',
};

/** The most icons a row should need. Past that the chart still draws, but the console suggests a bigger per. */
export var MAX_ICONS = 20;

/**
 * A pictogram: one row of icons per label, each icon standing for `per` of something, with a key underneath
 * ("● = 2 children"). A leftover part is a cut icon, so 7 at per="2" is three and a half icons, with the rest of the
 * last icon shown faintly. icon="star" picks a built-in icon (one, or one per row), icon-path draws your own from an
 * SVG path in a 24 by 24 box, and key-label names what the icons count.
 */
export default function pictogram(o, th) {
  var v = nums(o.values), labels = list(o.labels), pal = palette(o, th), n = v.length;
  var per = num(o.per, 1);
  if (!(per > 0)) {
    warnOnce('per="' + o.per + '" is not a positive number, so each icon stands for 1.');
    per = 1;
  }
  var icons = list(o.icon), path = has(o.iconPath) ? String(o.iconPath) : '';
  var iconOf = function (i) { return path || ICONS[icons.length ? icons[i % icons.length] : 'circle'] || ICONS.circle; };
  var counts = v.map(function (x) { return ok(x) ? Math.max(0, x) / per : 0; });
  var most = Math.ceil(Math.max.apply(null, [0].concat(counts)) - 1e-9);
  if (most > MAX_ICONS) warnOnce('the longest row needs ' + most + ' icons. A bigger per, such as per="' + niceTen(per * most / 10) + '", keeps rows easy to count.');
  var labelOf = function (i) { return labels[i] || '#' + (i + 1); };

  // Icons are as big as fits the widest row, up to 22px, with a quarter of their size between them.
  var w0 = dims(o).w, showV = bool(o.showValues);
  var labW = labels.length ? Math.min(w0 * 0.4, Math.max.apply(null, labels.map(function (l) { return tw(l, 12); })) + 12) : 0;
  var valW = showV ? Math.max.apply(null, [0].concat(v.map(function (x) { return tw(fmt(x, o), 11, true); }))) + 10 : 0;
  var size = Math.min(22, Math.max(6, (w0 - labW - valW) / Math.max(1, most * 1.25 - 0.25)));
  var pitch = size * 1.25, rowH = Math.max(size, 16) + 10, keyH = 26;
  var h = n ? n * rowH - 10 + keyH : 60;

  return tile(o, th, h, function (x0, y0, w, h) {
    if (!real(v).length) return emptyState(th, x0, y0, w, h);
    var s = '', ix = x0 + labW, k = size / 24;
    var icon = function (x, y, d, fill, extra) {
      return '<path transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(k * 1000) / 1000 + ')" d="' + esc(d) + '" fill="' + fill + '"' + (extra || '') + '/>';
    };
    v.forEach(function (x, i) {
      var ry = y0 + i * rowH, cy = ry + Math.max(size, 16) / 2, iy = cy - size / 2, c = pal[i % pal.length], d = iconOf(i);
      if (labels.length) s += text(x0, cy + 4, trunc(labelOf(i), Math.floor(labW / 6.7)), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"');
      if (!ok(x)) {
        s += text(ix, cy + 4, 'No data', small(th, 11));
      } else {
        var whole = Math.floor(counts[i] + 1e-9), part = counts[i] - whole;
        if (part < 1e-9) part = 0;
        for (var j = 0; j < whole; j++) s += icon(ix + j * pitch, iy, d, c, anim(o, 'bzc-a', Math.min(0.8, (i * 4 + j) * 0.03)));
        if (part) {
          // The rest of the last icon shows faintly, so a half reads as half of something.
          var px = ix + whole * pitch, cid = newId('c');
          s += icon(px, iy, d, th.grid, ' fill-opacity=".9"') +
            '<clipPath id="' + cid + '"><rect x="' + r2(px) + '" y="' + r2(iy - 1) + '" width="' + r2(size * part) + '" height="' + r2(size + 2) + '"/></clipPath>' +
            '<g clip-path="url(#' + cid + ')">' + icon(px, iy, d, c, anim(o, 'bzc-a', Math.min(0.8, (i * 4 + whole) * 0.03))) + '</g>';
        }
        if (showV) s += text(x0 + w, cy + 4, fmt(x, o), 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="11" font-weight="600"');
      }
      s += hit(x0, ry - 5, w, rowH, labelOf(i) + ': ' + fmtv(x, o), i, x);
    });
    // The key is the chart's scale, so it stays with hide-values.
    var ky = y0 + n * rowH, kd = path || ICONS[icons[0]] || ICONS.circle, ks = 14;
    s += '<path transform="translate(' + r2(x0) + ' ' + r2(ky) + ') scale(' + r2(ks / 24 * 1000) / 1000 + ')" d="' + esc(kd) + '" fill="' + th.muted + '"/>' +
      text(x0 + ks + 6, ky + 11, '= ' + fmt(per, o) + (has(o.keyLabel) ? ' ' + o.keyLabel : ''), small(th, 11, '', th.fg));
    return s;
  }, {
    stat: statOf(v, o, ''),
    summary: !n ? 'no data' : n + (n === 1 ? ' row' : ' rows') + ', each icon ' + fmt(per, o) + (has(o.keyLabel) ? ' ' + o.keyLabel : '') + ', highest ' + highest(v, labelOf, o) + gapNote(v),
  });
}

pictogram.table = function (o) { return seriesTable(o); };

function highest(v, labelOf, o) {
  var best = -1;
  v.forEach(function (x, i) { if (ok(x) && (best < 0 || x > v[best])) best = i; });
  return best < 0 ? 'none' : labelOf(best) + ' ' + fmt(v[best], o);
}

/** A round number for the per suggestion: 1, 2 or 5 times a power of ten, at or above x. */
function niceTen(x) {
  var m = Math.pow(10, Math.floor(Math.log10(x))), e = x / m;
  return (e <= 1 ? 1 : e <= 2 ? 2 : e <= 5 ? 5 : 10) * m;
}
