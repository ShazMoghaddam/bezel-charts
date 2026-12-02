// Data snapshots: what a chart was asked to show, as stable JSON.
//
// toSVG() gives how a chart looks; toSpec() gives what it says: its type and the exact
// options and data it was given. Saved next to a committed SVG, it lets CI tell a change to
// the data apart from a change in how Bezel Charts draws. The Bezel Charts version is left
// out on purpose, so a new release never changes a spec.
//
// The same inputs give the same text in the Python package, byte for byte, checked in CI.

const FORMAT = 'bezel-charts/1';

// show-values and show_values both become showValues, matching the HTML attribute names.
const camel = (key) => key.replace(/[-_]([a-z])/g, (_, c) => c.toUpperCase());

function plain(v, path) {
  if (v === undefined || v === null) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? (Object.is(v, -0) ? 0 : v) : null;
  if (typeof v === 'string' || typeof v === 'boolean') return v;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) return Array.from(v, (x, i) => plain(x, `${path}[${i}]`));
  if (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null) {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = plain(v[k], `${path}.${k}`);
    return out;
  }
  throw new TypeError(`bezel-charts: toSpec() can't save ${path}, which isn't a number, string, true/false, list or plain object.`);
}

/**
 * The chart's data snapshot: its type and options as JSON text, keys sorted, 2-space indent and a
 * final newline, ready to write next to the SVG. Missing values (null, undefined, NaN) become null.
 */
export function toSpec(type, options = {}) {
  const opts = {};
  for (const [k, v] of Object.entries(options)) {
    if (v !== undefined) opts[camel(k)] = plain(v, camel(k));
  }
  const sorted = {};
  for (const k of Object.keys(opts).sort()) sorted[k] = opts[k];
  return JSON.stringify({ options: sorted, spec: FORMAT, type }, null, 2) + '\n';
}
