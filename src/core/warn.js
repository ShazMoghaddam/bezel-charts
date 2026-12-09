/** Console warnings for options a chart had to ignore. Only the charts that can ignore an option load this. */

var warned = {};

/** Says once in the console why an option was ignored, so a chart that redraws doesn't repeat it. */
export function warnOnce(msg) {
  if (warned[msg] || typeof console === 'undefined') return;
  warned[msg] = true;
  console.warn('bezel-charts: ' + msg);
}
