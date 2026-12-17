/** Colour sets for dark and light tiles. Each palette is the default series colour order. */
export const THEMES = {
  dark: {
    tile: '#15151d', bezel: '#000000', fg: '#f2f1f7', muted: '#8c8aa0', grid: '#2a2935',
    up: '#5EE6C8', down: '#F675A8',
    palette: ['#9FA1FF', '#F675A8', '#5EE6C8', '#FFC857', '#7CC4FF', '#FF8A5B']
  },
  light: {
    tile: '#ffffff', bezel: '#000000', fg: '#17161f', muted: '#6b6980', grid: '#e8e6ef',
    up: '#12a383', down: '#d63f7c',
    palette: ['#6E70F0', '#E2508C', '#16A884', '#D99A0E', '#2F8FE0', '#EE6431']
  }
};

/** The keys a custom theme can set, in the order error messages list them. */
export const THEME_KEYS = ['base', 'tile', 'bezel', 'fg', 'muted', 'grid', 'up', 'down', 'palette'];

// Only #rgb and #rrggbb: the colours go straight into SVG attributes, and the text-on-colour maths reads hex.
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const fail = (m) => { throw new Error('Bezel Charts: the theme' + m); };
const say = (v) => (typeof v === 'string' ? `"${v}"` : JSON.stringify(v) ?? String(v));
const hex = (k, v) => (typeof v === 'string' && HEX.test(v) ? v : fail(`'s "${k}" must be a hex colour like #0b0b0d, not ${say(v)}.`));

/** A custom theme as given: a plain object, or the same as JSON text (how it arrives from an HTML attribute). */
export function isCustomTheme(t) {
  return typeof t === 'string' ? t.trim()[0] === '{' : !!t && typeof t === 'object' && !Array.isArray(t);
}

/**
 * The colours a chart draws with. "light" and "dark" give the built-in sets; anything else that isn't a
 * custom theme gives `fallback` (the viewer's setting on auto). A custom theme starts from its base
 * ("dark" when left out) and replaces only the colours it sets. Always returns a fresh copy, so the
 * shared THEMES are never changed.
 */
export function resolveTheme(t, fallback) {
  if (!isCustomTheme(t)) return THEMES[t === 'light' || t === 'dark' ? t : fallback === 'light' ? 'light' : 'dark'];
  if (typeof t === 'string') {
    try {
      t = JSON.parse(t);
    } catch (err) {
      fail(` isn't valid JSON (${err.message}).`);
    }
    if (!isCustomTheme(t)) fail(' must be "light", "dark", "auto" or an object of colours.');
  }
  for (const k in t) if (!THEME_KEYS.includes(k)) fail(` has no "${k}" key. Choose from: ${THEME_KEYS.join(', ')}.`);
  const base = t.base === undefined ? 'dark' : t.base;
  if (base !== 'light' && base !== 'dark') fail(`'s "base" must be "light" or "dark", not ${say(base)}.`);
  const out = { ...THEMES[base] };
  for (const k of THEME_KEYS.slice(1, -1)) if (t[k] !== undefined) out[k] = hex(k, t[k]);
  const p = t.palette === undefined ? out.palette : t.palette;
  if (!Array.isArray(p) || !p.length) fail('\'s "palette" must be a list of at least one hex colour.');
  out.palette = p.map((c, i) => hex(`palette[${i}]`, c));
  return out;
}
