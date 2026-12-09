// The pie chart: a donut with no hole (1.16.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, types } from '../src/index.js';
import { table } from '../src/render.js';

const o = { values: '7,12,4,9', labels: 'Cats,Dogs,Fish,Birds', heading: 'Pets' };
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const separators = (svg) => (svg.match(/<line [^>]*stroke-width="2"/g) || []).length;

test('pie is its own chart type, listed after the donut', () => {
  assert.ok(types.includes('pie'));
  assert.equal(types.indexOf('pie'), types.indexOf('donut') + 1);
});

test('a pie has no hole and no total in the middle, and keeps the legend percentages', () => {
  const svg = render('pie', o);
  assert.deepEqual(texts(svg), ['PETS', 'Cats', '22%', 'Dogs', '38%', 'Fish', '13%', 'Birds', '28%']);
  assert.doesNotMatch(svg, />TOTAL</);
  // Each slice is a stroke as wide as the radius, so it reaches the centre.
  const [, r, sw] = svg.match(/<circle [^>]*r="([\d.]+)" fill="none" stroke="#[^"]+" stroke-width="([\d.]+)"/);
  assert.equal(+sw, 2 * +r);
});

test('thin lines in the tile colour sit between slices, and a single slice has none', () => {
  assert.equal(separators(render('pie', o)), 4);
  assert.equal(separators(render('pie', { values: '5,0,5' })), 2, 'an empty slice adds no line');
  assert.equal(separators(render('pie', { values: '10' })), 0);
  assert.match(render('pie', { ...o, background: '#123456' }), /<line [^>]*stroke="#123456" stroke-width="2"/);
});

test('a pie groups more than six slices into Other, like the donut, and shares its table', () => {
  assert.match(render('pie', { values: '9,8,7,6,5,4,3,2' }), />Other</);
  assert.deepEqual(table('pie', o), table('donut', o));
});

test('the donut is unchanged', () => {
  assert.match(render('donut', o), />TOTAL</);
  assert.equal(separators(render('donut', o)), 0);
});

test('hide-values on a pie leaves just the names', () => {
  const svg = render('pie', { ...o, 'hide-values': '' });
  assert.deepEqual(texts(svg), ['PETS', 'Cats', 'Dogs', 'Fish', 'Birds']);
  assert.match(svg, /aria-label="Pets: pie chart"/);
});
