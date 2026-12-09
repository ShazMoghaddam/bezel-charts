// Options for charts people read values from, such as worksheets and quizzes (1.16.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/index.js';
import { table } from '../src/render.js';

// The numbers up the side of a chart, top to bottom as they appear in the SVG.
const axisNumbers = (svg) => [...svg.matchAll(/<text[^>]*text-anchor="end"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const dashedLines = (svg) => (svg.match(/stroke-dasharray="2 4"/g) || []).length;

test('axis gives upright bars numbers up the side and gridlines', () => {
  const o = { values: '7,12,4,9', labels: 'Mon,Tue,Wed,Thu' };
  const svg = render('bars', { ...o, axis: '' });
  assert.deepEqual(axisNumbers(svg), ['0', '5', '10', '15']);
  assert.equal(dashedLines(svg), 3, 'dashed above zero, solid at zero');
  assert.equal(dashedLines(render('bars', o)), 0, 'no axis unless asked for');
  assert.deepEqual(axisNumbers(render('bars', o)), []);
});

test('the bar axis covers negative values, stacks and the goal', () => {
  assert.deepEqual(axisNumbers(render('bars', { values: '4,-3,6', axis: '' })), ['−5', '0', '5', '10']);
  assert.deepEqual(axisNumbers(render('bars', { values: '4,9,6|3,7,8', stacked: '', axis: '' })), ['0', '5', '10', '15', '20']);
  assert.deepEqual(axisNumbers(render('bars', { values: '2,3', goal: 9, axis: '' })).slice(0, -1), ['0', '5', '10'], 'then the goal label');
});

test('the bar axis writes its numbers like the line chart', () => {
  const bars = axisNumbers(render('bars', { values: '12000,25000,18000', axis: '', prefix: '£' }));
  assert.deepEqual(bars, ['£0', '£10k', '£20k', '£30k']);
  const line = axisNumbers(render('line', { values: '12000,25000,18000', zero: '', prefix: '£' }));
  assert.deepEqual(bars, line);
});

test('axis leaves horizontal bars as they are', () => {
  const o = { values: '40,72,55', labels: 'a,b,c', horizontal: '' };
  assert.equal(render('bars', { ...o, axis: '' }), render('bars', o));
});

test('step sets the gap between axis numbers on bars, lines and areas', () => {
  assert.deepEqual(axisNumbers(render('bars', { values: '7,12,4,9', step: 2 })), ['0', '2', '4', '6', '8', '10', '12']);
  assert.deepEqual(axisNumbers(render('line', { values: '12,18,15', zero: '', step: 5 })), ['0', '5', '10', '15', '20']);
  assert.deepEqual(axisNumbers(render('area', { values: '12,18,15', zero: '', step: 5 })), ['0', '5', '10', '15', '20']);
  // Without zero, a line's axis starts at the nearest step below its lowest value.
  assert.deepEqual(axisNumbers(render('line', { values: '12,18,15', step: 2 })), ['12', '14', '16', '18']);
});

test('step rounds the ends out to whole steps', () => {
  assert.deepEqual(axisNumbers(render('bars', { values: '3,23,11', step: 5 })), ['0', '5', '10', '15', '20', '25']);
  assert.deepEqual(axisNumbers(render('bars', { values: '4,-3,6', step: 3 })), ['−3', '0', '3', '6']);
  // Steps that aren't whole numbers don't pick up rounding errors.
  assert.deepEqual(axisNumbers(render('line', { values: '0.3,0.45,0.2', step: '0.1', decimals: 1 })), ['0.2', '0.3', '0.4', '0.5']);
});

test('step turns the axis on for upright bars, and leaves horizontal bars alone', () => {
  assert.equal(render('bars', { values: '3,23,11', step: 5 }), render('bars', { values: '3,23,11', step: 5, axis: '' }));
  const h = { values: '40,72,55', labels: 'a,b,c', horizontal: '' };
  assert.equal(render('bars', { ...h, step: 10 }), render('bars', h));
});

test('step works with a fixed min and max', () => {
  assert.deepEqual(axisNumbers(render('line', { values: '40,90,60', min: 50, max: 80, step: 10 })), ['50', '60', '70', '80']);
});

test('an unusable step falls back to automatic steps, with one console warning', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const auto = axisNumbers(render('bars', { values: '1,500', axis: '' }));
  assert.deepEqual(axisNumbers(render('bars', { values: '1,500', step: 1 })), auto, 'too many gridlines');
  render('bars', { values: '1,500', step: 1 });
  assert.equal(warn.mock.callCount(), 1, 'the same warning only once');
  assert.match(warn.mock.calls[0].arguments[0], /step="1" would draw 501 gridlines, more than 21/);
  assert.deepEqual(axisNumbers(render('bars', { values: '3,8', step: '-2' })), axisNumbers(render('bars', { values: '3,8', axis: '' })));
  assert.match(warn.mock.calls[1].arguments[0], /step="-2" is not a positive number/);
  // A step of 1 up to 20 is 21 gridlines, which is allowed.
  assert.equal(axisNumbers(render('bars', { values: '20,3', step: 1 })).length, 21);
});

test('step is ignored on a log scale', () => {
  const o = { values: '1,10,100', log: '' };
  assert.equal(render('line', { ...o, step: 5 }), render('line', o));
});

const TYPES = ['spark', 'line', 'area', 'bars', 'pictogram', 'combo', 'waterfall', 'histogram', 'boxplot', 'scatter', 'radar', 'ring', 'donut', 'pie', 'gauge', 'progress', 'bullet', 'heatmap', 'treemap', 'matrix'];
const RICH = {
  values: '7,12,4,9', labels: 'Cats,Dogs,Fish,Birds', heading: 'Pets', 'show-values': '', stat: 'total', line: '3,5,2,6', value: '7',
  x: '1,2,3,4', y: '7,12,4,9', trend: '', mark: 'mean', groups: 'A,A,B,B', rows: 'R1,R2', start: '2026-01-01',
};
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));

test('hide-values leaves no value in any chart\'s tooltips, data attributes or name', () => {
  for (const type of TYPES) {
    const svg = render(type, { ...RICH, 'hide-values': '' });
    assert.doesNotMatch(svg, /data-(tip|v|i|s)=|bzc-hit/, type);
    const name = svg.match(/aria-label="([^"]*)"/)[1];
    assert.equal(svg.match(/<title>([^<]*)<\/title>/)[1], name, `${type}: the title matches`);
    assert.match(name, /^Pets: [a-z ]+$/, `${type}: a neutral name, "${name}"`);
  }
});

test('hide-values takes the numbers off the chart but keeps its scales', () => {
  const bars = texts(render('bars', { ...RICH, axis: '', 'hide-values': '' }));
  assert.deepEqual(bars, ['PETS', '0', '5', '10', '15', 'Cats', 'Dogs', 'Fish', 'Birds'], 'axis numbers and labels only');
  assert.deepEqual(texts(render('bars', { ...RICH, horizontal: '', 'hide-values': '' })), ['PETS', 'Cats', 'Dogs', 'Fish', 'Birds']);
  assert.deepEqual(texts(render('donut', { ...RICH, 'hide-values': '' })), ['PETS', 'Cats', 'Dogs', 'Fish', 'Birds'], 'no total or percentages');
  assert.deepEqual(texts(render('ring', { values: '64', labels: 'Done', 'hide-values': '' })), ['Done']);
  assert.deepEqual(texts(render('gauge', { value: 64, 'hide-values': '' })), ['0', '100'], 'the dial keeps its range');
  assert.deepEqual(texts(render('progress', { values: '3,5', labels: 'A,B', max: 10, 'hide-values': '' })), ['A', 'B']);
  assert.deepEqual(texts(render('treemap', { values: '31,22', labels: 'A,B', height: 200, 'hide-values': '' })), ['A', 'B']);
  assert.ok(texts(render('histogram', { values: '1,2,2,3,9', mark: 'mean', 'hide-values': '' })).includes('mean'), 'the mean line keeps its name');
});

test('hide-values wins over show-values and stat', () => {
  const o = { values: '7,12,4', 'show-values': '', stat: 'total' };
  assert.equal(render('bars', { ...o, 'hide-values': '' }), render('bars', { values: '7,12,4', 'hide-values': '' }));
});

test('hide-values="false" draws the chart as normal, and table() still gives the numbers when asked', () => {
  assert.equal(render('bars', { ...RICH, 'hide-values': 'false' }), render('bars', RICH));
  assert.deepEqual(table('bars', { ...RICH, 'hide-values': '' }).rows[1], ['Dogs', '12']);
});
