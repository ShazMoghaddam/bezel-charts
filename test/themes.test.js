// Custom themes: an object that starts from "light" or "dark" and replaces any of its colours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, toSVG, themes, types } from '../src/index.js';
import { resolveTheme, THEME_KEYS } from '../src/core/themes.js';

const BOARD = {
  base: 'dark', tile: '#0b0b0d', bezel: '#000000', fg: '#f4efe6', muted: '#9a948a', grid: '#26231f',
  up: '#7bd88f', down: '#ff6b5b', palette: ['#ffb000', '#f4efe6', '#ff6b5b']
};

test('built-in names and fallbacks give the shared colour sets, as before', () => {
  assert.equal(resolveTheme('dark'), themes.dark);
  assert.equal(resolveTheme('light'), themes.light);
  assert.equal(resolveTheme(undefined), themes.dark);
  assert.equal(resolveTheme('auto', 'light'), themes.light);
  // An unknown name still quietly follows the viewer's setting, so no existing chart starts to fail.
  assert.equal(resolveTheme('drak', 'light'), themes.light);
});

test('a custom theme with no overrides draws exactly like its base', () => {
  for (const type of types) {
    assert.equal(toSVG(type, { values: '3,5,2', theme: { base: 'dark' } }), toSVG(type, { values: '3,5,2', theme: 'dark' }), type);
    assert.equal(toSVG(type, { values: '3,5,2', theme: { base: 'light' } }), toSVG(type, { values: '3,5,2', theme: 'light' }), type);
  }
});

test('base defaults to dark, and a partial override keeps every other colour', () => {
  const t = resolveTheme({ tile: '#0b0b0d' });
  assert.deepEqual(t, { ...themes.dark, tile: '#0b0b0d' });
  const l = resolveTheme({ base: 'light', palette: ['#ffb000'] });
  assert.deepEqual(l, { ...themes.light, palette: ['#ffb000'] });
});

test('a custom theme follows neither the viewer setting nor auto', () => {
  assert.equal(resolveTheme({ base: 'dark' }, 'light').tile, themes.dark.tile);
  assert.equal(render('bars', { values: '1,2', theme: { base: 'light' }, autoTheme: 'dark' }), render('bars', { values: '1,2', theme: 'light' }));
});

test('every colour the theme sets reaches the chart', () => {
  const svg = toSVG('bars', { values: '4,9,6|3,7,8', series: 'A,B', heading: 'Departures', theme: BOARD });
  for (const c of ['#0b0b0d', '#000000', '#f4efe6', '#9a948a', '#26231f', '#ffb000']) assert.ok(svg.includes(c), c);
  assert.ok(!svg.includes(themes.dark.tile));
  const fall = toSVG('waterfall', { values: '5,-3,2', theme: BOARD });
  assert.ok(fall.includes('#7bd88f') && fall.includes('#ff6b5b'));
});

test('JSON text, as an HTML attribute gives it, works the same as an object', () => {
  assert.equal(toSVG('line', { values: '1,3,2', theme: JSON.stringify(BOARD) }), toSVG('line', { values: '1,3,2', theme: BOARD }));
});

test('the color and background options still win over the theme', () => {
  const svg = toSVG('bars', { values: '1,2', color: '#123456', background: '#abcdef', theme: BOARD });
  assert.ok(svg.includes('#123456') && svg.includes('#abcdef'));
  assert.ok(!svg.includes('#ffb000') && !svg.includes('#0b0b0d'));
});

test('a short palette cycles, and no chart draws an undefined colour', () => {
  const one = { palette: ['#ffb000'] };
  for (const type of types) {
    const svg = toSVG(type, { values: '3,5,2|1,4,6', theme: one, zones: '2,4' });
    assert.ok(!/undefined|null/.test(svg), type);
  }
  assert.ok(toSVG('gauge', { values: '50', zones: '30,70', theme: one }).includes('#ffb000'));
});

test('the shared themes are never changed by a custom theme', () => {
  const before = JSON.stringify(themes);
  const t = resolveTheme({ palette: ['#111111'] });
  t.palette.push('#222222');
  t.tile = '#333333';
  resolveTheme({ base: 'light' }).palette.push('#444444');
  assert.equal(JSON.stringify(themes), before);
});

test('mistakes give a clear error naming the key', () => {
  const bad = (theme, msg) => assert.throws(() => render('bars', { values: '1,2', theme }), { message: msg });
  bad({ tiles: '#000' }, `Bezel Charts: the theme has no "tiles" key. Choose from: ${THEME_KEYS.join(', ')}.`);
  bad({ base: 'auto' }, 'Bezel Charts: the theme\'s "base" must be "light" or "dark", not "auto".');
  bad({ base: null }, 'Bezel Charts: the theme\'s "base" must be "light" or "dark", not null.');
  bad({ fg: 'amber' }, 'Bezel Charts: the theme\'s "fg" must be a hex colour like #0b0b0d, not "amber".');
  bad({ grid: '#12345' }, 'Bezel Charts: the theme\'s "grid" must be a hex colour like #0b0b0d, not "#12345".');
  bad({ tile: '#000"/><script>' }, 'Bezel Charts: the theme\'s "tile" must be a hex colour like #0b0b0d, not "#000"/><script>".');
  bad({ up: 5 }, 'Bezel Charts: the theme\'s "up" must be a hex colour like #0b0b0d, not 5.');
  bad({ down: null }, 'Bezel Charts: the theme\'s "down" must be a hex colour like #0b0b0d, not null.');
  bad({ palette: [] }, 'Bezel Charts: the theme\'s "palette" must be a list of at least one hex colour.');
  bad({ palette: '#ffb000' }, 'Bezel Charts: the theme\'s "palette" must be a list of at least one hex colour.');
  bad({ palette: ['#ffb000', 'red'] }, 'Bezel Charts: the theme\'s "palette[1]" must be a hex colour like #0b0b0d, not "red".');
  bad('{"base": "dark",}', /^Bezel Charts: the theme isn't valid JSON \(/);
  bad('{', /^Bezel Charts: the theme isn't valid JSON \(/);
});

test('both hex lengths and either case are accepted', () => {
  assert.equal(resolveTheme({ tile: '#ABC', fg: '#a1B2c3' }).tile, '#ABC');
});
