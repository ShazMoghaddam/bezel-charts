// Options for charts people read values from, such as worksheets and quizzes (1.16.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/index.js';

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
