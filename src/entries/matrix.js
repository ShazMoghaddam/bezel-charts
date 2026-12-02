/** <bezel-matrix> on its own: import 'bezel-charts/matrix', or load dist/charts/matrix.js. */
import matrix from '../charts/matrix.js';
import { register } from '../render.js';
import { define } from '../element.js';

register('matrix', matrix);
define('matrix');

export { render, toSVG } from '../render.js';
export { BezelChart } from '../element.js';
