// The radar chart: one spoke per label, each series a shape (1.16.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, types } from '../src/index.js';
import { table } from '../src/render.js';

const o = { values: '8,6,9,5,7', labels: 'Speed,Strength,Skill,Stamina,Teamwork', heading: 'Player', max: 10 };
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const rings = (svg) => (svg.match(/<path d="M[^"]*Z" fill="none"/g) || []).length;

test('radar is its own chart type, and Bezel Charts has 20', () => {
  assert.ok(types.includes('radar'));
  assert.equal(types.length, 20);
});

test('one spoke and label per value, rings for the scale and their numbers up the top spoke', () => {
  const svg = render('radar', o);
  assert.deepEqual(texts(svg), ['PLAYER', 'Speed', 'Strength', 'Skill', 'Stamina', 'Teamwork', '5', '10']);
  assert.equal((svg.match(/<line /g) || []).length, 5, 'five spokes');
  assert.equal(rings(svg), 2, 'a ring at 5 and one at 10');
  assert.match(svg, /aria-label="Player: 5 spokes, highest Skill 9"/);
});

test('step sets the gap between rings, and max the top', () => {
  assert.deepEqual(texts(render('radar', { ...o, step: 2 })).slice(6), ['2', '4', '6', '8', '10']);
  assert.deepEqual(texts(render('radar', { values: '3,5,4', max: 100 })).slice(-1), ['100']);
  assert.deepEqual(texts(render('radar', { values: '3,5,4' })).slice(-1), ['6'], 'without max, the top is the highest value rounded up');
});

test('several series get a legend and a shape each', () => {
  const svg = render('radar', { ...o, values: '8,6,9,5,7|5,9,6,8,6', series: 'Ana,Ben' });
  assert.deepEqual(texts(svg).slice(1, 3), ['Ana', 'Ben']);
  assert.equal((svg.match(/fill-opacity="\.16"/g) || []).length, 2);
  assert.match(svg, /data-tip="Speed&#10;Ana: 8&#10;Ben: 5"|data-tip="Speed\nAna: 8\nBen: 5"/);
  assert.deepEqual(table('radar', { ...o, values: '8,6|5,9', series: 'Ana,Ben' }).head, ['Label', 'Ana', 'Ben']);
});

test('a missing value leaves its spoke out of the shape, and fewer than three spokes draw circles', () => {
  const gap = render('radar', { values: '4,,6,5', labels: 'a,b,c,d' });
  assert.equal((gap.match(/<circle [^>]*r="3"/g) || []).length, 3, 'three points, none for the gap');
  assert.match(gap, /1 missing/);
  assert.ok((render('radar', { values: '3,5' }).match(/<circle [^>]*fill="none"/g) || []).length > 0);
});

test('hide-values keeps the rings and their numbers, and takes out the values', () => {
  const svg = render('radar', { ...o, 'show-values': '', 'hide-values': '' });
  assert.deepEqual(texts(svg), ['PLAYER', 'Speed', 'Strength', 'Skill', 'Stamina', 'Teamwork', '5', '10']);
  assert.match(svg, /aria-label="Player: radar chart"/);
});
