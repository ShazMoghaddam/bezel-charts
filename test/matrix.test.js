// Matrix (1.14.0): a grid heatmap of rows by columns. These check what the README promises.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, toSVG } from '../src/index.js';
import { table } from '../src/render.js';

const sales = { values: '4,9,6|3,7,8', rows: 'North,South', labels: 'Jan,Feb,Mar' };
// Each cell: where it is, its fill and opacity (1 when the attribute is left out), dashed when missing, and its tooltip.
const cells = (svg) => [...svg.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)" rx="[^"]+"([^>]*?) data-tip="([^"]*)"/g)]
  .map((m) => {
    const fill = /fill="([^"]+)"/.exec(m[5])[1], op = /fill-opacity="([^"]+)"/.exec(m[5]);
    return { x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill, op: op ? +op[1] : 1, dashed: /stroke-dasharray/.test(m[5]), tip: m[6] };
  });
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);

test('one cell per row and column, in reading order, named by row and column', () => {
  const c = cells(render('matrix', { ...sales, prefix: '£' }));
  assert.deepEqual(c.map((x) => x.tip), ['North · Jan: £4', 'North · Feb: £9', 'North · Mar: £6', 'South · Jan: £3', 'South · Feb: £7', 'South · Mar: £8']);
  assert.ok(c[0].x < c[1].x && c[1].x < c[2].x && c[0].y === c[2].y && c[3].y > c[0].y, 'left to right, then down');
  // Without names, cells are numbered from 1.
  assert.equal(cells(render('matrix', { values: '1,2|3,4' }))[3].tip, '#2 · #2: 4');
});

test('a short row is padded with missing cells, drawn as dashed outlines, never as 0', () => {
  const c = cells(render('matrix', { values: '1,2,3|4', rows: 'Full,Short' }));
  assert.equal(c.length, 6);
  assert.deepEqual(c.slice(3).map((x) => [x.dashed, x.fill]), [[false, '#9FA1FF'], [true, 'none'], [true, 'none']]);
  assert.equal(c[4].tip, 'Short · #2: No data');
  assert.ok(texts(render('matrix', { values: '1,2,3|4' })).includes('2 missing'));
});

test('one colour from the lowest value (faintest) to the highest (full strength)', () => {
  const c = cells(render('matrix', sales));
  assert.ok(c.every((x) => x.fill === '#9FA1FF'));
  assert.equal(c.find((x) => x.tip.endsWith(': 3')).op, 0.12);
  assert.equal(c.find((x) => x.tip.endsWith(': 9')).op, 1);
  // 6 is half way from 3 to 9.
  assert.equal(c.find((x) => x.tip.endsWith(': 6')).op, 0.56);
  // min="0" starts the scale at zero, so 3 is a third of the way to 9.
  assert.equal(cells(render('matrix', { ...sales, min: 0 })).find((x) => x.tip.endsWith(': 3')).op, 0.41);
  // min and max the wrong way round are swapped, and every cell the same is full strength.
  assert.deepEqual(cells(render('matrix', { ...sales, min: 9, max: 3 })).map((x) => x.op), cells(render('matrix', sales)).map((x) => x.op));
  assert.ok(cells(render('matrix', { values: '7,7|7,7' })).every((x) => x.op === 1));
});

test('values either side of 0 get a colour each, strongest furthest from 0', () => {
  const corr = { values: '1,-0.5|-0.5,1', rows: 'a,b', labels: 'a,b', min: -1, max: 1 };
  const c = cells(render('matrix', corr));
  assert.deepEqual(c.map((x) => [x.fill, x.op]), [['#9FA1FF', 1], ['#F675A8', 0.56], ['#F675A8', 0.56], ['#9FA1FF', 1]]);
  // Without min and max, the further of the two ends sets full strength.
  const auto = cells(render('matrix', { values: '-8,2,4' }));
  assert.deepEqual(auto.map((x) => [x.fill, x.op]), [['#F675A8', 1], ['#9FA1FF', 0.34], ['#9FA1FF', 0.56]]);
  // color sets the two colours: positive first, then negative.
  assert.deepEqual(cells(render('matrix', { ...corr, color: '#2F8FE0,#EE6431' })).map((x) => x.fill).slice(0, 2), ['#2F8FE0', '#EE6431']);
});

test('the legend runs from the lowest to the highest, or from minus to plus the furthest from 0', () => {
  const t = texts(render('matrix', { ...sales, prefix: '£' }));
  assert.ok(t.includes('£3') && t.includes('£9'));
  const d = texts(render('matrix', { values: '-8,2,4' }));
  assert.ok(d.includes('−8') && d.includes('8'));
});

test('levels name the values, each in its own colour, with a legend', () => {
  const o = { values: '2,1,0|0,7,1.5', rows: 'Golf,Polo', labels: '1900,1904,1908', levels: 'Not held,Dropped,Held', color: '#eee,#999,#16a884' };
  const c = cells(render('matrix', o));
  assert.deepEqual(c.map((x) => x.fill), ['#16a884', '#999', '#eee', '#eee', 'none', 'none']);
  assert.deepEqual(c.map((x) => x.tip.split(': ')[1]), ['Held', 'Dropped', 'Not held', 'Not held', 'No data', 'No data']);
  const t = texts(render('matrix', { ...o, 'show-values': '' }));
  assert.ok(['Not held', 'Dropped', 'Held'].every((l) => t.includes(l)), 'legend');
  assert.ok(!t.includes('2') && !t.includes('0'), 'show-values writes nothing in a level cell');
  assert.match(render('matrix', o), /2 rows by 3 columns: Not held 2, Dropped 1, Held 1, 2 missing/);
});

test('show-values writes each value in its cell, in white or near-black, only when it fits', () => {
  const dark = toSVG('matrix', { ...sales, 'show-values': '' });
  const inCells = [...dark.matchAll(/text-anchor="middle" fill="#(?:ffffff|14131a)"[^>]*>([^<]*)</g)].map((m) => m[1]);
  assert.deepEqual(inCells.sort(), ['3', '4', '6', '7', '8', '9']);
  // The faintest cell shows the dark tile through it, so its text is white; the strongest is light lilac, so near-black.
  assert.match(dark, /fill="#ffffff"[^>]*>3</);
  assert.match(dark, /fill="#14131a"[^>]*>9</);
  const written = (svg) => [...svg.matchAll(/text-anchor="middle" fill="#(?:ffffff|14131a)"[^>]*>([^<]*)</g)].map((m) => m[1]);
  assert.deepEqual(written(toSVG('matrix', { values: '1234567,2', 'show-values': '', width: 200 })), ['1.2M', '2'], 'big numbers are shortened');
  // Cells too narrow for their numbers stay blank rather than overflowing.
  assert.deepEqual(written(toSVG('matrix', { values: Array.from({ length: 40 }, (_, i) => i * 1000).join(','), 'show-values': '' })), []);
});

test('column names sit side by side when they fit and lean over when they don\'t', () => {
  assert.doesNotMatch(render('matrix', sales), /rotate\(/);
  const long = render('matrix', { values: '1,2,3,4,5,6', labels: 'Revenue,Customers,Conversion,Retention,Satisfaction,An extremely long column name indeed' });
  assert.match(long, /rotate\(-40 /);
  assert.ok(texts(long).includes('An extremely long colum…'), 'shortened to 24 characters');
  // Dense columns show every other name or fewer, but every cell is still drawn.
  const many = render('matrix', { values: Array.from({ length: 60 }, (_, i) => i).join(','), labels: Array.from({ length: 60 }, (_, i) => `Week ${i + 1}`), width: 360 });
  assert.equal(cells(many).length, 60);
  assert.ok(texts(many).filter((x) => x.startsWith('Week')).length < 60);
});

test('row names take up to 30% of the width, shortened to fit', () => {
  const t = texts(render('matrix', { values: '1|2', rows: 'A remarkably long row name that will be shortened,B' }));
  const name = t.find((x) => x.startsWith('A remark'));
  assert.ok(name.endsWith('…') && name.length < 20);
});

test('cells are as tall as they are wide, from 16 to 40px, unless height is set', () => {
  assert.equal(cells(render('matrix', { values: '1,2|3,4' }))[0].h, 38, 'wide cells stop at 40px');
  assert.equal(cells(render('matrix', { values: Array.from({ length: 40 }, () => 1).join(',') }))[0].h, 15, 'narrow cells stay 16px');
  const tall = cells(render('matrix', { values: '1,2|3,4', height: 300 }));
  assert.ok(tall[0].h > 100);
});

test('the data table has a row per row and a column per column, with gaps as dashes', () => {
  assert.deepEqual(table('matrix', { values: '1,,3|4', rows: 'North,South', labels: 'Jan,Feb,Mar', prefix: '£' }), {
    head: ['', 'Jan', 'Feb', 'Mar'],
    rows: [['North', '£1', '–', '£3'], ['South', '£4', '–', '–']],
  });
  assert.deepEqual(table('matrix', { values: '1,0,5', levels: 'No,Yes' }).rows, [['#1', 'Yes', 'No', '–']]);
});

test('the summary says the size and where the lowest and highest values are', () => {
  assert.match(render('matrix', sales), /aria-label="2 rows by 3 columns, from 3 \(South · Jan\) to 9 \(North · Feb\)"/);
  assert.match(render('matrix', {}), /No data yet/);
  assert.match(render('matrix', { values: 'null,null' }), /No data yet/);
});

test('the bezel-matrix element and its own entry', async () => {
  const mod = await import('../src/entries/matrix.js');
  assert.match(mod.render('matrix', sales), /^<svg/);
  assert.match(mod.toSVG('matrix', sales), /^<svg/);
});
