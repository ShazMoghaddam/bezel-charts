// The pictogram: rows of icons, each standing for an amount (1.16.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, types } from '../src/index.js';
import { ICONS } from '../src/charts/pictogram.js';

const o = { values: '7,12,4,9', labels: 'Cats,Dogs,Fish,Birds', heading: 'Pets', per: 2, 'key-label': 'children' };
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
// Icons in the chart, by their fill, leaving out the faint rests of cut icons and the key.
const icons = (svg, fill) => (svg.match(new RegExp(`<path transform[^>]*fill="${fill}"`, 'g')) || []).length;

test('pictogram is its own chart type', () => {
  assert.ok(types.includes('pictogram'));
});

test('each icon stands for per, and a leftover part is a cut icon', () => {
  const svg = render('pictogram', { ...o, color: '#111111' });
  // 7, 12, 4 and 9 at 2 each: 3 + 6 + 2 + 4 whole icons, and a cut icon for Cats and Birds.
  assert.equal(icons(svg, '#111111'), 3 + 6 + 2 + 4 + 2);
  assert.equal((svg.match(/<clipPath/g) || []).length, 2);
  assert.match(svg, /<clipPath id="[^"]+"><rect [^>]*width="([\d.]+)"/);
});

test('the key says what one icon is worth, and the summary names the highest row', () => {
  const svg = render('pictogram', o);
  assert.deepEqual(texts(svg), ['PETS', 'Cats', 'Dogs', 'Fish', 'Birds', '= 2 children']);
  assert.match(svg, /aria-label="Pets: 4 rows, each icon 2 children, highest Dogs 12"/);
});

test('icon picks a built-in icon, one for all or one per row, and icon-path draws your own', () => {
  assert.match(render('pictogram', { values: '2', icon: 'star' }), new RegExp(ICONS.star.slice(0, 20)));
  const mixed = render('pictogram', { values: '1,1', icon: 'heart,tick' });
  assert.ok(mixed.includes(ICONS.heart) && mixed.includes(ICONS.tick));
  assert.ok(render('pictogram', { values: '1', icon: 'nonsense' }).includes(ICONS.circle), 'unknown names fall back to a circle');
  assert.ok(render('pictogram', { values: '1', 'icon-path': 'M4 4h16v16H4Z' }).includes('d="M4 4h16v16H4Z"'));
});

test('a missing value says No data, and a negative one draws no icons', () => {
  assert.ok(texts(render('pictogram', { values: '3,,2', labels: 'a,b,c' })).includes('No data'));
  assert.equal(icons(render('pictogram', { values: '-3', color: '#111111' }), '#111111'), 0);
});

test('a bad per, or rows with too many icons, warn once and still draw', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  assert.match(render('pictogram', { values: '6', per: '-1' }), /= 1</);
  assert.match(warn.mock.calls[0].arguments[0], /per="-1" is not a positive number/);
  render('pictogram', { values: '120,45', per: 5 });
  assert.match(warn.mock.calls[1].arguments[0], /needs 24 icons\. A bigger per, such as per="20"/);
});

test('hide-values keeps the key, which is the scale, and takes out the values', () => {
  const svg = render('pictogram', { ...o, 'show-values': '', 'hide-values': '' });
  assert.deepEqual(texts(svg), ['PETS', 'Cats', 'Dogs', 'Fish', 'Birds', '= 2 children']);
  assert.match(svg, /aria-label="Pets: pictogram"/);
});
