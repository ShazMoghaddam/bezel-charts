// Smoke tests: every element registers, renders into its shadow root, labels itself and reacts to attribute changes.
import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';

let api;
before(async () => {
  const { window } = parseHTML('<!doctype html><html><body></body></html>');
  for (const key of ['window', 'document', 'customElements', 'HTMLElement', 'CustomEvent', 'Node']) {
    globalThis[key] = window[key];
  }
  api = await import('../src/index.js');
});

afterEach(() => {
  document.body.innerHTML = '';
});

const flush = () => new Promise((r) => setTimeout(r, 0));

function mount(html) {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return host.firstElementChild;
}

test('all ten tags are defined', () => {
  for (const t of [...api.types, 'chart']) assert.ok(customElements.get(`bezel-${t}`), `bezel-${t}`);
});

test('each tag renders an accessible SVG', async () => {
  for (const t of api.types) {
    const el = mount(`<bezel-${t} values="3,5,2" labels="a,b,c" heading="Test"></bezel-${t}>`);
    await flush();
    const svg = el.shadowRoot.querySelector('svg');
    assert.ok(svg, t);
    // The focusable wrapper is named once, and the SVG inside is hidden so it isn't read a second time.
    const box = el.shadowRoot.querySelector('.c');
    assert.equal(box.getAttribute('role'), 'group');
    assert.equal(box.getAttribute('aria-roledescription'), 'chart');
    assert.match(box.getAttribute('aria-label'), /^Test: /);
    assert.equal(svg.getAttribute('aria-hidden'), 'true');
    assert.equal(svg.getAttribute('role'), null);
  }
});

test('changing an attribute re-renders', async () => {
  const el = mount('<bezel-bars values="1,2"></bezel-bars>');
  await flush();
  el.setAttribute('values', '1,2,3,4');
  await flush();
  assert.equal(el.shadowRoot.querySelectorAll('rect[fill-opacity="1"], rect[fill-opacity="0.5"]').length, 4);
});

test('bezel-chart switches type by attribute', async () => {
  const el = mount('<bezel-chart type="ring" values="40"></bezel-chart>');
  await flush();
  assert.match(el.shadowRoot.innerHTML, /40%/);
  el.setAttribute('type', 'gauge');
  await flush();
  assert.match(el.shadowRoot.innerHTML, /<path d="M[^"]*A[^"]* 0 0 1 /);
});

test('toSVG returns a clean static image', async () => {
  const el = mount('<bezel-spark values="1,4,2"></bezel-spark>');
  await flush();
  const svg = el.toSVG();
  assert.match(svg, /^<svg/);
  assert.doesNotMatch(svg, /data-tip|@keyframes/);
});

test('a bad type shows an error message instead of throwing', async () => {
  const el = mount('<bezel-chart type="sankey" values="1"></bezel-chart>');
  await flush();
  assert.match(el.shadowRoot.innerHTML, /unknown chart type/);
});

test('live charts leave out the SVG title so browsers do not show a second tooltip', async () => {
  const el = mount('<bezel-bars heading="Sales" values="1,2"></bezel-bars>');
  await flush();
  assert.doesNotMatch(el.shadowRoot.innerHTML, /<title>/);
  assert.match(el.shadowRoot.querySelector('.c').getAttribute('aria-label'), /^Sales: /);
  assert.match(el.toSVG(), /<title>Sales: /);
});

const key = (el, k) => {
  // linkedom has no KeyboardEvent, so a plain event carries the key.
  const e = new window.Event('keydown', { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'key', { value: k });
  el.shadowRoot.querySelector('.c').dispatchEvent(e);
};
const current = (el) => el.shadowRoot.querySelector('.k')?.getAttribute('data-tip');
const said = (el) => el.shadowRoot.querySelector('[aria-live]').textContent;

test('charts take keyboard focus and describe how to use it', async () => {
  const el = mount('<bezel-bars values="4,9,6" labels="Mon,Tue,Wed"></bezel-bars>');
  await flush();
  const box = el.shadowRoot.querySelector('.c');
  assert.equal(box.getAttribute('tabindex'), '0');
  assert.match(el.shadowRoot.getElementById(box.getAttribute('aria-describedby')).textContent, /arrow keys/);
});

test('arrow keys, Home and End step through the values and read them out', async () => {
  const el = mount('<bezel-bars values="4,9,6" labels="Mon,Tue,Wed"></bezel-bars>');
  await flush();
  key(el, 'ArrowRight');
  assert.equal(current(el), 'Mon: 4');
  assert.equal(said(el), 'Mon: 4. 1 of 3');
  key(el, 'ArrowRight');
  key(el, 'ArrowRight');
  key(el, 'ArrowRight');
  assert.equal(current(el), 'Wed: 6', 'stops at the last value');
  key(el, 'Home');
  assert.equal(current(el), 'Mon: 4');
  key(el, 'End');
  assert.equal(current(el), 'Wed: 6');
  key(el, 'ArrowUp');
  assert.equal(current(el), 'Tue: 9');
  key(el, 'Escape');
  assert.equal(current(el), undefined);
  assert.equal(said(el), '');
});

test('the left arrow starts from the last value', async () => {
  const el = mount('<bezel-line values="1,2|3,4" series="A,B" labels="x,y"></bezel-line>');
  await flush();
  key(el, 'ArrowLeft');
  assert.equal(said(el), 'y, A: 2, B: 4. 2 of 2');
});

test('heatmaps move a week with left and right, and a day with up and down', async () => {
  const el = mount('<bezel-heatmap values="1,2,3,4,5,6,7,8,9,10" start="2026-01-05"></bezel-heatmap>');
  await flush();
  key(el, 'ArrowDown');
  assert.match(current(el), /5 Jan 2026: 1$/);
  key(el, 'ArrowRight');
  assert.match(current(el), /12 Jan 2026: 8$/);
  key(el, 'ArrowUp');
  assert.match(current(el), /11 Jan 2026: 7$/);
});

test('matrices move a cell with left and right, and a row with up and down', async () => {
  const el = mount('<bezel-matrix values="1,2,3|4,5,6|7,8,9" rows="North,South,East" labels="Jan,Feb,Mar"></bezel-matrix>');
  await flush();
  key(el, 'ArrowRight');
  assert.equal(current(el), 'North · Jan: 1');
  key(el, 'ArrowDown');
  assert.equal(current(el), 'South · Jan: 4');
  key(el, 'ArrowRight');
  key(el, 'ArrowDown');
  assert.equal(said(el), 'East · Feb: 8. 8 of 9');
  key(el, 'ArrowUp');
  assert.equal(current(el), 'South · Feb: 5');
});

test('donuts visit each slice once', async () => {
  const el = mount('<bezel-donut values="1,2,3" labels="a,b,c"></bezel-donut>');
  await flush();
  key(el, 'End');
  assert.equal(said(el), 'c: 3 (50%). 3 of 3');
});

test('no-tooltips removes the tab stop', async () => {
  const el = mount('<bezel-spark values="1,2,3"></bezel-spark>');
  await flush();
  el.setAttribute('no-tooltips', '');
  await flush();
  const box = el.shadowRoot.querySelector('.c');
  assert.equal(box.getAttribute('tabindex'), null);
  assert.equal(box.getAttribute('aria-describedby'), null);
});

test('a hidden table gives screen readers every number', async () => {
  const el = mount('<bezel-bars heading="Sales" values="4,9|3,7" series="2026,2025" labels="Q1,Q2" prefix="£"></bezel-bars>');
  await flush();
  const t = el.shadowRoot.querySelector('table');
  assert.equal(t.querySelector('caption').textContent, 'Sales');
  assert.deepEqual([...t.querySelectorAll('thead th')].map((c) => c.textContent), ['Label', '2026', '2025']);
  assert.deepEqual([...t.querySelectorAll('tbody tr')].map((r) => r.textContent), ['Q1£4£3', 'Q2£9£7']);
  assert.equal(t.querySelector('tbody th').getAttribute('scope'), 'row');
  assert.ok(t.parentElement.classList.contains('sr'));
});

test('the tooltip is hidden from screen readers, which get the announcements instead', async () => {
  const el = mount('<bezel-spark values="1,2,3"></bezel-spark>');
  await flush();
  const tip = el.shadowRoot.querySelector('.tip');
  assert.equal(tip.getAttribute('aria-hidden'), 'true');
  assert.equal(tip.getAttribute('role'), null);
});

test('the data table is left out of exported SVGs', async () => {
  const el = mount('<bezel-bars values="1,2"></bezel-bars>');
  await flush();
  assert.doesNotMatch(el.toSVG(), /<table|data-skip/);
});

test('dash, markers and patterns work as attributes', async () => {
  const line = mount('<bezel-line values="1,2|3,4" dash markers></bezel-line>');
  const bars = mount('<bezel-bars values="1,2|3,4" patterns></bezel-bars>');
  await flush();
  assert.match(line.shadowRoot.innerHTML, /stroke-dasharray="7 5"/);
  assert.match(line.shadowRoot.innerHTML, /rx="1"/);
  assert.match(bars.shadowRoot.innerHTML, /<pattern /);
});

test('every option the renderers read is an observed attribute', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { ATTRIBUTES } = await import('../src/element.js');
  const kebab = (k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
  const used = new Set();
  for (const f of readdirSync('src/charts')) {
    for (const m of readFileSync(`src/charts/${f}`, 'utf8').matchAll(/\bo\.([a-zA-Z]+)/g)) used.add(kebab(m[1]));
  }
  // animate and auto-theme are set by the element itself, not by attributes.
  for (const name of used) if (!['animate', 'auto-theme'].includes(name)) assert.ok(ATTRIBUTES.includes(name), name);
});

test('the version is the same in npm, PyPI, the library and the built files', async () => {
  const { readFileSync } = await import('node:fs');
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  assert.equal(api.version, pkg.version, 'src/index.js');
  assert.equal(lock.version, pkg.version, 'package-lock.json');
  const py = readFileSync('python/src/bezel_charts/__init__.py', 'utf8').match(/__version__ = "([^"]+)"/)[1];
  assert.equal(py, pkg.version, 'the Python package');
  for (const f of ['dist/bezel-charts.min.js', 'dist/charts/line.js']) {
    assert.ok(readFileSync(f, 'utf8').startsWith(`/*! Bezel Charts v${pkg.version} `), f);
  }
});

const clicks = (el) => {
  const got = [];
  el.addEventListener('bezel-click', (e) => got.push(e.detail));
  return got;
};
const click = (el, i) => el.shadowRoot.querySelectorAll('[data-i]')[i].dispatchEvent(new window.Event('click', { bubbles: true }));

test('the data property takes real arrays, wins over attributes and goes back to them when cleared', async () => {
  const el = mount('<bezel-bars values="1,2,3" labels="a,b,c"></bezel-bars>');
  await flush();
  el.data = { values: [[4, 9], [3, 5]], labels: ['Mon', 'Tue'], series: ['North', 'South'], showValues: true };
  await flush();
  assert.equal(el.options.values[1][1], 5);
  assert.equal(el.options['show-values'], true, 'camelCase keys become attribute names');
  assert.equal(el.options.labels[0], 'Mon');
  assert.match(el.shadowRoot.innerHTML, /North: 4/);
  el.data = null;
  await flush();
  assert.match(el.shadowRoot.innerHTML, /a: 1/);
  assert.equal(el.data, null);
});

test('clicking a bar fires bezel-click with its index, label, value and text', async () => {
  const el = mount('<bezel-bars values="4,9,6" labels="Mon,Tue,Wed"></bezel-bars>');
  await flush();
  const got = clicks(el);
  click(el, 1);
  assert.deepEqual(got, [{ type: 'bars', index: 1, series: null, seriesName: null, label: 'Tue', value: 9, text: 'Tue: 9' }]);
});

test('clicking a matrix cell gives its column as the index and label, and its row as the series', async () => {
  const el = mount('<bezel-matrix values="1,2|3,,5" rows="North,South" labels="Jan,Feb,Mar"></bezel-matrix>');
  await flush();
  const got = clicks(el);
  click(el, 4);
  click(el, 5);
  assert.deepEqual(got[0], { type: 'matrix', index: 1, series: 1, seriesName: 'South', label: 'Feb', value: null, text: 'South · Feb: No data' });
  assert.deepEqual([got[1].index, got[1].seriesName, got[1].value], [2, 'South', 5]);
});

test('a column over several series gives one value per series, and a scatter point gives x and y', async () => {
  const el = mount('<bezel-line values="1,2,3|4,5" series="A,B" labels="x,y,z"></bezel-line>');
  await flush();
  const got = clicks(el);
  click(el, 2);
  assert.deepEqual(got[0].value, [3, null], 'a shorter series is null');
  assert.equal(got[0].series, null);
  const sc = mount('<bezel-scatter x="1,2|3" y="5,6|7" series="Left,Right"></bezel-scatter>');
  await flush();
  const pts = clicks(sc);
  click(sc, 2);
  assert.deepEqual([pts[0].index, pts[0].series, pts[0].seriesName, pts[0].value], [2, 1, 'Right', [3, 7]]);
});

test('Enter and Space select the value the arrow keys are on', async () => {
  const el = mount('<bezel-donut values="5,3,2" labels="Rent,Food,Fun" clickable></bezel-donut>');
  await flush();
  const got = clicks(el);
  key(el, 'Enter');
  assert.equal(got.length, 0, 'nothing is selected before the arrow keys move');
  key(el, 'ArrowRight');
  key(el, 'ArrowRight');
  key(el, 'Enter');
  key(el, ' ');
  assert.deepEqual(got.map((d) => [d.label, d.value]), [['Food', 3], ['Food', 3]]);
  assert.match(el.shadowRoot.getElementById('h').textContent, /Press Enter to select one/);
});

test('clickable only changes the cursor and the hint; clicks fire either way', async () => {
  const el = mount('<bezel-waterfall values="10,-4,0" totals="2"></bezel-waterfall>');
  await flush();
  assert.doesNotMatch(el.shadowRoot.getElementById('h').textContent, /Enter/);
  assert.match(el.shadowRoot.querySelector('style').textContent, /:host\(\[clickable\]\) \.bzc-hit\{cursor:pointer\}/);
  const got = clicks(el);
  click(el, 1);
  assert.deepEqual([got[0].index, got[0].value, got[0].text], [1, -4, 'Step 2\nChange −4\nRunning total 6']);
});

test('hide-values takes out the table, the tab stop and every value in the page (1.16.0)', async () => {
  const el = mount('<bezel-bars heading="Pets" values="7,12,4" labels="Cats,Dogs,Fish" hide-values></bezel-bars>');
  await flush();
  const root = el.shadowRoot, box = root.querySelector('.c');
  assert.equal(root.querySelector('table'), null, 'no hidden data table');
  assert.equal(box.getAttribute('tabindex'), null, 'no arrow keys to step through values');
  assert.equal(box.getAttribute('aria-label'), 'Pets: bar chart');
  assert.equal(root.querySelectorAll('[data-tip], [data-v]').length, 0);
  assert.deepEqual([...root.querySelectorAll('text')].map((t) => t.textContent), ['PETS', 'Cats', 'Dogs', 'Fish'], 'only names, no values');
  el.setAttribute('hide-values', 'false');
  await flush();
  assert.ok(root.querySelector('table'), 'hide-values="false" brings it all back');
  assert.equal(box.getAttribute('tabindex'), '0');
});

test('a custom theme works as a JSON attribute, a property and through data (1.18.0)', async () => {
  const board = { base: 'dark', tile: '#0b0b0d', fg: '#f4efe6', palette: ['#ffb000'] };
  const el = mount(`<bezel-bars values="3,5,2" labels="a,b,c" theme='${JSON.stringify(board)}'></bezel-bars>`);
  await flush();
  const html = () => el.shadowRoot.querySelector('.c').innerHTML;
  assert.ok(html().includes('#0b0b0d') && html().includes('#ffb000'), 'attribute');
  assert.deepEqual(el.theme, board, 'the property reads the attribute back as an object');
  assert.equal(el.resolvedTheme, 'dark');
  assert.equal(el.shadowRoot.querySelector('.c').style.color, '#f4efe6', 'focus outlines take the theme text colour');

  el.theme = { base: 'light', tile: '#fffaf0' };
  await flush();
  assert.equal(el.getAttribute('theme'), '{"base":"light","tile":"#fffaf0"}', 'setting an object writes JSON');
  assert.ok(html().includes('#fffaf0'));
  assert.equal(el.resolvedTheme, 'light');

  el.theme = 'light';
  await flush();
  assert.equal(el.theme, 'light');
  el.theme = null;
  await flush();
  assert.equal(el.hasAttribute('theme'), false, 'null goes back to auto');
  assert.equal(el.theme, null);

  el.data = { theme: { tile: '#101010' } };
  await flush();
  assert.ok(html().includes('#101010'), 'data wins, as it does for every option');
  assert.equal(el.resolvedTheme, 'dark');
});

test('a custom theme matches render() exactly, and a bad one shows the error in place (1.18.0)', async () => {
  const theme = { tile: '#0b0b0d', palette: ['#ffb000', '#f4efe6'] };
  const el = mount(`<bezel-line values="1,3,2" theme='${JSON.stringify(theme)}' width="360"></bezel-line>`);
  await flush();
  assert.equal(el.toSVG(), api.toSVG('line', { values: '1,3,2', theme, width: '360', autoTheme: 'dark' }));

  el.setAttribute('theme', '{"tiles":"#000"}');
  await flush();
  assert.match(el.shadowRoot.querySelector('.c').textContent, /the theme has no "tiles" key/);
  assert.equal(el.resolvedTheme, 'dark', 'a broken theme still reports the viewer setting');
  el.setAttribute('theme', '{"base":');
  await flush();
  assert.match(el.shadowRoot.querySelector('.c').textContent, /the theme isn't valid JSON/);
});

test('a theme set before the element is defined is kept (1.18.0)', async () => {
  const el = document.createElement('bezel-later-theme');
  el.theme = { tile: '#0b0b0d' };
  document.body.append(el);
  class Later extends customElements.get('bezel-bars') {}
  customElements.define('bezel-later-theme', Later);
  await flush();
  assert.equal(el.getAttribute('theme'), '{"tile":"#0b0b0d"}');
  assert.ok(el.shadowRoot.querySelector('.c').innerHTML.includes('#0b0b0d'));
});
