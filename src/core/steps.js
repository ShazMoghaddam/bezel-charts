/** Axes that go up in a step you set. Only bars, line and area load this. */
import { warnOnce } from './warn.js';

/** The most steps a step you set may give an axis. More than that and the axis picks its own. */
export var MAX_STEPS = 20;

/**
 * An axis that goes up in a step you set, such as 2, 5 or 10. Its ends move out to the nearest multiples of the step, so
 * values up to 23 in steps of 5 give 0 to 25. Returns null, with a console warning, for a step that isn't a positive
 * number or that would give more than MAX_STEPS steps; the axis then picks its own.
 */
export function stepScale(lo, hi, step) {
  var st = +step;
  if (!(st > 0) || !isFinite(st)) {
    warnOnce('step="' + step + '" is not a positive number, so the axis picks its own steps.');
    return null;
  }
  // The small allowance stops rounding errors, such as 0.3 / 0.1 = 2.9999…, adding a step.
  var a = Math.floor(lo / st + 1e-9) * st, b = Math.ceil(hi / st - 1e-9) * st;
  if (b <= a) b = a + st;
  var count = Math.round((b - a) / st), ticks = [];
  if (count > MAX_STEPS) {
    warnOnce('step="' + step + '" would draw ' + (count + 1) + ' gridlines, more than ' + (MAX_STEPS + 1) + ', so the axis picks its own steps.');
    return null;
  }
  for (var i = 0; i <= count; i++) ticks.push(+(a + i * st).toFixed(10));
  return { lo: ticks[0], hi: ticks[count], ticks: ticks };
}
