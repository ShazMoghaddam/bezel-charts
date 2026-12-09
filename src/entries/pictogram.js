/** <bezel-pictogram> on its own: import 'bezel-charts/pictogram', or load dist/charts/pictogram.js. */
import pictogram from '../charts/pictogram.js';
import { register } from '../render.js';
import { define } from '../element.js';

register('pictogram', pictogram);
define('pictogram');

export { render, toSVG } from '../render.js';
export { BezelChart } from '../element.js';
