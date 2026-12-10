/**
 * Bezel Charts
 * Small, polished charts as web components. Zero dependencies, pure SVG.
 * Created by Shaz Moghaddam, London · https://shazmoghaddam.github.io
 */
// Each entry registers its chart and defines its tag. Pages that only need a few charts can import those entries instead.
import './entries/spark.js';
import './entries/line.js';
import './entries/area.js';
import './entries/bars.js';
import './entries/pictogram.js';
import './entries/combo.js';
import './entries/waterfall.js';
import './entries/histogram.js';
import './entries/boxplot.js';
import './entries/scatter.js';
import './entries/radar.js';
import './entries/ring.js';
import './entries/donut.js';
import './entries/pie.js';
import './entries/gauge.js';
import './entries/progress.js';
import './entries/bullet.js';
import './entries/heatmap.js';
import './entries/treemap.js';
import './entries/matrix.js';
import { NAMES, render, toSVG } from './render.js';
import { THEMES } from './core/themes.js';
import { BezelChart } from './element.js';
import { toSpec } from './spec.js';

export const version = '1.16.1';
export const types = NAMES.slice();
export { render, toSVG, toSpec, BezelChart, THEMES as themes };
