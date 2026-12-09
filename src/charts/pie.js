import { slices } from './donut.js';
import donut from './donut.js';

/**
 * A pie chart: parts of a whole as slices of a full circle, with percentages in the legend. It takes the same options
 * as the donut, except center-label, as a pie has no hole. Beyond six parts, the five largest are kept and the rest
 * are added up as "Other".
 */
export default function pie(o, th) { return slices(o, th, true); }

pie.table = donut.table;
