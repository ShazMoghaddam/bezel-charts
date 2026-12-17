// Writes the parity fixtures for the Python package: the real JavaScript output for a
// wide set of inputs. The Python tests then check they draw exactly the same SVG, ids included.
// Run with `npm run fixtures` after changing a chart, and commit python/tests/fixtures.
import { mkdirSync, writeFileSync } from 'node:fs';
import { render, toSVG, toSpec } from '../src/index.js';
import { fmt } from '../src/core/util.js';
import { niceScale } from '../src/core/series.js';

const out = new URL('../python/tests/fixtures/', import.meta.url);
mkdirSync(out, { recursive: true });

const year = Array.from({ length: 365 }, (_, i) => ((i * 7) % 11 > 6 ? i % 9 : 0)).join(',');
const long = Array.from({ length: 120 }, (_, i) => Math.round(50 + 40 * Math.sin(i / 7) + (i % 5) * 3.3) / 10);

export const CASES = {
  spark: [
    {},
    { values: '5' },
    { values: '3,5,4', id: 'my-chart' },
    { values: '17,16,15,15,13,12,14', heading: 'London', suffix: '°C', goal: 15, notes: '3:Dip', 'show-values': '' },
    { values: '-5,-3,0,4,-2', prefix: '£' },
    { values: '1200000,1500000,1900000', compact: '' },
    { values: [3, 3, 3], theme: 'light', frame: 'none' },
    { values: '0,0,0' },
    { values: '0.001,0.002,0.0015', decimals: 4 },
    { values: long, width: 640, heading: 'Long run', stat: 'average', straight: '' },
    { values: '10,8,9,7', delta: 'inverse', 'delta-label': 'this week', heading: 'Errors <&> "quotes"' },
    { values: '3,5,4', delta: 'none', theme: 'light', background: '#fafafa', corners: 8 },
    { values: '12.5,13.75,11.125', labels: 'Mon,Tue,Wed', notes: 'Tue:Peak;Wed:Drop;9:Out of range', color: '#ff6600,#0066ff' },
    { values: '99999,123456,999950', 'show-values': '', stat: 'max', width: 200 },
    { values: '1,2', stat: 'nonsense', goal: '-4', 'goal-label': 'Floor', height: 120 },
    { values: '4,5,6', lang: 'en-US', compact: '', stat: 'total', frame: 'none', background: '#000' },
  ],
  line: [
    {},
    { values: '1,2,3|3,2,1', series: 'A,B', labels: 'Jan,Feb,Mar', goal: 2.5, notes: 'Feb:Launch day', prefix: '£' },
    { values: '4' },
    { values: '-10,5,-3,8', straight: '' },
    { values: '1,2,3', labels: 'a,b,c', zero: '', stat: 'last' },
    { values: [[1, 2, 3], [4, 5, 6], [2, 2, 2], [9, 1, 5], [3, 3, 8], [7, 7, 7], [1, 9, 4]], series: 'One,Two,Three,Four,Five,Six,Seven', width: 300 },
    { values: long, labels: long.map((_, i) => `Day ${i + 1}`), width: 720, height: 240, heading: 'Daily', theme: 'light' },
    { values: '1200,15000,98000,250000', labels: 'Q1,Q2,Q3,Q4', 'show-values': '', suffix: ' users' },
    { values: '0.12,0.18,0.15', decimals: 2, suffix: '%', stat: 'average', 'delta-label': 'avg' },
    { values: '5,5,5', labels: 'x', notes: '0:Start;2:End' },
    { values: '5,6,7', labels: '1976,1980,1984', notes: '1980:Boycott;2:Third;9:Out of range' },
    { values: '5,6,7', labels: '1,2,3', notes: '1:First' },
    { values: '3,1,4,1,5,9,2,6|2,7,1,8', series: 'Pi', animate: true },
    { values: '-0.5,-0.25,-0.75', labels: 'a,,c', frame: 'none', corners: 0, color: '#123456' },
    { values: '1,2|3', series: ',Named', goal: 10, 'goal-label': 'Target', background: '#101010' },
    { values: '1e-7,2e-7,3e-7' },
    { values: '1000000,2000000,1500000', labels: 'Jan 2026,Feb 2026,Mar 2026', compact: '', lang: 'en-GB' },
    // Dashes and markers (1.2.0).
    { values: '1,2,3|3,2,1|2,3,1|1,1,2', series: 'A,B,C,D', labels: 'Jan,Feb,Mar', dash: '', markers: '' },
    { values: '4,6,5|2,3,4', series: 'Plan,Actual', dash: 'solid,dashed', animate: true },
    { values: '1,3,2|2,2,2', dash: 'dotted,nonsense', markers: 'triangle,none', theme: 'light', background: '#fafafa' },
    { values: long, markers: 'diamond', width: 640 },
    { values: '5', markers: 'square', dash: 'dashdot' },
    { values: '1,2|3,4', series: 'A,B', dash: 'none', markers: 'none' },
    { values: [[1, 2], [3, 4]], series: ['A', 'B'], dash: ['dashed', 'dotted'], markers: 'auto', frame: 'none' },
    // Dates, min and max, and log scales (1.8.0).
    { values: '12,14,13,22,24,23,30', dates: '2026-01-01,2026-01-02,2026-01-03,2026-03-01,2026-03-02,2026-03-20,2026-06-30', markers: '' },
    { values: '1,2,3,4', dates: '2026-01-01,2026-02-10,2026-04-20,2026-06-30', width: 700 },
    { values: '1,2,3,4', dates: '2026-01-01,2026-02-10,2026-04-20,2026-06-30', width: 700, lang: 'en-US' },
    { values: '1,2', dates: '2010-01-01,2026-01-01', width: 400 },
    { values: '1,2', dates: '1926-01-01,2026-01-01', width: 300 },
    { values: '5,8,0,12,30,-1,44,60', dates: '2026-11-10T06:00,2026-11-10T08:00,2026-11-10T10:00,2026-11-10T12:00,2026-11-10T14:00,2026-11-10T16:00,2026-11-10T18:00,2026-11-10T20:00', log: '', markers: '' },
    { values: '1,2', dates: '2026-11-09T22:00,2026-11-10T03:00' },
    { values: '1,2,3', dates: '2026-11-02,2026-11-05,2026-11-30', width: 700 },
    { values: '1,2,3', dates: '2026-02-30,2026-13-01,2026-03-00' },
    { values: '3', dates: '2026-01-01T14:30' },
    { values: '1,2,3', dates: 'nope,2026-01-01,2026-01-02' },
    { values: '1,2|3,4,5', series: 'A,B', dates: '2026-01-01,2026-01-08,2026-01-29', labels: 'Launch' },
    { values: '120,900,4100,18000,52000,260000,910000,2400000', log: '', compact: '' },
    { values: '3,40', log: '', goal: 25 },
    { values: '0,-2', log: '' },
    { values: '0.002,0.03,0.4', log: '', decimals: 3 },
    { values: '40,90,60', min: 50, max: 80, animate: true },
    { values: '40,55,62,71,90,68|52,58,60,65,70,75', series: 'A,B', min: 50, max: 80, labels: 'Jan,Feb,Mar,Apr,May,Jun' },
    { values: '1,5,9', min: 2, labels: 'a,b,c', 'show-values': '' },
    { values: '1,5,9', max: 7 },
    { values: '1,2', min: 5, max: 1 },
    { values: '1,10,100', log: '', min: 5, max: 500 },
    // A step you set (1.16.0).
    { values: '3,23,11', labels: 'a,b,c', zero: '', step: 5 },
    { values: '0.3,0.45,0.2', step: '0.1', decimals: 1 },
    { values: '-7,4,12', step: '2' },
    { values: '40,90,60', min: 50, max: 80, step: 10 },
    { values: '40,90,60', min: 45, step: 20 },
    { values: '1,500', step: 1 },
    { values: '3,8', step: '-2' },
    { values: '3,8', step: 'abc' },
    { values: '1,10,100', log: '', step: 5 },
    { values: '1200,25000,18000', step: 5000, goal: 30000 },
  ],
  area: [
    {},
    { values: '5' },
    { values: '4' , labels: 'Only', heading: 'One' },
    { values: '1,3,2,5,4', labels: 'Mon,Tue,Wed,Thu,Fri', heading: 'Single', suffix: ' h', goal: 3, notes: 'Wed:Mid', 'show-values': '' },
    { values: '420,460,510,580|380,400,430,450', series: '2026,2025', labels: 'Jan,Feb,Mar,Apr', compact: '' },
    { values: '1,3,2|2,2,4|1,1,1', series: 'A,B,C', labels: 'a,b,c', stacked: '', 'show-values': '' },
    { values: '1,3,2|2,2,4|1,1,1', series: 'A,B,C', stacked: 'percent', patterns: '', theme: 'light' },
    { values: '60,55,50|30,32,35|10,13,15', stacked: 'percent', prefix: '£', decimals: 1, lang: 'en-US' },
    { values: '-1,3,-2|2,-2,4', stacked: '', straight: '', goal: -1, prefix: '£' },
    { values: '1,2|3,4|5', stacked: '', dash: '', markers: '', animate: true },
    { values: '0,0,0|0,0,0', stacked: 'percent' },
    { values: long, labels: long.map((_, i) => `Day ${i + 1}`), width: 720, height: 240, markers: 'square' },
    { values: '1,2,3|3,2,1', patterns: 'stripes,dots', dash: 'dotted', background: '#101010', frame: 'none' },
    { values: '1,2|3,4', stacked: 'nonsense' },
    { values: '1200000,2000000|500000,800000', stacked: '', stat: 'last', compact: '', 'delta-label': 'this year' },
    // Dates and a fixed max (1.8.0).
    { values: '62,71,68,104,77,85', labels: 'Mon,Tue,Wed,Thu,Fri,Sat', max: 100 },
    { values: '3,4,6,5,7,8,6,9,11,10,12,13,12,14', dates: '2026-01-01,2026-01-08,2026-01-15,2026-01-22,2026-01-29,2026-02-05,2026-02-12,2026-02-19,2026-02-26,2026-03-05,2026-03-12,2026-03-19,2026-03-26,2026-04-02' },
    { values: '1,3,2|2,2,4', stacked: '', dates: '2026-01-01,2026-03-01,2026-03-02', min: -5, max: 10 },
    { values: '62,77', min: 50 },
    // A step you set (1.16.0).
    { values: '4,9,6|3,7,8', stacked: '', step: 2 },
    { values: '12,18,15', step: 5, zero: '' },
  ],
  combo: [
    {},
    { values: '5' },
    { line: '1,2,3' },
    { values: '182,214,236,268,251,290', line: '3.1,3.3,3.2,3.6,3.4,3.8', series: 'Sales', 'line-series': 'Conversion', labels: 'Jan,Feb,Mar,Apr,May,Jun', prefix: '£', suffix: 'k', 'line-suffix': '%', 'line-decimals': 1, 'y-label': 'Sales', 'line-label': 'Conversion' },
    { values: '40,52,61,58|20,25,22,30|10,8,12,15', line: '12,14,13,17|8,9,11,10', series: 'Online,Shops,Phone', 'line-series': 'Margin,Returns', labels: 'Q1,Q2,Q3,Q4', stacked: '', 'line-suffix': '%', patterns: '', markers: '', theme: 'light' },
    { values: '5,-3,4,-2,6', line: '100,104,101,108,112', 'line-zero': '', animate: true },
    { values: '5,6,7|4,5,8', line: '0.2,0.25,0.31', series: '2025,2026', labels: 'North,South,East', dash: '', straight: '' },
    { values: '1,2,3', line: '7,7,7' },
    { values: '1,2,3', line: '0,0,0' },
    { values: '1200000,1500000,2100000', line: '0.0012,0.0015,0.0009', compact: '', 'line-decimals': 4 },
    { values: long.slice(0, 40), line: long.slice(0, 40).map((v) => v * 100), labels: long.slice(0, 40).map((_, i) => `D${i + 1}`), width: 720, markers: 'circle' },
    { values: '3,4|5,6', line: '1,2|3,4|5,6', stacked: '', 'line-prefix': '$', background: '#101014', frame: 'none', 'y-label': 'Units' },
  ],
  waterfall: [
    {},
    { values: '5' },
    { values: '-7' },
    { values: '0,0,0' },
    { values: '420,85,-160,-95,0,-38,0', labels: 'Revenue,Services,COGS,Opex,EBIT,Tax,Profit', totals: 'Revenue,EBIT,Profit', prefix: '£', suffix: 'k', heading: 'Revenue to profit', width: 560 },
    { values: '-5,-10,4,0,8', totals: '3', goal: -8, theme: 'light' },
    { values: '1,2,3', color: '#111111,#222222,#333333', series: 'Up,Down,Sum', height: 120, animate: true },
    { values: '1,2,3', color: ',#ff0000', series: ',Lower' },
    { values: '10,5,0,-2,0', labels: '2024,2025,2026,0,1', totals: '2026,1,9,x' },
    { values: '1.25,-0.5,0.125', decimals: 2, totals: '0', frame: 'none', background: '#000' },
    { values: Array.from({ length: 40 }, (_, i) => (i % 3 ? 1200 : -800)).join(','), totals: '39', compact: '', width: 560 },
    { values: '1200000,-300000,250000,0', labels: 'Opening balance in the first quarter,Spend,Income,Closing', totals: '0,3', compact: '', width: 260 },
    { values: [100, -20, 15, 0], labels: ['A', 'B', 'C', 'D'], totals: ['A', 'D'], lang: 'en-US', stat: 'total' },
  ],
  histogram: [
    {},
    { values: '5' },
    { values: '5,5,5' },
    { values: '0,0,0' },
    { values: '-0.004,-0.004' },
    { values: '0,10,20,30,40,50,60,70,80,90,100', 'bin-width': 10, heading: 'Edges' },
    { values: '0.1,0.2,0.3,0.30000000000000004,0.4', 'bin-width': '0.1' },
    { values: '1,1.25,1.5,2.75', 'bin-width': '0.25', mark: 'mean,median' },
    { values: '-5,-2.5,0,2.5,5', bins: 4, suffix: ' °C' },
    { values: long, mark: 'median', theme: 'light', width: 720 },
    { values: long, bins: 50, animate: true },
    { values: long.map((v) => v * 1000), compact: '', percent: '' },
    { values: `${long.join(',')}|${long.map((v) => v * 1.3 + 7).join(',')}`, series: 'Before,After', mark: 'mean', patterns: '' },
    { values: '1,2,3|2,3,4,5', series: 'A,B', bins: 4, percent: '', lang: 'en-US', decimals: 1 },
    { values: '0.001,0.0021,0.0034,0.0049', heading: 'Tiny' },
    { values: '1,2,3', 'bin-width': '0.0000001' },
    { values: '1e6,2e6,3.5e6', 'bin-width': 500000, prefix: '£' },
    { values: '72,85,91,64,77,88,95,58,81,79', mark: 'mean,median,mode', background: '#101014', frame: 'none' },
  ],
  boxplot: [
    {},
    { values: '5' },
    { values: '5,5,5' },
    { values: '7,7,7,7,30' },
    { values: '1,2,3,4,5,6,7,8,9,100', mark: 'mean', heading: 'Spread' },
    { values: '10,20,30,40', whiskers: 'range' },
    { values: `${long.join(',')}|${long.map((v) => v * 1.4 - 2).join(',')}|${long.slice(0, 30).join(',')}`, series: 'North,South,West', mark: 'mean', prefix: '£', suffix: 'k' },
    { values: '1,2,3|4,5,6|7,8,30', series: 'Engineering department,Marketing,Product', horizontal: '', goal: 5, theme: 'light' },
    { values: '1,2,3|4,5,6', horizontal: '', whiskers: 'range', color: '#6E70F0,#D63F7C', animate: true },
    { values: '0.1,0.2,0.30000000000000004,0.4', decimals: 2 },
    { values: '-5,-3,-1,0,2,40', goal: -2, 'goal-label': 'Floor', compact: '' },
    { values: Array.from({ length: 9 }, (_, i) => `${20 + i},${24 + i},${30 + i}`).join('|'), series: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun,Holiday,Average week', width: 360 },
    { values: '1200000,1500000,2100000,9000000', compact: '', mark: 'mean', background: '#101014', frame: 'none' },
  ],
  bars: [
    {},
    { values: '4,9,6,3,8,5,3', labels: 'M,T,W,T,F,S,S', stat: 'total', 'show-values': '', goal: 7 },
    { values: '-3,5,-8,2', labels: 'a,b,c,d', 'show-values': '' },
    { values: '0,0,0' },
    { values: '820,640,410,300', labels: 'Python,JavaScript,A very long language name,Go', horizontal: '', goal: 500 },
    { values: '1,2,3', color: '#ff0000,#00ff00,#0000ff' },
    { values: '4,9,6|3,7,8', series: '2026,2025', labels: 'Q1,Q2,Q3', 'show-values': '', goal: 5 },
    { values: '4,9,6|3,7|1,2,3', horizontal: '', labels: 'North,South,East' },
    { values: '-2,4|3,-5', series: 'A very long series name,Another long series name,Third', 'show-values': '', width: 200 },
    { values: '5' },
    { values: '12,12,7', highlight: 'none', theme: 'light', heading: 'Ties' },
    { values: long.slice(0, 40), labels: long.slice(0, 40).map((_, i) => `Week ${i + 1}`), width: 640 },
    { values: '1500000,2300000,900000', labels: 'UK,US,DE', compact: '', 'show-values': '', prefix: '£' },
    { values: '3,1,2', horizontal: '', 'show-values': '', frame: 'none', background: '#fff8e7', series: 'Only one' },
    { values: '-4,-2,-9', horizontal: '', labels: 'x,y,z', goal: -3 },
    { values: '40,25,20,15', labels: '😀 Happy,Neutral,Sad,🙃', horizontal: '', width: 240 },
    { values: '0.25,0.5,0.75', decimals: 1, suffix: '%', height: 200, stat: 'max', 'delta-label': 'top' },
    { values: [[1, 2, 3, 4], [4, 3, 2, 1], [2, 2, 2, 2], [3, 1, 4, 1]], series: 'A,B,C,D', labels: 'Q1,Q2,Q3,Q4', theme: 'light' },
    { values: '7,3,5', labels: 'a,b', notes: '1:ignored', straight: '' },
    { values: '4,9,6|3,7,8', series: '2026,2025', labels: 'Q1,Q2,Q3', stacked: '', 'show-values': '' },
    { values: '4,-2,6|-3,7,1|2,2,-5', series: 'A,B,C', labels: 'x,y,z', stacked: '', 'show-values': '', goal: 6 },
    { values: '18.4,16.6,0.1|6.6,24.8,33', series: 'Low or higher,Very Low', labels: 'Barking and Dagenham,Newham,Southwark', stacked: '', horizontal: '', suffix: '%', decimals: 1 },
    { values: '4,9|3,7,8', series: 'Short,Long', stacked: '', horizontal: '', static: '' },
    { values: '0,0|0,0', series: 'A,B', stacked: '' },
    { values: '5', stacked: '' },
    { values: long.slice(0, 33), labels: long.slice(0, 33).map((_, i) => `A long borough name ${i + 1}`), 'angle-labels': '', width: 640, height: 300 },
    { values: long.slice(0, 33).join(',') + '|' + long.slice(33, 66).join(','), series: 'One,Two', labels: long.slice(0, 33).map((_, i) => `Place ${i + 1} with a very long name indeed`), stacked: '', 'angle-labels': '', width: 900, height: 340, theme: 'light' },
    { values: '1,2,3', labels: 'a,b,c', 'angle-labels': '' },
    { values: '-3,5,-8,2', labels: 'Negative one,Positive one,Negative two,Positive two', 'angle-labels': '', 'show-values': '', width: 120 },
    // Patterns (1.2.0).
    { values: '4,9,6|3,7,8|2,5,4|1,2,3|6,1,2', series: 'A,B,C,D,E', labels: 'Q1,Q2,Q3', patterns: '' },
    { values: '4,9,6|3,7,8', series: '2026,2025', labels: 'Q1,Q2,Q3', stacked: '', patterns: 'dots,stripes', 'show-values': '' },
    { values: '4,9|3,7|2,5', horizontal: '', patterns: 'grid', labels: 'North,South' },
    { values: '4,9|-3,7', stacked: '', horizontal: '', patterns: 'auto', background: '#fff8e7', theme: 'light' },
    { values: '4,9,6', patterns: '' },
    { values: '1,2|3,4', patterns: 'none' },
    // Goal labels clear of bars and values, and on horizontal bars (1.11.0).
    { values: '40,72,55,90,66', labels: 'A,B,C,D,E', goal: 70, 'show-values': '' },
    { values: '80,72,85,90,96', labels: 'A,B,C,D,E', goal: 70, 'show-values': '', background: '#222' },
    { values: '4,9,6|3,7,8', series: 'X,Y', labels: 'a,b,c', stacked: '', goal: 14, 'show-values': '' },
    { values: '-4,9,-6', goal: -2, 'show-values': '', 'goal-label': 'Floor' },
    { values: '40,72,55,90,66', labels: 'Alpha,Beta,Gamma,Delta,Epsilon', goal: 70, horizontal: '' },
    { values: '4,7', labels: 'A,B', goal: 10, horizontal: '', 'goal-label': 'Target', series: 'Only' },
    { values: '4,7|3,9', goal: 1, horizontal: '', stacked: '', 'goal-label': 'A long goal label' },
    // Stable ids, worked out from the chart or named with id (1.11.0).
    { values: '4,9,6|3,7,8', series: 'A,B', patterns: 'dots,stripes', id: 'oldest trees' },
    { values: '4,9,6|3,7,8', series: 'A,B', patterns: 'dots,stripes', id: '2026' },
    // A value axis on upright bars (1.16.0), and a step you set.
    { values: '7,12,4,9', labels: 'Mon,Tue,Wed,Thu', step: 2 },
    { values: '3,23,11', step: '5', axis: '' },
    { values: '4,-3,6', step: 3, 'show-values': '' },
    { values: '1,500', step: 1, axis: '' },
    { values: '1,5', step: 0 },
    { values: '40,72,55', labels: 'a,b,c', horizontal: '', step: 10 },
    { values: '7,12,4,9', labels: 'Mon,Tue,Wed,Thu', axis: '', heading: 'Pets' },
    { values: '4,-3,6|2,5,-1', series: 'A,B', labels: 'x,y,z', axis: '', goal: 5, 'show-values': '' },
    { values: '12000,25000,18000', labels: 'Q1,Q2,Q3', axis: '', prefix: '£' },
    { values: '4,9,6|3,7,8', series: 'X,Y', labels: 'a,b,c', stacked: '', axis: '', theme: 'light' },
    { values: '0,0,0', axis: '' },
    { values: '0.2,0.35,0.15', axis: '', suffix: '%', decimals: 2, notes: '1:Peak' },
    { values: long.slice(0, 30), labels: long.slice(0, 30).map((_, i) => `Category number ${i + 1}`), 'angle-labels': '', axis: '' },
    { values: '40,72,55', labels: 'a,b,c', horizontal: '', axis: '' },
    // Negative values on horizontal bars (1.18.1): a scale through 0, with a zero line.
    { values: '40,-15,-29', labels: 'Doha,Hong Kong,Beijing', horizontal: '', 'show-values': '' },
    { values: '-4,-12,-7', labels: 'a,b,c', horizontal: '', 'show-values': '', theme: 'light' },
    { values: '12,-5|-8,3', series: '2025,2026', labels: 'North,South', horizontal: '', 'show-values': '' },
    { values: '30,-10,20', labels: 'a,b,c', horizontal: '', goal: 0, 'goal-label': 'Zero' },
    { values: '30,-10,20', labels: 'a,b,c', horizontal: '', goal: -20 },
    { values: '5,-3', labels: 'a,b', horizontal: '', goal: 12, animate: true },
    { values: '4,-6,,2', labels: 'a,b,c,d', horizontal: '', 'show-values': '' },
    { values: '0.4,-0.1', horizontal: '', decimals: 1, suffix: '%', 'hide-values': '' },
    { values: '6,-2,3|-4,5,-1', series: 'A,B', labels: 'x,y,z', stacked: '', horizontal: '', 'show-values': '', animate: true },
    { values: '-3,-2|-1,-4', series: 'A,B', stacked: '', horizontal: '', goal: -2, patterns: 'auto' },
    // No negative values but a negative goal: drawn as before 1.18.1.
    { values: '4,7', labels: 'a,b', horizontal: '', goal: -2 },
  ],
  // Radar charts (1.16.0).
  radar: [
    {},
    { values: '8,6,9,5,7', labels: 'Speed,Strength,Skill,Stamina,Teamwork', heading: 'Player', max: 10 },
    { values: '8,6,9,5,7|5,9,6,8,6|7,7,5,9,8', series: 'Ana,Ben,Cara', labels: 'Speed,Strength,Skill,Stamina,Teamwork', step: 2, max: 10, color: '#7c6cff,#ff6b9a,#2ec4b6' },
    { values: '42,,65,80,55,30', labels: 'Maths,English,Science,Art,Music,PE', theme: 'light', 'show-values': '' },
    { values: '3,5' },
    { values: '4' },
    { values: '-2,5,3,1', labels: 'a,b,c,d', stat: 'total' },
    { values: '1200,25000,18000,9000', prefix: '£', animate: true, width: 520, height: 320 },
    { values: '0,0,0' },
    { values: '0.2,0.8,0.5', max: 1, decimals: 1, frame: 'none', background: '#101010' },
    { values: '3,4,5|5,4', series: 'Only one name', labels: 'A very long spoke label indeed,B,C' },
    { values: '5,7,6', max: 'abc', step: 100 },
  ],
  // Pictograms (1.16.0).
  pictogram: [
    {},
    { values: '7,12,4,9', labels: 'Cats,Dogs,Fish,Birds', heading: 'Pets', per: 2, 'key-label': 'children', color: '#7c6cff,#ff6b9a,#2ec4b6,#ffb703' },
    { values: '3,5.5,1.25,0.1', labels: 'Mon,Tue,Wed,Thu', icon: 'square', 'show-values': '' },
    { values: '5', icon: 'star' },
    { values: '0,0' },
    { values: '4,6,2,8', labels: 'A,B,C,D', icon: 'star,heart,person,tick', theme: 'light', frame: 'none' },
    { values: '3,2', labels: 'Owl,Fox', 'icon-path': 'M4 4h16v16H4Z', per: 0.5, prefix: '£' },
    { values: '120,45', labels: 'Long label for a row,B', per: 5, width: 300 },
    { values: '-3,4', labels: 'Negative,Positive', stat: 'total', animate: true },
    { values: '6,3', per: '-1' },
    { values: '1,2', icon: 'nonsense', background: '#101010', height: 400, width: 640 },
  ],
  scatter: [
    {},
    { x: '1,2,3,4,5', y: '2,4,5,4,6', trend: '', 'x-label': 'Hours', 'y-label': 'Score', notes: '4:Best' },
    { x: '1,2,3|2,4,6', y: '5,7,6|3,8,9', series: 'Team A,Team B', trend: '', goal: 6 },
    { x: '5', y: '5' },
    { x: '1,1,1', y: '1,2,3', trend: '' },
    { x: '1,2,3', y: '4' },
    { x: Array.from({ length: 300 }, (_, i) => i).join(','), y: Array.from({ length: 300 }, (_, i) => (i * 37) % 101).join(','), prefix: '£' },
    { x: '2,4,6,8', y: '9,7,5,3', trend: '', theme: 'light', 'y-label': 'Errors <&> "x"', zero: '' },
    { x: '0.1,0.2,0.35', y: '1200,25000,98000', compact: '', decimals: 1, trend: '', labels: 'a,b,c', notes: 'b:Middle' },
    { x: '1,2,3,4', y: '5,5,5,5', trend: '', width: 520, height: 260, heading: 'Flat', animate: true },
    { x: '1,2,3|4,5,6|7,8,9', y: '1,4,9|16,25,36|49,64,81', trend: '', frame: 'none', background: '#111', color: '#f00,#0f0,#00f' },
    { x: '-5,-1,3,7', y: '-2,0,1,-4', 'x-label': 'Change', labels: 'w,x,y,z', notes: '0:First;z:Last' },
    { x: '1,2,3', y: '4,5,6', labels: '1976,1980,1984', notes: '1984:Last' },
    { x: '10000,20000,30000', y: '1,2,3', lang: 'en-US', trend: '' },
    { x: '1,2,3,4,5,6', y: '6,5,4,3,2,1|1,2', series: 'Down', trend: '' },
    // Markers (1.2.0).
    { x: '1,2,3|2,4|5,6', y: '5,7,6|3,8|1,2', series: 'A,B,C', markers: '', trend: '' },
    { x: '1,2,3', y: '3,1,2', markers: 'square', animate: true },
    { x: '1,2|3,4', y: '1,2|3,4', markers: 'diamond,none', theme: 'light' },
  ],
  ring: [
    {},
    { values: '72', labels: 'Move' },
    { values: '72,45,90', labels: 'Move,Focus,Sleep' },
    { values: '150' },
    { values: '0' },
    { values: '3,5', max: 8, suffix: ' h' },
    { values: '64.5', heading: 'Battery', theme: 'light', width: 220 },
    { values: '10,20,30,40,50,60,70,80,90,100', width: 480 },
    { values: '1200,800', max: 2000, prefix: '£', labels: 'Spent,A very long label that will be cut short' },
    { values: '-20,40', labels: 'Below,Above', stat: 'average', animate: true },
    { values: '55', max: 0, frame: 'none', color: '#ff6600' },
    { values: '33.333,66.667', decimals: 1, height: 200, background: '#101418' },
  ],
  donut: [
    {},
    { values: '0,0' },
    { values: '40,25,20,15', labels: 'Rent,Food,Travel,Fun', prefix: '£' },
    { values: '9,8,7,6,5,4,3,2' },
    { values: '10' },
    { values: '3,1,4,1,5,9,2,6,5', labels: 'a,b,c,d,e,f,g,h,i', 'center-label': 'Items', theme: 'light' },
    { values: '1500000,2500000,1000000', labels: 'UK,US,EU', compact: '', heading: 'Revenue' },
    { values: '-5,10,0,20', labels: 'Neg,Ten,Zero,Twenty' },
    { values: '1,1,1', width: 520, height: 200, animate: true, stat: 'total' },
    { values: '7,7,7,7,7,7,7', labels: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun', frame: 'none', color: '#111,#222,#333,#444,#555,#666' },
    { values: '0.1,0.2,0.3', decimals: 2, suffix: ' kg', width: 200 },
    // Centre text that fits the hole (1.11.0).
    { values: '2200000,1500000,900000', labels: 'Asia,Europe,Africa', compact: '', 'center-label': 'Forest area km²' },
    { values: '2200000,1500000,900000', compact: '', 'center-label': 'Square kilometres of forest' },
    { values: '2200000,1500000,900000', compact: '', 'center-label': 'Antidisestablishmentarianism' },
    { values: '12500000000,3', prefix: '£', 'center-label': 'Revenue across all regions and years', height: 110 },
    { values: '123456789012,3', decimals: 2, 'center-label': 'x' },
    { values: '5,3', 'center-label': 'Pounds 🍰 per slice of the cake', height: 90, width: 300 },
  ],
  // A pie: a donut with no hole (1.16.0).
  pie: [
    {},
    { values: '7,12,4,9', labels: 'Cats,Dogs,Fish,Birds', heading: 'Pets', color: '#7c6cff,#ff6b9a,#2ec4b6,#ffb703' },
    { values: '10' },
    { values: '0,0' },
    { values: '9,8,7,6,5,4,3,2', prefix: '£', theme: 'light' },
    { values: '5,0,5', labels: 'A,Zero,B', background: '#101010', frame: 'none' },
    { values: '1,2,3', animate: true, height: 220, width: 480 },
    { values: '-4,6', labels: 'Negative,Positive', stat: 'total' },
  ],
  gauge: [
    {},
    { values: '63', labels: 'CPU', zones: '60,85', goal: 80 },
    { values: '120' },
    { values: '-5', min: -10, max: 10, suffix: '°C' },
    { values: '0' },
    { value: 42, heading: 'Score', theme: 'light' },
    { values: '90', zones: '50,75', color: '#16a884,#d99a0e,#d63f7c', labels: 'Load' },
    { values: '1500', min: 0, max: 2000, prefix: '£', goal: 1800, compact: '', width: 260 },
    { values: '30', zones: '40,70', animate: true, background: '#0b0b10' },
    { values: '7.25', min: 5, max: 5, decimals: 2, height: 180, frame: 'none' },
    { values: '75', width: 600, height: 90 },
  ],
  progress: [
    {},
    { values: '72', labels: 'Upload' },
    { values: '72', labels: 'Upload', id: 'upload' },
    { values: '30,20,10', labels: 'Done,Review,Blocked', max: 100, goal: 75 },
    { values: '500,300', prefix: '£' },
    { values: '200', max: 100 },
    { values: '1,1,1,1,1,1,1,1' },
    { values: '45', heading: 'Course', theme: 'light', stat: 'last' },
    { values: '1200,800,400,250,100', labels: 'Housing and utilities,Groceries,Transport,Subscriptions,Other', prefix: '£', width: 300 },
    { values: '60,50', max: 100, animate: true, background: '#141414' },
    { values: '0,0' },
    { values: '3.5', max: 10, suffix: ' km', goal: 8, frame: 'none' },
    { values: '-5,15', labels: 'Neg,Pos', color: '#f00,#0f0' },
  ],
  bullet: [
    {},
    { values: '5' },
    { values: '0,0' },
    { values: '182,64,7.4', targets: '200,60,8', labels: 'Revenue £k,Margin %,NPS', zones: '150,180|40,55|6,7', 'zone-labels': 'Poor,Fair,Good', heading: 'Q3 scorecard', width: 480 },
    { values: '72,95,40', targets: '80', labels: 'North,South,East', zones: '50,75', theme: 'light', width: 420, suffix: '%' },
    { values: '-3,4', targets: '2', zones: '0,5', max: 10, animate: true },
    { values: '1,2,3', targets: '2', color: '#ff0000,#00ff00,#0000ff', series: 'Sales,Plan' },
    { values: '5,9,3', targets: '7,nope' },
    { values: '5,9,3', targets: '7,8' , zones: '8,2,5', 'zone-labels': 'Low,,High' },
    { values: '1200000,980000', targets: '1000000,1100000', compact: '', labels: 'A rather long measure name that needs shortening,B', width: 300 },
    { values: '0.125,0.5', decimals: 3, max: 0.4, frame: 'none', series: ',Goal' },
    { values: [3, 4], targets: [5, 2], labels: ['x', 'y'], zones: [[1, 2], [3]], lang: 'en-US', background: '#101010' },
  ],
  heatmap: [
    {},
    { values: year, start: '2025-10-27', suffix: ' commits' },
    { values: '1,2,3', start: '2026-03-01' },
    { values: '0,1,2,3,4', start: '2026-07-01', lang: 'en-GB' },
    { values: Array.from({ length: 120 }, (_, i) => (i * 13) % 7), start: '2026-07-15', heading: 'Runs', stat: 'total', theme: 'light' },
    { values: year, start: '2025-11-03', width: 240 },
    { values: year, start: '2025-11-03', width: 900, lang: 'en-US', color: '#16A884' },
    { values: '0,0,0,0', start: '2026-02-27' },
    { values: '-3,2,5,-1,8', start: '2026-02-30', prefix: '£', animate: true },
    { values: Array.from({ length: 60 }, (_, i) => i % 10 === 0 ? 1000000 : i), start: '2026-08-20', compact: '', frame: 'none' },
  ],
};

// Missing values (1.12.0): gaps in every chart, from strings and from arrays with null.
const GAPS = {
  spark: [{ values: '3,,5,null,4,6' }, { values: ',2' }, { values: '1,,3', notes: '1:x;2:y', 'show-values': '', stat: 'last' }, { values: [4, null, 6], theme: 'light' }],
  line: [{ values: '1,2,,4,5,,7,6|3,4,2,,3,4,,5', series: 'A,B', labels: 'a,b,c,d,e,f,g,h', notes: 'c:Gap', stat: 'last' }, { values: '1,,100,1000', log: '' },
    { values: '5,null,6,7', markers: '', 'show-values': '' }, { values: '1,,3', dates: '2026-01-01,2026-01-02,2026-01-05', straight: '' },
    { values: [1, 2, null, 4, null, 6, 7], animate: true }, { values: 'null,null' }],
  area: [{ values: '3,4,,5,6|2,2,2,3,3', stacked: '', series: 'A,B', 'show-values': '' }, { values: '1,,3|2,1,1', stacked: 'percent' },
    { values: '1,,3,4|2,2,,2', markers: '', patterns: '' }, { values: '5,,7', theme: 'light', animate: true }],
  bars: [{ values: '4,7,,6,5', labels: 'a,b,c,d,e', 'show-values': '', goal: 5 }, { values: '4,,6', horizontal: '', labels: 'x,y,z' },
    { values: '1,2|3,null', stacked: '', 'show-values': '' }, { values: '1,2|null,4', stacked: '', horizontal: '' }, { values: '1,null|2,3', series: 'A,B', patterns: '' }],
  combo: [{ values: '4,,6,7', line: '3.1,3.4,,4.2', labels: 'Q1,Q2,Q3,Q4' }, { values: '1,2|null,3', line: 'null,null', stacked: '' }, { values: '1,2,3', line: '5,,6', markers: '' }],
  waterfall: [{ values: '120,30,,-25,0', labels: 'Start,Sales,Costs,Tax,Profit', totals: 'Start,Profit' }, { values: '-5,,null,-3', totals: '3', series: 'Up,Down,Sum,Unknown' },
    { values: '120,30,-12,null', labels: 'Start,Sales,Costs,Profit', totals: 'Start,Profit' }],
  histogram: [{ values: '1,2,,3,4,5,null', mark: 'mean,median' }, { values: 'null,1|1,2,2', percent: '', series: 'A,B' }],
  boxplot: [{ values: '1,2,3,,9', mark: 'mean' }, { values: '1,2,3|null,null|4,5', series: 'A,B,C', horizontal: '' }],
  scatter: [{ x: '1,2,,4,5', y: '3,,5,6,7', labels: 'a,b,c,d,e', notes: 'd:Last', trend: '' }, { x: '1,2|3,null', y: '1,2|3,4', series: 'A,B' }],
  ring: [{ values: '40,,70', labels: 'A,B,C' }, { values: '40,null', max: 200 }],
  donut: [{ values: '3,,2', labels: 'A,B,C' }, { values: '3,,2,1,1,1,1,1', labels: 'a,b,c,d,e,f,g,h' }],
  radar: [{ values: '4,,6,5', labels: 'a,b,c,d' }, { values: '1,2,3|,4,', series: 'A,B' }, { values: 'null' }],
  pictogram: [{ values: '4,,6', labels: 'a,b,c' }, { values: ',2' }, { values: 'null' }],
  pie: [{ values: '3,,2', labels: 'A,B,C' }, { values: '3,,2,1,1,1,1,1', labels: 'a,b,c,d,e,f,g,h' }],
  gauge: [{ values: 'null' }, { values: '50', zones: '30,,70' }],
  progress: [{ values: '30,,20', labels: 'A,B,C' }, { values: 'null' }, { values: '30,null', max: 100, goal: 40 }],
  bullet: [{ values: '182,,7.4', targets: '200,60,', labels: 'Revenue,Margin,NPS', zones: '150,180|40,,55|6,7', 'zone-labels': 'Poor,Fair,Good' }],
  heatmap: [{ values: Array.from({ length: 70 }, (_, i) => (i % 9 === 4 ? null : i % 5)), start: '2026-01-05' }, { values: '1,,3,0', start: '2026-01-01', theme: 'light' }],
};
for (const [type, cases] of Object.entries(GAPS)) CASES[type].push(...cases);


// fill (1.12.0): shading under the first line, every line or none.
CASES.line.push(
  { values: '1,3,2|2,2,4', series: 'A,B', fill: 'none' },
  { values: '1,3,2|2,2,4|3,1,1', series: 'A,B,C', fill: 'all', labels: 'a,b,c' },
  { values: '1,2,,4,5|2,,3,3,3', fill: 'all', theme: 'light' },
  { values: '4,6,5', fill: false, animate: true },
  { values: '4,6,5', fill: 'all' },
);
CASES.spark.push({ values: '3,5,4', fill: 'none' }, { values: '3,,5,4', fill: 'off', theme: 'light' });

// Spans and notes on more charts (1.12.0).
const yrs = '2018,2019,2020,2021,2022,2023,2024', yv = '3,4,2,5,6,6.5,7', many = '2020:A long first note;2021:A long second note;2022:And a third;2023:Fourth';
CASES.line.push(
  { values: yv, labels: yrs, notes: '2020:2020 shock;2022..2023:Rate rises' },
  { values: yv, labels: yrs, notes: many, theme: 'light' },
  { values: yv, labels: yrs, notes: '2024:A rather long note right at the end;0..1:Start', width: 300 },
);
CASES.area.push({ values: yv + '|1,1,1,1,1,1,1', labels: yrs, stacked: '', notes: '2019..2021:Slow years;2023:Peak', animate: true });
CASES.spark.push({ values: yv, labels: yrs, notes: '2020:Dip;2022..2024:Recovery' });
CASES.bars.push(
  { values: yv, labels: yrs, notes: '2020:2020 shock;2022..2023:Rate rises', 'show-values': '', goal: 5 },
  { values: yv, labels: yrs, notes: many, 'angle-labels': '', width: 300 },
  { values: yv, labels: yrs, notes: '1..3:Ignored sideways', horizontal: '' },
);
CASES.combo.push(
  { values: yv, line: '1,2,3,2,3,4,5', labels: yrs, notes: '2020:Shock;2022..2023:Rate rises', 'y-label': 'Sales', 'line-label': 'Rate' },
  { values: yv + '|1,1,1,1,1,1,1', line: '1,2,3,2,3,4,5', labels: yrs, notes: many, stacked: '' },
);
CASES.waterfall.push({ values: '120,30,-12,-25,0', labels: 'Start,Sales,Costs,Tax,Profit', totals: 'Start,Profit', notes: 'Costs..Tax:Outgoings;Sales:Best month' });
CASES.scatter.push({ x: '1,2,3', y: '1,2,3', notes: '1:Middle;0..2:Not on a scatter' });

// Bullet names (1.12.0): "Value" by default, or the two names from series.
CASES.bullet.push({ values: '182,64', targets: '200,60', labels: 'Revenue,Margin', series: 'This quarter,Plan', zones: '150,180|40,55' });

// Treemap (1.12.0): parts of a whole, with and without groups.
const holdings = {
  values: '7.1,6.4,5.9,3.8,2.2,1.9,4.1,3.2,2.6,1.4,3.3,2.8,1.7,2.9,2.1,1.2,2.4,1.6,1.1,0.9',
  labels: 'Apple,Microsoft,Nvidia,Alphabet,Broadcom,Oracle,JPMorgan,Visa,Mastercard,Goldman Sachs,UnitedHealth,Eli Lilly,Pfizer,Amazon,Tesla,Nike,Exxon,Chevron,NextEra,Duke',
  groups: 'Tech,Tech,Tech,Tech,Tech,Tech,Finance,Finance,Finance,Finance,Health,Health,Health,Consumer,Consumer,Consumer,Energy,Energy,Utilities,Utilities',
};
CASES.treemap = [
  { heading: 'Portfolio', suffix: '%', decimals: 1, height: 300, ...holdings },
  { ...holdings, theme: 'light', width: 560, animate: true },
  { values: '420,310,260,150,90,45', labels: 'North America,Europe,Asia Pacific,Latin America,Middle East,Africa', prefix: '$', suffix: 'm' },
  { values: '5,3,0,-2,,1', labels: 'a,b,zero,negative,missing,f', groups: 'X,Y,X,Y,X' },
  { values: '1', labels: 'Only one', groups: 'Solo', stat: 'total' },
  { values: '10,10,10,10', color: '#ff6600,teal,#00f,rgb(1,2,3)', width: 200, height: 120 },
  { values: '3,2,1', labels: 'A very long name that will not fit,Short,Mid', groups: 'G1,G2,G1', width: 240, compact: '' },
  { values: '' },
];
CASES.treemap.push({ values: '5,,3', labels: 'a,b,c' }, { values: 'null,null' });
// 1.15.0: values that already are shares (a % suffix and a total of 100) don't repeat them; share overrides either way.
CASES.treemap.push(
  { values: '57.2,6.4,4.8,3.1,1.5,1.2,1.1,24.7', labels: 'WordPress,Shopify,Wix,Squarespace,Joomla,Webflow,Duda,Others', suffix: '%', decimals: 1, width: 720 },
  { values: '57.2,6.4,4.8,31.6', labels: 'A,B,C,D', suffix: '%', share: '' },
  { values: '420,310,260', labels: 'North,South,East', share: 'false' },
);
// 1.15.0: an axis that reaches 10,000 shortens its thousands too, so it never mixes 5,000 with 10k.
CASES.area.push({ values: '4528,5948,7966,11334', labels: '2022,2023,2024,2025' });
CASES.line.push({ values: '800,4200,9100,26000', labels: 'Q1,Q2,Q3,Q4' }, { values: '800,4200,9100', labels: 'Q1,Q2,Q3' });

// Bands (1.12.0): fan charts, from attributes and from a bands array.
const hist = '24,26,25,31,29,37,34,41,47,52', ahead = ',,,,,,,,,52';
CASES.line.push(
  { values: hist + ',null,null,null', labels: '2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026,2027,2028', series: 'Actual',
    'band-low': ahead + ',49,46,44|' + ahead + ',53,54,55|' + ahead + ',55,58,61', 'band-high': ahead + ',52,52,53|' + ahead + ',56,59,62|' + ahead + ',58,64,70',
    'band-mid': ahead + ',51,49,48|' + ahead + ',54,56,58|' + ahead + ',56,61,66', 'band-series': 'Bad,Middling,Good', prefix: '$', notes: '2020:2020 shock', height: 240 },
  { values: [1, 2, 3, null, null], bands: [{ name: '10th to 90th', low: [null, null, 3, 2.5, 2], high: [null, null, 3, 4, 5], color: '#6E70F0' },
    { name: '25th to 75th', low: [null, null, 3, 2.8, 2.6], high: [null, null, 3, 3.6, 4.2], mid: [null, null, 3, 3.2, 3.4], color: '#6E70F0' }], theme: 'light', animate: true },
  { values: '5,6,7', 'band-low': '4,5,6', 'band-high': '6,7,8', straight: '', fill: 'first' },
  { 'band-mid': '1,2,3', 'band-series': 'Only a middle line' },
  { values: '1,10,100,1000', log: '', 'band-low': '0.5,5,,500', 'band-high': '2,20,,2000', markers: '', dash: '' },
  { values: '3,4', 'band-low': '1,2,3,4,5', 'band-high': '5,6,7,8,9', 'band-color': '#ff6600', min: 2, max: 8, goal: 6 },
);

// Matrix (1.14.0): a scale, a colour each side of 0, levels, and the awkward layouts.
const months = 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec';
const sales = { rows: 'North,South,East,West,Scotland', labels: months, prefix: '£', suffix: 'k',
  values: '42,38,45,51,58,61,66,64,55,49,47,70|31,29,35,40,44,52,57,55,46,39,36,58|25,27,,33,36,40,43,41,35,30,28,45|38,35,41,47,53,57,60,59,50,45,43,64|18,17,20,24,27,31,34,33,27,22,21,36' };
const corr = { rows: 'Price,Size,Age,Rooms,Distance', labels: 'Price,Size,Age,Rooms,Distance', min: -1, max: 1, decimals: 2,
  values: '1,0.82,-0.35,0.71,-0.58|0.82,1,-0.22,0.88,-0.31|-0.35,-0.22,1,-0.12,0.18|0.71,0.88,-0.12,1,-0.27|-0.58,-0.31,0.18,-0.27,1' };
const games = '1896,1900,1904,1908,1912,1920,1924,1928,1932,1936,1948,1952,1956,1960,1964,1968,1972,1976,1980,1984,1988,1992,1996,2000,2004,2008,2012,2016,2020,2024'.split(',');
const programme = ['Athletics', 'Tennis', 'Polo', 'Golf', 'Breaking'].map((s, r) => games.map((y, c) => [2, (c < 7 || c > 19) ? 2 : 0, (c > 0 && c < 10) ? 1 : 0, (c > 0 && c < 3) || c > 26 ? 2 : 0, c === 29 ? 2 : 0][r]));
CASES.matrix = [
  {},
  { values: '' },
  { values: '5' },
  { heading: 'Sales by region', 'show-values': '', width: 640, ...sales },
  { ...sales, theme: 'light', animate: true },
  { ...sales, width: 240, 'show-values': '' },
  { heading: 'Correlation', 'show-values': '', width: 420, ...corr },
  { ...corr, theme: 'light', color: '#2F8FE0,#EE6431', 'show-values': '' },
  { values: '-3,1,4|2,-8,0', rows: 'a,b', labels: 'x,y,z', 'show-values': '' },
  { values: programme, rows: 'Athletics,Tennis,Polo,Golf,Breaking', labels: games, levels: 'Not held,Dropped since,At Paris 2024', color: '#eceaf2,#a9a7b8,#16a884', width: 762, theme: 'light', heading: 'Every sport at every Summer Games' },
  { values: '0,1,2,3,-1,1.5,null', levels: 'Low,High', rows: 'Only', 'show-values': '' },
  { values: [[0, 0], [0, 0]], levels: 'One level only' },
  { values: '1,2,3|4', rows: 'Full,Short', labels: 'a,b,c' },
  { values: '1,2|3,4', rows: 'r1,r2,r3,r4', labels: 'c1,c2,c3,c4' },
  { values: '7,7|7,7', 'show-values': '' },
  { values: '0,0|0,0' },
  { values: '1,2,3|4,5,6', height: 300, 'show-values': '' },
  { values: '1,2,3|4,5,6', height: 40 },
  { values: '1,9|5,3', rows: 'A remarkably long row name that will be shortened,B', labels: 'An even longer column name that has to be cut short,Y', width: 360 },
  { values: '1200000,4500000|98000,15500000', rows: 'UK,US', labels: 'Q1,Q2', compact: '', 'show-values': '', lang: 'en-US' },
  { values: '1,2|3,4', frame: 'none', background: '#101014', id: 'my matrix', stat: 'max', 'show-values': '' },
  { values: '1,2|3,4', color: 'teal,rgb(1,2,3)', 'show-values': '', theme: 'light' },
  { values: [[1, null, 3], [NaN, 5, undefined]], rows: ['α', '😀 Happy'], labels: ['x', 'y', 'z'] },
  { values: Array.from({ length: 3 }, (_, r) => Array.from({ length: 60 }, (_, c) => (r * 7 + c * 3) % 11)), labels: Array.from({ length: 60 }, (_, c) => `Week ${c + 1}`), rows: 'A,B,C', width: 520 },
  { values: Array.from({ length: 40 }, (_, r) => Array.from({ length: 4 }, (_, c) => r + c)), rows: Array.from({ length: 40 }, (_, r) => `Row ${r + 1}`), height: 260 },
  { values: '1,2|3,4', min: 10, max: 0 },
  { values: '1,2|3,4', min: 0 },
  { values: '-1,-2|-3,-4', 'show-values': '', suffix: '°C' },
  { values: '1,2|3,4', labels: ',b', rows: ',second' },
  { values: 'null,null|null' },
];

// hide-values (1.16.0): every chart again with its numbers taken out. The second case of each type, which shows
// values in most of them, plus a few that test what is left behind.
for (const [type, cases] of Object.entries(CASES)) {
  const base = cases[1] || cases[0];
  cases.push({ ...base, 'hide-values': '' }, { ...base, 'hide-values': 'false' });
}
CASES.bars.push(
  { values: '7,12,4,9', labels: 'Cats,Dogs,Fish,Birds', heading: 'Pets', 'show-values': '', stat: 'total', axis: '', 'hide-values': '' },
  { values: '40,72,55', labels: 'a,b,c', horizontal: '', 'hide-values': '' },
  { values: '4,7|3,9', series: 'A,B', horizontal: '', stacked: '', 'hide-values': '' },
);
CASES.donut.push({ values: '5,3,2', labels: 'Red,Blue,Green', heading: 'Votes', 'center-label': 'Votes', 'hide-values': '' });
CASES.pie.push({ values: '5,3,2', labels: 'Red,Blue,Green', heading: 'Votes', 'hide-values': '' });
CASES.ring.push({ values: '64', labels: 'Done', 'hide-values': '' }, { values: '64,30', labels: 'A,B', 'hide-values': '' });
CASES.treemap.push({ values: '31,22,18,9', labels: 'A,B,C,D', groups: 'X,X,Y,Y', height: 220, 'hide-values': '' });
CASES.histogram.push({ values: '1,2,2,3,3,3,4,4,5,9', mark: 'mean,median', 'hide-values': '' });
CASES.scatter.push({ x: '1,2,3,4,5', y: '2,4,5,4,6', trend: '', 'hide-values': '' });
// Years on the x axis: whole-year ticks with no separators, an axis that spans the data, and a single year.
CASES.scatter.push({ x: '1963,1988,1997,2007,2023', y: '165,128,194,158,140', 'x-years': '', trend: '', 'x-label': 'Year' },
  { x: '2019,2020,2021', y: '3,5,4', 'x-years': '' }, { x: '2020,2020', y: '1,2', 'x-years': '', labels: 'a,b' });
CASES.progress.push({ values: '3,5', labels: 'A,B', max: 10, 'hide-values': '' });
CASES.matrix.push({ values: '1,2|3,4', labels: 'a,b', rows: 'x,y', 'show-values': '', 'hide-values': '' });

// Custom themes (1.18.0): every chart in a departures-board theme, then the edges. Added after hide-values so
// they aren't doubled by it, and only ever appended, so the cases before them keep their exact output.
const BOARD = {
  base: 'dark', tile: '#0b0b0d', bezel: '#000000', fg: '#f4efe6', muted: '#9a948a', grid: '#26231f',
  up: '#7bd88f', down: '#ff6b5b', palette: ['#ffb000', '#f4efe6', '#ff6b5b', '#6fc3df'],
};
for (const [type, cases] of Object.entries(CASES)) cases.push({ ...(cases[1] || cases[0]), theme: BOARD });
CASES.line.push(
  { values: '1,3,2|2,2,4|3,1,1', series: 'A,B,C', theme: { base: 'light', grid: '#ddd', palette: ['#B45309'] } },
  { values: '1,3,2', labels: 'a,b,c', theme: JSON.stringify({ tile: '#0b0b0d', fg: '#FFF' }) },
  { values: '1,3,2', color: '#123456', background: '#abcdef', theme: BOARD },
  { values: '1,3,2', theme: {} },
);
CASES.gauge.push({ values: '50', zones: '30,70', theme: { palette: ['#ffb000'] } }, { values: '80', zones: '30,70', theme: { base: 'light', up: '#0a0', down: '#a00' } });
CASES.waterfall.push({ values: '120,30,-12,-25,0', labels: 'Start,Sales,Costs,Tax,Profit', totals: 'Start,Profit', theme: BOARD });
CASES.treemap.push({ ...holdings, theme: { base: 'light', tile: '#1a1a1a', palette: ['#ffb000', '#fff2cc', '#333'] } });
CASES.matrix.push({ values: '1,-2|3,4', labels: 'a,b', rows: 'x,y', 'show-values': '', theme: { tile: '#f4efe6', palette: ['#ffb000', '#6fc3df'] } });
CASES.heatmap.push({ values: '1,2,3,0,4,5,6,2', start: '2026-01-01', theme: { base: 'light', palette: ['#ffb000'] } });

for (const [type, cases] of Object.entries(CASES)) {
  const rows = cases.map((options) => ({
    options,
    render: render(type, { ...options, animate: false }),
    animated: render(type, { ...options, animate: true }),
    static: toSVG(type, options),
    spec: toSpec(type, options),
  }));
  writeFileSync(new URL(`${type}.json`, out), JSON.stringify(rows, null, 1) + '\n');
}

// Data snapshots (1.13.0) on their own: the awkward cases for matching JSON across languages.
const specCases = [
  ['bars', { 'show-values': '', show_values: true, values: [33, 0.5, -0, 1e-7, 0.00001, 1e21, 123456789012, 0.1 + 0.2, null, NaN, Infinity] }],
  ['line', { notes: { 2020: 'Shock', 10: 'Ten', 9: 'Nine', a: 'Letter', '01': 'Padded' }, labels: ['£', '°C', 'Zürich', 'naïve', '日本', 'emoji 🎉', 'tab\there', 'quote "x"', 'back\\slash'] }],
  ['line', { bands: [{ name: 'Good', low: [1, 2], high: [3, 4], mid: [2, 3], color: '#00ff00' }], 'band-series': '' }],
  ['donut', {}],
  ['gauge', { value: 42, empty: [], nested: { b: [], a: {} } }],
  // A custom theme is saved as given: an object stays an object, JSON text stays text (1.18.0).
  ['bars', { values: [1, 2], theme: { palette: ['#ffb000', '#f4efe6'], base: 'dark', tile: '#0b0b0d' } }],
  ['line', { values: [1, 2], theme: '{"tile":"#0b0b0d"}' }],
];
const specs = specCases.map(([type, options]) => ({ type, options, spec: toSpec(type, options) }));
writeFileSync(new URL('specs.json', out), JSON.stringify(specs, null, 1) + '\n');

// Number formatting and scales on their own, so a mismatch points straight at the cause.
const values = [0, 1, -1, 0.5, 1.005, 2.675, 0.125, 9.995, 12.345, 99.95, 100.5, 1234.5, 9999, 10000, 15500,
  99999, 123456, 999949, 999950, 1e6, 1250000, 1e9, 1.55e12, 1e15, 1e18, 12345678901234567000, 0.000001, 1e-7,
  -2.5, -1234567.891, 123456789.125, 42, 3.14159, 1 / 3, 2 / 3];
const options = [{}, { decimals: 0 }, { decimals: 2 }, { decimals: '3' }, { decimals: 9 }, { compact: '' },
  { prefix: '£', suffix: ' kWh' }, { lang: 'en-US', compact: '' }, { decimals: 'x' }];
const fmtRows = [];
for (const v of values) for (const o of options) for (const short of [false, true]) {
  fmtRows.push({ v, o, short, out: fmt(v, o, short) });
}
const ranges = [[0, 0], [0, 1], [5, 5], [-5, -5], [1, 2], [0.1, 0.35], [-10, 8], [1200, 250000], [0, 98000],
  [1e-7, 3e-7], [-0.75, -0.25], [0.12, 0.18], [3, 3.0001], [-1e6, 1e9]];
const scaleRows = ranges.map(([a, b]) => ({ min: a, max: b, out: niceScale(a, b, 4) }));
const strings = [...values, 1e21, 1.5e-7, 123e-20, 0.1 + 0.2, 1e300, -1e-300, 5e-324, 100, 1e20, 1.7976931348623157e308]
  .map((v) => [v, String(v)]);
writeFileSync(new URL('numbers.json', out), JSON.stringify({ fmt: fmtRows, scales: scaleRows, strings }, null, 1) + '\n');

console.log('Wrote fixtures for', Object.keys(CASES).join(', '), 'plus numbers.json');
