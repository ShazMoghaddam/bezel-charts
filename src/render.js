/** Pure rendering: options in, SVG string out. No DOM needed, so it runs in browsers, Node and build scripts. */
import { resolveTheme } from './core/themes.js';
import { bool, resetIds, stableIds } from './core/util.js';
/** Every chart type, in the order the full bundle loads them. */
export const NAMES = ['spark', 'line', 'area', 'bars', 'pictogram', 'combo', 'waterfall', 'histogram', 'boxplot', 'scatter', 'radar', 'ring', 'donut', 'pie', 'gauge', 'progress', 'bullet', 'heatmap', 'treemap', 'matrix'];

/** The renderers loaded so far. Each chart's entry file adds its own, so a page only loads the charts it uses. */
export const TYPES = {};

/** Makes a chart type available to render(), toSVG() and the elements. */
export function register(type, fn) {
  TYPES[type] = fn;
}

/** What each chart is called when hide-values leaves only a neutral name for screen readers. */
export const KINDS = {
  spark: 'sparkline', line: 'line chart', area: 'area chart', bars: 'bar chart', pictogram: 'pictogram', combo: 'bar and line chart', waterfall: 'waterfall chart',
  histogram: 'histogram', boxplot: 'box plot', scatter: 'scatter chart', radar: 'radar chart', ring: 'ring chart', donut: 'donut chart', pie: 'pie chart', gauge: 'gauge',
  progress: 'progress bar', bullet: 'bullet chart', heatmap: 'calendar heatmap', treemap: 'treemap', matrix: 'matrix',
};

const camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

/**
 * Renders a chart to an SVG string.
 * @param {string} type one of TYPES
 * @param {object} [options] the same names as the HTML attributes, in kebab-case or camelCase
 */
function prepare(type, options) {
  if (!TYPES[type]) {
    throw new Error(NAMES.includes(type)
      ? `Bezel Charts: the ${type} chart isn't loaded. Add import 'bezel-charts/${type}', or load dist/charts/${type}.js.`
      : `Bezel Charts: unknown chart type "${type}". Choose one of: ${NAMES.join(', ')}.`);
  }
  const o = {};
  for (const [k, v] of Object.entries(options)) o[camel(k)] = v;
  return o;
}

export function render(type, options = {}) {
  const o = prepare(type, options);
  o.animate = bool(o.animate);
  o.frame = o.frame === 'none' ? 'none' : 'bezel';
  // A custom theme is checked before anything is drawn, so a bad colour gives a clear error, not a broken chart.
  const th = resolveTheme(o.theme, o.autoTheme);
  // hide-values draws the chart but none of its numbers: no value labels, headline or tooltips, and a neutral name.
  const hide = bool(o.hideValues);
  if (hide) {
    o.hideValues = true;
    o.showValues = false;
    o.stat = 'none';
    o.kind = KINDS[type] || 'chart';
  } else {
    delete o.hideValues;
  }
  resetIds();
  const svg = stableIds(TYPES[type](o, th), o.id);
  return hide ? hideData(svg) : svg;
}

/** Takes out everything that holds a value: hover targets, tooltip text and the data attributes click events read. */
function hideData(svg) {
  return toStatic(svg).replace(/ data-(?:i|s|v|skip)="[^"]*"/g, '');
}

/**
 * The chart's data as a table, for screen readers and anyone who wants the exact numbers:
 * { head: [column names], rows: [[cells], ...] }, with numbers formatted the same way as the chart.
 */
export function table(type, options = {}) {
  return TYPES[type].table(prepare(type, options));
}

/** Strips hover targets and tooltip data so the SVG is a clean static image. */
export function toStatic(svg) {
  return svg
    .replace(/<rect class="bzc-hit"[^>]*\/>/g, '')
    .replace(/<(?:circle|path)[^>]* class="bzc-hit"[^>]*\/>/g, '')
    .replace(/ data-tip="[^"]*"/g, '');
}

/** Renders a static SVG ready for a README, Notion page or slide. */
export function toSVG(type, options = {}) {
  return toStatic(render(type, { ...options, animate: false }));
}
