// The pie chart: a donut with no hole (1.16.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, toSVG, types } from '../src/index.js';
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
  // Each slice is a filled wedge from the centre, not a dashed stroke, so no stray marks appear at slice edges.
  const wedges = [...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)L[^"]*A([\d.]+) [\d.]+ 0 [01] 1 [^"]*Z" fill="#[0-9A-Fa-f]+"\/>/g)];
  assert.equal(wedges.length, 4);
  assert.doesNotMatch(svg, /stroke-dasharray/);
});

test('four equal quarters meet at the centre and at the quarter points, with no gaps or overlaps (1.16.1)', () => {
  const svg = render('pie', { values: '1,1,1,1', width: 340 });
  const d = [...svg.matchAll(/<path d="(M[^"]+)" fill="#[0-9A-Fa-f]+"\/>/g)].map((m) => m[1]);
  assert.equal(d.length, 4);
  const pts = d.map((p) => p.match(/^M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)A([\d.]+) [\d.]+ 0 0 1 ([\d.]+) ([\d.]+)Z$/).slice(1).map(Number));
  const [cx, cy, , , R] = pts[0];
  for (let i = 0; i < 4; i++) {
    assert.deepEqual(pts[i].slice(0, 2), [cx, cy], 'every wedge starts at the centre');
    assert.deepEqual(pts[i].slice(5), pts[(i + 1) % 4].slice(2, 4), 'each wedge ends where the next begins');
  }
  assert.deepEqual(pts[0].slice(2, 4), [cx, cy - R], 'the first slice starts at twelve o\'clock');
  assert.deepEqual(pts[1].slice(2, 4), [cx + R, cy], 'and runs clockwise');
});

test('a pie with one slice is a filled circle, and a big slice takes the long way round', () => {
  assert.match(render('pie', { values: '10' }), /<circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="#[0-9A-Fa-f]+"\/>/);
  assert.match(render('pie', { values: '3,1' }), /<path d="M[^"]*A[\d.]+ [\d.]+ 0 1 1 [^"]*Z" fill=/);
});

test('the static SVG keeps no hover wedges', () => {
  assert.doesNotMatch(toSVG('pie', o), /bzc-hit|fill-opacity="0"/);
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
