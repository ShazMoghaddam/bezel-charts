/** <bezel-radar> on its own: import 'bezel-charts/radar', or load dist/charts/radar.js. */
import radar from '../charts/radar.js';
import { register } from '../render.js';
import { define } from '../element.js';

register('radar', radar);
define('radar');

export { render, toSVG } from '../render.js';
export { BezelChart } from '../element.js';
