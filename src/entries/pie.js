/** <bezel-pie> on its own: import 'bezel-charts/pie', or load dist/charts/pie.js. */
import pie from '../charts/pie.js';
import { register } from '../render.js';
import { define } from '../element.js';

register('pie', pie);
define('pie');

export { render, toSVG } from '../render.js';
export { BezelChart } from '../element.js';
