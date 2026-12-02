/** Text colour on a coloured shape, for the charts that write inside their tiles and cells: treemap and matrix. */

/**
 * White or near-black text, whichever stands out more against a colour as it shows on the tile behind it.
 * A colour that isn't a hex code gets the theme's own text colour.
 */
export function inkOn(c, op, th) {
  var a = rgb(c), b = rgb(th.tile);
  if (!a || !b) return th.fg;
  var mix = a.map(function (x, k) { return x * op + b[k] * (1 - op); });
  var L = 0.2126 * lin(mix[0]) + 0.7152 * lin(mix[1]) + 0.0722 * lin(mix[2]);
  // Contrast with white is 1.05 / (L + 0.05), with near-black (L 0.008) it's (L + 0.05) / 0.058.
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.058 ? '#ffffff' : '#14131a';
}
function rgb(c) {
  var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim());
  if (!m) return null;
  var hx = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  return [0, 2, 4].map(function (k) { return parseInt(hx.slice(k, k + 2), 16) / 255; });
}
function lin(x) { return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
