"""Drives every Studio control for every chart type in a real browser.

Run from the project folder after `npm run build`:
    pip install playwright && python3 -m playwright install chromium
    python3 test/browser/studio.py
"""
import json, os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

PORT = 4199
server = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(os.path.dirname(__file__), '..', '..'),
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{PORT}/site/'
problems = []
def check(cond, msg):
    if not cond:
        problems.append(msg); print('FAIL', msg)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, color_scheme='dark', permissions=['clipboard-read', 'clipboard-write'])
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'TUNNEL' not in m.text else None)
    pg.goto(URL); pg.wait_for_timeout(1200)
    code = lambda: pg.locator('#code').inner_text()
    svg_ok = lambda: pg.evaluate("(() => { const el = document.querySelector('#frame').firstElementChild; const s = el && el.shadowRoot && el.shadowRoot.querySelector('svg'); return !!s && !/NaN|undefined/.test(el.shadowRoot.innerHTML) })()")

    ids = ['spark','line','bars','grouped','pictogram','waterfall','scatter','radar','ring','donut','pie','treemap','gauge','progress','bullet','heatmap','matrix']
    for cid in ids:
        pg.click(f'[data-ui="{cid}"]'); pg.wait_for_timeout(250)
        check(svg_ok(), f'{cid}: preview renders')
        tag = 'bars' if cid == 'grouped' else cid
        check(f'<bezel-{tag}' in code() and code().startswith('<script'), f'{cid}: code tag with script line')
        # every tab, every toggle on then off, every select through its options
        for tab in ['data','style','extras']:
            pg.click(f'#tab-{tab}'); pg.wait_for_timeout(80)
            for t in pg.locator(f'#pane-{tab} [data-toggle]').all():
                if not t.is_visible() and not t.locator('xpath=..').is_visible(): continue
                t.locator('xpath=..').click(); pg.wait_for_timeout(60)
                check(svg_ok(), f'{cid}: toggle {t.get_attribute("data-toggle")} on')
                pg.locator(f'#pane-{tab} [data-toggle="{t.get_attribute("data-toggle")}"]').locator('xpath=..').click(); pg.wait_for_timeout(60)
            sels = pg.evaluate(f"[...document.querySelectorAll('#pane-{tab} select')].map(s => s.id).filter(Boolean)")
            for sid in sels:
                s = pg.locator('#' + sid)
                if not s.count() or not s.is_visible(): continue
                vals = [o.get_attribute('value') for o in s.locator('option').all()]
                for v in vals:
                    s = pg.locator('#' + sid)
                    if not s.count() or not s.is_visible(): break
                    s.select_option(v); pg.wait_for_timeout(40)
                    check(svg_ok(), f'{cid}: select {sid}={v}')
                if pg.locator('#' + sid).count() and pg.locator('#' + sid).is_visible(): pg.locator('#' + sid).select_option(index=0)
            for seg in pg.locator(f'#pane-{tab} [data-seg]:visible').all():
                seg.click(); pg.wait_for_timeout(50)
                check(svg_ok(), f'{cid}: seg {seg.get_attribute("data-seg")}={seg.get_attribute("data-val")}')
            pg.locator(f'#pane-{tab} [data-seg][data-val=""]:visible').evaluate_all('els => els.forEach(e => e.click())')
        pg.click('#tab-data')
        # bad number warns but still renders
        ta = pg.locator('#pane-data [data-numbers], #pane-data [data-svalues], #pane-data [data-gx]').first
        if ta.count():
            ta.fill('5, 3, abc, 8'); pg.wait_for_timeout(150)
            check(pg.locator('#pane-data .warn:visible').count() >= 1, f'{cid}: warning shown for "abc"')
            check(svg_ok(), f'{cid}: renders with bad input')
            ta.fill(''); pg.wait_for_timeout(150)
            check(svg_ok() or 'No data' in pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML"), f'{cid}: empty data')
        pg.click('#reset'); pg.wait_for_timeout(200)
        check(svg_ok(), f'{cid}: reset')

    # series editing on line
    pg.click('[data-ui="line"]'); pg.wait_for_timeout(200)
    pg.click('[data-sadd]'); pg.wait_for_timeout(150)
    check(code().count('|') == 2, 'add series gives 3 series')
    pg.locator('[data-sremove]').first.click(); pg.wait_for_timeout(150)
    check(code().count('|') == 1, 'remove series gives 2')
    # paste a spreadsheet table into series values
    table = 'Month\tSales\tCosts\nJan\t£1,200\t800\nFeb\t1500\t900\nMar\t1700\t950'
    pg.evaluate("""(t) => { const ta = document.querySelector('[data-svalues]'); const dt = new DataTransfer(); dt.setData('text/plain', t);
      ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""", table)
    pg.wait_for_timeout(200)
    c = code()
    check('values="1200,1500,1700|800,900,950"' in c and 'series="Sales,Costs"' in c and 'labels="Jan,Feb,Mar"' in c, 'paste table fills series, names and labels: ' + c[:200])
    # notes
    pg.click('#tab-extras'); pg.click('[data-nadd]'); pg.wait_for_timeout(150)
    pg.locator('[data-ntext]').last.fill('Peak'); pg.wait_for_timeout(150)
    check('Peak' in code(), 'note added')
    # colours
    pg.click('#tab-style')
    pg.locator('[data-colour="0"]').evaluate("el => { el.value = '#ff0000'; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }")
    pg.wait_for_timeout(150)
    check('color="#ff0000' in code(), 'colour set')
    pg.click('[data-creset]'); pg.wait_for_timeout(150)
    check('color=' not in code(), 'colour reset')
    # scatter paste two columns
    pg.click('[data-ui="scatter"]'); pg.wait_for_timeout(200)
    pg.evaluate("""(t) => { const ta = document.querySelector('[data-gx]'); const dt = new DataTransfer(); dt.setData('text/plain', t);
      ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""", 'Hours\tScore\n1\t40\n2\t55\n3\t61')
    pg.wait_for_timeout(200)
    check('x="1,2,3"' in code() and 'y="40,55,61"' in code(), 'scatter paste')
    # share link round trip
    pg.click('#share'); pg.wait_for_timeout(200)
    link = pg.evaluate('navigator.clipboard.readText()')
    check('#chart=' in link, 'share link copied')
    before = code()
    pg2 = ctx.new_page(); pg2.goto(link); pg2.wait_for_timeout(1200)
    check(pg2.locator('#code').inner_text() == before, 'share link restores the same chart')
    # customise from gallery
    pg.locator('[data-card="donut"] [data-edit]').click(); pg.wait_for_timeout(600)
    check('<bezel-donut' in code() and 'Monthly budget' in code(), 'customise loads gallery chart')
    pg.locator('[data-card="grouped"] [data-edit]').click(); pg.wait_for_timeout(400)
    check(pg.locator('[data-ui="grouped"]').get_attribute('aria-checked') == 'true', 'grouped detected')
    # SVG copy
    pg.click('#copy-svg'); pg.wait_for_timeout(150)
    check(pg.evaluate('navigator.clipboard.readText()').startswith('<svg xmlns'), 'copy svg')
    # save svg triggers a download
    with pg.expect_download() as dl:
        pg.click('#save-svg')
    check(dl.value.suggested_filename == 'revenue-by-quarter.svg', 'save svg filename ' + dl.value.suggested_filename)
    # the script line toggle
    pg.click('label[for="with-script"]'); pg.wait_for_timeout(100)
    check(code().startswith('<bezel-'), 'script line can be left out')
    pg.click('label[for="with-script"]'); pg.wait_for_timeout(100)
    check(code().startswith('<script type="module"'), 'script line comes back')

    # importing files
    files = os.path.join(os.path.dirname(__file__), 'files')
    note = lambda: pg.locator('.import__note').inner_text() if pg.locator('.import__note').count() else ''
    pg.click('[data-ui="bars"]'); pg.wait_for_timeout(200)
    pg.set_input_files('#import-file', os.path.join(files, 'monthly-sales.csv')); pg.wait_for_timeout(500)
    c = code()
    check(pg.locator('[data-ui="grouped"]').get_attribute('aria-checked') == 'true', 'CSV with 3 number columns switches Bars to Grouped bars')
    check('values="1200,1500,1700,1650|800,900,950,1000|400,600,750,650"' in c and 'series="Sales,Costs,Profit"' in c and 'labels="Jan,Feb,Mar,Apr"' in c, 'CSV fills series and labels: ' + c[:240])
    check('heading="Monthly sales"' in c, 'title from the file name')
    check('Loaded monthly-sales.csv' in note() and 'Labels from Month' in note(), 'import note: ' + note())
    check(svg_ok(), 'CSV chart renders')
    pg.click('[data-ui="donut"]'); pg.wait_for_timeout(300)
    c = code()
    check('values="1200,1500,1700,1650"' in c and 'labels="Jan,Feb,Mar,Apr"' in c, 'imported data carries over to another chart type')
    check('try Line or Grouped bars' in note(), 'note explains the extra columns: ' + note())
    pg.click('[data-ui="scatter"]'); pg.wait_for_timeout(300)
    check('x="1200,1500,1700,1650"' in code() and 'y="800,900,950,1000"' in code() and 'x-label="Sales"' in code(), 'scatter uses the first two number columns')
    pg.click('[data-ui="gauge"]'); pg.wait_for_timeout(300)
    check('values="1650"' in code() and 'max="2000"' in code(), 'gauge shows the last value on a fitted scale: ' + code()[:200])
    pg.click('[data-ui="ring"]'); pg.wait_for_timeout(300)
    check(svg_ok(), 'ring renders imported data')

    pg.click('[data-ui="scatter"]'); pg.wait_for_timeout(200)
    pg.set_input_files('#import-file', os.path.join(files, 'study.json')); pg.wait_for_timeout(500)
    c = code()
    check('series="A,B"' in c and 'x="2,4,6,8|3,5,7,9"' in c and 'y="48,55,70,75|52,63,72,82"' in c, 'JSON scatter grouped by a text column: ' + c[:300])
    check(svg_ok(), 'JSON scatter renders')

    pg.click('[data-ui="heatmap"]'); pg.wait_for_timeout(200)
    pg.set_input_files('#import-file', os.path.join(files, 'commits.xlsx')); pg.wait_for_timeout(800)
    c = code()
    check('start="2026-01-02"' in c, 'Excel dates read and placed on the calendar: ' + c[:200])
    vals = c.split('values="')[1].split('"')[0].split(',') if 'values="' in c else []
    check(len(vals) == 119, f'one square per day from first to last date ({len(vals)})')
    check('added up per day' in note(), 'heatmap note: ' + note())
    check(svg_ok(), 'Excel heatmap renders')

    with open(os.path.join(files, 'bad.csv'), 'w') as f: f.write('name,city\nAna,Leeds\n')
    pg.set_input_files('#import-file', os.path.join(files, 'bad.csv')); pg.wait_for_timeout(400)
    check("Couldn't find a column of numbers" in note() and svg_ok(), 'a file with no numbers explains itself and keeps the chart')
    os.remove(os.path.join(files, 'bad.csv'))
    pg.click('#reset'); pg.wait_for_timeout(200)
    check(not note() and 'Contributions' in code(), 'start over clears the imported data')

    # sample files, each in its own chart
    pg.click('[data-sample="monthly-sales-2026.csv"]'); pg.wait_for_timeout(700)
    c = code()
    check(pg.locator('[data-ui="grouped"]').get_attribute('aria-checked') == 'true' and 'series="Sales,Costs,Profit"' in c and 'prefix="£"' in c and 'compact' in c, 'sales sample opens in Grouped bars with £: ' + c[:300])
    check('Download the file' in note(), 'sample note offers the file')
    # The same table as a matrix: a row per month, a column per number column.
    pg.click('[data-ui="matrix"]'); pg.wait_for_timeout(400)
    c = code()
    check('<bezel-matrix' in c and 'rows="Jan,Feb,' in c and 'labels="Sales,Costs,Profit"' in c and 'values="12400,8100,4300|' in c, 'sales sample as a matrix: ' + c[:300])
    check('columns from Sales, Costs and Profit' in note() and svg_ok(), 'matrix import note: ' + note())
    # Levels name the values, and hide the options that only make sense for numbers.
    pg.click('#tab-data'); pg.fill('#f-levels-data', 'Low, High'); pg.wait_for_timeout(200)
    check('levels="Low,High"' in code() and svg_ok(), 'levels typed in: ' + code()[:200])
    pg.click('#tab-extras'); pg.wait_for_timeout(100)
    check(not pg.locator('#pane-extras [data-toggle="show-values"]').is_visible(), 'show-values hides with levels')
    pg.click('#tab-data'); pg.fill('#f-levels-data', ''); pg.wait_for_timeout(200)
    pg.click('[data-sample="study-hours-vs-scores.csv"]'); pg.wait_for_timeout(700)
    c = code()
    check(pg.locator('[data-ui="scatter"]').get_attribute('aria-checked') == 'true' and 'series="Class A,Class B"' in c and 'trend' in c, 'study sample opens as a grouped scatter with trend lines')
    pg.click('[data-sample="daily-running-2026.csv"]'); pg.wait_for_timeout(700)
    c = code()
    check(pg.locator('[data-ui="heatmap"]').get_attribute('aria-checked') == 'true' and 'start="2026-01-01"' in c and 'suffix=" km"' in c and 'commits' not in c, 'running sample opens as a heatmap in km: ' + c[:200])
    # imported data starts clean: no units or wording left from the built-in example
    pg.click('[data-ui="spark"]'); pg.wait_for_timeout(300)
    c = code()
    check('°C' not in c and 'since Monday' not in c and 'suffix=" km"' in c, 'sparkline drops the example units: ' + c[:200])
    pg.click('[data-ui="ring"]'); pg.wait_for_timeout(300)
    shadow = pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML")
    # Style blocks are left out: the entrance animation's CSS has percentages of its own.
    visible = re.sub(r'<style>.*?</style>', '', shadow, flags=re.S)
    check('max="10"' in code() and '%' not in visible, 'rings show km against a fitted scale, not percentages')
    check('<title>' not in shadow, 'no second browser tooltip')
    check('labels="1 Jan,3 Jan,6 Jan' in code(), 'date labels are shortened: ' + code()[:260])
    pg.click('#reset'); pg.wait_for_timeout(200)
    check(not note(), 'start over clears the sample')

    # drag and drop
    pg.click('[data-ui="line"]'); pg.wait_for_timeout(200)
    csv = open(os.path.join(files, 'monthly-sales.csv')).read()
    pg.evaluate("""(csv) => { const dt = new DataTransfer(); dt.items.add(new File([csv], 'dropped.csv', { type: 'text/csv' }));
      document.querySelector('#studio').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); }""", csv)
    pg.wait_for_timeout(500)
    check('Loaded dropped.csv' in note() and 'series="Sales,Costs,Profit"' in code(), 'drop a file onto the Studio')

    # area stacking: one choice with three settings, which must not be confused with the grouped bars toggle
    pg.goto(URL + '#studio'); pg.wait_for_timeout(600)
    pg.click('[data-ui="area"]'); pg.wait_for_timeout(300)
    pg.click('[role="tab"]:has-text("Extras")'); pg.wait_for_timeout(200)
    check('stacked="true"' in code(), 'the area sample starts stacked: ' + code()[:200])
    pg.click('[data-seg="stacked"][data-val="percent"]'); pg.wait_for_timeout(300)
    check('stacked="percent"' in code() and '100%' in pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML"), 'Share of 100% draws a percent stack')
    pg.click('[data-seg="stacked"][data-val=""]'); pg.wait_for_timeout(300)
    check('stacked' not in code(), 'Overlap removes stacked: ' + code()[:200])
    check(svg_ok(), 'area renders after switching')

    # histogram: its controls change the chart. A fresh load, since the Studio keeps data from earlier steps.
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('[data-ui="histogram"]'); pg.wait_for_timeout(300)
    check('mark="median"' in code() and svg_ok(), 'the histogram sample draws with its median line')
    pg.click('#tab-extras'); pg.wait_for_timeout(200)
    pg.select_option('select[data-key="mark"]', 'mean,median'); pg.wait_for_timeout(300)
    inner_h = lambda: pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML")
    check('>mean ' in inner_h() and '>median ' in inner_h(), 'both lines draw')
    pg.fill('input[data-key="bin-width"]', '10'); pg.wait_for_timeout(400)
    check('bin-width="10"' in code() and inner_h().count('class="bzc-hit"') <= 10, 'a range width of 10 gives at most 10 ranges')
    pg.locator('[data-toggle="percent"]').locator('xpath=..').click(); pg.wait_for_timeout(300)
    check('percent' in code() and '%</text>' in inner_h(), 'shares put percentages on the axis')

    # box plot: whiskers, the mean diamond and lying on its side
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('[data-ui="boxplot"]'); pg.wait_for_timeout(300)
    check('mark="mean"' in code() and svg_ok(), 'the box plot sample draws with its mean')
    pg.click('#tab-extras'); pg.wait_for_timeout(200)
    pg.locator('[data-toggle="mark"]').locator('xpath=..').click(); pg.wait_for_timeout(300)
    check('mark=' not in code(), 'turning the mean off removes mark')
    pg.click('[data-seg="whiskers"][data-val="range"]'); pg.wait_for_timeout(300)
    check('whiskers="range"' in code() and 'fill="none"' not in pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML"), 'full-range whiskers leave no outlier dots')
    pg.locator('[data-toggle="horizontal"]').locator('xpath=..').click(); pg.wait_for_timeout(400)
    check('horizontal' in code() and svg_ok(), 'boxes lie on their side')

    # bars and line: a right axis in the line's units, and its own controls
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('[data-ui="combo"]'); pg.wait_for_timeout(400)
    combo_inner = lambda: pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML")
    check('line="' in code() and svg_ok() and '%</text>' in combo_inner(), 'the combo sample draws with a percent axis on the right')
    pg.fill('input[data-key="line"]', '3.1,3.4,3.6|1,2,3'); pg.wait_for_timeout(400)
    check('Line 2' in combo_inner() or 'Conversion' in combo_inner(), 'a second line joins the legend')
    pg.click('#tab-extras'); pg.wait_for_timeout(200)
    pg.locator('[data-toggle="line-zero"]').locator('xpath=..').click(); pg.wait_for_timeout(300)
    check('line-zero' in code() and '>0.0%</text>' in combo_inner(), 'the right axis can start at zero (one decimal place in this sample)')

    # line axes: an imported date column becomes dates, plus the log scale and a fixed range
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('[data-sample="daily-running-2026.csv"]'); pg.wait_for_timeout(700)
    pg.click('[data-ui="line"]'); pg.wait_for_timeout(500)
    check('dates="2026-' in code() and 'labels=' not in code(), 'a date column spaces the line in time: ' + code()[:160])
    pg.click('#tab-extras'); pg.wait_for_timeout(200)
    pg.locator('[data-toggle="log"]').locator('xpath=..').click(); pg.wait_for_timeout(300)
    check(' log' in code() and svg_ok(), 'the log scale draws')
    pg.locator('[data-toggle="log"]').locator('xpath=..').click(); pg.wait_for_timeout(300)
    pg.fill('input[data-key="max"]', '5'); pg.wait_for_timeout(400)
    check('max="5"' in code() and 'clipPath' in pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML"), 'a fixed max clips the line')

    # waterfall: signed labels, totals by name, and an import that leaves totals to the user
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('[data-ui="waterfall"]'); pg.wait_for_timeout(400)
    shadow = lambda: pg.evaluate("document.querySelector('#frame').firstElementChild.shadowRoot.innerHTML")
    check('totals="Revenue,EBIT,Profit"' in code() and svg_ok(), 'the waterfall sample draws with its totals')
    check('>+£85k<' in shadow() and '>−£160k<' in shadow(), 'rises and falls carry signed labels')
    pg.fill('textarea[data-key="totals"]', 'Revenue'); pg.wait_for_timeout(400)
    check('ends at £212k after 7 steps' in shadow(), 'changing the totals changes the walk: ' + re.sub(r'.*?(ends at [^<]*).*', r'\1', shadow(), flags=re.S)[:60])
    # The sample opens on the heatmap, so pick the waterfall again after it loads.
    pg.click('[data-sample="daily-running-2026.csv"]'); pg.wait_for_timeout(700)
    pg.click('[data-ui="waterfall"]'); pg.wait_for_timeout(500)
    check('waterfall' in code() and 'totals=' not in code() and svg_ok(), 'an import into a waterfall starts without totals')

    # bullet: targets, band names in the tooltip, and one target for every row
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('[data-ui="bullet"]'); pg.wait_for_timeout(400)
    check('targets="200,60,8"' in code() and '1 of 3 measures at or above target' in shadow(), 'the bullet sample compares with its targets')
    check('Band Good' in shadow() or 'Band Fair' in shadow(), 'the bands are named in tooltips')
    pg.fill('textarea[data-key="targets"]', '1'); pg.wait_for_timeout(400)
    check('3 of 3 measures at or above target' in shadow(), 'one target applies to every row')

    # data and clicks in a real browser: data set before the tag is defined survives the upgrade, and clicks report
    pg.goto(URL); pg.wait_for_timeout(600)
    early = pg.evaluate("""(async () => {
      const el = document.createElement('bezel-early');
      el.data = { values: [7, 8], labels: ['a', 'b'] };
      document.body.append(el);
      customElements.define('bezel-early', class extends customElements.get('bezel-spark') {});
      await new Promise((r) => setTimeout(r, 300));
      const got = [];
      el.addEventListener('bezel-click', (e) => got.push(e.detail));
      el.shadowRoot.querySelectorAll('[data-i]')[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return { tip: el.shadowRoot.innerHTML.includes('b: 8'), data: el.data.values.join(','), got };
    })()""")
    check(early['tip'] and early['data'] == '7,8', 'data set before the element is defined is kept: ' + str(early)[:120])
    check(early['got'] and early['got'][0]['label'] == 'b' and early['got'][0]['value'] == 8, 'a real click reports the item: ' + str(early['got'])[:120])

    # keyboard: real key presses on the example charts on the home page
    pg.goto(URL); pg.wait_for_timeout(800)
    bars = 'bezel-bars[heading="Commits this week"]'
    inner = lambda q: pg.evaluate(f"(() => {{ const r = document.querySelector('{bars}').shadowRoot; {q} }})()")
    pg.focus(bars + ' >> .c')
    check(inner("return r.activeElement && r.activeElement.className") == 'c', 'a chart takes focus')
    pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight')
    check(inner("return r.querySelector('[aria-live]').textContent") == 'T: 9. 2 of 7', 'arrow keys read the value out: ' + str(inner("return r.querySelector('[aria-live]').textContent")))
    check(inner("return r.querySelector('.tip').classList.contains('on') && r.querySelector('.tip').textContent") == 'T: 9', 'the tooltip follows the keys')
    check(inner("const k = r.querySelector('.k'); return !!k && getComputedStyle(k).strokeWidth") == '2px', 'the current value is outlined')
    pg.evaluate(f"document.querySelector('{bars}').setAttribute('goal', '8')"); pg.wait_for_timeout(200)
    check(inner("return r.activeElement && r.activeElement.className") == 'c' and inner("return r.querySelector('.k') && r.querySelector('.k').getAttribute('data-tip')") == 'T: 9', 'focus and place survive a redraw')
    pg.keyboard.press('End')
    check(inner("return r.querySelector('[aria-live]').textContent") == 'S: 3. 7 of 7', 'End jumps to the last value')
    pg.keyboard.press('Escape')
    check(not inner("return r.querySelector('.tip').classList.contains('on')"), 'Escape hides the tooltip')
    check(inner("return getComputedStyle(r.querySelector('.c')).outlineStyle") == 'solid', 'focus ring shows for keyboard focus')
    pg.keyboard.press('Tab')
    check(inner("return r.activeElement") is None and not inner("return !!r.querySelector('.k')"), 'Tab moves on and clears the outline')
    check(inner("return r.querySelectorAll('table tbody tr').length") == 7, 'hidden table has a row per bar')
    check(inner("const t = r.querySelector('table').parentElement.getBoundingClientRect(); return t.width <= 1 && t.height <= 1 && getComputedStyle(r.querySelector('table').parentElement).overflow === 'hidden'"), 'the table is visually hidden')

    # 1.16.0: the axis step on bars, the quiz toggle, and the pictogram's icon and key
    pg.goto(URL + '#studio'); pg.wait_for_timeout(800)
    pg.click('[data-ui="bars"]'); pg.wait_for_timeout(250)
    pg.click('#tab-extras'); pg.wait_for_timeout(80)
    step_in = pg.locator('#pane-extras [data-key="step"]')
    step_in.fill('2'); step_in.dispatch_event('input'); pg.wait_for_timeout(200)
    check('step="2"' in code() and svg_ok(), 'bars: step lands in the code')
    axis_nums = pg.evaluate("[...document.querySelector('#frame').firstElementChild.shadowRoot.querySelectorAll('text[text-anchor=end]')].map(t => t.textContent)")
    check(axis_nums[:3] == ['0', '2', '4'], f'bars: axis goes up in 2s: {axis_nums}')
    pg.locator('#pane-extras [data-toggle="hide-values"]').locator('xpath=..').click(); pg.wait_for_timeout(200)
    check('hide-values' in code() and svg_ok(), 'bars: hide-values lands in the code')
    hidden = pg.evaluate("(() => { const r = document.querySelector('#frame').firstElementChild.shadowRoot; return { tips: r.querySelectorAll('[data-tip]').length, table: !!r.querySelector('table') } })()")
    check(hidden == {'tips': 0, 'table': False}, f'bars: hide-values leaves no tooltips or table: {hidden}')
    check(not pg.locator('#pane-extras [data-toggle="no-tooltips"]').is_visible(), 'bars: the tooltip toggle hides while values are hidden')
    pg.click('[data-ui="pictogram"]'); pg.wait_for_timeout(250)
    pg.click('#tab-data'); pg.wait_for_timeout(80)
    icon = pg.locator('#pane-data select[data-key="icon"]')
    icon.select_option('star'); pg.wait_for_timeout(150)
    check('icon="star"' in code() and 'per="2"' in code() and 'key-label="children"' in code() and svg_ok(), 'pictogram: icon, per and key in the code')

    requested = []
    pg.on('request', lambda r: requested.append(r.url))
    pg.goto(f'http://localhost:{PORT}/test/browser/per-chart.html'); pg.wait_for_timeout(800)
    drawn = pg.evaluate("[...document.querySelectorAll('bezel-line, bezel-bars')].every((el) => el.shadowRoot && el.shadowRoot.querySelector('svg'))")
    check(drawn, 'line and bars draw from their own files')
    check(pg.evaluate("!customElements.get('bezel-donut')"), 'charts that were not loaded stay undefined')
    shared = [u for u in requested if '/dist/charts/shared-' in u]
    check(shared and len(shared) == len(set(shared)), 'each shared file loads once: ' + json.dumps(shared))
    check(not any(u.endswith('bezel-charts.min.js') or '/dist/charts/donut' in u for u in requested), 'nothing else loads')
    check('7 5' in pg.evaluate("document.querySelector('bezel-line').shadowRoot.innerHTML"), 'options work from a chart file')

    check(not errs, 'console errors: ' + json.dumps(errs[:5]))
    b.close()
server.terminate()
print(f'{len(problems)} problems' if problems else 'Studio: every check passed')
sys.exit(1 if problems else 0)
