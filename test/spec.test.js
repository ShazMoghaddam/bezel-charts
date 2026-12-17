// Data snapshots (1.13.0): toSpec() records what a chart was asked to show, as stable JSON.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toSpec, version } from '../src/index.js';

test('a spec is the type and the options, keys sorted, with no Bezel Charts version in it', () => {
  const spec = JSON.parse(toSpec('bars', { values: '1,2', heading: 'A' }));
  assert.deepEqual(Object.keys(spec), ['options', 'spec', 'type']);
  assert.deepEqual(Object.keys(spec.options), ['heading', 'values']);
  assert.equal(spec.spec, 'bezel-charts/1');
  assert.ok(!toSpec('bars', { values: '1,2' }).includes(version));
});

test('show-values, show_values and showValues give the same spec', () => {
  const a = toSpec('bars', { values: [1], 'show-values': '' });
  assert.equal(a, toSpec('bars', { values: [1], show_values: '' }));
  assert.equal(a, toSpec('bars', { values: [1], showValues: '' }));
});

test('missing values become null, and undefined options are left out', () => {
  const spec = JSON.parse(toSpec('line', { values: [1, null, undefined, NaN, Infinity, 2], goal: undefined }));
  assert.deepEqual(spec.options.values, [1, null, null, null, null, 2]);
  assert.ok(!('goal' in spec.options));
});

test('the same inputs always give the same text, ending in a newline', () => {
  const opts = { values: [[3, 1], [2, 4]], series: ['A', 'B'], notes: { b: 'x', a: 'y' } };
  assert.equal(toSpec('line', opts), toSpec('line', { notes: { a: 'y', b: 'x' }, series: ['A', 'B'], values: [[3, 1], [2, 4]] }));
  assert.ok(toSpec('line', opts).endsWith('}\n'));
});

test('something that is not data is refused, saying where it is', () => {
  assert.throws(() => toSpec('bars', { values: [1, new Map()] }), /values\[1\]/);
});

test('a custom theme is saved in the snapshot, keys sorted, so changing it counts as a data change (1.18.0)', () => {
  const spec = JSON.parse(toSpec('bars', { values: [1, 2], theme: { tile: '#0b0b0d', base: 'dark', palette: ['#ffb000'] } }));
  assert.deepEqual(Object.keys(spec.options.theme), ['base', 'palette', 'tile']);
  assert.notEqual(toSpec('bars', { values: [1, 2], theme: { tile: '#0b0b0d' } }), toSpec('bars', { values: [1, 2], theme: { tile: '#0b0b0e' } }));
});
