/*! Bezel Charts v1.18.1 | MIT | github.com/ShazMoghaddam/bezel-charts */

// src/core/util.js
var SANS = "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
var seq = 0;
var MARK = "";
function newId(p) {
  return MARK + "bzc" + p + ++seq + MARK;
}
function hash(s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return ("0000000" + h.toString(36)).slice(-7);
}
function resetIds() {
  seq = 0;
}
function stableIds(svg, id) {
  if (svg.indexOf(MARK + "bzc") < 0) return svg;
  var pre;
  if (has(id)) {
    pre = String(id).trim().replace(/[^\w-]/g, "-");
    if (!/^[A-Za-z_]/.test(pre)) pre = "bzc-" + pre;
    pre += "-";
  }
  var h = pre ? "" : hash(svg);
  return svg.replace(/\u0001bzc([a-z])(\d+)\u0001/g, function(_, p, n) {
    return pre ? pre + p + n : "bzc" + p + h + n;
  });
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function r2(n) {
  return Math.round(n * 100) / 100;
}
function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
function num(v, d) {
  var n = parseFloat(v);
  return isFinite(n) ? n : d;
}
function has(v) {
  return v != null && v !== "";
}
function nums(v) {
  if (Array.isArray(v)) return v.map(numOf);
  if (!has(v)) return [];
  var t = String(v).trim().split(/\s*[,;]\s*|\s+/);
  while (t.length && t[t.length - 1] === "") t.pop();
  return t.map(numOf);
}
function numOf(x) {
  return x == null || x === "" ? NaN : +x;
}
function ok(v) {
  return typeof v === "number" && isFinite(v);
}
function real(v) {
  return v.filter(ok);
}
function fmtv(n, o) {
  return ok(n) ? fmt(n, o) : "No data";
}
function fillOf(o) {
  var f = o.fill;
  if (f === false || f === "false" || f === "none" || f === "off") return "none";
  return f === "all" ? "all" : "first";
}
function gapMark(x, w, y, th) {
  return '<line x1="' + r2(x + w * 0.3) + '" x2="' + r2(x + w * 0.7) + '" y1="' + r2(y - 3) + '" y2="' + r2(y - 3) + '" stroke="' + th.muted + '" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 3"/>';
}
function gapNote(v) {
  var m = v.length - real(v).length;
  return m ? ", " + m + " missing" : "";
}
function runsOf(P) {
  return P.reduce(function(r, p) {
    if (isFinite(p[1])) r[r.length - 1].push(p);
    else if (r[r.length - 1].length) r.push([]);
    return r;
  }, [[]]).filter(function(r) {
    return r.length;
  });
}
function list(v) {
  if (Array.isArray(v)) return v.map(String);
  if (!has(v)) return [];
  return String(v).split(",").map(function(s) {
    return s.trim();
  });
}
function series(v) {
  if (Array.isArray(v)) return Array.isArray(v[0]) ? v.map(nums) : [nums(v)];
  if (!has(v)) return [];
  return String(v).split("|").map(nums).filter(function(s) {
    return s.length;
  });
}
function sum(v) {
  return v.reduce(function(a, b) {
    return a + b;
  }, 0);
}
function tw(s, size, mono) {
  return String(s).length * size * (mono ? 0.6 : 0.56);
}
function trunc(s, max) {
  s = String(s);
  return s.length > max ? s.slice(0, Math.max(1, max - 1)) + "\u2026" : s;
}
function bool(v) {
  return v === true || v === "" || v === "true" || v === "1";
}
function axisShort(ticks) {
  return ticks.some(function(t) {
    return isFinite(t) && Math.abs(t) >= 1e4;
  }) ? 1e3 : true;
}
function fmt(n, o, short) {
  if (!isFinite(n)) return "\u2013";
  var a = Math.abs(n), d;
  if (has(o.decimals)) d = clamp(parseInt(o.decimals, 10) || 0, 0, 6);
  else d = n % 1 === 0 ? 0 : a < 10 ? 2 : a < 100 ? 1 : 0;
  var opts = { maximumFractionDigits: d, minimumFractionDigits: has(o.decimals) ? d : 0 };
  var from = typeof short === "number" ? short : 1e4;
  if (bool(o.compact) && a >= 1e4 || short && a >= from) {
    opts = { notation: "compact", maximumFractionDigits: 1 };
  }
  var s, nf;
  try {
    nf = new Intl.NumberFormat(o.lang || "en-GB", opts);
    s = nf.format(a);
  } catch (e) {
    s = String(r2(a));
  }
  if (opts.notation && nf && /^en-GB\b/.test(nf.resolvedOptions().locale)) {
    s = s.replace(/(\d)(m|bn|tn)$/, function(_, d2, u) {
      return d2 + { m: "M", bn: "B", tn: "T" }[u];
    });
  }
  return (n < 0 ? "\u2212" : "") + (o.prefix || "") + s + (o.suffix || "");
}
function pathOf(pts, straight) {
  if (!pts.length) return "";
  var d = "M" + r2(pts[0][0]) + "," + r2(pts[0][1]);
  for (var i = 1; i < pts.length; i++) {
    var a = pts[i - 1], b = pts[i];
    if (straight) d += "L" + r2(b[0]) + "," + r2(b[1]);
    else {
      var cx = (a[0] + b[0]) / 2;
      d += "C" + r2(cx) + "," + r2(a[1]) + " " + r2(cx) + "," + r2(b[1]) + " " + r2(b[0]) + "," + r2(b[1]);
    }
  }
  return d;
}
function text(x, y, s, attrs) {
  return '<text x="' + r2(x) + '" y="' + r2(y) + '" ' + (attrs || "") + ">" + esc(s) + "</text>";
}
function small(th, size, extra, fill) {
  return 'fill="' + (fill || th.muted) + '" font-family="' + MONO + '" font-size="' + (size || 10) + '"' + (extra ? " " + extra : "");
}
function ref(i, v, s) {
  return ' data-i="' + i + '"' + (s == null ? "" : ' data-s="' + s + '"') + ' data-v="' + [].concat(v).map(function(x) {
    return typeof x === "number" && !isFinite(x) ? "" : x;
  }).join(",") + '"';
}
function at(S, i) {
  return S.map(function(s) {
    return i < s.length ? s[i] : "";
  });
}
function hit(x, y, w, h, tip, i, v, s) {
  return '<rect class="bzc-hit" x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(Math.max(1, w)) + '" height="' + r2(Math.max(1, h)) + '" fill="#000" fill-opacity="0" data-tip="' + esc(tip) + '"' + (i == null ? "" : ref(i, v, s)) + "/>";
}
function anim(o, cls, delay) {
  if (!o.animate) return "";
  return ' class="' + cls + '"' + (delay ? ' style="animation-delay:' + r2(delay) + 's"' : "");
}
function palette(o, th) {
  var c = list(o.color).filter(Boolean);
  return c.length ? c : th.palette;
}
function emptyState(th, x, y, w, h) {
  return text(x + w / 2, y + h / 2 + 4, "No data yet", 'text-anchor="middle" fill="' + th.muted + '" font-family="' + SANS + '" font-size="13"');
}
function parseNotes(o, labels) {
  if (!has(o.notes)) return [];
  var names = labels.map(String);
  var find = function(key2) {
    var i = names.indexOf(key2);
    return i < 0 && String(parseInt(key2, 10)) === key2 ? parseInt(key2, 10) : i;
  };
  return String(o.notes).split(";").map(function(part) {
    var k = part.indexOf(":");
    if (k < 0) return null;
    var key2 = part.slice(0, k).trim(), t = part.slice(k + 1).trim(), i = find(key2), dots = key2.indexOf("..");
    if (!t) return null;
    if (i < 0 && dots > 0) {
      var a = find(key2.slice(0, dots).trim()), b = find(key2.slice(dots + 2).trim());
      return a >= 0 && b >= 0 ? { i: Math.min(a, b), j: Math.max(a, b), text: t } : null;
    }
    return i >= 0 ? { i, text: t } : null;
  }).filter(Boolean);
}
function goalLine(o, th, x1, x2, y, at2) {
  at2 = at2 || [x2, y - 5, "end", ""];
  return '<line x1="' + r2(x1) + '" x2="' + r2(x2) + '" y1="' + r2(y) + '" y2="' + r2(y) + '" stroke="' + th.fg + '" stroke-opacity=".55" stroke-width="1.25" stroke-dasharray="4 4"/>' + text(at2[0], at2[1], goalText(o), small(th, 10, 'text-anchor="' + at2[2] + '"' + at2[3]));
}
function goalText(o) {
  return (has(o.goalLabel) ? o.goalLabel : "Goal") + " " + fmt(num(o.goal, 0), o);
}
function statOf(v, o, fallback) {
  var k = String(has(o.stat) ? o.stat : fallback || "").toLowerCase();
  v = real(v);
  if (!k || k === "none" || !v.length) return null;
  var s = sum(v);
  var map = { last: v[v.length - 1], total: s, sum: s, average: s / v.length, avg: s / v.length, max: Math.max.apply(null, v), min: Math.min.apply(null, v) };
  if (!(k in map)) return null;
  var delta = null;
  if (k === "last" && v.length > 1 && o.delta !== "none") delta = v[v.length - 1] - v[0];
  return { val: map[k], delta };
}

// src/core/tile.js
function dims(o) {
  var W = Math.round(clamp(num(o.width, 360), 160, 2400));
  var b = o.frame === "none" ? 0 : 4;
  var P = o.frame === "none" ? 8 : 20;
  return { W, b, P, w: W - 2 * (b + P) };
}
var CSS = ".bzc-a{animation:bzc-in .6s ease both}.bzc-d{animation:bzc-draw 1.1s cubic-bezier(.3,.7,.2,1) both}.bzc-g{transform-box:fill-box;transform-origin:50% 100%;animation:bzc-grow .7s cubic-bezier(.2,.8,.2,1) both}.bzc-gn{transform-box:fill-box;transform-origin:50% 0;animation:bzc-grow .7s cubic-bezier(.2,.8,.2,1) both}.bzc-gx{transform-box:fill-box;transform-origin:0 50%;animation:bzc-growx .8s cubic-bezier(.2,.8,.2,1) both}.bzc-s{animation:bzc-sweep 1.1s cubic-bezier(.2,.8,.2,1) both}@keyframes bzc-in{from{opacity:0}}@keyframes bzc-draw{from{stroke-dashoffset:1}}@keyframes bzc-grow{from{transform:scaleY(0)}}@keyframes bzc-growx{from{transform:scaleX(0)}}@keyframes bzc-sweep{from{stroke-dasharray:0 100}}@media (prefers-reduced-motion:reduce){[class^=bzc-]{animation:none!important}}";
function tile(o, th, h, draw, meta) {
  var d = dims(o), W = d.W, b = d.b, P = d.P, w = d.w;
  var R = clamp(num(o.corners, 22), 0, 60);
  var y = b + P, head = "";
  if (has(o.heading)) {
    head += text(
      b + P,
      y + 10,
      String(o.heading).toUpperCase(),
      small(th, 11, 'font-weight="600" letter-spacing="1.3"')
    );
    y += 24;
  }
  var st = meta && meta.stat;
  if (st) {
    head += text(b + P, y + 30, fmt(st.val, o), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="32" font-weight="800" letter-spacing="-0.5"');
    if (st.delta != null) {
      var up = st.delta > 0, flat = st.delta === 0;
      var good = o.delta === "inverse" ? !up : up;
      var col = flat ? th.muted : good ? th.up : th.down;
      var lbl = (flat ? "\u25CF " : up ? "\u25B2 " : "\u25BC ") + fmt(Math.abs(st.delta), o) + " " + (has(o.deltaLabel) ? o.deltaLabel : "since start");
      head += text(b + P + w, y + 28, lbl, 'text-anchor="end" fill="' + col + '" font-family="' + MONO + '" font-size="11" font-weight="600"');
    }
    y += 44;
  }
  var body = draw(b + P, y, w, h);
  var H = Math.round(y + h + P + b);
  var bg = "";
  if (o.frame !== "none") {
    bg = '<rect width="' + W + '" height="' + H + '" rx="' + R + '" fill="' + th.bezel + '"/><rect x="' + b + '" y="' + b + '" width="' + (W - 2 * b) + '" height="' + (H - 2 * b) + '" rx="' + Math.max(0, R - b) + '" fill="' + (o.background || th.tile) + '"/>';
  } else if (has(o.background)) {
    bg = '<rect width="' + W + '" height="' + H + '" rx="' + R + '" fill="' + o.background + '"/>';
  }
  var label = (has(o.heading) ? o.heading + ": " : "") + (o.hideValues ? o.kind : meta && meta.summary || "chart");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(label) + '"><title>' + esc(label) + "</title>" + (o.animate ? "<style>" + CSS + "</style>" : "") + bg + head + body + "</svg>";
}

// src/core/notes.js
var ROW = 12;
var ROWS = 3;
function noteLayout(notes, n, at2, px, pw) {
  var items = [], rows = 0;
  notes.forEach(function(nt) {
    if (nt.i >= n) return;
    var a = at2(nt.i), span = nt.j != null && nt.j !== nt.i, l = a.l, r = a.r;
    if (span) {
      var b = at2(Math.min(nt.j, n - 1));
      l = Math.min(a.l, b.l);
      r = Math.max(a.r, b.r);
    }
    var half = tw(nt.text, 10, true) / 2, room = Math.max(30, half);
    var x = clamp(span ? (l + r) / 2 : a.c, px + room, px + pw - room), row = 0;
    var clash = function(p) {
      return p.row === row && x - half < p.x + p.half + 6 && p.x - p.half < x + half + 6;
    };
    while (row < ROWS - 1 && items.some(clash)) row++;
    rows = Math.max(rows, row + 1);
    items.push({ x, half, row, text: nt.text, span, c: a.c, l, r });
  });
  return { items, rows, height: rows ? rows * ROW : 0 };
}
function noteMarks(th, lay, top, bottom) {
  var s = "";
  lay.items.forEach(function(p) {
    if (p.span) {
      s += '<rect x="' + r2(p.l) + '" y="' + r2(top) + '" width="' + r2(Math.max(1, p.r - p.l)) + '" height="' + r2(bottom - top) + '" fill="' + th.fg + '" fill-opacity=".07"/><path d="M' + r2(p.l) + "," + r2(top + 12 + p.row * ROW) + "V" + r2(bottom) + "M" + r2(p.r) + "," + r2(top + 12 + p.row * ROW) + "V" + r2(bottom) + '" stroke="' + th.fg + '" stroke-opacity=".18"/>';
    }
  });
  lay.items.forEach(function(p) {
    var y = top + 8 + p.row * ROW;
    if (!p.span) s += '<line x1="' + r2(p.c) + '" x2="' + r2(p.c) + '" y1="' + r2(y + 4) + '" y2="' + r2(bottom) + '" stroke="' + th.fg + '" stroke-opacity=".4" stroke-dasharray="3 3"/>';
    s += text(p.x, y, p.text, small(th, 10, 'text-anchor="middle"', th.fg));
  });
  return s;
}

// src/charts/spark.js
function spark(o, th) {
  var v = nums(o.values), c = palette(o, th)[0], h = num(o.height, 64);
  var labels = list(o.labels), notes = parseNotes(o, labels);
  var st = statOf(v, o, "last");
  var vals = real(v), lastOk = v.length - 1;
  while (lastOk >= 0 && !ok(v[lastOk])) lastOk--;
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!vals.length) return emptyState(th, x0, y0, w, h2);
    var pts = v.length === 1 ? [v[0], v[0]] : v;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    if (has(o.goal)) {
      mn = Math.min(mn, +o.goal);
      mx = Math.max(mx, +o.goal);
    }
    var pad2 = (mx - mn || Math.abs(mx) || 1) * 0.12;
    mn -= pad2;
    mx += pad2;
    var X = function(i) {
      return x0 + i * w / (pts.length - 1);
    };
    var Y = function(n) {
      return y0 + h2 - (n - mn) / (mx - mn) * h2;
    };
    var P = pts.map(function(n, i) {
      return [X(i), Y(n)];
    });
    var runs = runsOf(P), straight = bool(o.straight), g = newId("g"), last = P[v.length === 1 ? 1 : lastOk];
    var d = runs.map(function(r) {
      return pathOf(r, straight);
    }).join("");
    var filled = fillOf(o) !== "none";
    var s = !filled ? "" : '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".32"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient></defs>';
    [1 / 3, 2 / 3].forEach(function(f) {
      s += '<line x1="' + x0 + '" x2="' + (x0 + w) + '" y1="' + r2(y0 + h2 * f) + '" y2="' + r2(y0 + h2 * f) + '" stroke="' + th.grid + '" stroke-dasharray="2 4"/>';
    });
    var spans = notes.filter(function(n) {
      return n.j != null;
    });
    if (spans.length) s += noteMarks(th, noteLayout(spans, v.length, function(i) {
      var x = X(i);
      return { c: x, l: x, r: x };
    }, x0, w), y0, y0 + h2);
    if (filled) s += '<path d="' + runs.map(function(r) {
      return pathOf(r, straight) + "L" + r2(r[r.length - 1][0]) + "," + (y0 + h2) + "L" + (r[0] === P[0] ? x0 : r2(r[0][0])) + "," + (y0 + h2) + "Z";
    }).join("") + '" fill="url(#' + g + ')"' + anim(o, "bzc-a") + "/>";
    s += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1"' + anim(o, "bzc-d") + "/>";
    runs.forEach(function(r) {
      if (r.length === 1 && r[0] !== last) s += '<circle cx="' + r2(r[0][0]) + '" cy="' + r2(r[0][1]) + '" r="2.5" fill="' + c + '"/>';
    });
    if (has(o.goal)) s += goalLine(o, th, x0, x0 + w, Y(+o.goal));
    notes.forEach(function(n) {
      if (n.j != null || n.i >= v.length || !ok(v[n.i])) return;
      var p = P[n.i];
      s += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="3.5" fill="' + th.fg + '"/>' + text(clamp(p[0], x0 + 30, x0 + w - 30), p[1] - 9, n.text, small(th, 10, 'text-anchor="middle"', th.fg));
    });
    s += '<circle cx="' + r2(last[0]) + '" cy="' + r2(last[1]) + '" r="9" fill="' + c + '" fill-opacity=".25"/><circle cx="' + r2(last[0]) + '" cy="' + r2(last[1]) + '" r="4.5" fill="' + c + '"/>';
    if (bool(o.showValues)) {
      P.forEach(function(p, i) {
        if (i < v.length && ok(v[i])) s += text(p[0], p[1] - 8, fmt(v[i], o, true), small(th, 9, 'text-anchor="middle"'));
      });
    }
    var step = v.length > 1 ? w / (v.length - 1) : w;
    v.forEach(function(n, i) {
      s += hit(X(i) - step / 2, y0 - 6, step, h2 + 12, (labels[i] || "#" + (i + 1)) + ": " + fmtv(n, o), i, n);
    });
    return s;
  }, { stat: st, summary: vals.length ? "latest " + fmt(v[lastOk], o) + gapNote(v) : "no data" });
}
spark.table = function(o) {
  var labels = list(o.labels);
  return { head: ["Label", "Value"], rows: nums(o.values).map(function(n, i) {
    return [labels[i] || "#" + (i + 1), fmt(n, o)];
  }) };
};

// src/core/themes.js
var THEMES = {
  dark: {
    tile: "#15151d",
    bezel: "#000000",
    fg: "#f2f1f7",
    muted: "#8c8aa0",
    grid: "#2a2935",
    up: "#5EE6C8",
    down: "#F675A8",
    palette: ["#9FA1FF", "#F675A8", "#5EE6C8", "#FFC857", "#7CC4FF", "#FF8A5B"]
  },
  light: {
    tile: "#ffffff",
    bezel: "#000000",
    fg: "#17161f",
    muted: "#6b6980",
    grid: "#e8e6ef",
    up: "#12a383",
    down: "#d63f7c",
    palette: ["#6E70F0", "#E2508C", "#16A884", "#D99A0E", "#2F8FE0", "#EE6431"]
  }
};
var THEME_KEYS = ["base", "tile", "bezel", "fg", "muted", "grid", "up", "down", "palette"];
var HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
var fail = (m) => {
  throw new Error("Bezel Charts: the theme" + m);
};
var say = (v) => typeof v === "string" ? `"${v}"` : JSON.stringify(v) ?? String(v);
var hex = (k, v) => typeof v === "string" && HEX.test(v) ? v : fail(`'s "${k}" must be a hex colour like #0b0b0d, not ${say(v)}.`);
function isCustomTheme(t) {
  return typeof t === "string" ? t.trim()[0] === "{" : !!t && typeof t === "object" && !Array.isArray(t);
}
function resolveTheme(t, fallback) {
  if (!isCustomTheme(t)) return THEMES[t === "light" || t === "dark" ? t : fallback === "light" ? "light" : "dark"];
  if (typeof t === "string") {
    try {
      t = JSON.parse(t);
    } catch (err) {
      fail(` isn't valid JSON (${err.message}).`);
    }
    if (!isCustomTheme(t)) fail(' must be "light", "dark", "auto" or an object of colours.');
  }
  for (const k in t) if (!THEME_KEYS.includes(k)) fail(` has no "${k}" key. Choose from: ${THEME_KEYS.join(", ")}.`);
  const base = t.base === void 0 ? "dark" : t.base;
  if (base !== "light" && base !== "dark") fail(`'s "base" must be "light" or "dark", not ${say(base)}.`);
  const out = { ...THEMES[base] };
  for (const k of THEME_KEYS.slice(1, -1)) if (t[k] !== void 0) out[k] = hex(k, t[k]);
  const p = t.palette === void 0 ? out.palette : t.palette;
  if (!Array.isArray(p) || !p.length) fail(`'s "palette" must be a list of at least one hex colour.`);
  out.palette = p.map((c, i) => hex(`palette[${i}]`, c));
  return out;
}

// src/render.js
var NAMES = ["spark", "line", "area", "bars", "pictogram", "combo", "waterfall", "histogram", "boxplot", "scatter", "radar", "ring", "donut", "pie", "gauge", "progress", "bullet", "heatmap", "treemap", "matrix"];
var TYPES = {};
function register(type, fn) {
  TYPES[type] = fn;
}
var KINDS = {
  spark: "sparkline",
  line: "line chart",
  area: "area chart",
  bars: "bar chart",
  pictogram: "pictogram",
  combo: "bar and line chart",
  waterfall: "waterfall chart",
  histogram: "histogram",
  boxplot: "box plot",
  scatter: "scatter chart",
  radar: "radar chart",
  ring: "ring chart",
  donut: "donut chart",
  pie: "pie chart",
  gauge: "gauge",
  progress: "progress bar",
  bullet: "bullet chart",
  heatmap: "calendar heatmap",
  treemap: "treemap",
  matrix: "matrix"
};
var camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function prepare(type, options) {
  if (!TYPES[type]) {
    throw new Error(NAMES.includes(type) ? `Bezel Charts: the ${type} chart isn't loaded. Add import 'bezel-charts/${type}', or load dist/charts/${type}.js.` : `Bezel Charts: unknown chart type "${type}". Choose one of: ${NAMES.join(", ")}.`);
  }
  const o = {};
  for (const [k, v] of Object.entries(options)) o[camel(k)] = v;
  return o;
}
function render(type, options = {}) {
  const o = prepare(type, options);
  o.animate = bool(o.animate);
  o.frame = o.frame === "none" ? "none" : "bezel";
  const th = resolveTheme(o.theme, o.autoTheme);
  const hide = bool(o.hideValues);
  if (hide) {
    o.hideValues = true;
    o.showValues = false;
    o.stat = "none";
    o.kind = KINDS[type] || "chart";
  } else {
    delete o.hideValues;
  }
  resetIds();
  const svg = stableIds(TYPES[type](o, th), o.id);
  return hide ? hideData(svg) : svg;
}
function hideData(svg) {
  return toStatic(svg).replace(/ data-(?:i|s|v|skip)="[^"]*"/g, "");
}
function table(type, options = {}) {
  return TYPES[type].table(prepare(type, options));
}
function toStatic(svg) {
  return svg.replace(/<rect class="bzc-hit"[^>]*\/>/g, "").replace(/<(?:circle|path)[^>]* class="bzc-hit"[^>]*\/>/g, "").replace(/ data-tip="[^"]*"/g, "");
}
function toSVG(type, options = {}) {
  return toStatic(render(type, { ...options, animate: false }));
}

// src/element.js
var ATTRIBUTES = [
  "type",
  "values",
  "labels",
  "series",
  "heading",
  "prefix",
  "suffix",
  "decimals",
  "compact",
  "color",
  "theme",
  "frame",
  "width",
  "height",
  "goal",
  "goal-label",
  "notes",
  "show-values",
  "stat",
  "delta",
  "delta-label",
  "max",
  "min",
  "value",
  "zones",
  "horizontal",
  "straight",
  "zero",
  "start",
  "lang",
  "corners",
  "background",
  "center-label",
  "highlight",
  "x",
  "y",
  "x-label",
  "y-label",
  "x-years",
  "trend",
  "static",
  "no-tooltips",
  "stacked",
  "angle-labels",
  "dash",
  "markers",
  "patterns",
  "bins",
  "bin-width",
  "mark",
  "percent",
  "whiskers",
  "line",
  "line-series",
  "line-prefix",
  "line-suffix",
  "line-decimals",
  "line-label",
  "line-zero",
  "dates",
  "log",
  "targets",
  "zone-labels",
  "totals",
  "clickable",
  "fill",
  "groups",
  "band-low",
  "band-high",
  "band-mid",
  "band-series",
  "band-color",
  "rows",
  "levels",
  "share",
  "axis",
  "step",
  "hide-values",
  "per",
  "icon",
  "icon-path",
  "key-label"
];
var HOST_CSS = `:host{display:block;position:relative;max-width:100%}:host([hidden]){display:none}svg{display:block;max-width:100%;height:auto;overflow:visible}.tip{position:absolute;left:0;top:0;pointer-events:none;background:#0b0b10;color:#f2f1f7;font:600 12px/1.5 ${MONO};padding:7px 10px;border-radius:10px;white-space:pre;opacity:0;transform:translate(-50%,calc(-100% - 12px));transition:opacity .12s;z-index:3;border:1px solid #2a2935;box-shadow:0 8px 24px rgba(0,0,0,.35)}.tip.on{opacity:1}.c{outline:none}:host([clickable]) .bzc-hit{cursor:pointer}.c:focus-visible{outline:2px solid #fff;outline-offset:3px;box-shadow:0 0 0 7px #000}.k{stroke:currentColor;stroke-width:2;stroke-opacity:1}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}@media (forced-colors:active){.c:focus-visible{outline-color:Highlight}}`;
var STEPS = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
var darkQuery = () => typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
var pageTheme = () => {
  const t = typeof document !== "undefined" && document.documentElement?.getAttribute?.("data-theme");
  return t === "light" || t === "dark" ? t : null;
};
var live = /* @__PURE__ */ new Set();
if (typeof MutationObserver === "function" && typeof document !== "undefined" && document.documentElement) {
  new MutationObserver(() => live.forEach((el) => el.refresh())).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
var Base = typeof HTMLElement === "undefined" ? class {
} : HTMLElement;
var BezelChart = class extends Base {
  static get observedAttributes() {
    return ATTRIBUTES;
  }
  /** The default colour sets, so tools like the Studio can show them. */
  static get themes() {
    return THEMES;
  }
  /** Which theme the chart is drawing in right now: "dark" or "light". A custom theme gives its base. */
  get resolvedTheme() {
    const { theme: t, autoTheme } = this.options;
    if (isCustomTheme(t)) {
      try {
        resolveTheme(t);
        const base = (typeof t === "string" ? JSON.parse(t) : t).base;
        return base === "light" ? "light" : "dark";
      } catch {
        return autoTheme;
      }
    }
    return t === "light" || t === "dark" ? t : autoTheme;
  }
  /**
   * The theme as JavaScript sees it: "light", "dark", "auto", a custom theme object, or null when it isn't set.
   * Setting an object writes it to the theme attribute as JSON; setting null goes back to auto.
   */
  get theme() {
    const t = this.getAttribute("theme");
    if (isCustomTheme(t)) {
      try {
        return JSON.parse(t);
      } catch {
        return t;
      }
    }
    return t;
  }
  set theme(t) {
    if (t === null || t === void 0) this.removeAttribute("theme");
    else this.setAttribute("theme", typeof t === "string" ? t : JSON.stringify(t));
  }
  /** The chart type this tag draws. Subclasses fix it; <bezel-chart> reads its type attribute. */
  get chartType() {
    return this.getAttribute("type") || "spark";
  }
  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>${HOST_CSS}</style><div class="c" role="group" aria-roledescription="chart"></div><p class="sr" id="h"></p><div class="tip" aria-hidden="true"></div><div class="sr" aria-live="polite"></div><div class="sr"></div>`;
      [, this.#box, , this.#tipEl, this.#live, this.#table] = this.shadowRoot.children;
      this.shadowRoot.addEventListener("pointermove", (e) => this.#tip(e));
      this.shadowRoot.addEventListener("pointerdown", (e) => this.#tip(e));
      this.addEventListener("pointerleave", () => this.#tipEl.classList.remove("on"));
      this.#box.addEventListener("keydown", (e) => this.#key(e));
      this.#box.addEventListener("blur", () => this.#clear());
      this.shadowRoot.addEventListener("click", (e) => {
        const mark = e.target?.closest?.("[data-i]");
        if (mark) this.#select(mark);
      });
    }
    for (const key2 of ["data", "theme"]) {
      if (Object.prototype.hasOwnProperty.call(this, key2)) {
        const v = this[key2];
        delete this[key2];
        this[key2] = v;
      }
    }
    live.add(this);
    this.#dark = darkQuery();
    this.#dark?.addEventListener?.("change", this.#onScheme);
    if (typeof ResizeObserver === "function") {
      this.#ro = new ResizeObserver(([entry]) => {
        const w = Math.round(entry.contentRect.width);
        if (!this.#rendered || !this.hasAttribute("width") && w > 0 && Math.abs(w - this.#width) > 1) this.#render();
      });
      this.#ro.observe(this);
    } else {
      this.#render();
    }
  }
  disconnectedCallback() {
    live.delete(this);
    this.#ro?.disconnect();
    this.#dark?.removeEventListener?.("change", this.#onScheme);
  }
  attributeChangedCallback() {
    if (!this.#rendered || this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      this.#render();
    });
  }
  /**
   * Options set from JavaScript, as real arrays and numbers rather than attribute text:
   * chart.data = { values: [[4, 9, 6], [3, 5, 8]], labels: ['Mon', 'Tue', 'Wed'] }. They win over the matching
   * attributes, keys can be camelCase or as written in HTML, and setting null goes back to the attributes alone.
   */
  get data() {
    return this.#data;
  }
  set data(d) {
    this.#data = d && typeof d === "object" ? d : null;
    this.attributeChangedCallback();
  }
  /** Current settings as a plain object, the same shape BezelCharts.render() takes. */
  get options() {
    const o = {};
    for (const name of ATTRIBUTES) if (this.hasAttribute(name)) o[name] = this.getAttribute(name);
    if (this.#data) for (const k of Object.keys(this.#data)) o[k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())] = this.#data[k];
    if (!o.width) o.width = this.#width || 360;
    o.autoTheme = pageTheme() || (this.#dark ? this.#dark.matches ? "dark" : "light" : "dark");
    return o;
  }
  /** Redraws the chart without replaying its entrance animation. */
  refresh() {
    if (this.#rendered) this.#render();
  }
  /** The chart as a standalone static SVG string. */
  toSVG(extra = {}) {
    return toStatic(render(this.chartType, { ...this.options, ...extra, animate: false }));
  }
  /** Saves the chart as an .svg file. */
  download(name) {
    const url = URL.createObjectURL(new Blob([this.toSVG()], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `${(name || this.getAttribute("heading") || this.chartType).replace(/[^\w-]+/g, "-").toLowerCase()}.svg`
    });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  #ro = null;
  #box = null;
  #tipEl = null;
  #live = null;
  #table = null;
  #at = -1;
  #dark = null;
  #width = 0;
  #rendered = false;
  #queued = false;
  #data = null;
  // Only charts on auto follow the viewer's setting; light, dark and custom themes stay as set.
  #onScheme = () => {
    const t = this.options.theme;
    if (!t || t === "auto") this.refresh();
  };
  #render() {
    if (!this.shadowRoot) return;
    const w = Math.round(this.getBoundingClientRect?.().width || 0);
    this.#width = w > 0 ? w : 360;
    const o = this.options;
    o.animate = !this.#rendered && !this.hasAttribute("static");
    let svg, data = null;
    try {
      svg = render(this.chartType, o);
      data = table(this.chartType, o);
    } catch (err) {
      svg = `<p style="font:13px ${SANS};color:#d63f7c">${esc(err.message)}</p>`;
    }
    const box = this.#box;
    box.innerHTML = svg.replace(/<title>[\s\S]*?<\/title>/, "");
    const img = box.querySelector("svg");
    if (img) {
      box.setAttribute("aria-label", img.getAttribute("aria-label"));
      img.removeAttribute("role");
      img.removeAttribute("aria-label");
      img.setAttribute("aria-hidden", "true");
    } else {
      box.removeAttribute("aria-label");
    }
    const hide = this.hasAttribute("hide-values") && this.getAttribute("hide-values") !== "false";
    const keys = !!img && !this.hasAttribute("no-tooltips") && !hide;
    this.shadowRoot.getElementById("h").textContent = "Use the arrow keys to step through the values." + (this.hasAttribute("clickable") ? " Press Enter to select one." : "");
    if (keys) {
      box.setAttribute("tabindex", "0");
      box.setAttribute("aria-describedby", "h");
    } else {
      box.removeAttribute("tabindex");
      box.removeAttribute("aria-describedby");
    }
    let fg = THEMES[o.autoTheme === "light" ? "light" : "dark"].fg;
    try {
      fg = resolveTheme(o.theme, o.autoTheme).fg;
    } catch {
    }
    box.style.color = fg;
    box.style.borderRadius = `${o.frame === "none" ? 4 : clamp(+o.corners || 22, 0, 60)}px`;
    this.#table.innerHTML = data && data.rows.length && !hide ? tableHTML(o.heading, data) : "";
    if (this.#at >= 0 && keys && this.shadowRoot.activeElement === box) this.#show(this.#at);
    else this.#at = -1;
    this.#rendered = true;
    this.dispatchEvent(new CustomEvent("bezel-render", { bubbles: true }));
  }
  #tip(e) {
    if (this.hasAttribute("no-tooltips")) return;
    const target = e.target?.closest?.("[data-tip]");
    if (!target) {
      this.#tipEl.classList.remove("on");
      return;
    }
    this.#place(target, e.clientX, e.clientY);
  }
  /** Shows the tooltip for a mark at a point on screen. */
  #place(mark, x, y) {
    const tip = this.#tipEl;
    tip.textContent = mark.getAttribute("data-tip");
    const box = this.getBoundingClientRect?.() || { left: 0, top: 0, width: 0 };
    const half = tip.offsetWidth / 2;
    tip.style.left = `${clamp(x - box.left, half, Math.max(half, box.width - half))}px`;
    tip.style.top = `${y - box.top}px`;
    tip.classList.add("on");
  }
  /** Every value the arrow keys visit, in order. Donuts mark their slices data-skip, as the legend rows repeat them. */
  #marks() {
    return [...this.#box.querySelectorAll("[data-tip]:not([data-skip])")];
  }
  #key(e) {
    const marks = this.#marks(), n = marks.length;
    if (!n) return;
    let i = this.#at, step = STEPS[e.key];
    if (step) {
      if (this.chartType === "heatmap" && /Left|Right/.test(e.key)) step *= 7;
      if (this.chartType === "matrix" && /Up|Down/.test(e.key)) step *= marks.filter((m) => m.getAttribute("data-s") === "0").length;
      i = i < 0 ? step > 0 ? 0 : n - 1 : clamp(i + step, 0, n - 1);
    } else if (e.key === "Home" || e.key === "End") {
      i = e.key === "Home" ? 0 : n - 1;
    } else if ((e.key === "Enter" || e.key === " ") && this.#at >= 0) {
      e.preventDefault();
      this.#select(this.#marks()[this.#at]);
      return;
    } else {
      if (e.key === "Escape") this.#clear();
      return;
    }
    e.preventDefault();
    this.#show(i, true);
  }
  /** Outlines value i, shows its tooltip and, when say is set, reads it out. */
  #show(i, say2) {
    const marks = this.#marks();
    if (!marks.length) return;
    i = clamp(i, 0, marks.length - 1);
    this.#box.querySelector(".k")?.classList.remove("k");
    const mark = marks[i], r = mark.getBoundingClientRect?.() || { left: 0, top: 0, width: 0 };
    mark.classList.add("k");
    this.#at = i;
    this.#place(mark, r.left + r.width / 2, r.top);
    if (say2) this.#live.textContent = `${mark.getAttribute("data-tip").replace(/\n/g, ", ")}. ${i + 1} of ${marks.length}`;
  }
  /**
   * Fires bezel-click for a clicked bar, point, slice or row. detail has the chart type, the item's index, its series
   * index and name when it has just one, its label, its value (a number, or one per series where the item covers
   * several, and [x, y] on a scatter) and the tooltip text. On a matrix, index and label are the cell's column, and
   * series and seriesName its row.
   */
  #select(mark) {
    if (!mark?.hasAttribute?.("data-i")) return;
    const o = this.options, index = +mark.getAttribute("data-i");
    const s = mark.hasAttribute("data-s") ? +mark.getAttribute("data-s") : null;
    const v = (mark.getAttribute("data-v") || "").split(",").map((x) => x === "" ? null : +x);
    this.dispatchEvent(new CustomEvent("bezel-click", {
      bubbles: true,
      detail: {
        type: this.chartType,
        index,
        series: s,
        seriesName: s == null ? null : list(this.chartType === "matrix" ? o.rows : o.series)[s] ?? null,
        label: list(o.labels)[index] ?? null,
        value: v.length === 1 ? v[0] : v,
        text: mark.getAttribute("data-tip")
      }
    }));
  }
  #clear() {
    this.#box.querySelector(".k")?.classList.remove("k");
    this.#tipEl.classList.remove("on");
    this.#live.textContent = "";
    this.#at = -1;
  }
};
function tableHTML(caption, { head, rows }) {
  const cells = (row) => row.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("");
  return `<table><caption>${esc(caption || "Chart data")}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${cells(r)}</tr>`).join("")}</tbody></table>`;
}
function define(type) {
  if (typeof customElements === "undefined" || typeof HTMLElement === "undefined") return;
  if (!customElements.get(`bezel-${type}`)) {
    customElements.define(`bezel-${type}`, class extends BezelChart {
      get chartType() {
        return type;
      }
    });
  }
  if (!customElements.get("bezel-chart")) customElements.define("bezel-chart", class extends BezelChart {
  });
}

// src/entries/spark.js
register("spark", spark);
define("spark");

// src/core/series.js
function niceScale(min, max, count) {
  if (min === max) {
    if (min === 0) max = 1;
    else {
      var p = Math.abs(min) * 0.1;
      min -= p;
      max += p;
    }
  }
  var step0 = (max - min) / (count || 4);
  var mag = Math.pow(10, Math.floor(Math.log10(step0)));
  var err = step0 / mag;
  var step = (err <= 1 ? 1 : err <= 2 ? 2 : err <= 5 ? 5 : 10) * mag;
  var lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, ticks = [];
  for (var t = lo; t <= hi + step / 2; t += step) ticks.push(+t.toFixed(10));
  return { lo, hi, ticks };
}
function legend(names, pal, th, x0, y0, w, key2, kw) {
  var x = x0, y = y0, s = "", off = kw || 13;
  names.forEach(function(nm, k) {
    var wd = off + tw(nm, 12) + 16;
    if (x > x0 && x + wd - 16 > x0 + w) {
      x = x0;
      y += 20;
    }
    s += (key2 ? key2(k, x, y) : '<circle cx="' + r2(x + 4) + '" cy="' + r2(y + 6) + '" r="4" fill="' + pal[k % pal.length] + '"/>') + text(x + off, y + 10, nm, 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"');
    x += wd;
  });
  return { svg: s, height: y - y0 + 24 };
}
var DASHES = { solid: "", dashed: "7 5", dotted: "1 5", dashdot: "9 4 1 4" };
var SHAPES = ["circle", "square", "triangle", "diamond"];
var PATTERNS = ["solid", "stripes", "dots", "grid"];
function styleOf(v, names, off) {
  if (v == null || v === false || v === "none" || v === "false") return null;
  var l = v === true || v === "" || v === "auto" ? names : list(v).map(function(s) {
    return names.indexOf(s) < 0 ? off : s;
  });
  if (!l.length) return null;
  return function(k) {
    return l[k % l.length];
  };
}
function marker(kind, x, y, r, attrs) {
  var a = r * 1.15, b = r * 0.85;
  if (kind === "square") return '<rect x="' + r2(x - b) + '" y="' + r2(y - b) + '" width="' + r2(2 * b) + '" height="' + r2(2 * b) + '" rx="1"' + attrs + "/>";
  if (kind === "triangle") return '<path d="M' + r2(x) + "," + r2(y - a) + "L" + r2(x + a) + "," + r2(y + b) + "L" + r2(x - a) + "," + r2(y + b) + 'Z"' + attrs + "/>";
  if (kind === "diamond") return '<path d="M' + r2(x) + "," + r2(y - a * 1.1) + "L" + r2(x + a) + "," + r2(y) + "L" + r2(x) + "," + r2(y + a * 1.1) + "L" + r2(x - a) + "," + r2(y) + 'Z"' + attrs + "/>";
  return '<circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(r) + '"' + attrs + "/>";
}
function pattern(id, kind, c, bg) {
  var ink = ' stroke="' + bg + '" stroke-opacity=".55" stroke-width="1.5"';
  return '<pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"' + (kind === "dots" ? "" : ' patternTransform="rotate(45)"') + '><rect width="6" height="6" fill="' + c + '"/>' + (kind === "dots" ? '<circle cx="3" cy="3" r="1.3" fill="' + bg + '" fill-opacity=".55"/>' : '<path d="M3,0V6' + (kind === "grid" ? "M0,3H6" : "") + '"' + ink + "/>") + "</pattern>";
}
function axisWidth(ticks) {
  return Math.max.apply(null, ticks.map(function(t) {
    return tw(t, 10, true);
  })) + 10;
}
function seriesTable(o, total2) {
  var S = series(o.values), names = list(o.series), labels = list(o.labels), rows = [];
  var n = Math.max.apply(null, [0].concat(S.map(function(s) {
    return s.length;
  })));
  for (var i = 0; i < n; i++) {
    var row = [labels[i] || "#" + (i + 1)], t = 0;
    S.forEach(function(s) {
      row.push(i < s.length ? fmt(s[i], o) : "");
      t += i < s.length ? s[i] : 0;
    });
    if (total2) row.push(fmt(t, o));
    rows.push(row);
  }
  var head = S.length > 1 || names.length ? S.map(function(_, k) {
    return names[k] || "Series " + (k + 1);
  }) : ["Value"];
  return { head: ["Label"].concat(head, total2 ? ["Total"] : []), rows };
}

// src/core/warn.js
var warned = {};
function warnOnce(msg) {
  if (warned[msg] || typeof console === "undefined") return;
  warned[msg] = true;
  console.warn("bezel-charts: " + msg);
}

// src/core/steps.js
var MAX_STEPS = 20;
function stepScale(lo, hi, step) {
  var st = +step;
  if (!(st > 0) || !isFinite(st)) {
    warnOnce('step="' + step + '" is not a positive number, so the axis picks its own steps.');
    return null;
  }
  var a = Math.floor(lo / st + 1e-9) * st, b = Math.ceil(hi / st - 1e-9) * st;
  if (b <= a) b = a + st;
  var count = Math.round((b - a) / st), ticks = [];
  if (count > MAX_STEPS) {
    warnOnce('step="' + step + '" would draw ' + (count + 1) + " gridlines, more than " + (MAX_STEPS + 1) + ", so the axis picks its own steps.");
    return null;
  }
  for (var i = 0; i <= count; i++) ticks.push(+(a + i * st).toFixed(10));
  return { lo: ticks[0], hi: ticks[count], ticks };
}

// src/core/time.js
var HOUR = 36e5;
var DAY = 864e5;
function parseDates(o, n) {
  var d = list(o.dates);
  if (!n || d.length < n) return null;
  var out = [];
  for (var i = 0; i < n; i++) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(String(d[i]).trim());
    if (!m) return null;
    out.push(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
  }
  return out;
}
function fmt2(lang, opt) {
  try {
    return new Intl.DateTimeFormat(lang, Object.assign({ timeZone: "UTC" }, opt));
  } catch (e) {
    return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: "UTC" }, opt));
  }
}
var pad = function(n) {
  return (n < 10 ? "0" : "") + n;
};
var clock = function(t) {
  var d = new Date(t);
  return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes());
};
function dateText(t, lang, withTime) {
  return fmt2(lang, { day: "numeric", month: "short", year: "numeric" }).format(new Date(t)) + (withTime ? " " + clock(t) : "");
}
function hasTimes(T) {
  return T.some(function(t) {
    return t % DAY !== 0;
  });
}
var STEPS2 = [
  ["h", 1],
  ["h", 3],
  ["h", 6],
  ["h", 12],
  ["d", 1],
  ["d", 2],
  ["w", 1],
  ["w", 2],
  ["m", 1],
  ["m", 2],
  ["m", 3],
  ["m", 6],
  ["y", 1],
  ["y", 2],
  ["y", 5],
  ["y", 10],
  ["y", 20],
  ["y", 50],
  ["y", 100]
];
var ROUGH = { h: HOUR, d: DAY, w: 7 * DAY, m: 30.44 * DAY, y: 365.25 * DAY };
function ticksFor(t0, t1, unit, k) {
  var out = [], t;
  if (unit === "h" || unit === "d" || unit === "w") {
    var size = unit === "h" ? HOUR * k : DAY * (unit === "w" ? 7 * k : k);
    var from = unit === "w" ? 4 * DAY : 0;
    for (t = Math.ceil((t0 - from) / size) * size + from; t <= t1; t += size) out.push(t);
    return out;
  }
  var d = new Date(t0), y = d.getUTCFullYear(), mo = unit === "m" ? d.getUTCMonth() : 0;
  for (; ; ) {
    t = Date.UTC(y, mo, 1);
    if (t > t1) return out;
    if (t >= t0 && (unit === "m" ? mo % k === 0 : y % k === 0)) out.push(t);
    if (unit === "m") {
      mo++;
      if (mo === 12) {
        mo = 0;
        y++;
      }
    } else y++;
  }
}
function dateTicks(t0, t1, room, lang) {
  var most = Math.max(2, Math.floor(room / 64)), span = t1 - t0;
  for (var i = 0; i < STEPS2.length; i++) {
    var unit = STEPS2[i][0], k = STEPS2[i][1];
    if (span / (ROUGH[unit] * k) > most + 2) continue;
    var ticks = ticksFor(t0, t1, unit, k);
    if (ticks.length > most) continue;
    var dm = fmt2(lang, { day: "numeric", month: "short" }), my = fmt2(lang, { month: "short", year: "numeric" }), mm = fmt2(lang, { month: "short" });
    return ticks.map(function(t, j) {
      var d = new Date(t), text2;
      if (unit === "h") text2 = t % DAY === 0 ? dm.format(d) : clock(t);
      else if (unit === "d" || unit === "w") text2 = dm.format(d);
      else if (unit === "m") text2 = d.getUTCMonth() === 0 || j === 0 ? my.format(d) : mm.format(d);
      else text2 = String(d.getUTCFullYear());
      return { t, text: text2 };
    });
  }
  return [];
}
function pointName(labels, T, i, lang, timed) {
  return labels[i] || (T ? dateText(T[i], lang, timed) : "#" + (i + 1));
}
function datedTable(t, o, n) {
  var T = parseDates(o, n), labels = list(o.labels);
  if (!T) return t;
  var timed = hasTimes(T);
  t.head[0] = "Date";
  t.rows.forEach(function(r, i) {
    if (!labels[i]) r[0] = dateText(T[i], o.lang || "en-GB", timed);
  });
  return t;
}

// src/core/xy.js
function xyFrame(o, th, c, x0, y0, w, h) {
  var s = "", top = y0, n = c.n, labels = c.labels, T = c.dates;
  if (c.names) {
    var lg = legend(c.names, c.pal, th, x0, top, w, c.key, c.kw);
    s += lg.svg;
    top += lg.height;
  }
  var mn = c.lo, mx = c.hi;
  if (has(o.goal)) {
    mn = Math.min(mn, +o.goal);
    mx = Math.max(mx, +o.goal);
  }
  if (c.zero) {
    mn = Math.min(0, mn);
    mx = Math.max(0, mx);
  }
  var hasMin = isFinite(c.min), hasMax = isFinite(c.max);
  if (hasMin && hasMax && c.min >= c.max) hasMin = hasMax = false;
  var sc = c.log ? logScale(hasMin && c.min > 0 ? c.min : c.posLo, hasMax && c.max > 0 ? c.max : c.posHi) : hasMin || hasMax ? fixedScale(hasMin ? c.min : mn, hasMax ? c.max : mx, hasMin, hasMax, o.step) : has(o.step) && stepScale(mn, mx, o.step) || niceScale(mn, mx, 4);
  var sh = axisShort(sc.ticks), tl = sc.ticks.map(function(t) {
    return c.tick(t, sh);
  });
  var axisW = Math.max.apply(null, tl.map(function(t) {
    return tw(t, 10, true);
  })) + 10;
  var bottom = labels.length || T ? 20 : 4;
  var px = x0 + axisW, pw = w - axisW, ph = h - (top - y0) - bottom;
  var t0 = T ? Math.min.apply(null, T) : 0, span = T ? Math.max.apply(null, T) - t0 : 0;
  var X = T ? function(i2) {
    return span ? px + (T[i2] - t0) / span * pw : px + pw / 2;
  } : function(i2) {
    return n === 1 ? px + pw / 2 : px + i2 * pw / (n - 1);
  };
  var Y = sc.log ? function(v) {
    return top + ph - (Math.log10(v) - sc.a) / (sc.b - sc.a) * ph;
  } : function(v) {
    return top + ph - (v - sc.lo) / (sc.hi - sc.lo) * ph;
  };
  var clip = "";
  if (hasMin || hasMax) {
    var cid = newId("c");
    s += '<defs><clipPath id="' + cid + '"><rect x="' + r2(px - 4) + '" y="' + r2(top - 4) + '" width="' + r2(pw + 8) + '" height="' + r2(ph + 8) + '"/></clipPath></defs>';
    clip = ' clip-path="url(#' + cid + ')"';
  }
  sc.ticks.forEach(function(t, i2) {
    var y = Y(t);
    s += '<line x1="' + r2(px) + '" x2="' + r2(px + pw) + '" y1="' + r2(y) + '" y2="' + r2(y) + '" stroke="' + th.grid + '"' + (t === 0 ? "" : ' stroke-dasharray="2 4"') + "/>" + text(px - 8, y + 3.5, tl[i2], small(th, 10, 'text-anchor="end"'));
  });
  if (T) {
    dateTicks(t0, t0 + span, pw, o.lang || "en-GB").forEach(function(d) {
      var half = tw(d.text, 10, true) / 2, x = span ? px + (d.t - t0) / span * pw : px + pw / 2;
      s += text(clamp(x, px + half, px + pw - half), top + ph + 15, d.text, small(th, 10, 'text-anchor="middle"'));
    });
  } else if (labels.length) {
    var every = Math.max(1, Math.ceil(n * (Math.max.apply(null, labels.map(function(l) {
      return tw(l, 10, true);
    })) + 10) / pw));
    for (var i = 0; i < n; i += every) {
      if (labels[i] == null) continue;
      var anchor = n > 1 && i === 0 ? "start" : n > 1 && i === n - 1 ? "end" : "middle";
      s += text(X(i), top + ph + 15, labels[i], small(th, 10, 'text-anchor="' + anchor + '"'));
    }
  }
  s += noteMarks(th, noteLayout(c.notes, n, function(i2) {
    var x = X(i2);
    return { c: x, l: x, r: x };
  }, px, pw), top, top + ph);
  return { svg: s, X, Y, px, pw, top, ph, clip, uneven: !!T };
}
function fixedScale(lo, hi, hasMin, hasMax, step) {
  var nice = has(step) && stepScale(lo, hi, step) || niceScale(lo, hi, 4), a = hasMin ? lo : nice.lo, b = hasMax ? hi : nice.hi, step = nice.ticks[1] - nice.ticks[0];
  var ticks = nice.ticks.filter(function(t) {
    return t >= a - step * 1e-9 && t <= b + step * 1e-9;
  });
  if (hasMin && (!ticks.length || ticks[0] - a > step * 0.4)) ticks.unshift(a);
  if (hasMax && (!ticks.length || b - ticks[ticks.length - 1] > step * 0.4)) ticks.push(b);
  return { lo: a, hi: b, ticks };
}
function logScale(lo, hi) {
  var a = Math.floor(Math.log10(lo)), b = Math.ceil(Math.log10(hi)), ticks = [];
  if (b === a) b++;
  for (var e = a; e <= b; e++) {
    var p = Number("1e" + e);
    ticks.push(p);
    if (b - a <= 2 && e < b) ticks.push(2 * p, 5 * p);
  }
  return { log: true, a, b, lo: ticks[0], hi: ticks[ticks.length - 1], ticks };
}
function xyFinish(o, th, f, n, tip, S) {
  var g = has(o.goal) ? f.Y(+o.goal) : NaN;
  var s = isFinite(g) ? goalLine(o, th, f.px, f.px + f.pw, g) : "";
  var step = n > 1 ? f.pw / (n - 1) : f.pw, X = f.X;
  for (var j = 0; j < n; j++) {
    if (!f.uneven) {
      s += hit(X(j) - step / 2, f.top, step, f.ph, tip(j), j, at(S, j));
      continue;
    }
    var l = j ? (X(j - 1) + X(j)) / 2 : X(0) - (n > 1 ? (X(1) - X(0)) / 2 : f.pw / 2);
    var r = j < n - 1 ? (X(j) + X(j + 1)) / 2 : X(j) + (n > 1 ? (X(j) - X(j - 1)) / 2 : f.pw / 2);
    s += hit(l, f.top, Math.max(1, r - l), f.ph, tip(j), j, at(S, j));
  }
  return s;
}

// src/core/lines.js
function lineKey(pal, dashOf, markOf, bg) {
  return function(k, x, y) {
    var c = pal[k % pal.length], dk = dashOf ? DASHES[dashOf(k)] : "", mk = markOf ? markOf(k) : "none";
    return '<line x1="' + r2(x) + '" x2="' + r2(x + 18) + '" y1="' + r2(y + 6) + '" y2="' + r2(y + 6) + '" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"' + (dk ? ' stroke-dasharray="' + dk + '"' : "") + "/>" + (mk !== "none" ? marker(mk, x + 9, y + 6, 3.5, ' fill="' + c + '" stroke="' + bg + '" stroke-width="1.5"') : "");
  };
}
function seriesLine(o, d, c, k, dk) {
  return dk ? '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + dk + '"' + anim(o, "bzc-a", k * 0.15) + "/>" : '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1' + (o.animate ? ";animation-delay:" + k * 0.15 + "s" : "") + '"' + (o.animate ? ' class="bzc-d"' : "") + "/>";
}
function pointMarks(o, mk, ys, X, Y, c, bg, k) {
  var s = "", every = Math.ceil(ys.length / 40);
  ys.forEach(function(y, i) {
    if (!isFinite(Y(y))) return;
    if (i % every === 0 || i === ys.length - 1) s += marker(mk, X(i), Y(y), 3.5, ' fill="' + c + '" stroke="' + bg + '" stroke-width="1.5"' + anim(o, "bzc-a", 0.6 + k * 0.15));
  });
  return s;
}
function runsPath(runs, straight) {
  return runs.map(function(r) {
    return pathOf(r, straight);
  }).join("");
}
function loneDots(runs, c, all) {
  return runs.map(function(r, q) {
    return r.length === 1 && (all || q < runs.length - 1) ? '<circle cx="' + r2(r[0][0]) + '" cy="' + r2(r[0][1]) + '" r="2.5" fill="' + c + '"/>' : "";
  }).join("");
}

// src/core/bands.js
var MID_DASHES = ["dashed", "dotted", "dashdot"];
function bandsOf(o, pal, k) {
  var B;
  if (Array.isArray(o.bands)) {
    B = o.bands.filter(function(b) {
      return b && typeof b === "object";
    }).map(function(b) {
      return { low: nums(b.low), high: nums(b.high), mid: nums(b.mid), name: b.name, color: b.color };
    });
  } else {
    var L = series(o.bandLow), H = series(o.bandHigh), M = series(o.bandMid), names = list(o.bandSeries), cols = list(o.bandColor);
    B = [];
    for (var j = 0; j < Math.max(L.length, H.length, M.length); j++) B.push({ low: L[j] || [], high: H[j] || [], mid: M[j] || [], name: names[j], color: cols[j] });
  }
  return B.map(function(b, j2) {
    return {
      low: b.low,
      high: b.high,
      mid: b.mid,
      name: has(b.name) ? String(b.name) : "Band " + (j2 + 1),
      color: has(b.color) ? String(b.color) : pal[(k + j2) % pal.length],
      dash: MID_DASHES[j2 % MID_DASHES.length],
      n: Math.max(b.low.length, b.high.length, b.mid.length)
    };
  });
}
function bandAt(B, i) {
  return B.some(function(b) {
    return ok(b.low[i]) || ok(b.high[i]) || ok(b.mid[i]);
  });
}
function bandValues(B) {
  return [].concat.apply([], B.map(function(b) {
    return b.low.concat(b.high, b.mid);
  }));
}
function bandKey(b, x, y) {
  return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="18" height="10" rx="2" fill="' + b.color + '" fill-opacity=".28"/>' + (!b.mid.some(ok) ? "" : '<line x1="' + r2(x + 1) + '" x2="' + r2(x + 17) + '" y1="' + r2(y + 6) + '" y2="' + r2(y + 6) + '" stroke="' + b.color + '" stroke-width="2" stroke-dasharray="' + DASHES[b.dash] + '"/>');
}
function drawBands(o, B, X, Y, straight, bg, k0) {
  var s = "";
  B.forEach(function(b, j) {
    var hi = [], lo = [];
    for (var i = 0; i < b.n; i++) {
      hi.push([X(i), Y(b.high[i])]);
      lo.push([X(i), Y(b.low[i])]);
    }
    var runs = runsOf(hi.map(function(p, i2) {
      return [i2, isFinite(p[1]) && isFinite(lo[i2][1]) ? 1 : NaN];
    }));
    var fill = "", edge = "";
    runs.forEach(function(r) {
      var a = r[0][0], z = r[r.length - 1][0] + 1, top = hi.slice(a, z), base = lo.slice(a, z);
      fill += pathOf(top, straight) + pathOf(base.slice().reverse(), straight).replace(/^M/, "L") + "Z";
      edge += pathOf(top, straight) + pathOf(base, straight);
    });
    if (fill) {
      s += '<path d="' + fill + '" fill="' + b.color + '" fill-opacity=".2"' + anim(o, "bzc-a", j * 0.1) + '/><path d="' + edge + '" fill="none" stroke="' + b.color + '" stroke-opacity=".5" stroke-width="1"' + anim(o, "bzc-a", j * 0.1) + "/>";
    }
  });
  B.forEach(function(b, j) {
    var mid = runsOf(b.mid.map(function(v, i) {
      return [X(i), Y(v)];
    }));
    if (!mid.length) return;
    var e = mid[mid.length - 1], last = e[e.length - 1];
    s += seriesLine(o, mid.map(function(r) {
      return pathOf(r, straight);
    }).join(""), b.color, k0 + j, DASHES[b.dash]) + '<circle cx="' + r2(last[0]) + '" cy="' + r2(last[1]) + '" r="3.5" fill="' + b.color + '" stroke="' + bg + '" stroke-width="2"/>';
  });
  return s;
}
function bandTip(b, i, o) {
  var lo = b.low[i], hi = b.high[i], mid = b.mid[i], range = ok(lo) && ok(hi);
  if (!range && !ok(mid)) return "";
  if (range && lo === hi && (!ok(mid) || mid === lo)) return "\n" + b.name + ": " + fmt(lo, o);
  return "\n" + b.name + ": " + (range ? fmt(lo, o) + " to " + fmt(hi, o) : "") + (ok(mid) ? (range ? ", mid " : "mid ") + fmt(mid, o) : "");
}
function bandTable(t, B, o, n) {
  B.forEach(function(b) {
    var mids = b.mid.some(ok);
    t.head.push(b.name + " low");
    if (mids) t.head.push(b.name + " mid");
    t.head.push(b.name + " high");
    for (var i = 0; i < n; i++) {
      var cell = function(v) {
        return i < v.length ? fmt(v[i], o) : "";
      };
      t.rows[i].push(cell(b.low));
      if (mids) t.rows[i].push(cell(b.mid));
      t.rows[i].push(cell(b.high));
    }
  });
  return t;
}

// src/charts/line.js
function line(o, th) {
  var S = series(o.values), names = list(o.series), labels = list(o.labels), pal = palette(o, th), B = bandsOf(o, pal, S.length);
  var h = num(o.height, 170), n = Math.max.apply(null, [0].concat(S.map(function(s) {
    return s.length;
  }), B.map(function(b) {
    return b.n;
  })));
  var notes = parseNotes(o, labels), multi = S.length > 1 || names.length > 0 || B.length > 0;
  var st = statOf(S[0] || [], o, "");
  var dashOf = styleOf(o.dash, Object.keys(DASHES), "solid"), markOf = styleOf(o.markers, SHAPES, "none");
  var bg = o.background || th.tile;
  var key2 = (dashOf || markOf || B.length) && lineKey(pal, dashOf, markOf, bg);
  if (B.length) key2 = /* @__PURE__ */ (function(lk) {
    return function(k, x, y) {
      return k < S.length ? lk(k, x, y) : bandKey(B[k - S.length], x, y);
    };
  })(key2);
  var nameOf = function(k) {
    return names[k] || "Series " + (k + 1);
  };
  var T = parseDates(o, n), timed = T && hasTimes(T), lang = o.lang || "en-GB";
  var flat = [].concat.apply([], S), all = real(flat.concat(bandValues(B))), pos = all.filter(function(v) {
    return v > 0;
  });
  if (has(o.goal) && +o.goal > 0) pos.push(+o.goal);
  var log = bool(o.log) && pos.length > 0, fill = B.length && !has(o.fill) ? "none" : fillOf(o);
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!all.length) return emptyState(th, x0, y0, w, h2);
    var f = xyFrame(o, th, {
      n,
      names: multi ? S.map(function(_, k) {
        return nameOf(k);
      }).concat(B.map(function(b) {
        return b.name;
      })) : null,
      pal,
      key: key2,
      kw: key2 && 24,
      lo: Math.min.apply(null, all),
      hi: Math.max.apply(null, all),
      zero: bool(o.zero),
      labels,
      notes,
      tick: function(t, sh) {
        return fmt(t, o, sh);
      },
      dates: T,
      min: has(o.min) ? +o.min : NaN,
      max: has(o.max) ? +o.max : NaN,
      log,
      posLo: log ? Math.min.apply(null, pos) : 0,
      posHi: log ? Math.max.apply(null, pos) : 0
    }, x0, y0, w, h2);
    var s = f.svg + (f.clip ? "<g" + f.clip + ">" : ""), X = f.X, Y = f.Y, px = f.px, pw = f.pw, top = f.top, ph = f.ph;
    if (B.length) s += drawBands(o, B, X, Y, bool(o.straight), bg, S.length);
    S.forEach(function(v, k) {
      var c = pal[k % pal.length];
      var P = v.map(function(y, i) {
        return [X(i), Y(y)];
      });
      if (P.length === 1) P = [[px, P[0][1]], [px + pw, P[0][1]]];
      var runs = runsOf(P);
      if (!runs.length) return;
      var d = runsPath(runs, bool(o.straight));
      P = [].concat.apply([], runs);
      if ((fill === "all" || fill === "first" && k === 0) && !log) {
        var g = newId("g");
        s += '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="' + (fill === "all" && S.length > 1 ? ".16" : ".26") + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient></defs><path d="' + runs.map(function(r) {
          return pathOf(r, bool(o.straight)) + "L" + r2(r[r.length - 1][0]) + "," + r2(top + ph) + "L" + r2(r[0][0]) + "," + r2(top + ph) + "Z";
        }).join("") + '" fill="url(#' + g + ')"' + anim(o, "bzc-a") + "/>";
      }
      var mk = markOf ? markOf(k) : "none";
      s += seriesLine(o, d, c, k, dashOf ? DASHES[dashOf(k)] : "");
      if (mk !== "none") {
        s += pointMarks(o, mk, v, X, Y, c, bg, k);
      } else {
        s += loneDots(runs, c);
        var e = P[P.length - 1];
        s += '<circle cx="' + r2(e[0]) + '" cy="' + r2(e[1]) + '" r="4" fill="' + c + '" stroke="' + bg + '" stroke-width="2"/>';
      }
      if (bool(o.showValues)) v.forEach(function(y, i) {
        if (isFinite(Y(y))) s += text(X(i), Y(y) - 8, fmt(y, o, true), small(th, 9, 'text-anchor="middle"'));
      });
    });
    return s + (f.clip ? "</g>" : "") + xyFinish(o, th, f, n, function(j) {
      var tip = pointName(labels, T, j, lang, timed);
      var tips = B.map(function(b) {
        return bandTip(b, j, o);
      }).join("");
      S.forEach(function(v, k) {
        if (j < v.length && !(tips && !isFinite(v[j]))) tip += "\n" + (multi ? nameOf(k) + ": " : "") + fmtv(v[j], o);
      });
      return tip + tips;
    }, S);
  }, {
    stat: st,
    // A line that stops where the bands carry on, such as history before a forecast, isn't missing anything there.
    summary: S.length + " series" + (B.length ? " and " + B.length + (B.length === 1 ? " band" : " bands") : "") + " over " + n + " points" + gapNote(B.length ? [].concat.apply([], S.map(function(v) {
      return v.filter(function(_, i) {
        return !bandAt(B, i);
      });
    })) : flat)
  });
}
line.table = function(o) {
  var t = seriesTable(o), S = series(o.values), B = bandsOf(o, [""], S.length), labels = list(o.labels);
  var n = Math.max.apply(null, [t.rows.length].concat(B.map(function(b) {
    return b.n;
  })));
  for (var i = t.rows.length; i < n; i++) t.rows.push([labels[i] || "#" + (i + 1)].concat(S.map(function() {
    return "";
  })));
  return datedTable(B.length ? bandTable(t, B, o, n) : t, o, n);
};

// src/entries/line.js
register("line", line);
define("line");

// src/charts/area.js
function area(o, th) {
  var S = series(o.values), names = list(o.series), labels = list(o.labels), pal = palette(o, th);
  var h = num(o.height, 170), k = S.length, n = Math.max.apply(null, [0].concat(S.map(function(s) {
    return s.length;
  })));
  var mode = k > 1 ? o.stacked === "percent" ? "percent" : bool(o.stacked) ? "stack" : "" : "";
  var notes = parseNotes(o, labels), multi = k > 1 || names.length > 0;
  var nameOf = function(j2) {
    return names[j2] || "Series " + (j2 + 1);
  };
  var val = function(j2, i2) {
    return i2 < S[j2].length ? S[j2][i2] : 0;
  };
  var lows = S.map(function() {
    return [];
  }), highs = S.map(function() {
    return [];
  }), totals = [], pos = [];
  for (var i = 0; i < n; i++) {
    var up = 0, down = 0, t = 0, p = 0;
    for (var j = 0; j < k; j++) {
      t += val(j, i);
      p += Math.max(0, val(j, i));
    }
    totals.push(t);
    pos.push(p);
    for (j = 0; j < k; j++) {
      var v = mode === "percent" ? p ? Math.max(0, val(j, i)) / p * 100 : 0 : val(j, i);
      if (mode && !ok(t)) {
        lows[j].push(NaN);
        highs[j].push(NaN);
      } else if (!mode) {
        lows[j].push(ok(v) ? 0 : NaN);
        highs[j].push(v);
      } else if (v >= 0) {
        lows[j].push(up);
        up += v;
        highs[j].push(up);
      } else {
        lows[j].push(down);
        down += v;
        highs[j].push(down);
      }
    }
  }
  var edges = real([].concat.apply([], lows.concat(highs))), flat = [].concat.apply([], S);
  var dashOf = styleOf(o.dash, Object.keys(DASHES), "solid"), markOf = styleOf(o.markers, SHAPES, "none");
  var patOf = k > 1 ? styleOf(o.patterns, PATTERNS, "solid") : null, bg = o.background || th.tile, defs = "", fills = [];
  for (var q = 0; patOf && q < k; q++) {
    if (patOf(q) === "solid") continue;
    var pid = newId("g");
    defs += pattern(pid, patOf(q), pal[q % pal.length], bg);
    fills[q] = "url(#" + pid + ")";
  }
  var key2 = patOf ? function(j2, x, y) {
    return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2" fill="' + (fills[j2] || pal[j2 % pal.length]) + '"/>';
  } : (dashOf || markOf) && lineKey(pal, dashOf, markOf, bg);
  var T = parseDates(o, n), timed = T && hasTimes(T), lang = o.lang || "en-GB";
  var share = function(j2, i2) {
    return pos[i2] ? Math.round(Math.max(0, val(j2, i2)) / pos[i2] * 100) : 0;
  };
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!edges.length) return emptyState(th, x0, y0, w, h2);
    var f = xyFrame(o, th, {
      n,
      names: multi ? S.map(function(_, j2) {
        return nameOf(j2);
      }) : null,
      pal,
      key: key2,
      kw: key2 && (patOf ? 15 : 24),
      lo: Math.min.apply(null, edges),
      hi: Math.max.apply(null, edges),
      zero: true,
      labels,
      notes,
      dates: T,
      // Areas are measured from zero, so a min above zero would cut off their base: only max and a min at or below zero apply.
      min: has(o.min) && +o.min <= 0 ? +o.min : NaN,
      max: has(o.max) ? +o.max : NaN,
      tick: mode === "percent" ? function(t2, sh) {
        return fmt(t2, { lang: o.lang }, sh) + "%";
      } : function(t2, sh) {
        return fmt(t2, o, sh);
      }
    }, x0, y0, w, h2);
    var s = (defs ? "<defs>" + defs + "</defs>" : "") + f.svg + (f.clip ? "<g" + f.clip + ">" : ""), X = f.X, Y = f.Y;
    var pts = function(ys) {
      var P = ys.map(function(y, i2) {
        return [X(i2), Y(y)];
      });
      return P.length === 1 ? [[f.px, P[0][1]], [f.px + f.pw, P[0][1]]] : P;
    };
    var straight = bool(o.straight), alpha = mode ? ".8" : ".22";
    var shown = function(j2) {
      return mode ? highs[j2] : S[j2];
    };
    S.forEach(function(_, j2) {
      var top = pts(shown(j2)), base = pts(mode ? lows[j2] : shown(j2).map(function(y) {
        return ok(y) ? 0 : NaN;
      }));
      var d = runsOf(top.map(function(q2, i2) {
        return [i2, isFinite(q2[1]) && isFinite(base[i2][1]) ? 1 : NaN];
      })).map(function(r) {
        var a = r[0][0], b = r[r.length - 1][0] + 1;
        return pathOf(top.slice(a, b), straight) + pathOf(base.slice(a, b).reverse(), straight).replace(/^M/, "L") + "Z";
      }).join("");
      if (d) s += '<path d="' + d + '" fill="' + (fills[j2] || pal[j2 % pal.length]) + '" fill-opacity="' + alpha + '"' + (o.animate ? ' class="bzc-a" style="animation-delay:' + r2(j2 * 0.1) + 's"' : "") + "/>";
    });
    S.forEach(function(_, j2) {
      var c = pal[j2 % pal.length], ys = shown(j2), runs = runsOf(pts(ys)), mk = markOf ? markOf(j2) : "none";
      if (!runs.length) return;
      var P = [].concat.apply([], runs);
      s += seriesLine(o, runsPath(runs, straight), c, j2, dashOf ? DASHES[dashOf(j2)] : "");
      if (mk !== "none") s += pointMarks(o, mk, ys, X, Y, c, bg, j2);
      else {
        s += loneDots(runs, c, mode);
        if (!mode) s += '<circle cx="' + r2(P[P.length - 1][0]) + '" cy="' + r2(P[P.length - 1][1]) + '" r="4" fill="' + c + '" stroke="' + bg + '" stroke-width="2"/>';
      }
      if (bool(o.showValues) && !mode) ys.forEach(function(y, i2) {
        if (ok(y)) s += text(X(i2), Y(y) - 8, fmt(y, o, true), small(th, 9, 'text-anchor="middle"'));
      });
    });
    if (bool(o.showValues) && mode === "stack") {
      totals.forEach(function(t2, i2) {
        if (!ok(t2)) return;
        var top = Math.max.apply(null, highs.map(function(hs) {
          return hs[i2];
        }).concat([0]));
        s += text(X(i2), Y(top) - 8, fmt(t2, o, true), small(th, 9, 'text-anchor="middle"'));
      });
    }
    return s + (f.clip ? "</g>" : "") + xyFinish(o, th, f, n, function(i2) {
      var tip = pointName(labels, T, i2, lang, timed);
      S.forEach(function(ser, j2) {
        if (i2 < ser.length) tip += "\n" + (multi ? nameOf(j2) + ": " : "") + fmtv(ser[i2], o) + (mode === "percent" && ok(ser[i2]) ? " (" + share(j2, i2) + "%)" : "");
      });
      return tip + (mode ? "\nTotal: " + fmtv(totals[i2], o) : "");
    }, S);
  }, {
    stat: statOf(mode ? totals : S[0] || [], o, ""),
    summary: k + " series " + (mode === "percent" ? "as shares of each total" : mode ? "stacked" : "filled") + " over " + n + " points" + gapNote(flat)
  });
}
area.table = function(o) {
  var S = series(o.values), t = seriesTable(o, S.length > 1 && (o.stacked === "percent" || bool(o.stacked)));
  return datedTable(t, o, t.rows.length);
};

// src/entries/area.js
register("area", area);
define("area");

// src/charts/bars.js
var ANGLE = 40;
var ANGLE_MAX_CHARS = 24;
function bars(o, th) {
  var S = series(o.values), names = list(o.series), labels = list(o.labels), pal = palette(o, th);
  var k = S.length, n = Math.max.apply(null, [0].concat(S.map(function(s) {
    return s.length;
  })));
  var grouped = k > 1, horiz = bool(o.horizontal), stacked = grouped && bool(o.stacked);
  var many = !grouped && list(o.color).filter(Boolean).length > 1;
  var v0 = S[0] || [], flat = [].concat.apply([], S), all = real(flat);
  var sumOf = function(i, sign) {
    return S.reduce(function(t2, s) {
      return i < s.length && s[i] * sign > 0 ? t2 + s[i] : t2;
    }, 0);
  };
  var totals = [], ups = [], downs = [];
  var whole = function(i) {
    return S.every(function(s) {
      return i >= s.length || ok(s[i]);
    });
  };
  for (var t = 0; stacked && t < n; t++) {
    ups.push(sumOf(t, 1));
    downs.push(sumOf(t, -1));
    totals.push(whole(t) ? ups[t] + downs[t] : NaN);
  }
  var scale = stacked ? ups.concat(downs) : all;
  var top = scale.length ? Math.max.apply(null, scale) : 0;
  var neg = horiz && scale.length > 0 && Math.min.apply(null, scale) < 0;
  var nameOf = function(j) {
    return names[j] || "Series " + (j + 1);
  };
  var patOf = grouped ? styleOf(o.patterns, PATTERNS, "solid") : null, defs = "", fills = [];
  for (var p = 0; patOf && p < k; p++) {
    if (patOf(p) === "solid") continue;
    var pid = newId("g");
    defs += pattern(pid, patOf(p), pal[p % pal.length], o.background || th.tile);
    fills[p] = "url(#" + pid + ")";
  }
  var colourOf = function(j, i) {
    return grouped ? fills[j] || pal[j % pal.length] : many ? pal[i % pal.length] : pal[0];
  };
  var key2 = patOf && function(j, x, y) {
    return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2" fill="' + colourOf(j) + '"/>';
  };
  var opac = function(val) {
    return grouped || many || o.highlight === "none" || val === top ? 1 : 0.5;
  };
  var growX = function(val, delay) {
    if (!o.animate || !(val < 0)) return anim(o, "bzc-gx", delay);
    return ' class="bzc-gx" style="transform-origin:100% 50%' + (delay ? ";animation-delay:" + r2(delay) + "s" : "") + '"';
  };
  var labelOf = function(i) {
    return labels[i] || "#" + (i + 1);
  };
  var tipOf = function(i) {
    if (!grouped) return labelOf(i) + ": " + fmtv(v0[i], o);
    return labelOf(i) + S.map(function(s, j) {
      return i < s.length ? "\n" + nameOf(j) + ": " + fmtv(s[i], o) : "";
    }).join("") + (stacked ? "\nTotal: " + fmtv(totals[i], o) : "");
  };
  var d0 = dims(o);
  var legendH = grouped || names.length ? legend(S.map(function(_, j) {
    return nameOf(j);
  }), pal, th, 0, 0, d0.w, key2, key2 && 15).height : 0;
  var rows = stacked ? 1 : k, thin = grouped && !stacked;
  var subH = thin ? 10 : 14, subGap = 3;
  var rowH = horiz ? rows * subH + (rows - 1) * subGap + (thin ? 14 : 16) : 0;
  var goalH = horiz && n && has(o.goal) && (+o.goal > 0 || neg) ? 16 : 0;
  var h = horiz ? legendH + goalH + Math.max(1, n) * rowH - 6 : num(o.height, 140) + legendH;
  var best = v0.indexOf(Math.max.apply(null, real(v0).length ? real(v0) : [0]));
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!all.length) return emptyState(th, x0, y0, w, h2);
    var s = defs ? "<defs>" + defs + "</defs>" : "", top0 = y0;
    if (legendH) {
      s += legend(S.map(function(_, j) {
        return nameOf(j);
      }), pal, th, x0, y0, w, key2, key2 && 15).svg;
      top0 += legendH;
    }
    top0 += goalH;
    var lo = Math.min(0, Math.min.apply(null, scale)), hi = Math.max(0, top);
    if (has(o.goal)) {
      lo = Math.min(lo, +o.goal);
      hi = Math.max(hi, +o.goal);
    }
    if (hi === lo) hi = lo + 1;
    if (horiz) {
      var labW = labels.length ? Math.min(w * 0.4, Math.max.apply(null, labels.map(function(l) {
        return tw(l, 12);
      })) + 10) : 0;
      var vals = stacked ? [totals.map(function(x) {
        return fmt(x, o);
      })] : S.map(function(s2) {
        return s2.map(function(x) {
          return fmt(x, o);
        });
      });
      var valW = o.hideValues ? 4 : Math.max.apply(null, [].concat.apply([], vals).map(function(t2) {
        return tw(t2, thin ? 10 : 11, true);
      })) + 10;
      var bx = x0 + labW, bw = w - labW - valW, span = Math.max(hi, 0) || 1, zx = bx;
      if (neg) {
        span = hi - lo;
        zx = bx + (0 - lo) / span * bw;
      }
      for (var i = 0; i < n; i++) {
        var ry = top0 + i * rowH;
        if (labels[i] != null) s += text(x0, ry + (rowH - 6) / 2 + 4, trunc(labels[i], Math.floor(labW / 6.7)), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"');
        if (stacked) {
          s += neg ? stackRowNeg(i, bx, ry + 5, bw, span, zx) : stackRow(i, bx, ry + 5, bw, span);
          if (!o.hideValues) s += text(x0 + w, ry + 5 + subH / 2 + 3.8, vals[0][i], 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="11" font-weight="600"');
        } else {
          S.forEach(function(ser, j) {
            if (i >= ser.length) return;
            var val = ser[i], by = ry + (grouped ? 2 : 5) + j * (subH + subGap), len = Math.max(0, val) / span * bw;
            if (!grouped) s += '<rect x="' + r2(bx) + '" y="' + r2(by) + '" width="' + r2(bw) + '" height="' + subH + '" rx="' + subH / 2 + '" fill="' + th.grid + '" fill-opacity=".6"/>';
            if (neg) {
              len = Math.abs(val) / span * bw;
              if (len > 0) {
                s += '<rect x="' + r2(val < 0 ? zx - len : zx) + '" y="' + r2(by) + '" width="' + r2(len) + '" height="' + subH + '" rx="' + r2(Math.min(subH / 2, len / 2)) + '" fill="' + colourOf(j, i) + '" fill-opacity="' + opac(val) + '"' + growX(val, i * 0.06 + j * 0.03) + "/>";
              }
            } else if (len > 0) {
              s += '<rect x="' + r2(bx) + '" y="' + r2(by) + '" width="' + r2(Math.max(subH, len)) + '" height="' + subH + '" rx="' + subH / 2 + '" fill="' + colourOf(j, i) + '" fill-opacity="' + opac(val) + '"' + anim(o, "bzc-gx", i * 0.06 + j * 0.03) + "/>";
            }
            if (!o.hideValues) s += text(x0 + w, by + subH / 2 + 3.8, vals[j][i], 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="' + (grouped ? 10 : 11) + '" font-weight="600"');
          });
        }
        s += hit(x0, ry, w, rowH - 6, tipOf(i), i, at(S, i));
      }
      if (neg) s += '<line x1="' + r2(zx) + '" x2="' + r2(zx) + '" y1="' + r2(top0) + '" y2="' + r2(y0 + h2) + '" stroke="' + th.muted + '" stroke-opacity=".7"/>';
      if (goalH) {
        var gx = neg ? bx + (+o.goal - lo) / span * bw : bx + +o.goal / span * bw, glab = goalText(o), gw = tw(glab, 10, true);
        var glx = Math.max(bx + gw / 2, Math.min(bx + bw - gw / 2, gx));
        s += text(glx, top0 - goalH + 10, glab, small(th, 10, 'text-anchor="middle"'));
        s += '<line x1="' + r2(gx) + '" x2="' + r2(gx) + '" y1="' + r2(top0 - 2) + '" y2="' + r2(y0 + h2 + 2) + '" stroke="' + th.fg + '" stroke-opacity=".55" stroke-dasharray="3 3"/>';
      }
      return s;
    }
    function stackRow(i2, bx2, by, bw2, span2) {
      var out = '<rect x="' + r2(bx2) + '" y="' + r2(by) + '" width="' + r2(bw2) + '" height="' + subH + '" rx="' + subH / 2 + '" fill="' + th.grid + '" fill-opacity=".6"/>';
      var at2 = 0;
      S.forEach(function(ser, j) {
        var val = i2 < ser.length ? ser[i2] : 0, len = Math.max(0, val) / span2 * bw2;
        if (!(len > 0)) return;
        var gapL = at2 > 0 ? 1.5 : 0;
        out += '<rect x="' + r2(bx2 + at2 + gapL) + '" y="' + r2(by) + '" width="' + r2(Math.max(2, len - gapL)) + '" height="' + subH + '" rx="' + r2(Math.min(3, len / 2)) + '" fill="' + colourOf(j, i2) + '"' + anim(o, "bzc-gx", i2 * 0.06 + j * 0.03) + "/>";
        at2 += len;
      });
      return out;
    }
    function stackRowNeg(i2, bx2, by, bw2, span2, zx2) {
      var out = '<rect x="' + r2(bx2) + '" y="' + r2(by) + '" width="' + r2(bw2) + '" height="' + subH + '" rx="' + subH / 2 + '" fill="' + th.grid + '" fill-opacity=".6"/>';
      var right = 0, left = 0;
      S.forEach(function(ser, j) {
        var val = i2 < ser.length ? ser[i2] : 0, len = Math.abs(val) / span2 * bw2;
        if (!(len > 0)) return;
        var done = val < 0 ? left : right, gapL = done > 0 ? 1.5 : 0;
        var x = val < 0 ? zx2 - done - len : zx2 + done + gapL;
        out += '<rect x="' + r2(x) + '" y="' + r2(by) + '" width="' + r2(Math.max(2, len - gapL)) + '" height="' + subH + '" rx="' + r2(Math.min(3, len / 2)) + '" fill="' + colourOf(j, i2) + '"' + growX(val, i2 * 0.06 + j * 0.03) + "/>";
        if (val < 0) left += len;
        else right += len;
      });
      return out;
    }
    var ticks = null, tickText = [], axisW = 0;
    if (bool(o.axis) || has(o.step)) {
      var sc = has(o.step) && stepScale(lo, hi, o.step) || niceScale(lo, hi, 4), sh;
      lo = sc.lo;
      hi = sc.hi;
      ticks = sc.ticks;
      sh = axisShort(ticks);
      tickText = ticks.map(function(t2) {
        return fmt(t2, o, sh);
      });
      axisW = axisWidth(tickText);
      x0 += axisW;
      w -= axisW;
    }
    var labMax = labels.length ? Math.max.apply(null, labels.map(function(l) {
      return tw(l, 10, true);
    })) : 0;
    var every = labels.length ? Math.max(1, Math.ceil(n * (labMax + 8) / w)) : 1;
    var angled = bool(o.angleLabels) && every > 1, rad = ANGLE * Math.PI / 180;
    var labText = function(l) {
      return angled ? trunc(l, ANGLE_MAX_CHARS) : l;
    };
    if (angled) {
      var slot0 = w / n, lead = 0;
      labels.forEach(function(l, c2) {
        lead = Math.max(lead, Math.cos(rad) * tw(labText(l), 10, true) + 4 - (c2 + 0.5) * slot0);
      });
      lead = Math.min(Math.max(0, lead - axisW), w * 0.25);
      x0 += lead;
      w -= lead;
      every = 1;
    }
    var negLab = bool(o.showValues) && lo < 0 ? 14 : 0;
    var labDrop = angled ? Math.ceil(Math.sin(rad) * Math.min(labMax, tw("x".repeat(ANGLE_MAX_CHARS), 10, true))) + 18 : 20;
    var slotW = w / n, nl = noteLayout(parseNotes(o, labels), n, function(i2) {
      return { c: x0 + slotW * (i2 + 0.5), l: x0 + slotW * i2, r: x0 + slotW * (i2 + 1) };
    }, x0, w);
    var bottom = (labels.length ? labDrop : 2) + negLab, topPad = (bool(o.showValues) ? 16 : 4) + (nl.rows ? nl.height + 4 : 0);
    var ph = h2 - (top0 - y0) - bottom - topPad, py = top0 + topPad;
    var Y = function(x) {
      return py + ph - (x - lo) / (hi - lo) * ph;
    };
    var slot = w / n, groupW = Math.min(slot * (thin ? 0.78 : 0.62), thin ? k * 30 : 56);
    var gap = thin ? Math.min(3, groupW / k * 0.15) : 0, bwid = stacked ? groupW : (groupW - gap * (k - 1)) / k, Y0 = Y(0);
    var boxes = legendH ? [[x0, y0, w, legendH]] : [];
    if (labels.length) boxes.push([x0, py + ph + negLab + 4, w, h2 - (py + ph + negLab + 4 - y0)]);
    var valueBox = function(cx, ty, str, size) {
      var vw = tw(str, size, true);
      boxes.push([cx - vw / 2, ty - 9, vw, 12]);
    };
    if (nl.rows) s += noteMarks(th, nl, top0, py + ph);
    if (ticks) {
      ticks.forEach(function(t2, i2) {
        var ty = Y(t2);
        s += '<line x1="' + r2(x0) + '" x2="' + r2(x0 + w) + '" y1="' + r2(ty) + '" y2="' + r2(ty) + '" stroke="' + th.grid + '"' + (t2 === 0 ? "" : ' stroke-dasharray="2 4"') + "/>" + text(x0 - 8, ty + 3.5, tickText[i2], small(th, 10, 'text-anchor="end"'));
      });
    } else {
      s += '<line x1="' + x0 + '" x2="' + (x0 + w) + '" y1="' + r2(Y0) + '" y2="' + r2(Y0) + '" stroke="' + th.grid + '"/>';
    }
    for (var c = 0; c < n; c++) {
      var gx0 = x0 + c * slot + (slot - groupW) / 2;
      if (stacked) {
        s += stackColumn(c, gx0);
      } else {
        S.forEach(function(ser, j) {
          if (c >= ser.length) return;
          var val = ser[c], x = gx0 + j * (bwid + gap), y = Math.min(Y(val), Y0), bh = Math.abs(Y(val) - Y0);
          if (!ok(val)) {
            s += gapMark(x, bwid, Y0, th);
            return;
          }
          if (bh > 0.5) {
            s += '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(bwid) + '" height="' + r2(bh) + '" rx="' + r2(Math.min(6, bwid / 2, bh / 2)) + '" fill="' + colourOf(j, c) + '" fill-opacity="' + opac(val) + '"' + anim(o, val < 0 ? "bzc-gn" : "bzc-g", c * 0.05 + j * 0.03) + "/>";
            boxes.push([x, y, bwid, bh]);
          }
          if (bool(o.showValues)) {
            var vy = val < 0 ? Y(val) + 12 : Y(val) - 5, vs = fmt(val, o, true);
            s += text(
              x + bwid / 2,
              vy,
              vs,
              'text-anchor="middle" fill="' + th.fg + '" font-family="' + MONO + '" font-size="' + (grouped ? 9 : 10) + '" font-weight="600"'
            );
            valueBox(x + bwid / 2, vy, vs, grouped ? 9 : 10);
          }
        });
      }
      if (labels[c] != null && c % every === 0) {
        var lx = gx0 + groupW / 2, ly = py + ph + negLab + (angled ? 12 : 15);
        s += angled ? text(lx, ly, labText(labels[c]), small(th, 10, 'text-anchor="end" transform="rotate(-' + ANGLE + " " + r2(lx) + " " + r2(ly) + ')"')) : text(lx, ly, labels[c], small(th, 10, 'text-anchor="middle"'));
      }
      s += hit(x0 + c * slot, top0, slot, h2 - (top0 - y0), tipOf(c), c, at(S, c));
    }
    if (has(o.goal)) s += goalLine(o, th, x0, x0 + w, Y(+o.goal), goalSpot(o, th, x0, x0 + w, Y(+o.goal), boxes));
    return s;
    function stackColumn(c2, x) {
      var out = "", up = 0, down = 0;
      S.forEach(function(ser, j) {
        var val = c2 < ser.length ? ser[c2] : 0;
        if (!val) return;
        var from = val > 0 ? up : down, to = from + val;
        if (val > 0) up = to;
        else down = to;
        var yA = Y(Math.max(from, to)), yB = Y(Math.min(from, to)), bh = yB - yA;
        var gapZ = from !== 0 ? Math.min(1.5, bh / 2) : 0;
        if (val > 0) yB -= gapZ;
        else yA += gapZ;
        bh = yB - yA;
        if (bh > 0.5) {
          out += '<rect x="' + r2(x) + '" y="' + r2(yA) + '" width="' + r2(bwid) + '" height="' + r2(bh) + '" rx="' + r2(Math.min(3, bwid / 2, bh / 2)) + '" fill="' + colourOf(j, c2) + '"' + anim(o, val < 0 ? "bzc-gn" : "bzc-g", c2 * 0.05 + j * 0.03) + "/>";
          boxes.push([x, yA, bwid, bh]);
        }
      });
      if (bool(o.showValues)) {
        var tot = totals[c2], ty = tot < 0 ? Y(downs[c2]) + 12 : Y(ups[c2]) - 5, ts = ok(tot) ? fmt(tot, o, true) : "\u2013";
        out += text(
          x + bwid / 2,
          ty,
          ts,
          'text-anchor="middle" fill="' + th.fg + '" font-family="' + MONO + '" font-size="10" font-weight="600"'
        );
        valueBox(x + bwid / 2, ty, ts, 10);
      }
      return out;
    }
  }, {
    stat: statOf(v0, o, ""),
    summary: !n ? "no data" : stacked ? k + " series stacked across " + n + " groups" : grouped ? k + " series across " + n + " groups" : "highest " + (labels[best] || "") + " " + fmt(v0[best], o) + gapNote(flat)
  });
}
bars.table = function(o) {
  return seriesTable(o, series(o.values).length > 1 && bool(o.stacked));
};
function goalSpot(o, th, x1, x2, y, boxes) {
  var lw = tw(goalText(o), 10, true), spots = [[x2, y - 5, "end"], [x2, y + 13, "end"], [x1, y - 5, "start"], [x1, y + 13, "start"]];
  for (var i = 0; i < 4; i++) {
    var sp = spots[i], a = [sp[2] === "end" ? sp[0] - lw : sp[0], sp[1] - 9, lw, 12];
    if (!boxes.some(function(b) {
      return a[0] < b[0] + b[2] + 4 && b[0] < a[0] + a[2] + 4 && a[1] < b[1] + b[3] + 4 && b[1] < a[1] + a[3] + 4;
    })) return sp.concat("");
  }
  return [x2, y - 5, "end", ' stroke="' + (o.background || th.tile) + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"'];
}

// src/entries/bars.js
register("bars", bars);
define("bars");

// src/charts/pictogram.js
var ICONS = {
  circle: "M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z",
  square: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
  star: "M12 2l2.94 6.26 6.86.84-5.06 4.7 1.32 6.8L12 17.27l-6.06 3.33 1.32-6.8L2.2 9.1l6.86-.84Z",
  heart: "M12 21L3.6 12.6A5.5 5.5 0 0 1 12 5.6A5.5 5.5 0 0 1 20.4 12.6Z",
  person: "M12 2.5a4 4 0 1 1 0 8a4 4 0 1 1 0-8ZM4 21.5c0-4.4 3.6-8 8-8s8 3.6 8 8Z",
  tick: "M3.5 12.5l2.8-2.8 3.7 3.7 7.7-7.7 2.8 2.8L10 19Z"
};
var MAX_ICONS = 20;
function pictogram(o, th) {
  var v = nums(o.values), labels = list(o.labels), pal = palette(o, th), n = v.length;
  var per = num(o.per, 1);
  if (!(per > 0)) {
    warnOnce('per="' + o.per + '" is not a positive number, so each icon stands for 1.');
    per = 1;
  }
  var icons = list(o.icon), path = has(o.iconPath) ? String(o.iconPath) : "";
  var iconOf = function(i) {
    return path || ICONS[icons.length ? icons[i % icons.length] : "circle"] || ICONS.circle;
  };
  var counts = v.map(function(x) {
    return ok(x) ? Math.max(0, x) / per : 0;
  });
  var most = Math.ceil(Math.max.apply(null, [0].concat(counts)) - 1e-9);
  if (most > MAX_ICONS) warnOnce("the longest row needs " + most + ' icons. A bigger per, such as per="' + niceTen(per * most / 10) + '", keeps rows easy to count.');
  var labelOf = function(i) {
    return labels[i] || "#" + (i + 1);
  };
  var w0 = dims(o).w, showV = bool(o.showValues);
  var labW = labels.length ? Math.min(w0 * 0.4, Math.max.apply(null, labels.map(function(l) {
    return tw(l, 12);
  })) + 12) : 0;
  var valW = showV ? Math.max.apply(null, [0].concat(v.map(function(x) {
    return tw(fmt(x, o), 11, true);
  }))) + 10 : 0;
  var size = Math.min(22, Math.max(6, (w0 - labW - valW) / Math.max(1, most * 1.25 - 0.25)));
  var pitch = size * 1.25, rowH = Math.max(size, 16) + 10, keyH = 26;
  var h = n ? n * rowH - 10 + keyH : 60;
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!real(v).length) return emptyState(th, x0, y0, w, h2);
    var s = "", ix = x0 + labW, k = size / 24;
    var icon = function(x, y, d, fill, extra) {
      return '<path transform="translate(' + r2(x) + " " + r2(y) + ") scale(" + r2(k * 1e3) / 1e3 + ')" d="' + esc(d) + '" fill="' + fill + '"' + (extra || "") + "/>";
    };
    v.forEach(function(x, i) {
      var ry = y0 + i * rowH, cy = ry + Math.max(size, 16) / 2, iy = cy - size / 2, c = pal[i % pal.length], d = iconOf(i);
      if (labels.length) s += text(x0, cy + 4, trunc(labelOf(i), Math.floor(labW / 6.7)), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"');
      if (!ok(x)) {
        s += text(ix, cy + 4, "No data", small(th, 11));
      } else {
        var whole = Math.floor(counts[i] + 1e-9), part = counts[i] - whole;
        if (part < 1e-9) part = 0;
        for (var j = 0; j < whole; j++) s += icon(ix + j * pitch, iy, d, c, anim(o, "bzc-a", Math.min(0.8, (i * 4 + j) * 0.03)));
        if (part) {
          var px = ix + whole * pitch, cid = newId("c");
          s += icon(px, iy, d, th.grid, ' fill-opacity=".9"') + '<clipPath id="' + cid + '"><rect x="' + r2(px) + '" y="' + r2(iy - 1) + '" width="' + r2(size * part) + '" height="' + r2(size + 2) + '"/></clipPath><g clip-path="url(#' + cid + ')">' + icon(px, iy, d, c, anim(o, "bzc-a", Math.min(0.8, (i * 4 + whole) * 0.03))) + "</g>";
        }
        if (showV) s += text(x0 + w, cy + 4, fmt(x, o), 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="11" font-weight="600"');
      }
      s += hit(x0, ry - 5, w, rowH, labelOf(i) + ": " + fmtv(x, o), i, x);
    });
    var ky = y0 + n * rowH, kd = path || ICONS[icons[0]] || ICONS.circle, ks = 14;
    s += '<path transform="translate(' + r2(x0) + " " + r2(ky) + ") scale(" + r2(ks / 24 * 1e3) / 1e3 + ')" d="' + esc(kd) + '" fill="' + th.muted + '"/>' + text(x0 + ks + 6, ky + 11, "= " + fmt(per, o) + (has(o.keyLabel) ? " " + o.keyLabel : ""), small(th, 11, "", th.fg));
    return s;
  }, {
    stat: statOf(v, o, ""),
    summary: !n ? "no data" : n + (n === 1 ? " row" : " rows") + ", each icon " + fmt(per, o) + (has(o.keyLabel) ? " " + o.keyLabel : "") + ", highest " + highest(v, labelOf, o) + gapNote(v)
  });
}
pictogram.table = function(o) {
  return seriesTable(o);
};
function highest(v, labelOf, o) {
  var best = -1;
  v.forEach(function(x, i) {
    if (ok(x) && (best < 0 || x > v[best])) best = i;
  });
  return best < 0 ? "none" : labelOf(best) + " " + fmt(v[best], o);
}
function niceTen(x) {
  var m = Math.pow(10, Math.floor(Math.log10(x))), e = x / m;
  return (e <= 1 ? 1 : e <= 2 ? 2 : e <= 5 ? 5 : 10) * m;
}

// src/entries/pictogram.js
register("pictogram", pictogram);
define("pictogram");

// src/charts/combo.js
function combo(o, th) {
  var B = series(o.values), L = series(o.line), pal = palette(o, th), k = B.length, m = L.length;
  var labels = list(o.labels), bnames = list(o.series), lnames = list(o.lineSeries), stacked = k > 1 && bool(o.stacked);
  var n = Math.max.apply(null, [0].concat(B.concat(L).map(function(s) {
    return s.length;
  })));
  var lo = lineOpts(o), h = num(o.height, 200);
  var barName = function(j) {
    return bnames[j] || (k === 1 ? "Bars" : "Bars " + (j + 1));
  };
  var lineName = function(j) {
    return lnames[j] || (m === 1 ? "Line" : "Line " + (j + 1));
  };
  var barCol = function(j) {
    return pal[j % pal.length];
  }, lineCol = function(j) {
    return pal[(k + j) % pal.length];
  };
  var val = function(s, i2) {
    return i2 < s.length ? s[i2] : 0;
  };
  var dashOf = styleOf(o.dash, Object.keys(DASHES), "solid"), markOf = styleOf(o.markers, SHAPES, "none");
  var patOf = k > 1 ? styleOf(o.patterns, PATTERNS, "solid") : null, bg = o.background || th.tile, defs = "", fills = [];
  for (var q = 0; patOf && q < k; q++) {
    if (patOf(q) === "solid") continue;
    var pid = newId("g");
    defs += pattern(pid, patOf(q), barCol(q), bg);
    fills[q] = "url(#" + pid + ")";
  }
  var key2 = function(e, x, y) {
    if (e < k) return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2" fill="' + (fills[e] || barCol(e)) + '"/>';
    var j = e - k, c = lineCol(j), dk = dashOf ? DASHES[dashOf(j)] : "", mk = markOf ? markOf(j) : "none";
    return '<line x1="' + r2(x) + '" x2="' + r2(x + 18) + '" y1="' + r2(y + 6) + '" y2="' + r2(y + 6) + '" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"' + (dk ? ' stroke-dasharray="' + dk + '"' : "") + "/>" + (mk !== "none" ? marker(mk, x + 9, y + 6, 3.5, ' fill="' + c + '" stroke="' + bg + '" stroke-width="1.5"') : "");
  };
  var tops = [], bottoms = [];
  for (var i = 0; i < n; i++) {
    var up = 0, down = 0;
    B.forEach(function(s) {
      var v = val(s, i);
      if (!ok(v)) return;
      if (stacked) {
        if (v >= 0) up += v;
        else down += v;
      } else {
        up = Math.max(up, v);
        down = Math.min(down, v);
      }
    });
    tops.push(up);
    bottoms.push(down);
  }
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!n || !k || !real([].concat.apply([], B.concat(L))).length) return emptyState(th, x0, y0, w, h2);
    var s = defs ? "<defs>" + defs + "</defs>" : "", top = y0;
    var lg = legend(B.map(function(_, j) {
      return barName(j);
    }).concat(L.map(function(_, j) {
      return lineName(j);
    })), pal, th, x0, top, w, key2, 24);
    s += lg.svg;
    top += lg.height;
    var titled = has(o.yLabel) || has(o.lineLabel);
    if (titled) top += 16;
    var sc = niceScale(Math.min.apply(null, bottoms), Math.max.apply(null, tops), 4), steps = sc.ticks.length - 1;
    var all = real([].concat.apply([], L));
    var lmin = Math.min.apply(null, all), lmax = Math.max.apply(null, all);
    if (bool(o.lineZero)) {
      lmin = Math.min(0, lmin);
      lmax = Math.max(0, lmax);
    }
    var sc2 = m && all.length ? matched(lmin, lmax, steps) : null;
    var sh = axisShort(sc.ticks), sh2 = sc2 ? axisShort(sc2.ticks) : true;
    var tl = sc.ticks.map(function(t2) {
      return fmt(t2, o, sh);
    }), tr = sc2 ? sc2.ticks.map(function(t2) {
      return fmt(t2, lo, sh2);
    }) : [];
    var lw = Math.max.apply(null, tl.map(function(t2) {
      return tw(t2, 10, true);
    })) + 10;
    var rw = sc2 ? Math.max.apply(null, tr.map(function(t2) {
      return tw(t2, 10, true);
    })) + 10 : 0;
    var px = x0 + lw, pw = w - lw - rw, ph = h2 - (top - y0) - (labels.length ? 20 : 4), band = pw / n;
    var nl = noteLayout(parseNotes(o, labels), n, function(i2) {
      return { c: px + band * (i2 + 0.5), l: px + band * i2, r: px + band * (i2 + 1) };
    }, px, pw);
    var noteTop = top - (titled ? 16 : 0);
    if (nl.rows) {
      top += nl.height + 4;
      ph -= nl.height + 4;
    }
    var X = function(i2) {
      return px + band * (i2 + 0.5);
    };
    var Y = function(v) {
      return top + ph - (v - sc.lo) / (sc.hi - sc.lo) * ph;
    };
    var Y2 = function(v) {
      return top + ph - (v - sc2.lo) / (sc2.hi - sc2.lo) * ph;
    };
    if (nl.rows) s += noteMarks(th, nl, noteTop, top + ph);
    sc.ticks.forEach(function(t2, i2) {
      var y = Y(t2);
      s += '<line x1="' + r2(px) + '" x2="' + r2(px + pw) + '" y1="' + r2(y) + '" y2="' + r2(y) + '" stroke="' + th.grid + '"' + (t2 === 0 ? "" : ' stroke-dasharray="2 4"') + "/>" + text(px - 8, y + 3.5, tl[i2], small(th, 10, 'text-anchor="end"')) + (sc2 ? text(px + pw + 8, y + 3.5, tr[i2], small(th, 10, 'text-anchor="start"')) : "");
    });
    var leftC = k === 1 ? barCol(0) : th.muted, rightC = m === 1 ? lineCol(0) : th.muted;
    s += '<line x1="' + r2(px) + '" x2="' + r2(px) + '" y1="' + r2(top) + '" y2="' + r2(top + ph) + '" stroke="' + leftC + '" stroke-width="2"/>';
    if (sc2) s += '<line x1="' + r2(px + pw) + '" x2="' + r2(px + pw) + '" y1="' + r2(top) + '" y2="' + r2(top + ph) + '" stroke="' + rightC + '" stroke-width="2"/>';
    if (has(o.yLabel)) s += text(x0, top - 8, o.yLabel, small(th, 10, "", k === 1 ? leftC : th.fg));
    if (has(o.lineLabel) && sc2) s += text(x0 + w, top - 8, o.lineLabel, small(th, 10, 'text-anchor="end"', m === 1 ? rightC : th.fg));
    if (labels.length) {
      var every = Math.max(1, Math.ceil((Math.max.apply(null, labels.map(function(l) {
        return tw(l, 10, true);
      })) + 10) / band));
      for (i = 0; i < n; i += every) if (labels[i] != null) s += text(X(i), top + ph + 15, labels[i], small(th, 10, 'text-anchor="middle"'));
    }
    var gw = band * 0.72, bw = stacked ? gw : gw / k;
    for (i = 0; i < n; i++) {
      var up2 = 0, down2 = 0;
      B.forEach(function(ser, j) {
        if (i >= ser.length) return;
        var v = ser[i], a, b, x = stacked ? X(i) - gw / 2 : X(i) - gw / 2 + j * bw;
        if (!ok(v)) {
          if (!stacked) s += gapMark(x, bw, Y(0), th);
          return;
        }
        if (stacked) {
          if (v >= 0) {
            a = up2;
            up2 += v;
            b = up2;
          } else {
            a = down2;
            down2 += v;
            b = down2;
          }
        } else {
          a = 0;
          b = v;
        }
        var ya = Y(a), yb = Y(b);
        s += '<rect x="' + r2(x + 0.5) + '" y="' + r2(Math.min(ya, yb)) + '" width="' + r2(Math.max(1, bw - 1)) + '" height="' + r2(Math.abs(yb - ya)) + '" rx="2" fill="' + (fills[j] || barCol(j)) + '"' + anim(o, v < 0 ? "bzc-gn" : "bzc-g", Math.min(0.6, i * 0.04)) + "/>";
      });
    }
    L.forEach(function(ser, j) {
      if (!sc2) return;
      var c = lineCol(j), runs = runsOf(ser.map(function(v, i2) {
        return [X(i2), Y2(v)];
      })), mk = markOf ? markOf(j) : "none";
      if (!runs.length) return;
      var P = [].concat.apply([], runs);
      s += seriesLine(o, runsPath(runs, bool(o.straight)), c, j, dashOf ? DASHES[dashOf(j)] : "");
      if (mk !== "none") s += pointMarks(o, mk, ser, X, Y2, c, bg, j);
      else {
        s += loneDots(runs, c);
        s += '<circle cx="' + r2(P[P.length - 1][0]) + '" cy="' + r2(P[P.length - 1][1]) + '" r="4" fill="' + c + '" stroke="' + bg + '" stroke-width="2"/>';
      }
    });
    for (i = 0; i < n; i++) {
      var tip = labels[i] || "#" + (i + 1), t = 0;
      B.forEach(function(ser, j) {
        if (i < ser.length) {
          tip += "\n" + barName(j) + ": " + fmtv(ser[i], o);
          t += ser[i];
        }
      });
      if (stacked) tip += "\nTotal: " + fmtv(t, o);
      L.forEach(function(ser, j) {
        if (i < ser.length) tip += "\n" + lineName(j) + ": " + fmtv(ser[i], lo);
      });
      s += hit(X(i) - band / 2, top, band, ph, tip, i, at(B.concat(L), i));
    }
    return s;
  }, { summary: k + " bar series" + (stacked ? " stacked" : "") + " and " + m + (m === 1 ? " line" : " lines") + " over " + n + " points" + gapNote([].concat.apply([], B.concat(L))) });
}
combo.table = function(o) {
  var B = series(o.values), L = series(o.line), labels = list(o.labels), bn = list(o.series), ln = list(o.lineSeries);
  var k = B.length, m = L.length, stacked = k > 1 && bool(o.stacked), lo = lineOpts(o), rows = [];
  var n = Math.max.apply(null, [0].concat(B.concat(L).map(function(s) {
    return s.length;
  })));
  for (var i = 0; i < n; i++) {
    var row = [labels[i] || "#" + (i + 1)], t = 0;
    B.forEach(function(s) {
      row.push(i < s.length ? fmt(s[i], o) : "");
      t += i < s.length ? s[i] : 0;
    });
    if (stacked) row.push(fmt(t, o));
    L.forEach(function(s) {
      row.push(i < s.length ? fmt(s[i], lo) : "");
    });
    rows.push(row);
  }
  return {
    head: ["Label"].concat(
      B.map(function(_, j) {
        return bn[j] || (k === 1 ? "Bars" : "Bars " + (j + 1));
      }),
      stacked ? ["Total"] : [],
      L.map(function(_, j) {
        return ln[j] || (m === 1 ? "Line" : "Line " + (j + 1));
      })
    ),
    rows
  };
};
function lineOpts(o) {
  return { prefix: o.linePrefix, suffix: o.lineSuffix, decimals: o.lineDecimals, compact: o.compact, lang: o.lang };
}
function matched(min, max, n) {
  if (min === max) {
    if (min === 0) max = 1;
    else {
      var p = Math.abs(min) * 0.1;
      min -= p;
      max += p;
    }
  }
  var mag = Math.pow(10, Math.floor(Math.log10((max - min) / n))), steps = [1, 2, 5, 10], i = 0, step, lo;
  for (; ; ) {
    step = steps[i] * mag;
    lo = Math.floor(min / step) * step;
    if (lo + n * step >= max - step * 1e-9) break;
    if (++i === 4) {
      i = 1;
      mag *= 10;
    }
  }
  var ticks = [];
  for (var t = 0; t <= n; t++) ticks.push(+(lo + t * step).toFixed(10));
  return { lo: ticks[0], hi: ticks[n], ticks };
}

// src/entries/combo.js
register("combo", combo);
define("combo");

// src/charts/waterfall.js
function waterfall(o, th) {
  var v = nums(o.values), n = v.length, labels = list(o.labels), names = list(o.series), c = list(o.color);
  var steps = walk(v, labels, o.totals);
  var cols = { up: c[0] || th.up, down: c[1] || th.down, total: c[2] || th.palette[0] };
  var KINDS2 = ["up", "down", "total", "gap"];
  var kinds = KINDS2.filter(function(k) {
    return steps.some(function(st) {
      return st.kind === k;
    });
  });
  var keyNames = kinds.map(function(k) {
    return names[KINDS2.indexOf(k)] || { up: "Rise", down: "Fall", total: "Total", gap: "No data" }[k];
  });
  var keyPal = kinds.map(function(k) {
    return cols[k] || th.muted;
  });
  var key2 = function(j, x, y) {
    return kinds[j] === "gap" ? '<rect x="' + r2(x + 0.75) + '" y="' + r2(y + 1.75) + '" width="8.5" height="8.5" rx="2" fill="none" stroke="' + th.muted + '" stroke-width="1.5" stroke-dasharray="2 2"/>' : '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2" fill="' + keyPal[j] + '"/>';
  };
  var legendH = n ? legend(keyNames, keyPal, th, 0, 0, dims(o).w, key2, 15).height : 0;
  var h = num(o.height, 200) + legendH;
  var end = n ? steps[n - 1].to : 0, missing = steps.filter(function(st) {
    return st.kind === "gap";
  }).length;
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!n) return emptyState(th, x0, y0, w, h2);
    var s = legend(keyNames, keyPal, th, x0, y0, w, key2, 15).svg, top0 = y0 + legendH;
    var levels = [0];
    steps.forEach(function(st) {
      levels.push(st.from, st.to);
    });
    var lo = Math.min.apply(null, levels), hi = Math.max.apply(null, levels);
    if (has(o.goal)) {
      lo = Math.min(lo, +o.goal);
      hi = Math.max(hi, +o.goal);
    }
    var sc = niceScale(lo, hi, 4), sh = axisShort(sc.ticks), tl = sc.ticks.map(function(t) {
      return fmt(t, o, sh);
    });
    var axisW = Math.max.apply(null, tl.map(function(t) {
      return tw(t, 10, true);
    })) + 10;
    var px = x0 + axisW, pw = w - axisW, slot = pw / n, bwid = Math.min(slot * 0.62, 56);
    var tags = steps.map(function(st) {
      return st.kind === "gap" ? "\u2013" : st.kind === "total" ? fmt(st.to, o, true) : (st.change > 0 ? "+" : "") + fmt(st.change, o, true);
    });
    var showTags = Math.max.apply(null, tags.map(function(t) {
      return tw(t, 10, true);
    })) <= slot - 2;
    var labMax = labels.length ? Math.max.apply(null, labels.map(function(l) {
      return tw(l, 10, true);
    })) : 0;
    var every = labels.length ? Math.max(1, Math.ceil(n * (labMax + 8) / pw)) : 1;
    var nl = noteLayout(parseNotes(o, labels), n, function(i) {
      return { c: px + slot * (i + 0.5), l: px + slot * i, r: px + slot * (i + 1) };
    }, px, pw);
    var negTag = showTags && sc.lo < 0 ? 14 : 0, topPad = (showTags ? 16 : 4) + (nl.rows ? nl.height + 4 : 0);
    var py = top0 + topPad, ph = h2 - (top0 - y0) - topPad - (labels.length ? 20 : 2) - negTag;
    var Y = function(x) {
      return py + ph - (x - sc.lo) / (sc.hi - sc.lo) * ph;
    };
    if (nl.rows) s += noteMarks(th, nl, top0, py + ph);
    sc.ticks.forEach(function(t, i) {
      s += '<line x1="' + r2(px) + '" x2="' + r2(px + pw) + '" y1="' + r2(Y(t)) + '" y2="' + r2(Y(t)) + '" stroke="' + th.grid + '"' + (t === 0 ? "" : ' stroke-dasharray="2 4"') + "/>" + text(px - 8, Y(t) + 3.5, tl[i], small(th, 10, 'text-anchor="end"'));
    });
    steps.forEach(function(st, i) {
      var x = px + i * slot + (slot - bwid) / 2, yA = Y(Math.max(st.from, st.to)), yB = Y(Math.min(st.from, st.to));
      var bh = Math.max(1, yB - yA);
      if (st.kind === "gap") {
        yA = Y(st.to) - 7;
        yB = yA + 14;
      }
      if (st.kind === "gap") s += '<rect x="' + r2(x + 0.75) + '" y="' + r2(yA) + '" width="' + r2(bwid - 1.5) + '" height="14" rx="3" fill="none" stroke="' + th.muted + '" stroke-width="1.5" stroke-dasharray="3 3"' + anim(o, "bzc-a", Math.min(0.6, i * 0.05)) + "/>";
      else s += '<rect x="' + r2(x) + '" y="' + r2(yA) + '" width="' + r2(bwid) + '" height="' + r2(bh) + '" rx="' + r2(Math.min(3, bwid / 2, bh / 2)) + '" fill="' + cols[st.kind] + '"' + anim(o, "bzc-a", Math.min(0.6, i * 0.05)) + "/>";
      if (i < n - 1) {
        s += '<line x1="' + r2(x + bwid) + '" x2="' + r2(x + slot) + '" y1="' + r2(Y(st.to)) + '" y2="' + r2(Y(st.to)) + '" stroke="' + th.muted + '" stroke-dasharray="2 2"/>';
      }
      if (showTags) {
        var below = Math.max(st.from, st.to) <= 0 && Math.min(st.from, st.to) < 0;
        if (!o.hideValues) s += text(x + bwid / 2, below ? yB + 12 : yA - 5, tags[i], small(th, 10, 'text-anchor="middle" font-weight="600"', th.fg));
      }
      if (labels[i] != null && i % every === 0) s += text(x + bwid / 2, py + ph + negTag + 15, labels[i], small(th, 10, 'text-anchor="middle"'));
    });
    if (has(o.goal)) s += goalLine(o, th, px, px + pw, Y(+o.goal));
    steps.forEach(function(st, i) {
      s += hit(px + i * slot, top0, slot, h2 - (top0 - y0), tipOf(st), i, st.change);
    });
    return s;
  }, { summary: n ? "ends at " + fmt(end, o) + " after " + n + (n === 1 ? " step" : " steps") + (missing ? ", " + missing + " missing" : "") : "no data" });
  function tipOf(st) {
    if (st.kind === "gap") return st.name + "\nNo data\nRunning total " + fmt(st.to, o) + ", unchanged";
    return st.name + (st.kind === "total" ? "\nTotal " + fmt(st.to, o) + excludes(st) : "\nChange " + (st.change > 0 ? "+" : "") + fmt(st.change, o) + "\nRunning total " + fmt(st.to, o));
  }
}
function walk(v, labels, totals) {
  var at2 = list(totals).map(function(m) {
    var i = labels.indexOf(m);
    return i < 0 && String(parseInt(m, 10)) === m ? parseInt(m, 10) : i;
  }), run = 0, gaps = 0;
  return v.map(function(x, i) {
    var name = labels[i] || "Step " + (i + 1), from = run, total2 = at2.indexOf(i) >= 0;
    if (!ok(x) && !total2) {
      gaps++;
      return { name, kind: "gap", change: x, from: run, to: run, gaps };
    }
    run += ok(x) ? x : 0;
    return total2 ? { name, kind: "total", change: x, from: 0, to: run, gaps } : { name, kind: x < 0 ? "down" : "up", change: x, from, to: run };
  });
}
function excludes(st) {
  return st.gaps ? "\nExcludes " + st.gaps + " missing " + (st.gaps === 1 ? "step" : "steps") : "";
}
waterfall.table = function(o) {
  var v = nums(o.values), labels = list(o.labels);
  return {
    head: ["Step", "Change", "Running total"],
    rows: walk(v, labels, o.totals).map(function(st) {
      return [
        st.name,
        st.kind === "gap" ? "No data" : st.kind === "total" ? "Total" : (st.change > 0 ? "+" : "") + fmt(st.change, o),
        fmt(st.to, o) + (st.kind === "total" && st.gaps ? " (excludes " + st.gaps + " missing)" : "")
      ];
    })
  };
};

// src/entries/waterfall.js
register("waterfall", waterfall);
define("waterfall");

// src/charts/histogram.js
function histogram(o, th) {
  var b = binned(o), names = list(o.series), pal = palette(o, th), h = num(o.height, 190);
  var S = b ? b.S : [], k = S.length, multi = k > 1 || names.length > 0, pct = bool(o.percent);
  var nameOf = function(j) {
    return names[j] || "Series " + (j + 1);
  };
  var eo = Object.assign({}, o, { decimals: has(o.decimals) ? o.decimals : b ? b.dp : 0 });
  var range = function(i2) {
    return fmt(b.edge(i2), eo) + " to " + fmt(b.edge(i2 + 1), eo);
  };
  var share = function(j, i2) {
    return S[j].length ? Math.round(b.counts[j][i2] / S[j].length * 100) : 0;
  };
  var height = function(j, i2) {
    return pct ? S[j].length ? b.counts[j][i2] / S[j].length * 100 : 0 : b.counts[j][i2];
  };
  var marks = list(o.mark).filter(function(m) {
    return m === "mean" || m === "median";
  });
  var patOf = k > 1 ? styleOf(o.patterns, PATTERNS, "solid") : null, defs = "", fills = [];
  for (var q = 0; patOf && q < k; q++) {
    if (patOf(q) === "solid") continue;
    var pid = newId("g");
    defs += pattern(pid, patOf(q), pal[q % pal.length], o.background || th.tile);
    fills[q] = "url(#" + pid + ")";
  }
  var key2 = patOf && function(j, x, y) {
    return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2" fill="' + (fills[j] || pal[j % pal.length]) + '"/>';
  };
  var peak = 0, n = 0;
  if (b) {
    for (var i = 0; i < b.count; i++) if (total(b, i) > total(b, peak)) peak = i;
    S.forEach(function(s) {
      n += s.length;
    });
  }
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!b) return emptyState(th, x0, y0, w, h2);
    var s = defs ? "<defs>" + defs + "</defs>" : "", top = y0;
    if (multi) {
      var lg = legend(S.map(function(_, j) {
        return nameOf(j);
      }), pal, th, x0, top, w, key2, key2 && 15);
      s += lg.svg;
      top += lg.height;
    }
    var most = 0;
    S.forEach(function(_, j) {
      for (var i2 = 0; i2 < b.count; i2++) most = Math.max(most, height(j, i2));
    });
    var sc = niceScale(0, most || 1, 4);
    var sh = axisShort(sc.ticks), tl = sc.ticks.map(function(t) {
      return fmt(t, { lang: o.lang }, sh) + (pct ? "%" : "");
    });
    var axisW = Math.max.apply(null, tl.map(function(t) {
      return tw(t, 10, true);
    })) + 10;
    var px = x0 + axisW, pw = w - axisW, ph = h2 - (top - y0) - 20, cw = pw / b.count;
    var X = function(i2) {
      return px + i2 * cw;
    };
    var Y = function(v) {
      return top + ph - (v - sc.lo) / (sc.hi - sc.lo) * ph;
    };
    sc.ticks.forEach(function(t, i2) {
      var y = Y(t);
      s += '<line x1="' + r2(px) + '" x2="' + r2(px + pw) + '" y1="' + r2(y) + '" y2="' + r2(y) + '" stroke="' + th.grid + '"' + (t === 0 ? "" : ' stroke-dasharray="2 4"') + "/>" + text(px - 8, y + 3.5, tl[i2], small(th, 10, 'text-anchor="end"'));
    });
    var el = [];
    var edges = [];
    for (var e = 0; e <= b.count; e++) edges.push(b.edge(e));
    var esh = axisShort(edges);
    edges.forEach(function(x) {
      el.push(fmt(x, eo, esh));
    });
    var every = Math.max(1, Math.ceil((Math.max.apply(null, el.map(function(l) {
      return tw(l, 10, true);
    })) * 1.5 + 8) / cw));
    for (e = 0; e <= b.count; e += every) {
      s += text(X(e), top + ph + 15, el[e], small(th, 10, 'text-anchor="' + (e === 0 ? "start" : e === b.count ? "end" : "middle") + '"'));
    }
    S.forEach(function(_, j) {
      for (var i2 = 0; i2 < b.count; i2++) {
        var v = height(j, i2);
        if (!v) continue;
        var y = Y(v);
        s += '<rect x="' + r2(X(i2) + 0.5) + '" y="' + r2(y) + '" width="' + r2(Math.max(1, cw - 1)) + '" height="' + r2(top + ph - y) + '" fill="' + (fills[j] || pal[j % pal.length]) + '"' + (multi ? ' fill-opacity=".55"' : "") + anim(o, "bzc-g", Math.min(0.6, i2 * 0.03)) + "/>";
      }
    });
    var lo = b.edge(0), span = b.edge(b.count) - lo, lines = [];
    S.forEach(function(ser, j) {
      marks.forEach(function(m) {
        var v = m === "mean" ? mean(ser) : median(ser);
        lines.push({ x: px + (v - lo) / span * pw, c: multi ? pal[j % pal.length] : th.fg, t: (multi ? nameOf(j) + " " : "") + m + (o.hideValues ? "" : " " + fmt(v, o)) });
      });
    });
    if (lines.length) {
      var xs = lines.map(function(l) {
        return l.x;
      }), left = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2 > px + pw / 2;
      var lx = left ? Math.min.apply(null, xs) - 5 : Math.max.apply(null, xs) + 5;
      lines.forEach(function(l, r) {
        s += '<line x1="' + r2(l.x) + '" x2="' + r2(l.x) + '" y1="' + r2(top) + '" y2="' + r2(top + ph) + '" stroke="' + l.c + '" stroke-width="1.5" stroke-dasharray="4 3"/>' + text(lx, top + 9 + r * 12, l.t, small(th, 10, 'text-anchor="' + (left ? "end" : "start") + '"', multi ? l.c : th.fg));
      });
    }
    for (i = 0; i < b.count; i++) {
      var tip = range(i);
      S.forEach(function(_, j) {
        tip += "\n" + (multi ? nameOf(j) + ": " : "") + b.counts[j][i] + " (" + share(j, i) + "%)";
      });
      s += hit(X(i), top, cw, ph, tip, i, S.map(function(_, j) {
        return b.counts[j][i];
      }));
    }
    return s;
  }, {
    summary: b ? (multi ? k + " series, " : "") + n + " values in " + b.count + " ranges from " + fmt(b.edge(0), eo) + " to " + fmt(b.edge(b.count), eo) + ", most in " + range(peak) + (b.missing ? ", " + b.missing + " missing left out" : "") : "no data"
  });
}
histogram.table = function(o) {
  var b = binned(o), names = list(o.series);
  if (!b) return { head: ["Range", "Count"], rows: [] };
  var multi = b.S.length > 1 || names.length > 0, eo = Object.assign({}, o, { decimals: has(o.decimals) ? o.decimals : b.dp }), rows = [];
  for (var i = 0; i < b.count; i++) {
    var row = [fmt(b.edge(i), eo) + " to " + fmt(b.edge(i + 1), eo)];
    if (multi) b.S.forEach(function(_, j) {
      row.push(String(b.counts[j][i]));
    });
    else row.push(String(b.counts[0][i]), (b.S[0].length ? Math.round(b.counts[0][i] / b.S[0].length * 100) : 0) + "%");
    rows.push(row);
  }
  return { head: ["Range"].concat(multi ? b.S.map(function(_, j) {
    return names[j] || "Series " + (j + 1);
  }) : ["Count", "Share"]), rows };
};
function niceWidth(raw) {
  var e = Math.floor(Math.log10(raw)), p = Number("1e" + e), f = raw / p;
  var m = f < 1.4142 ? 1 : f < 2.2361 ? 2 : f < 3.5355 ? 2.5 : f < 7.0711 ? 5 : 10;
  return { w: m * p, dp: Math.max(0, m === 10 ? -e - 1 : -e) + (m === 2.5 ? 1 : 0) };
}
function binned(o) {
  var raw = series(o.values), S = raw.map(real), all = [].concat.apply([], S);
  if (!all.length) return null;
  var missing = [].concat.apply([], raw).length - all.length;
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), w = num(o.binWidth, 0), dp, nice;
  if (w > 0 && (hi - lo) / w <= 200) {
    var str = String(o.binWidth), dot = str.indexOf(".");
    dp = dot < 0 ? 0 : Math.min(6, str.length - dot - 1);
  } else {
    var k = num(o.bins, 0) > 0 ? Math.round(num(o.bins, 0)) : Math.ceil(Math.log2(all.length) + 1);
    k = Math.min(Math.max(k, 1), 50);
    nice = niceWidth(hi > lo ? (hi - lo) / k : Math.abs(lo) || 1);
    w = nice.w;
    dp = nice.dp;
  }
  var s0 = Math.floor(lo / w);
  var edge = function(i) {
    return Number(((s0 + i) * w).toFixed(dp + 3));
  };
  while (edge(0) > lo) s0--;
  var count = Math.max(1, Math.ceil((hi - edge(0)) / w));
  while (count > 1 && edge(count - 1) >= hi) count--;
  while (edge(count) < hi) count++;
  var counts = S.map(function(ser) {
    var c = [];
    for (var i = 0; i < count; i++) c.push(0);
    ser.forEach(function(x) {
      var i2 = Math.min(count - 1, Math.max(0, Math.floor((x - edge(0)) / w)));
      while (i2 > 0 && x < edge(i2)) i2--;
      while (i2 < count - 1 && x >= edge(i2 + 1)) i2++;
      c[i2]++;
    });
    return c;
  });
  return { S, edge, count, counts, dp, missing };
}
function total(b, i) {
  var t = 0;
  b.counts.forEach(function(c) {
    t += c[i];
  });
  return t;
}
function mean(v) {
  var t = 0;
  v.forEach(function(x) {
    t += x;
  });
  return t / v.length;
}
function median(v) {
  var s = v.slice().sort(function(a, b) {
    return a - b;
  }), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// src/entries/histogram.js
register("histogram", histogram);
define("histogram");

// src/charts/boxplot.js
function boxplot(o, th) {
  var S = series(o.values), names = list(o.series), pal = palette(o, th), k = S.length;
  var horiz = bool(o.horizontal), many = list(o.color).length > 1, showMean = list(o.mark).indexOf("mean") >= 0;
  var stats = S.map(function(v) {
    return summary(v, o.whiskers === "range");
  });
  var nameOf = function(i) {
    return names[i] || "Group " + (i + 1);
  };
  var h = num(o.height, horiz ? Math.max(120, k * 36 + 24) : 200);
  var f = function(v) {
    return fmt(v, o);
  };
  var live2 = stats.filter(function(s) {
    return s.n;
  }), meds = live2.map(function(s) {
    return s.median;
  });
  var missing = stats.reduce(function(t, s) {
    return t + s.missing;
  }, 0);
  var about = !live2.length ? "no data" : k === 1 ? "median " + f(stats[0].median) + ", middle half " + f(stats[0].q1) + " to " + f(stats[0].q3) : k + " groups, medians from " + f(Math.min.apply(null, meds)) + " to " + f(Math.max.apply(null, meds));
  if (missing && live2.length) about += ", " + missing + " missing left out";
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!live2.length) return emptyState(th, x0, y0, w, h2);
    var lo = Math.min.apply(null, live2.map(function(s2) {
      return s2.min;
    })), hi = Math.max.apply(null, live2.map(function(s2) {
      return s2.max;
    }));
    if (has(o.goal)) {
      lo = Math.min(lo, +o.goal);
      hi = Math.max(hi, +o.goal);
    }
    var sc = niceScale(lo, hi, 4), s = "";
    var sh = axisShort(sc.ticks), tl = sc.ticks.map(function(t) {
      return fmt(t, o, sh);
    });
    var nameW = horiz ? Math.min(w * 0.4, Math.max.apply(null, S.map(function(_, i) {
      return tw(nameOf(i), 11);
    })) + 12) : 0;
    var axisW = horiz ? 0 : Math.max.apply(null, tl.map(function(t) {
      return tw(t, 10, true);
    })) + 10;
    var px = x0 + (horiz ? nameW : axisW), pw = w - (horiz ? nameW : axisW), ph = h2 - 20;
    var V = horiz ? function(v) {
      return px + (v - sc.lo) / (sc.hi - sc.lo) * pw;
    } : function(v) {
      return y0 + ph - (v - sc.lo) / (sc.hi - sc.lo) * ph;
    };
    var band = (horiz ? ph : pw) / k, half = Math.min(28, band * 0.28);
    var C = function(i) {
      return (horiz ? y0 : px) + band * (i + 0.5);
    };
    var P = function(c, v) {
      return horiz ? [v, c] : [c, v];
    };
    var seg = function(c1, v1, c2, v2, attrs) {
      var a = P(c1, v1), b = P(c2, v2);
      return '<line x1="' + r2(a[0]) + '" y1="' + r2(a[1]) + '" x2="' + r2(b[0]) + '" y2="' + r2(b[1]) + '"' + attrs + "/>";
    };
    sc.ticks.forEach(function(t, i) {
      var v = V(t);
      s += seg(horiz ? y0 : px, v, horiz ? y0 + ph : px + pw, v, ' stroke="' + th.grid + '"' + (t === 0 ? "" : ' stroke-dasharray="2 4"')) + (horiz ? text(v, y0 + ph + 15, tl[i], small(th, 10, 'text-anchor="middle"')) : text(px - 8, v + 3.5, tl[i], small(th, 10, 'text-anchor="end"')));
    });
    stats.forEach(function(st, i) {
      var c = C(i), col = many ? pal[i % pal.length] : pal[0], line2 = ' stroke="' + col + '" stroke-width="1.5"';
      if (k > 1 || names.length) {
        var label = fit(nameOf(i), horiz ? nameW - 10 : band - 6, horiz ? 11 : 10, !horiz);
        s += horiz ? text(x0, c + 4, label, small(th, 11, "", th.fg)) : text(c, y0 + ph + 15, label, small(th, 10, 'text-anchor="middle"'));
      }
      if (!st.n) return;
      var a1 = P(c - half, V(st.q1)), a2 = P(c + half, V(st.q3));
      s += "<g" + anim(o, "bzc-a", Math.min(0.6, i * 0.06)) + ">" + seg(c, V(st.low), c, V(st.q1), line2) + seg(c, V(st.q3), c, V(st.high), line2) + seg(c - half / 2, V(st.low), c + half / 2, V(st.low), line2) + seg(c - half / 2, V(st.high), c + half / 2, V(st.high), line2) + '<rect x="' + r2(Math.min(a1[0], a2[0])) + '" y="' + r2(Math.min(a1[1], a2[1])) + '" width="' + r2(Math.abs(a2[0] - a1[0])) + '" height="' + r2(Math.max(1, Math.abs(a2[1] - a1[1]))) + '" rx="3" fill="' + col + '" fill-opacity=".22"' + line2 + "/>" + seg(c - half, V(st.median), c + half, V(st.median), ' stroke="' + col + '" stroke-width="2.5"');
      st.outliers.forEach(function(v) {
        var p = P(c, V(v));
        s += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="2.5" fill="none"' + line2 + "/>";
      });
      if (showMean) {
        var m = P(c, V(st.mean));
        s += marker("diamond", m[0], m[1], 4, ' fill="' + (o.background || th.tile) + '"' + line2);
      }
      s += "</g>";
    });
    if (has(o.goal)) {
      var g = V(+o.goal);
      s += horiz ? seg(g, y0, g, y0 + ph, ' stroke="' + th.fg + '" stroke-opacity=".55" stroke-dasharray="4 4"') : goalLine(o, th, px, px + pw, g);
    }
    stats.forEach(function(st, i) {
      if (!st.n) return;
      var tip = nameOf(i) + "\nMedian " + f(st.median) + "\nMiddle half " + f(st.q1) + " to " + f(st.q3) + "\n" + (st.outliers.length ? "Range without outliers " : "Range ") + f(st.low) + " to " + f(st.high) + (st.outliers.length ? "\n" + st.outliers.length + (st.outliers.length === 1 ? " outlier" : " outliers") : "") + (showMean ? "\nMean " + f(st.mean) : "") + "\nn = " + st.n + (st.missing ? ", " + st.missing + " missing left out" : "");
      s += horiz ? hit(px, C(i) - band / 2, pw, band, tip, i, st.median, i) : hit(C(i) - band / 2, y0, band, ph, tip, i, st.median, i);
    });
    return s;
  }, { summary: about });
}
boxplot.table = function(o) {
  var S = series(o.values), names = list(o.series), showMean = list(o.mark).indexOf("mean") >= 0;
  var f = function(v) {
    return fmt(v, o);
  };
  return {
    head: ["Group", "Count", "Lowest", "Lower quartile", "Median", "Upper quartile", "Highest", "Outliers"].concat(showMean ? ["Mean"] : []),
    rows: S.map(function(v, i) {
      var st = summary(v, o.whiskers === "range");
      return [names[i] || "Group " + (i + 1), String(st.n), f(st.min), f(st.q1), f(st.median), f(st.q3), f(st.max), String(st.outliers.length)].concat(showMean ? [f(st.mean)] : []);
    })
  };
};
function fit(name, width, size, mono) {
  var t = String(name);
  while (t.length > 1 && tw(t, size, mono) > width) t = trunc(t, t.length - 1);
  return t;
}
function quantile(s, p) {
  var h = (s.length - 1) * p, i = Math.floor(h);
  return i + 1 < s.length ? s[i] + (h - i) * (s[i + 1] - s[i]) : s[i];
}
function summary(v, range) {
  var s = real(v).sort(function(a, b) {
    return a - b;
  }), n = s.length, missing = v.length - n;
  if (!n) return { n: 0, outliers: [], missing };
  var q1 = quantile(s, 0.25), q3 = quantile(s, 0.75), iqr = q3 - q1, t = 0;
  var lowFence = range ? -Infinity : q1 - 1.5 * iqr, highFence = range ? Infinity : q3 + 1.5 * iqr;
  var inside = s.filter(function(x) {
    return x >= lowFence && x <= highFence;
  });
  s.forEach(function(x) {
    t += x;
  });
  return {
    n,
    missing,
    min: s[0],
    max: s[n - 1],
    q1,
    median: quantile(s, 0.5),
    q3,
    mean: t / n,
    low: inside[0],
    high: inside[inside.length - 1],
    outliers: s.filter(function(x) {
      return x < lowFence || x > highFence;
    })
  };
}

// src/entries/boxplot.js
register("boxplot", boxplot);
define("boxplot");

// src/charts/scatter.js
function fit2(xs, ys) {
  var n = Math.min(xs.length, ys.length);
  if (n < 2) return null;
  var mx = 0, my = 0, i;
  for (i = 0; i < n; i++) {
    mx += xs[i];
    my += ys[i];
  }
  mx /= n;
  my /= n;
  var sxx = 0, syy = 0, sxy = 0;
  for (i = 0; i < n; i++) {
    sxx += (xs[i] - mx) * (xs[i] - mx);
    syy += (ys[i] - my) * (ys[i] - my);
    sxy += (xs[i] - mx) * (ys[i] - my);
  }
  if (!sxx) return null;
  var slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r: syy ? sxy / Math.sqrt(sxx * syy) : 0 };
}
function yearScale(min, max) {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  var s = niceScale(min, max, 5), step = Math.max(1, s.ticks[1] - s.ticks[0]), ticks = [];
  for (var t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
  return { lo: min, hi: max, ticks };
}
function yearText(v) {
  return String(Math.round(v));
}
function scatter(o, th) {
  var X = series(o.x), Y = series(o.y), names = list(o.series), labels = list(o.labels), pal = palette(o, th);
  var groups = [], seen = 0;
  for (var g = 0; g < Math.max(X.length, Y.length); g++) {
    var xs = X[g] || [], ys = Y[g] || [], m = Math.min(xs.length, ys.length);
    var gr = { xs: [], ys: [], ix: [] };
    for (var i = 0; i < m; i++) if (ok(xs[i]) && ok(ys[i])) {
      gr.xs.push(xs[i]);
      gr.ys.push(ys[i]);
      gr.ix.push(seen + i);
    }
    seen += m;
    groups.push(gr);
  }
  var count = groups.reduce(function(a, gr2) {
    return a + gr2.xs.length;
  }, 0), missing = seen - count;
  groups = groups.filter(function(gr2) {
    return gr2.xs.length;
  });
  var h = num(o.height, 210), multi = groups.length > 1 || names.length > 0, trend = bool(o.trend);
  var nameOf = function(j) {
    return names[j] || "Group " + (j + 1);
  };
  var xo = { decimals: o.decimals, compact: o.compact, lang: o.lang }, years = bool(o.xYears);
  var fx = function(v, short) {
    return years ? yearText(v) : fmt(v, xo, short);
  };
  var notes = parseNotes(o, labels).filter(function(nt) {
    return nt.j == null;
  });
  var markOf = styleOf(o.markers, SHAPES, "circle"), bg = o.background || th.tile;
  var shapeOf = function(j) {
    var m2 = markOf ? markOf(j) : "circle";
    return m2 === "none" ? "circle" : m2;
  };
  var key2 = markOf && function(j, x, y) {
    return marker(shapeOf(j), x + 4, y + 6, 4, ' fill="' + pal[j % pal.length] + '"');
  };
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!count) return emptyState(th, x0, y0, w, h2);
    var s = "", top = y0;
    if (multi) {
      var lg = legend(groups.map(function(_, j) {
        return nameOf(j);
      }), pal, th, x0, top, w, key2);
      s += lg.svg;
      top += lg.height;
    }
    var ax = [].concat.apply([], groups.map(function(gr2) {
      return gr2.xs;
    }));
    var ay = [].concat.apply([], groups.map(function(gr2) {
      return gr2.ys;
    }));
    var ymin = Math.min.apply(null, ay), ymax = Math.max.apply(null, ay);
    if (has(o.goal)) {
      ymin = Math.min(ymin, +o.goal);
      ymax = Math.max(ymax, +o.goal);
    }
    if (bool(o.zero)) {
      ymin = Math.min(0, ymin);
      ymax = Math.max(0, ymax);
    }
    var sy = niceScale(ymin, ymax, 4), sx = (years ? yearScale : niceScale)(Math.min.apply(null, ax), Math.max.apply(null, ax), 5);
    var shy = axisShort(sy.ticks), shx = axisShort(sx.ticks), tly = sy.ticks.map(function(t) {
      return fmt(t, o, shy);
    });
    var axisW = axisWidth(tly) + (has(o.yLabel) ? 14 : 0);
    var bottom = 20 + (has(o.xLabel) ? 16 : 0);
    var px = x0 + axisW, pw = w - axisW, ph = h2 - (top - y0) - bottom;
    var PX = function(v) {
      return px + 6 + (v - sx.lo) / (sx.hi - sx.lo) * (pw - 12);
    };
    var PY = function(v) {
      return top + 6 + ph - 6 - (v - sy.lo) / (sy.hi - sy.lo) * (ph - 6);
    };
    sy.ticks.forEach(function(t, i2) {
      var y = PY(t);
      s += '<line x1="' + r2(px) + '" x2="' + r2(px + pw) + '" y1="' + r2(y) + '" y2="' + r2(y) + '" stroke="' + th.grid + '" stroke-dasharray="2 4"/>' + text(px - 8, y + 3.5, tly[i2], small(th, 10, 'text-anchor="end"'));
    });
    var every = Math.max(1, Math.ceil(sx.ticks.length * 44 / pw));
    sx.ticks.forEach(function(t, i2) {
      if (i2 % every) return;
      var x = PX(t);
      s += '<line x1="' + r2(x) + '" x2="' + r2(x) + '" y1="' + r2(top) + '" y2="' + r2(top + ph) + '" stroke="' + th.grid + '" stroke-dasharray="2 4"/>' + text(x, top + ph + 15, fx(t, shx), small(th, 10, 'text-anchor="middle"'));
    });
    if (has(o.xLabel)) s += text(px + pw / 2, top + ph + 32, o.xLabel, small(th, 10, 'text-anchor="middle" font-weight="600"'));
    if (has(o.yLabel)) {
      var cy = top + ph / 2;
      s += '<text x="' + r2(x0 + 4) + '" y="' + r2(cy) + '" transform="rotate(-90 ' + r2(x0 + 4) + " " + r2(cy) + ')" text-anchor="middle" ' + small(th, 10, 'font-weight="600"') + ' dominant-baseline="hanging">' + String(o.yLabel).replace(/[&<>"]/g, function(c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      }) + "</text>";
    }
    if (has(o.goal)) s += goalLine(o, th, px, px + pw, PY(+o.goal));
    if (trend) {
      groups.forEach(function(gr2, j) {
        var f = fit2(gr2.xs, gr2.ys);
        if (!f) return;
        var xa = Math.min.apply(null, gr2.xs), xb = Math.max.apply(null, gr2.xs);
        var ya = f.slope * xa + f.intercept, yb = f.slope * xb + f.intercept;
        var c = pal[j % pal.length];
        s += '<line x1="' + r2(PX(xa)) + '" y1="' + r2(clamp(PY(ya), top, top + ph)) + '" x2="' + r2(PX(xb)) + '" y2="' + r2(clamp(PY(yb), top, top + ph)) + '" stroke="' + c + '" stroke-width="2" stroke-dasharray="6 4" stroke-linecap="round" stroke-opacity=".9"/>';
        if (!o.hideValues) s += text(Math.min(PX(xb), px + pw) - 2, clamp(PY(yb), top + 10, top + ph) - 7, "r = " + f.r.toFixed(2), small(th, 10, 'text-anchor="end" font-weight="600"', c));
      });
    }
    var r = count > 150 ? 3 : 4.5;
    groups.forEach(function(gr2, j) {
      var c = pal[j % pal.length];
      gr2.xs.forEach(function(xv, i2) {
        var idx = gr2.ix[i2], cx = PX(xv), cy2 = PY(gr2.ys[i2]);
        var tip = (labels[idx] ? labels[idx] + "\n" : multi ? nameOf(j) + "\n" : "") + (has(o.xLabel) ? o.xLabel : "x") + ": " + fx(xv) + "\n" + (has(o.yLabel) ? o.yLabel : "y") + ": " + fmt(gr2.ys[i2], o);
        s += marker(shapeOf(j), cx, cy2, r, ' fill="' + c + '" fill-opacity=".85" stroke="' + bg + '" stroke-width="1.5"' + (o.animate ? ' class="bzc-a" style="animation-delay:' + r2(Math.min(0.8, idx * 0.012)) + 's"' : ""));
        s += hit(cx - 8, cy2 - 8, 16, 16, tip, idx, [xv, gr2.ys[i2]], j);
      });
    });
    var flat = [];
    groups.forEach(function(gr2) {
      gr2.xs.forEach(function(xv, i2) {
        flat[gr2.ix[i2]] = [PX(xv), PY(gr2.ys[i2])];
      });
    });
    notes.forEach(function(nt) {
      var p = flat[nt.i];
      if (!p) return;
      s += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="' + (r + 4) + '" fill="none" stroke="' + th.fg + '" stroke-width="1.5"/>' + text(clamp(p[0], px + 30, px + pw - 30), p[1] - r - 9, nt.text, small(th, 10, 'text-anchor="middle"', th.fg));
    });
    return s;
  }, { summary: count + " points" + (multi ? " in " + groups.length + " groups" : "") + (missing ? ", " + missing + " missing left out" : "") });
}
scatter.table = function(o) {
  var X = series(o.x), Y = series(o.y), names = list(o.series), labels = list(o.labels), multi = X.length > 1 || names.length > 0;
  var xo = { decimals: o.decimals, compact: o.compact, lang: o.lang }, rows = [], idx = 0;
  var fx = function(v) {
    return bool(o.xYears) ? yearText(v) : fmt(v, xo);
  };
  X.forEach(function(xs, g) {
    var ys = Y[g] || [];
    for (var i = 0; i < Math.min(xs.length, ys.length); i++, idx++) {
      rows.push([labels[idx] || "#" + (idx + 1)].concat(multi ? [names[g] || "Group " + (g + 1)] : [], [fx(xs[i]), fmt(ys[i], o)]));
    }
  });
  return { head: ["Point"].concat(multi ? ["Group"] : [], [has(o.xLabel) ? o.xLabel : "x", has(o.yLabel) ? o.yLabel : "y"]), rows };
};

// src/entries/scatter.js
register("scatter", scatter);
define("scatter");

// src/charts/radar.js
function radar(o, th) {
  var S = series(o.values), names = list(o.series), labels = list(o.labels), pal = palette(o, th);
  var k = S.length, n = Math.max.apply(null, [0].concat(S.map(function(s) {
    return s.length;
  })));
  var flat = [].concat.apply([], S), all = real(flat), h = num(o.height, 260), multi = k > 1 || names.length > 0;
  var nameOf = function(j) {
    return names[j] || "Series " + (j + 1);
  };
  var labelOf = function(i) {
    return labels[i] || "#" + (i + 1);
  };
  var tipOf = function(i) {
    if (!multi) return labelOf(i) + ": " + fmtv(S[0][i], o);
    return labelOf(i) + S.map(function(s, j) {
      return i < s.length ? "\n" + nameOf(j) + ": " + fmtv(s[i], o) : "";
    }).join("");
  };
  var v0 = S[0] || [], best = -1;
  v0.forEach(function(x, i) {
    if (ok(x) && (best < 0 || x > v0[best])) best = i;
  });
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!all.length) return emptyState(th, x0, y0, w, h2);
    var s = "", top = y0, bg = o.background || th.tile;
    if (multi) {
      var lg = legend(S.map(function(_, j) {
        return nameOf(j);
      }), pal, th, x0, top, w);
      s += lg.svg;
      top += lg.height;
    }
    var lo = Math.min(0, Math.min.apply(null, all)), hi = has(o.max) && +o.max > lo ? +o.max : Math.max.apply(null, all);
    if (hi <= lo) hi = lo + 1;
    var sc = has(o.step) && stepScale(lo, hi, o.step) || niceScale(lo, hi, 4);
    lo = sc.lo;
    hi = sc.hi;
    var sh = axisShort(sc.ticks);
    var labMax = labels.length ? Math.max.apply(null, labels.map(function(l) {
      return tw(trunc(l, 18), 11);
    })) : 0;
    var ph = h2 - (top - y0), R = Math.max(20, Math.min(ph / 2 - 18, w / 2 - Math.min(labMax, w * 0.25) - 14));
    var cx = x0 + w / 2, cy = top + ph / 2;
    var ang = function(i2) {
      return -Math.PI / 2 + i2 * 2 * Math.PI / n;
    };
    var pt = function(i2, v) {
      var rr = (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * R, a2 = ang(i2);
      return [cx + rr * Math.cos(a2), cy + rr * Math.sin(a2)];
    };
    sc.ticks.forEach(function(t) {
      if (t <= lo) return;
      var dash = t === hi ? "" : ' stroke-dasharray="2 4"';
      if (n < 3) {
        s += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2((t - lo) / (hi - lo) * R) + '" fill="none" stroke="' + th.grid + '"' + dash + "/>";
      } else {
        var d = "";
        for (var i2 = 0; i2 < n; i2++) {
          var p = pt(i2, t);
          d += (i2 ? "L" : "M") + r2(p[0]) + "," + r2(p[1]);
        }
        s += '<path d="' + d + 'Z" fill="none" stroke="' + th.grid + '"' + dash + "/>";
      }
    });
    for (var i = 0; i < n; i++) {
      var e = pt(i, hi), a = ang(i), c = Math.cos(a), sn = Math.sin(a);
      s += '<line x1="' + r2(cx) + '" y1="' + r2(cy) + '" x2="' + r2(e[0]) + '" y2="' + r2(e[1]) + '" stroke="' + th.grid + '"/>';
      var anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle", dy = sn > 0.3 ? 12 : sn < -0.3 ? -3 : 4;
      s += text(cx + (R + 8) * c, cy + (R + 8) * sn + dy, trunc(labelOf(i), 18), small(th, 11, 'text-anchor="' + anchor + '"', th.fg));
    }
    var ringText = "";
    sc.ticks.forEach(function(t) {
      if (t <= lo) return;
      ringText += text(
        cx + 6,
        cy - (t - lo) / (hi - lo) * R + 10,
        fmt(t, o, sh),
        small(th, 9, 'stroke="' + bg + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"')
      );
    });
    S.forEach(function(ser, j) {
      var col = pal[j % pal.length], P = [];
      ser.forEach(function(x, i2) {
        if (ok(x)) P.push(pt(i2, x));
      });
      if (P.length > 1) {
        s += '<path d="' + P.map(function(p, m) {
          return (m ? "L" : "M") + r2(p[0]) + "," + r2(p[1]);
        }).join("") + 'Z" fill="' + col + '" fill-opacity="' + (multi ? ".16" : ".24") + '" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"' + anim(o, "bzc-a", j * 0.1) + "/>";
      }
      P.forEach(function(p) {
        s += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="3" fill="' + col + '" stroke="' + bg + '" stroke-width="1.5"' + anim(o, "bzc-a", j * 0.1) + "/>";
      });
      if (bool(o.showValues)) {
        ser.forEach(function(x, i2) {
          if (ok(x)) {
            var p = pt(i2, x);
            s += text(p[0], p[1] - 7, fmt(x, o, true), small(th, 9, 'text-anchor="middle"', th.fg));
          }
        });
      }
    });
    s += ringText;
    for (i = 0; i < n; i++) {
      var tip = pt(i, hi);
      s += hit(tip[0] - 22, tip[1] - 22, 44, 44, tipOf(i), i, at(S, i));
    }
    return s;
  }, {
    stat: statOf(v0, o, ""),
    summary: !n ? "no data" : (multi ? k + " series across " : "") + n + " spokes" + (!multi && best >= 0 ? ", highest " + labelOf(best) + " " + fmt(v0[best], o) : "") + gapNote(flat)
  });
}
radar.table = function(o) {
  return seriesTable(o);
};

// src/entries/radar.js
register("radar", radar);
define("radar");

// src/charts/ring.js
function ring(o, th) {
  var v = nums(o.values), labels = list(o.labels), pal = palette(o, th);
  var max = num(o.max, 100) || 100, h = num(o.height, 140);
  var auto = !has(o.prefix) && !has(o.suffix) && max === 100;
  var show = function(n) {
    return ok(n) ? fmt(n, o) + (auto ? "%" : "") : "No data";
  };
  var st = statOf(v, o, "");
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!real(v).length) return emptyState(th, x0, y0, w, h2);
    var s = "", single = v.length === 1;
    var size = Math.min(h2, single ? w : w * 0.55);
    var cx = single ? x0 + w / 2 : x0 + size / 2, cy = y0 + h2 / 2;
    var sw = single ? size * 0.12 : clamp(size * 0.42 / (v.length * 1.35), 5, 16), gap = sw * 0.38;
    v.forEach(function(n, i) {
      var r = size / 2 - sw / 2 - i * (sw + gap);
      if (r <= sw / 2) return;
      var pct = clamp(n / max * 100, 0, 100), c = pal[i % pal.length];
      s += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(r) + '" fill="none" stroke="' + c + '" stroke-opacity=".16" stroke-width="' + r2(sw) + '"/>';
      if (pct > 0) s += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(r) + '" fill="none" stroke="' + c + '" stroke-width="' + r2(sw) + '" stroke-linecap="round" pathLength="100" transform="rotate(-90 ' + r2(cx) + " " + r2(cy) + ')" style="stroke-dasharray:' + r2(pct) + " 100" + (o.animate ? ";animation-delay:" + i * 0.12 + "s" : "") + '"' + (o.animate ? ' class="bzc-s"' : "") + "/>";
      s += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(r + sw / 2) + '" fill="#000" fill-opacity="0" class="bzc-hit" data-tip="' + esc((labels[i] || "#" + (i + 1)) + ": " + show(n) + (auto || !ok(n) ? "" : " of " + fmt(max, o))) + '"' + ref(i, n) + "/>";
    });
    if (single) {
      if (!o.hideValues) s += text(cx, cy + size * 0.08, show(v[0]), 'text-anchor="middle" fill="' + th.fg + '" font-family="' + SANS + '" font-size="' + r2(size * 0.22) + '" font-weight="800"');
      if (labels[0]) s += text(cx, cy + size * 0.08 + 16, labels[0], small(th, 10, 'text-anchor="middle"'));
    } else {
      var lx = x0 + size + 22, rowH = Math.min(26, h2 / v.length), ly = cy - rowH * v.length / 2;
      v.forEach(function(n, i) {
        var y = ly + i * rowH + rowH / 2;
        s += '<circle cx="' + r2(lx + 4) + '" cy="' + r2(y) + '" r="4" fill="' + pal[i % pal.length] + '"/>' + text(lx + 14, y + 4, trunc(labels[i] || "#" + (i + 1), Math.floor((x0 + w - lx - 60) / 6.7)), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"') + (o.hideValues ? "" : text(x0 + w, y + 4, show(n), 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="11" font-weight="600"'));
      });
    }
    return s;
  }, { stat: st, summary: v.map(function(n, i) {
    return (labels[i] ? labels[i] + " " : "") + show(n);
  }).join(", ") });
}
ring.table = function(o) {
  var labels = list(o.labels), max = num(o.max, 100) || 100, auto = !has(o.prefix) && !has(o.suffix) && max === 100;
  return { head: ["Label", "Value"], rows: nums(o.values).map(function(n, i) {
    return [labels[i] || "#" + (i + 1), ok(n) ? fmt(n, o) + (auto ? "%" : " of " + fmt(max, o)) : "\u2013"];
  }) };
};

// src/entries/ring.js
register("ring", ring);
define("ring");

// src/charts/donut.js
function centre(o, th, cx, cy, size, sw, total2) {
  var ri = size / 2 - sw, big = fmt(total2, o, true), fs = size * 0.17;
  var chord = function(dy) {
    return 2 * Math.sqrt(Math.max(0, ri * ri - dy * dy)) - 8;
  };
  var wide = function(t, f2) {
    return t.length * (f2 * 0.6 + 1);
  };
  var fit3 = function(t, room2) {
    return Math.floor((room2 / t.length - 1) / 0.6 * 2) / 2;
  };
  var lab = (has(o.centerLabel) ? String(o.centerLabel) : "Total").toUpperCase(), lines = [lab], ls = 9, ty = cy + 2, ly = [cy + 16];
  if (wide(lab, 9) > chord(16)) {
    ls = Math.max(7, fit3(lab, chord(16)));
    var words = lab.split(" ").filter(Boolean);
    if (ls === 7 && words.length > 1 && wide(lab, 7) > chord(16)) {
      var best = -1;
      for (var k = 1; k < words.length; k++) {
        var a = words.slice(0, k).join(" "), b = words.slice(k).join(" "), f = Math.min(9, fit3(a, chord(10)), fit3(b, chord(19)));
        if (f > best) {
          best = f;
          lines = [a, b];
        }
      }
      if (best < 7) {
        for (k = words.length - 1; k > 1 && wide(words.slice(0, k).join(" "), 7) > chord(10); k--) ;
        lines = [words.slice(0, k).join(" "), words.slice(k).join(" ")];
      }
      ls = Math.max(7, best);
      ty = cy - 3;
      ly = [cy + 10, cy + 19];
    }
    lines = lines.map(function(t, i) {
      return wide(t, ls) > chord(ly[i] - cy) ? trunc(t, Math.max(1, Math.floor(chord(ly[i] - cy) / (ls * 0.6 + 1)))) : t;
    });
  }
  var room = chord(fs * 0.7 + cy - ty);
  if (big.length * fs * 0.62 > room) fs = Math.max(8, room / (big.length * 0.62));
  return text(cx, ty, big, 'text-anchor="middle" fill="' + th.fg + '" font-family="' + SANS + '" font-size="' + r2(fs) + '" font-weight="800"') + lines.map(function(t, i) {
    return text(cx, ly[i], t, small(th, ls, 'text-anchor="middle" letter-spacing="1"'));
  }).join("");
}
function donut(o, th) {
  return slices(o, th, false);
}
function wedge(cx, cy, R, a, b, whole) {
  if (whole) return '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(R) + '"';
  return '<path d="M' + r2(cx) + " " + r2(cy) + "L" + r2(cx + Math.cos(a) * R) + " " + r2(cy + Math.sin(a) * R) + "A" + r2(R) + " " + r2(R) + " 0 " + (b - a > Math.PI ? 1 : 0) + " 1 " + r2(cx + Math.cos(b) * R) + " " + r2(cy + Math.sin(b) * R) + 'Z"';
}
function slices(o, th, pie2) {
  var all = nums(o.values), keep0 = all.map(function(n, i) {
    return i;
  }).filter(function(i) {
    return ok(all[i]);
  });
  var lab0 = list(o.labels), missing = all.length - keep0.length, gappy = missing > 0;
  var raw = keep0.map(function(i) {
    return Math.max(0, all[i]);
  }), pal = palette(o, th);
  var lab = gappy ? keep0.map(function(i) {
    return lab0[i] || "#" + (i + 1);
  }) : lab0;
  var v = raw.slice(), labels = lab.slice();
  if (v.length > 6) {
    var idx = v.map(function(n, i) {
      return i;
    }).sort(function(a, b) {
      return raw[b] - raw[a];
    });
    var keep = idx.slice(0, 5).sort(function(a, b) {
      return a - b;
    });
    v = keep.map(function(i) {
      return raw[i];
    });
    labels = keep.map(function(i) {
      return lab[i] || "#" + (i + 1);
    });
    v.push(sum(idx.slice(5).map(function(i) {
      return raw[i];
    })));
    labels.push("Other");
  }
  var total2 = sum(v), h = num(o.height, 150);
  var st = statOf(v, o, "");
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!total2) return emptyState(th, x0, y0, w, h2);
    var s = "", size = Math.min(h2, w * 0.5), cx = x0 + size / 2, cy = y0 + h2 / 2;
    var sw = pie2 ? size / 2 : size * 0.16, r = (size - sw) / 2, start = 0, many = v.filter(Boolean).length > 1, gap = many && !pie2 ? 0.9 : 0;
    var ang = function(at3) {
      return at3 / total2 * 2 * Math.PI - Math.PI / 2;
    }, at2 = 0;
    v.forEach(function(n, i) {
      var len = n / total2 * 100;
      if (len <= 0) return;
      if (pie2) {
        s += wedge(cx, cy, size / 2, ang(at2), ang(at2 + n), !many) + ' fill="' + pal[i % pal.length] + '"' + anim(o, "bzc-a", i * 0.08) + "/>";
        at2 += n;
        return;
      }
      var seg = Math.max(0.01, len - gap);
      s += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(r) + '" fill="none" stroke="' + pal[i % pal.length] + '" stroke-width="' + r2(sw) + '" pathLength="100" stroke-dasharray="' + r2(seg) + " " + r2(100 - seg) + '" stroke-dashoffset="' + r2(-start) + '" transform="rotate(-90 ' + r2(cx) + " " + r2(cy) + ')"' + anim(o, "bzc-a", i * 0.08) + "/>";
      start += len;
    });
    if (pie2 && many) {
      var bg = o.background || th.tile, at0 = 0;
      v.forEach(function(n) {
        if (!(n > 0)) return;
        var a = at0 / total2 * 2 * Math.PI - Math.PI / 2;
        s += '<line x1="' + r2(cx) + '" y1="' + r2(cy) + '" x2="' + r2(cx + Math.cos(a) * size / 2) + '" y2="' + r2(cy + Math.sin(a) * size / 2) + '" stroke="' + bg + '" stroke-width="2"' + anim(o, "bzc-a") + "/>";
        at0 += n;
      });
    }
    if (!pie2 && !o.hideValues) s += centre(o, th, cx, cy, size, sw, total2);
    var lx = x0 + size + 22, rowH = Math.min(24, h2 / v.length), ly = cy - rowH * v.length / 2;
    v.forEach(function(n, i) {
      var y = ly + i * rowH + rowH / 2, pct = Math.round(n / total2 * 100);
      var tip = (labels[i] || "#" + (i + 1)) + ": " + fmt(n, o) + " (" + pct + "%)";
      s += '<circle cx="' + r2(lx + 4) + '" cy="' + r2(y) + '" r="4" fill="' + pal[i % pal.length] + '"/>' + text(lx + 14, y + 4, trunc(labels[i] || "#" + (i + 1), Math.floor((x0 + w - lx - 50) / 6.7)), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"') + (o.hideValues ? "" : text(x0 + w, y + 4, pct + "%", 'text-anchor="end" fill="' + th.muted + '" font-family="' + MONO + '" font-size="11" font-weight="600"')) + hit(lx, y - rowH / 2, x0 + w - lx, rowH, tip, i, n);
    });
    start = 0;
    at2 = 0;
    v.forEach(function(n, i) {
      var len = n / total2 * 100;
      if (len <= 0) return;
      s += (pie2 ? wedge(cx, cy, size / 2, ang(at2), ang(at2 + n), !many) + ' fill="#000" fill-opacity="0"' : '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(r) + '" fill="none" stroke="#000" stroke-opacity="0" stroke-width="' + r2(sw) + '" pathLength="100" stroke-dasharray="' + r2(len) + " " + r2(100 - len) + '" stroke-dashoffset="' + r2(-start) + '" transform="rotate(-90 ' + r2(cx) + " " + r2(cy) + ')"') + ' class="bzc-hit" data-skip="" data-tip="' + esc((labels[i] || "#" + (i + 1)) + ": " + fmt(n, o) + " (" + Math.round(len) + "%)") + '"' + ref(i, n) + "/>";
      start += len;
      at2 += n;
    });
    return s;
  }, { stat: st, summary: "total " + fmt(total2, o) + " across " + v.length + " parts" + (missing ? ", " + missing + " missing" : "") });
}
donut.table = function(o) {
  var v = nums(o.values).map(function(n) {
    return Math.max(0, n);
  }), labels = list(o.labels), total2 = sum(v.filter(ok));
  return { head: ["Label", "Value", "Share"], rows: v.map(function(n, i) {
    return [labels[i] || "#" + (i + 1), fmt(n, o), ok(n) ? (total2 ? Math.round(n / total2 * 100) : 0) + "%" : "\u2013"];
  }) };
};

// src/entries/donut.js
register("donut", donut);
define("donut");

// src/charts/pie.js
function pie(o, th) {
  return slices(o, th, true);
}
pie.table = donut.table;

// src/entries/pie.js
register("pie", pie);
define("pie");

// src/charts/gauge.js
function gauge(o, th) {
  var v = nums(o.values), val = v.length ? v[0] : num(o.value, NaN), labels = list(o.labels);
  var mn = num(o.min, 0), mx = num(o.max, 100), h = num(o.height, 130);
  if (mx === mn) mx = mn + 1;
  var zones = real(nums(o.zones)), pal = palette(o, th);
  var zc = list(o.color).filter(Boolean).length > 1 ? pal : [th.up, th.palette[3 % th.palette.length], th.down];
  var colour = pal[0];
  if (zones.length && isFinite(val)) {
    var z = 0;
    while (z < zones.length && val >= zones[z]) z++;
    colour = zc[Math.min(z, zc.length - 1)];
  }
  var auto = !has(o.prefix) && !has(o.suffix) && mn === 0 && mx === 100;
  var show = function(n) {
    return fmt(n, o) + (auto ? "%" : "");
  };
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!isFinite(val)) return emptyState(th, x0, y0, w, h2);
    var R = Math.min(w / 2, h2 - 22), sw = R * 0.16, r = R - sw / 2, cx = x0 + w / 2, cy = y0 + R;
    var t = clamp((val - mn) / (mx - mn), 0, 1);
    var pt = function(f, rr) {
      var a = Math.PI * (1 - f);
      return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
    };
    var arc = "M" + r2(cx - r) + "," + r2(cy) + "A" + r2(r) + "," + r2(r) + " 0 0 1 " + r2(cx + r) + "," + r2(cy);
    var s = '<path d="' + arc + '" fill="none" stroke="' + colour + '" stroke-opacity=".16" stroke-width="' + r2(sw) + '" stroke-linecap="round"/>';
    if (zones.length) zones.forEach(function(zv) {
      var f = clamp((zv - mn) / (mx - mn), 0, 1), a = pt(f, r - sw / 2 - 3), b = pt(f, r - sw / 2 - 8);
      s += '<line x1="' + r2(a[0]) + '" y1="' + r2(a[1]) + '" x2="' + r2(b[0]) + '" y2="' + r2(b[1]) + '" stroke="' + th.muted + '" stroke-width="1.5"/>';
    });
    if (t > 0) s += '<path d="' + arc + '" fill="none" stroke="' + colour + '" stroke-width="' + r2(sw) + '" stroke-linecap="round" pathLength="100" style="stroke-dasharray:' + r2(t * 100) + ' 100"' + anim(o, "bzc-s") + "/>";
    var e = pt(t, r);
    s += '<circle cx="' + r2(e[0]) + '" cy="' + r2(e[1]) + '" r="' + r2(sw * 0.26) + '" fill="' + (o.background || th.tile) + '"' + anim(o, "bzc-a", 0.9) + "/>";
    if (has(o.goal)) {
      var gf = clamp((+o.goal - mn) / (mx - mn), 0, 1), g1 = pt(gf, r + sw / 2 + 4), g2 = pt(gf, r - sw / 2 - 4);
      s += '<line x1="' + r2(g1[0]) + '" y1="' + r2(g1[1]) + '" x2="' + r2(g2[0]) + '" y2="' + r2(g2[1]) + '" stroke="' + th.fg + '" stroke-width="2" stroke-linecap="round"/>';
    }
    if (!o.hideValues) s += text(cx, cy - R * 0.12, show(val), 'text-anchor="middle" fill="' + th.fg + '" font-family="' + SANS + '" font-size="' + r2(R * 0.34) + '" font-weight="800"');
    if (labels[0]) s += text(cx, cy - R * 0.12 + 16, labels[0], small(th, 10, 'text-anchor="middle"'));
    s += text(cx - r, cy + 18, fmt(mn, o, true), small(th, 10, 'text-anchor="middle"')) + text(cx + r, cy + 18, fmt(mx, o, true), small(th, 10, 'text-anchor="middle"'));
    s += hit(cx - R, cy - R, R * 2, R, (labels[0] ? labels[0] + ": " : "") + show(val) + " (range " + fmt(mn, o) + " to " + fmt(mx, o) + ")" + (has(o.goal) ? "\nGoal: " + fmt(+o.goal, o) : ""), 0, val);
    return s;
  }, { summary: isFinite(val) ? show(val) + " on a scale of " + fmt(mn, o) + " to " + fmt(mx, o) : "no data" });
}
gauge.table = function(o) {
  var v = nums(o.values), val = v.length ? v[0] : num(o.value, NaN), labels = list(o.labels);
  var mn = num(o.min, 0), mx = num(o.max, 100), auto = !has(o.prefix) && !has(o.suffix) && mn === 0 && mx === 100;
  if (!isFinite(val)) return { head: ["Label", "Value"], rows: [] };
  return { head: ["Label", "Value"], rows: [[labels[0] || "Reading", fmt(val, o) + (auto ? "%" : "")], ["Lowest", fmt(mn, o)], ["Highest", fmt(mx, o)]].concat(has(o.goal) ? [["Goal", fmt(+o.goal, o)]] : []) };
};

// src/entries/gauge.js
register("gauge", gauge);
define("gauge");

// src/charts/progress.js
function progress(o, th) {
  var v = nums(o.values).map(function(n) {
    return Math.max(0, n);
  }), labels = list(o.labels), pal = palette(o, th);
  var single = v.length === 1, total2 = sum(real(v));
  var max = has(o.max) ? num(o.max, 100) : single ? 100 : total2;
  if (!(max > 0)) max = 1;
  var auto = !has(o.prefix) && !has(o.suffix) && max === 100 && single;
  var show = function(n) {
    return ok(n) ? fmt(n, o) + (auto ? "%" : "") : "No data";
  };
  var d0 = dims(o), w0 = d0.w, rows = 0, layout3 = [];
  if (!single && v.length) {
    var x = 0;
    rows = 1;
    v.forEach(function(n, i) {
      var l = labels[i] || "#" + (i + 1), wd = 14 + tw(l, 12) + 6 + tw(show(n), 11, true) + 18;
      if (x > 0 && x + wd > w0) {
        x = 0;
        rows++;
      }
      layout3.push({ x, row: rows - 1, l });
      x += wd;
    });
  }
  var h = 22 + 14 + (rows ? 12 + rows * 20 : 0);
  var st = statOf(v, o, "");
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!v.length) return emptyState(th, x0, y0, w, h2);
    var s = "", by = y0 + 22, cid = newId("c");
    var head = single ? show(v[0]) + (auto || !ok(v[0]) ? "" : " of " + fmt(max, o)) : fmt(total2, o) + " of " + fmt(max, o);
    if (single && labels[0]) s += text(x0, y0 + 11, labels[0], 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"');
    if (!o.hideValues) s += text(x0 + w, y0 + 11, head, 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="11" font-weight="600"');
    s += '<rect x="' + x0 + '" y="' + by + '" width="' + w + '" height="14" rx="7" fill="' + th.grid + '" fill-opacity=".7"/>';
    s += '<clipPath id="' + cid + '"><rect x="' + x0 + '" y="' + by + '" width="' + w + '" height="14" rx="7"/></clipPath><g clip-path="url(#' + cid + ')"><g' + anim(o, "bzc-gx") + ">";
    var acc = 0;
    v.forEach(function(n, i) {
      if (!ok(n)) return;
      var len = Math.min(n, Math.max(0, max - acc)) / max * w;
      if (len > 0) s += '<rect x="' + r2(x0 + acc / max * w) + '" y="' + by + '" width="' + r2(len) + '" height="14" fill="' + pal[i % pal.length] + '"/>';
      if (i > 0 && len > 0) s += '<rect x="' + r2(x0 + acc / max * w - 1) + '" y="' + by + '" width="2" height="14" fill="' + (o.background || th.tile) + '"/>';
      acc += n;
    });
    s += "</g></g>";
    if (has(o.goal)) {
      var gx = x0 + clamp(+o.goal / max, 0, 1) * w;
      s += '<line x1="' + r2(gx) + '" x2="' + r2(gx) + '" y1="' + (by - 4) + '" y2="' + (by + 18) + '" stroke="' + th.fg + '" stroke-width="2" stroke-linecap="round"/>';
    }
    acc = 0;
    v.forEach(function(n, i) {
      if (!ok(n)) return;
      var len = Math.min(n, Math.max(0, max - acc)) / max * w;
      if (len > 0) s += hit(x0 + acc / max * w, by - 4, len, 22, (labels[i] || (single ? "Progress" : "#" + (i + 1))) + ": " + show(n) + (single ? "" : " (" + Math.round(n / max * 100) + "%)"), i, n);
      acc += n;
    });
    layout3.forEach(function(it, i) {
      var lx = x0 + it.x, ly = by + 14 + 12 + it.row * 20 + 8;
      s += '<circle cx="' + r2(lx + 4) + '" cy="' + r2(ly) + '" r="4" fill="' + pal[i % pal.length] + '"/><text x="' + r2(lx + 14) + '" y="' + r2(ly + 4) + '" fill="' + th.fg + '" font-family="' + SANS + '" font-size="12">' + esc(it.l) + (o.hideValues ? "" : '<tspan dx="6" fill="' + th.muted + '" font-family="' + MONO + '" font-size="11">' + esc(ok(v[i]) ? fmt(v[i], o) : "No data") + "</tspan>") + "</text>";
    });
    return s;
  }, { stat: st, summary: single ? show(v[0]) + (auto || !ok(v[0]) ? "" : " of " + fmt(max, o)) : fmt(total2, o) + " of " + fmt(max, o) + (real(v).length < v.length ? ", " + (v.length - real(v).length) + " missing" : "") });
}
progress.table = function(o) {
  var v = nums(o.values).map(function(n) {
    return Math.max(0, n);
  }), labels = list(o.labels), single = v.length === 1;
  var max = has(o.max) ? num(o.max, 100) : single ? 100 : sum(real(v));
  if (!(max > 0)) max = 1;
  var auto = !has(o.prefix) && !has(o.suffix) && max === 100 && single;
  if (single) return { head: ["Label", "Value"], rows: [[labels[0] || "Progress", ok(v[0]) ? fmt(v[0], o) + (auto ? "%" : " of " + fmt(max, o)) : "\u2013"]] };
  return { head: ["Label", "Value", "Share"], rows: v.map(function(n, i) {
    return [labels[i] || "#" + (i + 1), fmt(n, o), ok(n) ? Math.round(n / max * 100) + "%" : "\u2013"];
  }) };
};

// src/entries/progress.js
register("progress", progress);
define("progress");

// src/charts/bullet.js
function bullet(o, th) {
  var v = nums(o.values), n = v.length, labels = list(o.labels), names = list(o.series), pal = palette(o, th);
  var T = nums(o.targets), Z = series(o.zones), zoneNames = list(o.zoneLabels), many = list(o.color).length > 1;
  var targetOf = function(i) {
    return T.length === 1 ? T[0] : T[i];
  };
  var zonesOf = function(i) {
    return real(Z.length > 1 ? Z[i] || [] : Z[0] || []).sort(function(a, b) {
      return a - b;
    });
  };
  var hasT = function(i) {
    return isFinite(targetOf(i));
  };
  var anyT = v.some(function(_, i) {
    return hasT(i);
  });
  var nameOf = function(i) {
    return labels[i] || "Measure " + (i + 1);
  };
  var keyNames = [names[0] || "Value", names[1] || "Target"];
  var key2 = function(j, x, y) {
    return j ? '<line x1="' + r2(x + 5) + '" x2="' + r2(x + 5) + '" y1="' + r2(y) + '" y2="' + r2(y + 12) + '" stroke="' + th.fg + '" stroke-width="2.5"/>' : '<rect x="' + r2(x) + '" y="' + r2(y + 3) + '" width="10" height="6" rx="1.5" fill="' + pal[0] + '"/>';
  };
  var d0 = dims(o), rowH = 32;
  var legendH = anyT && n ? legend(keyNames, pal, th, 0, 0, d0.w, key2, 15).height : 0;
  var h = legendH + Math.max(1, n) * rowH - 8;
  var met = v.filter(function(x, i) {
    return hasT(i) && x >= targetOf(i);
  }).length;
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!n) return emptyState(th, x0, y0, w, h2);
    var s = "", top0 = y0;
    if (legendH) {
      s += legend(keyNames, pal, th, x0, y0, w, key2, 15).svg;
      top0 += legendH;
    }
    var labW = labels.length ? Math.min(w * 0.4, Math.max.apply(null, labels.map(function(l) {
      return tw(l, 12);
    })) + 12) : 0;
    var valW = Math.max.apply(null, v.map(function(x) {
      return tw(fmt(x, o), 11, true);
    })) + 10;
    var bx = x0 + labW, bw = Math.max(1, w - labW - valW);
    for (var i = 0; i < n; i++) {
      var val = v[i], t = targetOf(i), zs = zonesOf(i), ry = top0 + i * rowH, cy = ry + 12;
      var known = [0].concat(ok(val) ? [val] : [], zs, hasT(i) ? [t] : []);
      var lo = Math.min.apply(null, known);
      var hi = has(o.max) ? num(o.max, 1) : Math.max.apply(null, known) * 1.08;
      if (hi <= lo) hi = lo + 1;
      var X = function(x) {
        return bx + (Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo) * bw;
      };
      var edges = [lo].concat(zs.filter(function(z) {
        return z > lo && z < hi;
      }), [hi]), nb = edges.length - 1;
      for (var b = 0; b < nb; b++) {
        s += '<rect x="' + r2(X(edges[b])) + '" y="' + r2(cy - 10) + '" width="' + r2(X(edges[b + 1]) - X(edges[b])) + '" height="20" fill="' + th.muted + '" fill-opacity="' + r2(nb > 1 ? 0.1 + 0.3 * (nb - 1 - b) / (nb - 1) : 0.14) + '"/>';
      }
      var a = X(Math.min(0, val)), len = X(Math.max(0, val)) - a;
      if (len > 0) {
        s += '<rect x="' + r2(a) + '" y="' + r2(cy - 4) + '" width="' + r2(len) + '" height="8" rx="1.5" fill="' + (many ? pal[i % pal.length] : pal[0]) + '"' + anim(o, "bzc-gx", i * 0.06) + "/>";
      }
      if (hasT(i)) {
        s += '<line x1="' + r2(X(t)) + '" x2="' + r2(X(t)) + '" y1="' + r2(cy - 8) + '" y2="' + r2(cy + 8) + '" stroke="' + th.fg + '" stroke-width="2.5"/>';
      }
      if (labels[i] != null) s += text(x0, cy + 4, trunc(labels[i], Math.floor(labW / 6.7)), 'fill="' + th.fg + '" font-family="' + SANS + '" font-size="12"');
      if (!o.hideValues) s += text(x0 + w, cy + 4, ok(val) ? fmt(val, o) : "\u2013", 'text-anchor="end" fill="' + th.fg + '" font-family="' + MONO + '" font-size="11" font-weight="600"');
      s += hit(x0, ry, w, rowH - 8, tipOf(i), i, val);
    }
    return s;
  }, { summary: !n ? "no data" : (anyT ? met + " of " + n + (n === 1 ? " measure" : " measures") + " at or above target" : n + (n === 1 ? " measure" : " measures")) + (real(v).length < n ? ", " + (n - real(v).length) + " missing" : "") });
  function tipOf(i) {
    var row = rowOf(o, i, v[i], targetOf(i), zonesOf(i), zoneNames);
    if (!ok(v[i])) return nameOf(i) + "\n" + keyNames[0] + ": no data" + (hasT(i) ? "\n" + keyNames[1] + " " + row[1] : "");
    return nameOf(i) + "\n" + keyNames[0] + " " + row[0] + (hasT(i) ? "\n" + keyNames[1] + " " + row[1] + "\nDifference " + row[2] : "") + (row[3] ? "\nBand " + row[3] : "");
  }
}
function rowOf(o, i, val, t, zs, zoneNames) {
  var j = 0, nb = zs.length + 1;
  while (j < zs.length && val >= zs[j]) j++;
  var d = val - t;
  return [fmt(val, o), fmt(t, o), isFinite(d) ? (d > 0 ? "+" : "") + fmt(d, o) : "\u2013", zs.length && ok(val) ? zoneNames[j] || j + 1 + " of " + nb : ""];
}
bullet.table = function(o) {
  var v = nums(o.values), labels = list(o.labels), T = nums(o.targets), Z = series(o.zones), zoneNames = list(o.zoneLabels), names = list(o.series);
  var anyT = T.length > 0, anyZ = Z.length > 0;
  return {
    head: ["Measure", names[0] || "Value"].concat(anyT ? [names[1] || "Target", "Difference"] : [], anyZ ? ["Band"] : []),
    rows: v.map(function(val, i) {
      var zs = real(Z.length > 1 ? Z[i] || [] : Z[0] || []).sort(function(a, b) {
        return a - b;
      });
      var row = rowOf(o, i, val, T.length === 1 ? T[0] : T[i], zs, zoneNames);
      return [labels[i] || "Measure " + (i + 1), row[0]].concat(anyT ? [row[1], row[2]] : [], anyZ ? [row[3] || "\u2013"] : []);
    })
  };
};

// src/entries/bullet.js
register("bullet", bullet);
define("bullet");

// src/charts/heatmap.js
var FULL = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
function startOf(o, len) {
  if (has(o.start) && /^\d{4}-\d{2}-\d{2}$/.test(String(o.start))) return /* @__PURE__ */ new Date(String(o.start) + "T00:00:00Z");
  var t = /* @__PURE__ */ new Date();
  return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Math.max(0, len - 1) * 864e5);
}
function dates(lang, opt) {
  try {
    return new Intl.DateTimeFormat(lang, Object.assign({ timeZone: "UTC" }, opt));
  } catch (e) {
    return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: "UTC" }, opt));
  }
}
function heatmap(o, th) {
  var v = nums(o.values), c = palette(o, th)[0], lang = o.lang || "en-GB";
  var start = startOf(o, v.length);
  var offset = (start.getUTCDay() + 6) % 7, cols = Math.max(1, Math.ceil((offset + v.length) / 7));
  var d0 = dims(o), leftW = 28, maxCols = Math.max(1, Math.floor((d0.w - leftW) / 10));
  if (cols > maxCols) {
    var drop = (cols - maxCols) * 7 - offset;
    v = v.slice(drop);
    start = new Date(start.getTime() + drop * 864e5);
    offset = 0;
    cols = maxCols;
  }
  var pitch = Math.min(18, (d0.w - leftW) / cols), gap = pitch < 8 ? 1 : 3, cell = pitch - gap;
  var h = 16 + 7 * pitch + 26;
  var max = real(v).length ? Math.max.apply(null, real(v)) : 0, missing = v.length - real(v).length;
  var dfm = function(opt) {
    return dates(lang, opt);
  };
  var monthF = dfm({ month: "short" }), dayF = dfm({ weekday: "short" }), fullF = dfm(FULL);
  var st = statOf(v, o, "");
  return tile(o, th, h, function(x0, y0, w, h2) {
    if (!v.length) return emptyState(th, x0, y0, w, h2);
    var s = "", gx = x0 + leftW, gy = y0 + 16, lastMonthX = -99, op = [0.28, 0.5, 0.75, 1];
    if (pitch >= 9) [0, 2, 4].forEach(function(r) {
      var d = new Date(Date.UTC(2024, 0, 1 + r));
      s += text(x0, gy + r * pitch + cell / 2 + 3.5, dayF.format(d), small(th, 9));
    });
    for (var i = 0; i < v.length; i++) {
      var k = offset + i, col = Math.floor(k / 7), row = k % 7;
      var day = new Date(start.getTime() + i * 864e5), x = gx + col * pitch, y = gy + row * pitch;
      if ((day.getUTCDate() === 1 || i === 0) && x - lastMonthX > 30) {
        s += text(x, y0 + 9, monthF.format(day), small(th, 9));
        lastMonthX = x;
      }
      var lvl = v[i] <= 0 || !max ? 0 : Math.ceil(v[i] / max * 4);
      var fill = lvl ? c : th.grid, fo = lvl ? op[lvl - 1] : 0.7;
      var look = ok(v[i]) ? '" fill="' + fill + '" fill-opacity="' + fo + '"' : '" fill="none" stroke="' + th.muted + '" stroke-opacity=".6" stroke-width="1" stroke-dasharray="2 2"';
      s += '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(cell) + '" height="' + r2(cell) + '" rx="' + r2(cell * 0.24) + look + (o.animate ? ' class="bzc-a" style="animation-delay:' + r2(col * 0.012) + 's"' : "") + ' data-tip="' + esc(fullF.format(day) + ": " + fmtv(v[i], o)) + '"' + ref(i, v[i]) + "/>";
    }
    var ly = gy + 7 * pitch + 14, lc = 10, lx = x0 + w - 5 * (lc + 3) - 30;
    if (!o.hideValues) s += text(x0, ly + 8, fmt(sum(real(v)), o, true) + " in " + v.length + " days" + (missing ? ", " + missing + " missing" : ""), small(th, 10));
    s += text(lx - 6, ly + 8, "Less", small(th, 9, 'text-anchor="end"'));
    for (var j = 0; j < 5; j++) {
      s += '<rect x="' + r2(lx + j * (lc + 3)) + '" y="' + ly + '" width="' + lc + '" height="' + lc + '" rx="2.5" fill="' + (j ? c : th.grid) + '" fill-opacity="' + (j ? op[j - 1] : 0.7) + '"/>';
    }
    s += text(lx + 5 * (lc + 3) + 3, ly + 8, "More", small(th, 9));
    return s;
  }, { stat: st, summary: fmt(sum(real(v)), o) + " across " + v.length + " days" + (missing ? ", " + missing + " missing" : "") });
}
heatmap.table = function(o) {
  var v = nums(o.values), start = startOf(o, v.length), f = dates(o.lang || "en-GB", FULL);
  return { head: ["Date", "Value"], rows: v.map(function(n, i) {
    return [f.format(new Date(start.getTime() + i * 864e5)), fmt(n, o)];
  }) };
};

// src/entries/heatmap.js
register("heatmap", heatmap);
define("heatmap");

// src/core/ink.js
function inkOn(c, op, th) {
  var a = rgb(c), b = rgb(th.tile);
  if (!a || !b) return th.fg;
  var mix = a.map(function(x, k) {
    return x * op + b[k] * (1 - op);
  });
  var L = 0.2126 * lin(mix[0]) + 0.7152 * lin(mix[1]) + 0.0722 * lin(mix[2]);
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.058 ? "#ffffff" : "#14131a";
}
function rgb(c) {
  var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim());
  if (!m) return null;
  var hx = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
  return [0, 2, 4].map(function(k) {
    return parseInt(hx.slice(k, k + 2), 16) / 255;
  });
}
function lin(x) {
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}

// src/charts/treemap.js
function treemap(o, th) {
  var v = nums(o.values), labels = list(o.labels), groups = list(o.groups), pal = palette(o, th);
  var lay = layout(v, labels, groups), h = num(o.height, 260), st = statOf(v, o, "");
  var grouped = lay.names.length > 0, d0 = dims(o), shares = showShare(o, lay.total);
  var legendH = grouped ? legend(lay.names, pal, th, 0, 0, d0.w).height : 0;
  return tile(o, th, h + legendH, function(x0, y0, w, h2) {
    if (!lay.items.length) return emptyState(th, x0, y0, w, h2);
    var s = "", top = y0;
    if (legendH) {
      s += legend(lay.names, pal, th, x0, y0, w).svg;
      top += legendH;
    }
    var ph = h2 - (top - y0), k = 0;
    squarify(lay.blocks.map(function(b) {
      return b.total;
    }), x0, top, w, ph).forEach(function(gr, g) {
      var b = lay.blocks[g], inner = grouped ? 2 : 0;
      squarify(b.items.map(function(it) {
        return it.v;
      }), gr[0] + inner, gr[1] + inner, gr[2] - inner * 2, gr[3] - inner * 2).forEach(function(r, j) {
        var it = b.items[j], base = grouped ? pal[b.g % pal.length] : pal[it.i % pal.length];
        var op = grouped ? 1 - Math.min(j, 4) * 0.08 : 1, ink = inkOn(base, op, th);
        var x = r[0] + 1, y = r[1] + 1, tw0 = Math.max(0, r[2] - 2), th0 = Math.max(0, r[3] - 2);
        var share = shares ? shareOf(it.v, lay.total) : null;
        var tip = (it.group ? it.group + " \xB7 " : "") + it.name + "\n" + fmt(it.v, o) + (shares ? " (" + share + "%)" : "");
        s += '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(tw0) + '" height="' + r2(th0) + '" rx="' + r2(Math.min(4, tw0 / 2, th0 / 2)) + '" fill="' + base + '"' + (op < 1 ? ' fill-opacity="' + r2(op) + '"' : "") + anim(o, "bzc-a", Math.min(0.6, k++ * 0.03)) + ' data-tip="' + esc(tip) + '"' + ref(it.i, it.v) + "/>";
        s += labelIn(it.name, o.hideValues ? null : fmt(it.v, o, true), share, x, y, tw0, th0, ink);
      });
    });
    return s;
  }, {
    stat: st,
    summary: lay.items.length ? "total " + fmt(lay.total, o) + " across " + lay.items.length + (lay.items.length === 1 ? " item" : " items") + (grouped ? " in " + lay.names.length + (lay.names.length === 1 ? " group" : " groups") : "") + ", largest " + lay.top.name + " (" + (shares ? shareOf(lay.top.v, lay.total) + "%" : fmt(lay.top.v, o)) + ")" + (lay.hidden ? ", " + lay.hidden + " not shown" : "") : "no data"
  });
}
function showShare(o, total2) {
  if (o.share != null) return bool(o.share);
  return !(String(o.suffix || "").trim() === "%" && Math.abs(total2 - 100) <= 0.5);
}
function shareOf(n, total2) {
  var p = total2 ? n / total2 * 100 : 0;
  return p >= 10 ? Math.round(p) : Math.round(p * 10) / 10;
}
function layout(v, labels, groups) {
  var names = [], blocks = [], items = [], hidden = 0;
  v.forEach(function(n, i) {
    if (!ok(n) || n <= 0) {
      hidden++;
      return;
    }
    var group = groups.length ? String(groups[i] || "") || "Other" : "", g = names.indexOf(group);
    if (groups.length && g < 0) {
      g = names.length;
      names.push(group);
    }
    var it = { i, v: n, name: labels[i] || "#" + (i + 1), group };
    items.push(it);
    var b = blocks.filter(function(x) {
      return x.g === Math.max(0, g);
    })[0];
    if (!b) blocks.push(b = { g: Math.max(0, g), items: [], total: 0 });
    b.items.push(it);
    b.total += n;
  });
  var bySize = function(a, b) {
    return b.v - a.v;
  };
  blocks.forEach(function(b) {
    b.items.sort(bySize);
  });
  blocks.sort(function(a, b) {
    return b.total - a.total;
  });
  var top = items.slice().sort(bySize)[0];
  return { names, blocks, items, total: sum(items.map(function(it) {
    return it.v;
  })), hidden, top };
}
function squarify(vals, x, y, w, h) {
  var total2 = sum(vals), out = [];
  if (!(total2 > 0) || !(w > 0) || !(h > 0)) return vals.map(function() {
    return [x, y, 0, 0];
  });
  var scale = w * h / total2, areas = vals.map(function(a2) {
    return a2 * scale;
  }), i = 0;
  var worst = function(first, last, s2, side2) {
    return Math.max(side2 * side2 * first / (s2 * s2), s2 * s2 / (side2 * side2 * last));
  };
  while (i < areas.length) {
    var side = Math.min(w, h), s = areas[i], j = i + 1, now = worst(areas[i], areas[i], s, side);
    while (j < areas.length) {
      var next = worst(areas[i], areas[j], s + areas[j], side);
      if (next > now) break;
      s += areas[j];
      now = next;
      j++;
    }
    if (w >= h) {
      var cw = s / h, yy = y;
      for (var a = i; a < j; a++) {
        out.push([x, yy, cw, areas[a] / cw]);
        yy += areas[a] / cw;
      }
      x += cw;
      w -= cw;
    } else {
      var rh = s / w, xx = x;
      for (var b = i; b < j; b++) {
        out.push([xx, y, areas[b] / rh, rh]);
        xx += areas[b] / rh;
      }
      y += rh;
      h -= rh;
    }
    i = j;
  }
  return out;
}
function labelIn(name, value, share, x, y, w, h, ink) {
  if (w < 36 || h < 20) return "";
  var room = w - 12, nm = String(name);
  while (nm.length > 1 && tw(nm, 13.2) > room) nm = nm.slice(0, -2) + "\u2026";
  if (tw(nm, 13.2) > room) return "";
  var s = text(x + 6, y + 15, nm, 'fill="' + ink + '" font-family="' + SANS + '" font-size="12" font-weight="600"');
  if (h >= 36 && value !== null) {
    var both = share === null ? value : value + " \xB7 " + share + "%", one = share === null ? value : share + "%";
    var line2 = tw(both, 11, true) <= room ? both : tw(one, 11, true) <= room ? one : "";
    if (line2) s += text(x + 6, y + 30, line2, 'fill="' + ink + '" fill-opacity=".85" font-family="' + MONO + '" font-size="11"');
  }
  return s;
}
treemap.table = function(o) {
  var v = nums(o.values), labels = list(o.labels), groups = list(o.groups), shown = v.filter(function(n) {
    return ok(n) && n > 0;
  });
  var total2 = sum(shown), g = groups.length > 0, shares = showShare(o, total2);
  return {
    head: ["Item"].concat(g ? ["Group"] : [], ["Value"], shares ? ["Share"] : []),
    rows: v.map(function(n, i) {
      return [labels[i] || "#" + (i + 1)].concat(
        g ? [String(groups[i] || "") || "Other"] : [],
        [fmt(n, o)],
        shares ? [ok(n) && n > 0 ? shareOf(n, total2) + "%" : "not shown"] : []
      );
    })
  };
};

// src/entries/treemap.js
register("treemap", treemap);
define("treemap");

// src/charts/matrix.js
var ANGLE2 = 40;
var MAX_CHARS = 24;
function matrix(o, th) {
  var g = gridOf(o), pal = palette(o, th), sc = scaleOf(o, g, pal, th), d0 = dims(o);
  if (!g.R || !g.C || !sc.any) return tile(o, th, 120, function(x0, y0, w, h) {
    return emptyState(th, x0, y0, w, h);
  }, { summary: "no data" });
  var lay = layout2(o, g, sc, pal, th, d0.w), st = statOf(g.flat, o, "");
  return tile(o, th, lay.h, function(x0, y0, w) {
    var s = "", gx = x0 + lay.left, gy = y0 + lay.top, px = lay.px, py = lay.py, rad = ANGLE2 * Math.PI / 180;
    g.cols.forEach(function(l, c2) {
      if (!l || c2 >= g.C || c2 % lay.cEvery) return;
      var cx = gx + (c2 + 0.5) * px;
      s += lay.angled ? text(cx, gy - 6, trunc(l, MAX_CHARS), small(th, 10, 'transform="rotate(-' + ANGLE2 + " " + r2(cx) + " " + r2(gy - 6) + ')"')) : text(cx, y0 + 11, l, small(th, 10, 'text-anchor="middle"'));
    });
    g.rows.forEach(function(l, r3) {
      if (l && r3 < g.R && r3 % lay.rEvery === 0) s += text(gx - 8, gy + (r3 + 0.5) * py + 3.5, trunc(l, lay.rowChars), small(th, 10, 'text-anchor="end"'));
    });
    var gap = Math.min(px, py) < 10 ? 1 : 2, cw = px - gap, ch = py - gap, rx = r2(Math.min(4, cw * 0.2, ch * 0.2));
    var showV = bool(o.showValues) && !sc.levels && ch >= 14;
    for (var r = 0; r < g.R; r++) {
      for (var c = 0; c < g.C; c++) {
        var i = r * g.C + c, v = g.flat[i], k = sc.at(v), x = gx + c * px + gap / 2, y = gy + r * py + gap / 2;
        var look = k ? '" fill="' + k.c + '"' + (k.op < 1 ? ' fill-opacity="' + r2(k.op) + '"' : "") : '" fill="none" stroke="' + th.muted + '" stroke-opacity=".6" stroke-width="1" stroke-dasharray="2 2"';
        s += '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(cw) + '" height="' + r2(ch) + '" rx="' + rx + look + anim(o, "bzc-a", Math.min(0.6, (r + c) * 0.02)) + ' data-tip="' + esc(g.name(i) + ": " + sc.say(v, o)) + '"' + ref(c, v, r) + "/>";
        if (showV && k) {
          var t = fmt(v, o, true);
          if (tw(t, 10, true) <= cw - 4) {
            s += text(x + cw / 2, y + ch / 2 + 3.5, t, 'text-anchor="middle" fill="' + inkOn(k.c, k.op, th) + '" font-family="' + MONO + '" font-size="10"' + anim(o, "bzc-a", Math.min(0.6, (r + c) * 0.02)));
          }
        }
      }
    }
    return s + key(o, g, sc, pal, th, x0, gy + g.R * py + 8, w);
  }, { stat: st, summary: sc.summary(o, g) });
}
function gridOf(o) {
  var S = series(o.values), C = Math.max.apply(null, [0].concat(S.map(function(s) {
    return s.length;
  }))), flat = [];
  var cols = list(o.labels), rows = list(o.rows);
  S.forEach(function(s) {
    for (var c = 0; c < C; c++) flat.push(c < s.length ? s[c] : NaN);
  });
  return {
    R: S.length,
    C,
    flat,
    cols,
    rows,
    // "North · Mar": a cell's row and column names, or its position when they aren't given.
    name: function(i) {
      var r = Math.floor(i / C), c = i % C;
      return (rows[r] || "#" + (r + 1)) + " \xB7 " + (cols[c] || "#" + (c + 1));
    }
  };
}
function scaleOf(o, g, pal, th) {
  var levels = list(o.levels);
  if (levels.length) {
    var isLevel = function(v) {
      return ok(v) && v % 1 === 0 && v >= 0 && v < levels.length;
    };
    return {
      levels,
      any: g.flat.some(isLevel),
      at: function(v) {
        return isLevel(v) ? { c: pal[v % pal.length], op: 1 } : null;
      },
      say: function(v) {
        return isLevel(v) ? levels[v] : "No data";
      },
      summary: function(o2, g2) {
        return g2.R + " rows by " + g2.C + " columns: " + levels.map(function(l, k) {
          return l + " " + g2.flat.filter(function(v) {
            return v === k;
          }).length;
        }).join(", ") + missingNote(g2.flat.filter(function(v) {
          return !isLevel(v);
        }).length);
      }
    };
  }
  var vals = real(g.flat), lo = has(o.min) ? num(o.min, 0) : Math.min.apply(null, vals), hi = has(o.max) ? num(o.max, 0) : Math.max.apply(null, vals);
  if (lo > hi) {
    var t = lo;
    lo = hi;
    hi = t;
  }
  var both = lo < 0 && hi > 0, m = Math.max(-lo, hi);
  var shade = function(t2) {
    return 0.12 + 0.88 * clamp(t2, 0, 1);
  };
  return {
    levels: null,
    any: vals.length > 0,
    lo,
    hi,
    both,
    m,
    at: function(v) {
      if (!ok(v)) return null;
      if (both) return { c: v < 0 ? pal[1 % pal.length] : pal[0], op: shade(Math.abs(v) / m) };
      return { c: pal[0], op: hi > lo ? shade((v - lo) / (hi - lo)) : 1 };
    },
    say: fmtv,
    // A swatch along the legend, at t from 0 (lowest) to 1 (highest).
    swatch: function(t2) {
      if (!both) return { c: pal[0], op: shade(t2) };
      var x = t2 * 2 - 1;
      return x ? { c: x < 0 ? pal[1 % pal.length] : pal[0], op: shade(Math.abs(x)) } : { c: th.grid, op: 0.7 };
    },
    summary: function(o2, g2) {
      var vs = g2.flat.map(function(v) {
        return ok(v) ? v : NaN;
      }), lo2 = vs.indexOf(Math.min.apply(null, vals)), hi2 = vs.indexOf(Math.max.apply(null, vals));
      return g2.R + " rows by " + g2.C + " columns, from " + fmt(vs[lo2], o2) + " (" + g2.name(lo2) + ") to " + fmt(vs[hi2], o2) + " (" + g2.name(hi2) + ")" + missingNote(g2.flat.length - vals.length);
    }
  };
}
function missingNote(n) {
  return n ? ", " + n + " missing" : "";
}
function layout2(o, g, sc, pal, th, W) {
  var rowW = 0, rad = ANGLE2 * Math.PI / 180;
  g.rows.forEach(function(l, r) {
    if (r < g.R) rowW = Math.max(rowW, tw(l, 10, true));
  });
  var left = rowW ? Math.min(Math.ceil(rowW) + 10, Math.round(W * 0.3)) : 0;
  var slot0 = (W - left) / g.C, labMax = 0, tail = 0;
  g.cols.forEach(function(l, c) {
    if (c < g.C) labMax = Math.max(labMax, tw(l, 10, true));
  });
  var angled = labMax > 0 && labMax + 6 > slot0;
  if (angled) {
    g.cols.forEach(function(l, c) {
      if (c < g.C) tail = Math.max(tail, Math.cos(rad) * tw(trunc(l, MAX_CHARS), 10, true) + 4 - (g.C - c - 0.5) * slot0);
    });
    tail = Math.min(tail, W * 0.25);
  }
  var px = (W - left - tail) / g.C;
  var top = !labMax ? 0 : angled ? Math.ceil(Math.sin(rad) * Math.min(labMax, tw("x".repeat(MAX_CHARS), 10, true))) + 12 : 18;
  var keyH = sc.levels ? legend(sc.levels, pal, th, 0, 0, W, null, 15).height : 22;
  var py = has(o.height) ? Math.max(4, (num(o.height, 0) - top - keyH - 8) / g.R) : clamp(px, 16, 40);
  return {
    left,
    px,
    py,
    top,
    angled,
    h: top + g.R * py + 8 + keyH,
    rowChars: Math.max(1, Math.floor((left - 10) / 6)),
    cEvery: angled ? Math.max(1, Math.ceil(11 / px)) : 1,
    rEvery: Math.max(1, Math.ceil(12 / py))
  };
}
function square(pal) {
  return function(k, x, y) {
    return '<rect x="' + r2(x) + '" y="' + r2(y + 1) + '" width="10" height="10" rx="2.5" fill="' + pal[k % pal.length] + '"/>';
  };
}
function key(o, g, sc, pal, th, x0, y, w) {
  if (sc.levels) {
    return legend(sc.levels, pal, th, x0, y, w, square(pal), 15).svg;
  }
  var miss = g.flat.length - real(g.flat).length, s = miss ? text(x0, y + 8, miss + " missing", small(th, 10)) : "";
  var loT = fmt(sc.both ? -sc.m : sc.lo, o, true), hiT = fmt(sc.both ? sc.m : sc.hi, o, true);
  var lc = 10, hx = x0 + w - tw(hiT, 9, true), lx = hx - 6 - 5 * (lc + 3);
  s += text(lx - 6, y + 8, loT, small(th, 9, 'text-anchor="end"'));
  for (var j = 0; j < 5; j++) {
    var k = sc.swatch(j / 4);
    s += '<rect x="' + r2(lx + j * (lc + 3)) + '" y="' + r2(y) + '" width="' + lc + '" height="' + lc + '" rx="2.5" fill="' + k.c + '"' + (k.op < 1 ? ' fill-opacity="' + r2(k.op) + '"' : "") + "/>";
  }
  return s + text(hx, y + 8, hiT, small(th, 9));
}
matrix.table = function(o) {
  var g = gridOf(o), levels = list(o.levels), rows = [];
  for (var r = 0; r < g.R; r++) {
    var row = [g.rows[r] || "#" + (r + 1)];
    for (var c = 0; c < g.C; c++) {
      var v = g.flat[r * g.C + c];
      row.push(levels.length ? ok(v) && v % 1 === 0 && v >= 0 && v < levels.length ? levels[v] : "\u2013" : fmt(v, o));
    }
    rows.push(row);
  }
  var head = [""];
  for (var k = 0; k < g.C; k++) head.push(g.cols[k] || "#" + (k + 1));
  return { head, rows };
};

// src/entries/matrix.js
register("matrix", matrix);
define("matrix");

// src/spec.js
var FORMAT = "bezel-charts/1";
var camel2 = (key2) => key2.replace(/[-_]([a-z])/g, (_, c) => c.toUpperCase());
function plain(v, path) {
  if (v === void 0 || v === null) return null;
  if (typeof v === "number") return Number.isFinite(v) ? Object.is(v, -0) ? 0 : v : null;
  if (typeof v === "string" || typeof v === "boolean") return v;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) return Array.from(v, (x, i) => plain(x, `${path}[${i}]`));
  if (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null) {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = plain(v[k], `${path}.${k}`);
    return out;
  }
  throw new TypeError(`bezel-charts: toSpec() can't save ${path}, which isn't a number, string, true/false, list or plain object.`);
}
function toSpec(type, options = {}) {
  const opts = {};
  for (const [k, v] of Object.entries(options)) {
    if (v !== void 0) opts[camel2(k)] = plain(v, camel2(k));
  }
  const sorted = {};
  for (const k of Object.keys(opts).sort()) sorted[k] = opts[k];
  return JSON.stringify({ options: sorted, spec: FORMAT, type }, null, 2) + "\n";
}

// src/index.js
var version = "1.18.1";
var types = NAMES.slice();
export {
  BezelChart,
  render,
  THEMES as themes,
  toSVG,
  toSpec,
  types,
  version
};
