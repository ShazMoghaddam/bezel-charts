// Years on a scatter plot's x axis (1.17.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/index.js';
import { table } from '../src/render.js';

// The numbers along the bottom of a scatter plot, left to right.
const xNumbers = (svg) => [...svg.matchAll(/<text[^>]*text-anchor="middle"[^>]*>(\d[^<]*)<\/text>/g)].map((m) => m[1]);
const films = { x: '1963,1988,1997,2007,2023', y: '165,128,194,158,140' };

test('x-years writes whole years with no separator, inside the data', () => {
  assert.deepEqual(xNumbers(render('scatter', { ...films, 'x-years': '' })), ['1980', '2000', '2020']);
  // Without it, years read as amounts: 1,960 to 2,040
  assert.deepEqual(xNumbers(render('scatter', films)), ['1,960', '1,980', '2,000', '2,020', '2,040']);
});

test('x-years ticks are never fractions of a year', () => {
  assert.deepEqual(xNumbers(render('scatter', { x: '2019,2020,2021', y: '3,5,4', 'x-years': '' })), ['2019', '2020', '2021']);
  assert.deepEqual(xNumbers(render('scatter', { x: '2020,2020', y: '1,2', 'x-years': '' })), ['2019', '2020', '2021']);
});

test('x-years carries into tooltips and the data table', () => {
  const svg = render('scatter', { ...films, 'x-years': '', 'x-label': 'Year' });
  assert.match(svg, /Year: 1963\n/);
  assert.deepEqual(table('scatter', { ...films, 'x-years': '' }).rows[0].slice(1), ['1963', '165']);
});
