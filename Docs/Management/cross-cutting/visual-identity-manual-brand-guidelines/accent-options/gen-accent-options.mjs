// Generates accent-options/index.html: three accent candidates for the PROAME visual identity
// (complementary, split-complementary, warm amber) on the fixed brand pair Primary #3e9528 /
// Secondary #A8CF45. Writes the page here and a copy to Docs/Benchmark/prototype/identity/ (GitHub Pages /identity/).
// Method: Material Color Utilities (Hct, Blend.harmonize, TonalPalette, CorePalette), WCAG 2.x contrast.
// Run: node gen-accent-options.mjs   (needs `npm ci` in Docs/Benchmark/prototype/tools)
import { writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const LIB = path.join(repo, 'Docs/Benchmark/prototype/tools/node_modules/@material/material-color-utilities/index.js');
const OUT = path.join(here, 'index.html');
const OUT_PAGES = path.join(repo, 'Docs/Benchmark/prototype/identity/index.html');
const { argbFromHex, hexFromArgb, Hct, Blend, CorePalette, TonalPalette } = await import(pathToFileURL(LIB).href);

const PRIMARY = '#3e9528';
const SECONDARY = '#A8CF45';
const AA_TEXT = 4.5;
const AA_NONTEXT = 3;
const RAW_CHROMA = 60;
const RAW_TONE = 50;

// ---- WCAG 2.x contrast ---------------------------------------------------------------
const lum = (argb) => {
  const c = [(argb >> 16) & 255, (argb >> 8) & 255, argb & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hex = (argb) => hexFromArgb(argb).toUpperCase();
const BLACK = argbFromHex('#000000');
const WHITE = argbFromHex('#FFFFFF');
const bestTextOn = (bg) => (ratio(WHITE, bg) >= ratio(BLACK, bg) ? WHITE : BLACK);

// ---- sources -------------------------------------------------------------------------
const primaryArgb = argbFromHex(PRIMARY);
const secondaryArgb = argbFromHex(SECONDARY);
const primaryHct = Hct.fromInt(primaryArgb);
const core = CorePalette.of(primaryArgb);
const primaryTP = TonalPalette.fromInt(primaryArgb);
const secondaryTP = TonalPalette.fromInt(secondaryArgb);
const neutralTP = core.n1;
const neutralVarTP = core.n2;
const errorTP = core.error;

const OPTIONS = [
  { key: 'A', name: 'Complementary', hueTarget: (primaryHct.hue + 180) % 360, note: 'Hue opposite the brand green (purple / magenta family).' },
  { key: 'B', name: 'Split-complementary', hueTarget: (primaryHct.hue + 150) % 360, note: 'Hue 150 degrees from the brand green (violet family); the other split (210 degrees) is the magenta side.' },
  { key: 'C', name: 'Warm amber', hueTarget: 75, note: 'Warm amber hue, independent of the brand green; reads as sunlight and warmth.' },
].map((o) => {
  const rawArgb = Hct.from(o.hueTarget, RAW_CHROMA, RAW_TONE).toInt();
  const harmArgb = Blend.harmonize(rawArgb, primaryArgb);
  const rawHue = Hct.fromInt(rawArgb).hue;
  const harmHue = Hct.fromInt(harmArgb).hue;
  const shift = Math.abs(harmHue - rawHue);
  return { ...o, rawArgb, harmArgb, rawHue, harmHue, shift, showRaw: shift >= 5 };
});

// ---- role tokens ---------------------------------------------------------------------
// First tone (scanning from `from` toward `to`) whose ratio against `bg` reaches AA_TEXT.
const firstAccessibleTone = (tp, bg, from, to, step) => {
  for (let t = from; step > 0 ? t <= to : t >= to; t += step) {
    if (ratio(tp.tone(t), bg) >= AA_TEXT) return tp.tone(t);
  }
  return tp.tone(to);
};

function tokens(opt, mode) {
  const dark = mode === 'dark';
  const accentTP = TonalPalette.fromInt(opt.harmArgb);
  const t = {};
  if (!dark) {
    t.surface = neutralTP.tone(98);
    t.surfaceContainer = neutralTP.tone(94);
    t.onSurface = neutralTP.tone(10);
    t.onSurfaceVariant = neutralVarTP.tone(30);
    t.outline = neutralVarTP.tone(50);
    t.primary = primaryArgb;
    t.primaryText = firstAccessibleTone(primaryTP, t.surface, 40, 5, -1);
    t.onPrimary = bestTextOn(t.primary);
    t.accent = accentTP.tone(40);
    t.onAccent = bestTextOn(t.accent);
    t.accentContainer = accentTP.tone(90);
    t.onAccentContainer = accentTP.tone(10);
    t.error = errorTP.tone(40);
    t.onError = bestTextOn(t.error);
  } else {
    t.surface = neutralTP.tone(6);
    t.surfaceContainer = neutralTP.tone(12);
    t.onSurface = neutralTP.tone(90);
    t.onSurfaceVariant = neutralVarTP.tone(80);
    t.outline = neutralVarTP.tone(60);
    t.primary = primaryTP.tone(70);
    t.primaryText = firstAccessibleTone(primaryTP, t.surface, 70, 95, 1);
    t.onPrimary = bestTextOn(t.primary);
    t.accent = accentTP.tone(80);
    t.onAccent = bestTextOn(t.accent);
    t.accentContainer = accentTP.tone(30);
    t.onAccentContainer = accentTP.tone(90);
    t.error = errorTP.tone(80);
    t.onError = bestTextOn(t.error);
  }
  // Secondary is the brand fill (#A8CF45) in both modes; ink is dark only.
  t.secondary = secondaryArgb;
  t.onSecondary = secondaryTP.tone(10);
  return t;
}

// ---- contrast checks -----------------------------------------------------------------
const PAIRS = [
  { fg: 'onPrimary', bg: 'primary', use: 'Primary button and header bar text', min: AA_TEXT },
  { fg: 'primaryText', bg: 'surface', use: 'Link text on page', min: AA_TEXT },
  { fg: 'onSurface', bg: 'surface', use: 'Body text on page', min: AA_TEXT },
  { fg: 'onSurface', bg: 'surfaceContainer', use: 'Card title and body', min: AA_TEXT },
  { fg: 'onSurfaceVariant', bg: 'surfaceContainer', use: 'Caption text on card', min: AA_TEXT },
  { fg: 'onAccent', bg: 'accent', use: 'Accent button text', min: AA_TEXT },
  { fg: 'onAccentContainer', bg: 'accentContainer', use: 'Chip text', min: AA_TEXT },
  { fg: 'onSecondary', bg: 'secondary', use: 'Secondary fill badge (dark ink only)', min: AA_TEXT },
  { fg: 'onError', bg: 'error', use: 'Error fill text', min: AA_TEXT },
  { fg: 'outline', bg: 'surface', use: 'Input border (non-text)', min: AA_NONTEXT },
];
const checks = [];
for (const opt of OPTIONS) {
  const modes = { light: tokens(opt, 'light'), dark: tokens(opt, 'dark') };
  opt.tokens = modes;
  opt.checks = PAIRS.map((p) => {
    const r = { light: ratio(modes.light[p.fg], modes.light[p.bg]), dark: ratio(modes.dark[p.fg], modes.dark[p.bg]) };
    return { ...p, ...r, pass: r.light >= p.min && r.dark >= p.min };
  });
  checks.push(...opt.checks.map((c) => ({ option: opt.key, ...c })));
}
const failing = checks.filter((c) => !c.pass);
for (const c of checks) {
  console.log(`${c.option} ${c.use.padEnd(40)} light ${c.light.toFixed(2)} dark ${c.dark.toFixed(2)} ${c.pass ? 'PASS' : 'FAIL'}`);
}
console.log(`Failing pairs: ${failing.length}`);

// ---- HTML ----------------------------------------------------------------------------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cssVars = (t) => Object.entries(t).map(([k, v]) => `--${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}:${hex(v)}`).join(';');
const swatch = (label, argb) => `<div class="sw" style="background:${hex(argb)};color:${hex(bestTextOn(argb))}"><strong>${esc(label)}</strong><span>${hex(argb)}</span></div>`;

function sample(t, mode) {
  const title = mode === 'light' ? 'Light' : 'Dark';
  return `<div class="panel ${mode}" role="region" aria-label="${title} sample" style="${cssVars(t)}">
  <h3>${title}</h3>
  <div class="sample">
    <div class="s-header"><span class="brand">PROAME</span><span>Quem somos</span><span>Projetos</span></div>
    <div class="s-card">
      <h4>Curso de informática</h4>
      <p class="caption">Inscrições abertas até 15/12</p>
      <p><a href="#sample" class="s-link">Saiba mais</a></p>
      <p><span class="chip">Esportes</span> <span class="badge">Novo</span></p>
      <p><button type="button" class="btn btn-primary">Inscreva-se</button> <button type="button" class="btn btn-accent">Quero colaborar</button></p>
    </div>
  </div>
</div>`;
}

function roleTable(opt) {
  const rows = [
    ['Primary (fill)', 'primary', 'Brand fill; light = #3e9528'],
    ['On primary', 'onPrimary', 'Ink on primary fill'],
    ['Primary text (AA)', 'primaryText', 'Link and text on page surface'],
    ['Secondary (fill)', 'secondary', 'Brand #A8CF45, fill only'],
    ['On secondary', 'onSecondary', 'Dark ink only'],
    ['Accent', 'accent', 'Custom accent (tokens from harmonized hex)'],
    ['On accent', 'onAccent', 'Ink on accent fill'],
    ['Accent container', 'accentContainer', 'Chips and tags'],
    ['On accent container', 'onAccentContainer', 'Text in chips and tags'],
    ['Error', 'error', 'Semantic'],
    ['On error', 'onError', 'Ink on error fill'],
    ['Surface (60%)', 'surface', 'Neutral page background'],
    ['Surface container', 'surfaceContainer', 'Cards'],
    ['On surface', 'onSurface', 'Body text'],
    ['On surface variant', 'onSurfaceVariant', 'Captions, secondary text'],
    ['Outline', 'outline', 'Borders and input outlines'],
  ];
  const dot = (argb) => `<span class="dot" style="background:${hex(argb)}"></span>${hex(argb)}`;
  return `<table class="roles"><caption>Role tokens, light and dark</caption><thead><tr><th scope="col">Role</th><th scope="col">Light</th><th scope="col">Dark</th><th scope="col">Use</th></tr></thead><tbody>${rows
    .map(([label, k, use]) => `<tr><th scope="row">${esc(label)}</th><td>${dot(opt.tokens.light[k])}</td><td>${dot(opt.tokens.dark[k])}</td><td>${esc(use)}</td></tr>`)
    .join('')}</tbody></table>`;
}

function contrastTable(opt) {
  return `<table class="contrast"><caption>Contrast checks (WCAG 2.x; text ${AA_TEXT}:1, non-text ${AA_NONTEXT}:1)</caption><thead><tr><th scope="col">Pair</th><th scope="col">Use</th><th scope="col">Light</th><th scope="col">Dark</th><th scope="col">Result</th></tr></thead><tbody>${opt.checks
    .map((c) => `<tr><td>${esc(c.fg)} / ${esc(c.bg)}</td><td>${esc(c.use)}</td><td>${c.light.toFixed(2)}:1</td><td>${c.dark.toFixed(2)}:1</td><td class="${c.pass ? 'ok' : 'bad'}">${c.pass ? 'Pass' : 'Fail'}</td></tr>`)
    .join('')}</tbody></table>`;
}

function optionSection(opt) {
  const L = opt.tokens.light;
  const proportion = `<div class="proportion" role="img" aria-label="Proportion: 60 percent neutral surface, 30 percent primary, 10 percent accent">
    <div style="flex:60;background:${hex(L.surface)};color:${hex(L.onSurface)}">60% neutral</div>
    <div style="flex:30;background:${hex(L.primary)};color:${hex(L.onPrimary)}">30% primary</div>
    <div style="flex:10;background:${hex(L.accent)};color:${hex(L.onAccent)}">10% accent</div>
  </div>`;
  const accentSwatches = opt.showRaw
    ? `${swatch('Accent (raw)', opt.rawArgb)}${swatch('Accent (harmonized)', opt.harmArgb)}`
    : swatch('Accent (harmonized)', opt.harmArgb);
  return `<section class="option" aria-labelledby="opt-${opt.key}">
  <h2 id="opt-${opt.key}">Option ${opt.key}: ${esc(opt.name)}</h2>
  <p>${esc(opt.note)} Raw hue ${opt.rawHue.toFixed(0)}°, harmonized hue ${opt.harmHue.toFixed(0)}° (shift ${opt.shift.toFixed(1)}°${opt.showRaw ? ', both shown' : ', too small to show separately'}).</p>
  <h3>Swatches</h3>
  <div class="swatches">${swatch('Primary', primaryArgb)}${swatch('Secondary', secondaryArgb)}${accentSwatches}${swatch('Neutral 98', neutralTP.tone(98))}${swatch('Neutral 10', neutralTP.tone(10))}</div>
  <h3>Proportion (60-30-10)</h3>
  ${proportion}
  <h3>Samples</h3>
  <div class="samples">${sample(L, 'light')}${sample(opt.tokens.dark, 'dark')}</div>
  <h3>Role tokens</h3>
  ${roleTable(opt)}
  <h3>Contrast</h3>
  ${contrastTable(opt)}
</section>`;
}

const stamp = new Date().toISOString().slice(0, 10);
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PROAME accent options (visual identity)</title>
<link rel="icon" href="data:,">
<style>
  body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1b1b1b; background: #fafafa; }
  main { max-width: 1100px; margin: 0 auto; padding: 24px; }
  h1 { font-size: 1.8rem; margin: 0 0 4px; }
  h2 { font-size: 1.4rem; border-bottom: 2px solid #3e9528; padding-bottom: 4px; margin-top: 48px; }
  h3 { font-size: 1.05rem; margin: 24px 0 8px; }
  nav ul { display: flex; gap: 16px; list-style: none; padding: 0; flex-wrap: wrap; }
  a { color: #1b5e10; }
  .meta { color: #4a4a4a; }
  .swatches { display: flex; flex-wrap: wrap; gap: 8px; }
  .sw { width: 150px; min-height: 72px; border-radius: 8px; padding: 8px; display: flex; flex-direction: column; justify-content: flex-end; font-size: 0.85rem; }
  .proportion { display: flex; height: 56px; border-radius: 8px; overflow: hidden; font-size: 0.85rem; }
  .proportion > div { display: flex; align-items: center; justify-content: center; padding: 4px; }
  .samples { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 760px) { .samples { grid-template-columns: 1fr 1fr; } }
  .panel { border-radius: 12px; padding: 12px; background: var(--surface); color: var(--on-surface); border: 1px solid var(--outline); }
  .panel h3 { margin: 0 0 8px; color: var(--on-surface); }
  .sample { border-radius: 8px; overflow: hidden; background: var(--surface); }
  .s-header { display: flex; gap: 16px; align-items: center; padding: 10px 14px; background: var(--primary); color: var(--on-primary); font-size: 0.9rem; }
  .s-header .brand { font-weight: 700; margin-right: auto; }
  .s-card { margin: 12px; padding: 12px; border-radius: 12px; background: var(--surface-container); color: var(--on-surface); }
  .s-card h4 { margin: 0 0 4px; font-size: 1.05rem; color: var(--on-surface); }
  .caption { margin: 0 0 8px; color: var(--on-surface-variant); font-size: 0.9rem; }
  .s-link { color: var(--primary-text); font-weight: 600; }
  .chip { display: inline-block; padding: 2px 10px; border-radius: 999px; background: var(--accent-container); color: var(--on-accent-container); font-size: 0.85rem; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; background: var(--secondary); color: var(--on-secondary); font-size: 0.85rem; }
  .btn { font: inherit; font-weight: 600; border: 0; border-radius: 999px; padding: 8px 16px; margin: 4px 0; }
  .btn-primary { background: var(--primary); color: var(--on-primary); }
  .btn-accent { background: var(--accent); color: var(--on-accent); }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 0.9rem; background: #fff; color: #1b1b1b; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #d0d0d0; vertical-align: middle; }
  caption { text-align: left; font-weight: 600; padding: 4px 0; }
  .dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 1px solid #777; margin-right: 6px; vertical-align: middle; }
  .ok { color: #1b5e10; font-weight: 600; }
  .bad { color: #9b1c1c; font-weight: 600; }
  footer { margin-top: 48px; color: #4a4a4a; font-size: 0.85rem; }
</style>
</head>
<body>
<main>
  <h1>PROAME accent options</h1>
  <p class="meta">Generated ${stamp} by <code>gen-accent-options.mjs</code> (Material Color Utilities 0.3.0). Brand pair fixed: Primary <code>${PRIMARY}</code> (fill), Secondary <code>${SECONDARY}</code> (fill with dark ink only). Choose one accent.</p>
  <nav aria-label="Options"><ul>${OPTIONS.map((o) => `<li><a href="#opt-${o.key}">Option ${o.key}: ${esc(o.name)}</a></li>`).join('')}</ul></nav>
  ${OPTIONS.map(optionSection).join('\n')}
  <footer><p>Checks: ${checks.length} contrast pairs across ${OPTIONS.length} options, light and dark. Failing pairs: ${failing.length}.</p></footer>
</main>
</body>
</html>
`;

await writeFile(OUT, html);
await copyFile(OUT, OUT_PAGES);
console.log(`Wrote ${OUT}`);
console.log(`Copied to ${OUT_PAGES}`);
for (const o of OPTIONS) console.log(`${o.key} ${o.name}: raw ${hex(o.rawArgb)} harmonized ${hex(o.harmArgb)} shift ${o.shift.toFixed(1)}`);
console.log(`Primary light: fill ${hex(primaryArgb)} onPrimary ${hex(OPTIONS[0].tokens.light.onPrimary)} primaryText ${hex(OPTIONS[0].tokens.light.primaryText)}`);
