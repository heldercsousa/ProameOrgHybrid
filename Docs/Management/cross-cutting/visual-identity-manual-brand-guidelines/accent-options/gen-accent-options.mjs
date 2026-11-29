// Generates the PROAME identity pages and tokens from one source of truth (manual v1.1).
//   accent-options/index.html          accent options page (A/B/C), real light fill, dark fill and container
//   accent-options/tokens.json         every token per option and mode (input for the v3 prototype and the MudTheme)
//   Docs/Benchmark/prototype/identity/index.html   published copy of the options page (adds the board link)
//   Docs/Benchmark/prototype/identity/manual.html  brand board (provisional accent B)
// Method: Material Color Utilities 0.3.0 (Hct, TonalPalette, CorePalette, Blend.harmonize) + WCAG 2.x contrast.
// Logo colours were measured with measure-logo-colours.mjs (sharp + Quantizer/Score); see findings.md.
// Run: node gen-accent-options.mjs   (needs `npm ci` in Docs/Benchmark/prototype/tools). Exit code 1 if any pair fails.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const LIB = path.join(repo, 'Docs/Benchmark/prototype/tools/node_modules/@material/material-color-utilities/index.js');
const OUT = path.join(here, 'index.html');
const OUT_TOKENS = path.join(here, 'tokens.json');
const OUT_PAGES = path.join(repo, 'Docs/Benchmark/prototype/identity/index.html');
const OUT_BOARD = path.join(repo, 'Docs/Benchmark/prototype/identity/manual.html');
const { argbFromHex, hexFromArgb, Hct, Blend, CorePalette, TonalPalette } = await import(pathToFileURL(LIB).href);

// ---- measured logo colours (measure-logo-colours.mjs, Logo-PROAME-2-original.png) -----------
const BRAND = '#3E9528'; // mid green: decoration token and palette seed (measured median #448D2A, Score #41972A)
const BRAND_DEEP = '#035C2B'; // deep green, about 28% of the coloured logo pixels (measured median)
const LIME = '#9ABC26'; // lime, about 8% of the coloured logo pixels (measured median; Score #93B825)
const AA_TEXT = 4.5;
const AA_NONTEXT = 3;

// ---- WCAG 2.x contrast ---------------------------------------------------------------------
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
const rgb = (argb) => [(argb >> 16) & 255, (argb >> 8) & 255, argb & 255];
const cmyk = (argb) => {
  const [r, g, b] = rgb(argb).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => Math.round(v * 100));
};
// Opaque result of laying `fg` at `alpha` over `bg` (M3 state layer).
const mix = (fg, bg, alpha) => {
  const f = rgb(fg), b = rgb(bg);
  const m = f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)));
  return argbFromHex('#' + m.map((v) => v.toString(16).padStart(2, '0')).join(''));
};

// ---- palettes ------------------------------------------------------------------------------
const brandArgb = argbFromHex(BRAND);
const brandHct = Hct.fromInt(brandArgb);
const core = CorePalette.of(brandArgb);
const primaryTP = TonalPalette.fromInt(brandArgb);
const neutralTP = core.n1;
const neutralVarTP = core.n2;
const limeArgb = argbFromHex(LIME);
const limeHct = Hct.fromInt(limeArgb);
const limeTP = TonalPalette.fromHueAndChroma(limeHct.hue, limeHct.chroma);

// Semantic palettes are independent of the accent (verdict 8). Hues in HCT.
const SEMANTIC = [
  { key: 'error', label: 'Error', tp: core.error, note: 'M3 error palette (red, hue about 25)' },
  { key: 'success', label: 'Success', tp: TonalPalette.fromHueAndChroma(178, 34), note: 'Teal, hue 178: reads as success but is not the brand green (hue 141)' },
  { key: 'warning', label: 'Warning', tp: TonalPalette.fromHueAndChroma(92, 48), note: 'Gold-ochre, hue 92: 30 degrees from option C (hue 60); always paired with an icon and a word' },
  { key: 'info', label: 'Info', tp: TonalPalette.fromHueAndChroma(245, 40), note: 'Azure, hue 245: its own colour, 31 degrees from option B (hue 276) and far from A and C; always paired with an icon and a word' },
];

const OPTIONS = [
  { key: 'A', name: 'Complementary (purple)', tp: TonalPalette.fromHueAndChroma(300, 60), fillTone: 40,
    note: 'Raw hue pinned at 300 degrees (true purple, no harmonization), about 160 degrees from the brand green.' },
  { key: 'B', name: 'Split-complementary (blue-violet)', fillTone: 40,
    note: 'Raw hue 150 degrees from the brand green, then harmonized toward it (hue shift about 15 degrees). Unchanged from v1.0.' },
  { key: 'C', name: 'Warm amber', tp: TonalPalette.fromHueAndChroma(60, 75), fillTone: null,
    note: 'True amber: raw hue 60, harmonization OFF (v1.0 harmonized it to olive). Light fill is the lightest tone that still gives 3:1 on the page and 4.5:1 with dark ink.' },
];
{
  const raw = Hct.from((brandHct.hue + 150) % 360, 60, 50).toInt();
  const harm = Blend.harmonize(raw, brandArgb);
  const b = OPTIONS.find((o) => o.key === 'B');
  b.rawArgb = raw; b.harmArgb = harm; b.tp = TonalPalette.fromInt(harm);
  b.hueFromBrand = Hct.fromInt(harm).hue - brandHct.hue;
  b.shift = Math.abs(Hct.fromInt(harm).hue - Hct.fromInt(raw).hue);
}
for (const o of OPTIONS) {
  o.hue = o.tp.hue; o.chroma = o.tp.chroma;
  if (o.key !== 'B') o.hueFromBrand = o.tp.hue - brandHct.hue;
}

// ---- tokens --------------------------------------------------------------------------------
// First tone (scanning from -> to) whose ratio reaches `min` against every background in `bgs`.
const scanTone = (tp, bgs, from, to, step, min = AA_TEXT) => {
  for (let t = from; step > 0 ? t <= to : t >= to; t += step) {
    if (bgs.every((bg) => ratio(tp.tone(t), bg) >= min)) return tp.tone(t);
  }
  throw new Error(`no tone reaches ${min}:1`);
};

function lightFill(opt, surface) {
  if (opt.fillTone) return opt.tp.tone(opt.fillTone);
  for (let t = 70; t >= 35; t--) {
    const fill = opt.tp.tone(t);
    if (ratio(fill, surface) >= AA_NONTEXT && ratio(bestTextOn(fill), fill) >= AA_TEXT) return fill;
  }
  throw new Error('no amber fill tone');
}

function tokens(opt, mode) {
  const dark = mode === 'dark';
  const t = {};
  t.surface = neutralTP.tone(dark ? 6 : 98);
  t.surfaceContainer = neutralTP.tone(dark ? 12 : 94);
  t.onSurface = neutralTP.tone(dark ? 90 : 10);
  t.onSurfaceVariant = neutralVarTP.tone(dark ? 80 : 30);
  t.outline = neutralVarTP.tone(dark ? 60 : 50);
  t.lines = neutralVarTP.tone(dark ? 30 : 80); // decorative card borders and dividers
  // Primary: tone 40 with white ink in light, tone 70 with black ink in dark. One slot, so links and text buttons are AA.
  t.primary = primaryTP.tone(dark ? 70 : 40);
  t.onPrimary = dark ? BLACK : WHITE;
  t.primaryContainer = primaryTP.tone(dark ? 30 : 90);
  t.onPrimaryContainer = primaryTP.tone(dark ? 90 : 10);
  // Brand decoration (logo, illustration, large fills). Never text.
  t.brand = brandArgb;
  t.brandDeep = argbFromHex(BRAND_DEEP);
  // Lime: fill only, dark ink. Slightly desaturated in dark mode.
  t.lime = dark ? Hct.from(limeHct.hue, limeHct.chroma * 0.8, limeHct.tone).toInt() : limeArgb;
  t.onLime = limeTP.tone(10);
  // Accent
  t.accent = dark ? opt.tp.tone(80) : lightFill(opt, t.surface);
  t.onAccent = bestTextOn(t.accent);
  t.accentContainer = opt.tp.tone(dark ? 30 : 90);
  t.onAccentContainer = opt.tp.tone(dark ? 90 : 10);
  // Semantic: text/icon colour AA on the page and on cards, plus a container pair.
  for (const s of SEMANTIC) {
    t[s.key] = dark ? scanTone(s.tp, [t.surface, t.surfaceContainer], 80, 95, 1) : scanTone(s.tp, [t.surface, t.surfaceContainer], 45, 5, -1);
    t[s.key + 'Container'] = s.tp.tone(dark ? 30 : 90);
    t['on' + s.key[0].toUpperCase() + s.key.slice(1) + 'Container'] = s.tp.tone(dark ? 90 : 10);
  }
  t.onError = dark ? BLACK : WHITE; // for a solid error fill (destructive button)
  t.errorFill = core.error.tone(dark ? 80 : 40);
  t.onErrorFill = bestTextOn(t.errorFill);
  delete t.onError;
  // State layers composed on the primary fill (M3: hover 8%, focus 10%, pressed 10%).
  t.primaryHover = mix(t.onPrimary, t.primary, 0.08);
  t.primaryPressed = mix(t.onPrimary, t.primary, 0.10);
  return t;
}

// ---- contrast checks -----------------------------------------------------------------------
const PAIRS = [
  { fg: 'onPrimary', bg: 'primary', use: 'Primary button, header bar text', min: AA_TEXT },
  { fg: 'onPrimary', bg: 'primaryHover', use: 'Primary button, hover (8% layer)', min: AA_TEXT },
  { fg: 'onPrimary', bg: 'primaryPressed', use: 'Primary button, pressed (10% layer)', min: AA_TEXT },
  { fg: 'primary', bg: 'surface', use: 'Link, text button, tab label on page', min: AA_TEXT },
  { fg: 'primary', bg: 'surfaceContainer', use: 'Link on card', min: AA_TEXT },
  { fg: 'onPrimaryContainer', bg: 'primaryContainer', use: 'Tonal button, selected item', min: AA_TEXT },
  { fg: 'onSurface', bg: 'surface', use: 'Body text on page', min: AA_TEXT },
  { fg: 'onSurface', bg: 'surfaceContainer', use: 'Card title and body', min: AA_TEXT },
  { fg: 'onSurfaceVariant', bg: 'surface', use: 'Caption on page', min: AA_TEXT },
  { fg: 'onSurfaceVariant', bg: 'surfaceContainer', use: 'Caption on card', min: AA_TEXT },
  { fg: 'onAccent', bg: 'accent', use: 'Accent button text', min: AA_TEXT },
  { fg: 'onAccentContainer', bg: 'accentContainer', use: 'Chip and tag text', min: AA_TEXT },
  { fg: 'onLime', bg: 'lime', use: 'Lime badge (dark ink only)', min: AA_TEXT },
  { fg: 'error', bg: 'surface', use: 'Error text on page', min: AA_TEXT },
  { fg: 'error', bg: 'surfaceContainer', use: 'Error text on card', min: AA_TEXT },
  { fg: 'onErrorContainer', bg: 'errorContainer', use: 'Error alert text', min: AA_TEXT },
  { fg: 'onErrorFill', bg: 'errorFill', use: 'Destructive button text', min: AA_TEXT },
  { fg: 'success', bg: 'surface', use: 'Success text on page', min: AA_TEXT },
  { fg: 'success', bg: 'surfaceContainer', use: 'Success text on card', min: AA_TEXT },
  { fg: 'onSuccessContainer', bg: 'successContainer', use: 'Success alert text', min: AA_TEXT },
  { fg: 'warning', bg: 'surface', use: 'Warning text on page', min: AA_TEXT },
  { fg: 'warning', bg: 'surfaceContainer', use: 'Warning text on card', min: AA_TEXT },
  { fg: 'onWarningContainer', bg: 'warningContainer', use: 'Warning alert text', min: AA_TEXT },
  { fg: 'info', bg: 'surface', use: 'Info text on page', min: AA_TEXT },
  { fg: 'info', bg: 'surfaceContainer', use: 'Info text on card', min: AA_TEXT },
  { fg: 'onInfoContainer', bg: 'infoContainer', use: 'Info alert text', min: AA_TEXT },
  { fg: 'outline', bg: 'surface', use: 'Input border (non-text)', min: AA_NONTEXT },
  { fg: 'outline', bg: 'surfaceContainer', use: 'Input border on card (non-text)', min: AA_NONTEXT },
  { fg: 'primary', bg: 'surface', use: 'Primary fill and focus ring vs page (non-text)', min: AA_NONTEXT, key: 'nt' },
  { fg: 'accent', bg: 'surface', use: 'Accent fill vs page (non-text)', min: AA_NONTEXT },
];
for (const opt of OPTIONS) {
  opt.tokens = { light: tokens(opt, 'light'), dark: tokens(opt, 'dark') };
  opt.checks = PAIRS.map((p) => {
    const L = ratio(opt.tokens.light[p.fg], opt.tokens.light[p.bg]);
    const D = ratio(opt.tokens.dark[p.fg], opt.tokens.dark[p.bg]);
    return { ...p, light: L, dark: D, pass: L >= p.min && D >= p.min };
  });
}
const checks = OPTIONS.flatMap((o) => o.checks.map((c) => ({ option: o.key, ...c })));
const failing = checks.filter((c) => !c.pass);
const total = checks.length * 2;

// ---- console report ------------------------------------------------------------------------
console.log(`Brand ${BRAND} (hue ${brandHct.hue.toFixed(1)}), deep ${BRAND_DEEP}, lime ${LIME}`);
for (const o of OPTIONS) {
  const L = o.tokens.light, D = o.tokens.dark;
  console.log(`\nOption ${o.key} ${o.name}: hue ${o.hue.toFixed(0)}, chroma ${o.chroma.toFixed(0)}, ${o.hueFromBrand.toFixed(0)} deg from brand` +
    `${o.shift !== undefined ? `, harmonized from ${hex(o.rawArgb)} to ${hex(o.harmArgb)} (shift ${o.shift.toFixed(1)})` : ''}`);
  console.log(`  light fill ${hex(L.accent)} ink ${hex(L.onAccent)} container ${hex(L.accentContainer)} on ${hex(L.onAccentContainer)}`);
  console.log(`  dark  fill ${hex(D.accent)} ink ${hex(D.onAccent)} container ${hex(D.accentContainer)} on ${hex(D.onAccentContainer)}`);
  for (const c of o.checks) console.log(`  ${(c.fg + ' / ' + c.bg).padEnd(40)} ${c.use.padEnd(48)} L ${c.light.toFixed(2).padStart(5)}  D ${c.dark.toFixed(2).padStart(5)}  min ${c.min}  ${c.pass ? 'PASS' : 'FAIL'}`);
}
const L0 = OPTIONS[0].tokens.light, D0 = OPTIONS[0].tokens.dark;
console.log(`\nPrimary light ${hex(L0.primary)} ink ${hex(L0.onPrimary)}; dark ${hex(D0.primary)} ink ${hex(D0.onPrimary)}; container ${hex(L0.primaryContainer)} / ${hex(D0.primaryContainer)}`);
for (const s of SEMANTIC) console.log(`${s.label.padEnd(8)} light ${hex(L0[s.key])} dark ${hex(D0[s.key])}  container ${hex(L0[s.key + 'Container'])} / ${hex(D0[s.key + 'Container'])}`);
console.log(`Lime light ${hex(L0.lime)} dark ${hex(D0.lime)} ink ${hex(L0.onLime)}; brand ${hex(L0.brand)} deep ${hex(L0.brandDeep)}`);
console.log(`\nContrast: ${PAIRS.length} pairs x ${OPTIONS.length} options x 2 modes = ${total} checks. Failing: ${failing.length}`);

// ---- tokens.json ---------------------------------------------------------------------------
const tokenJson = {
  generated: new Date().toISOString().slice(0, 10),
  source: 'accent-options/gen-accent-options.mjs, Material Color Utilities 0.3.0',
  brand: { brand: BRAND, brandDeep: BRAND_DEEP, lime: LIME },
  options: Object.fromEntries(OPTIONS.map((o) => [o.key, {
    name: o.name, hue: +o.hue.toFixed(1), chroma: +o.chroma.toFixed(1),
    light: Object.fromEntries(Object.entries(o.tokens.light).map(([k, v]) => [k, hex(v)])),
    dark: Object.fromEntries(Object.entries(o.tokens.dark).map(([k, v]) => [k, hex(v)])),
  }])),
};
await writeFile(OUT_TOKENS, JSON.stringify(tokenJson, null, 2) + '\n');

// ---- HTML helpers --------------------------------------------------------------------------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
const cssVars = (t, prefix = '') => Object.entries(t).map(([k, v]) => `--${prefix}${kebab(k)}:${hex(v)}`).join(';');
const stamp = new Date().toISOString().slice(0, 10);
const swatch = (label, argb, ink = bestTextOn(argb), extra = '') => `<div class="sw" style="background:${hex(argb)};color:${hex(ink)}"><strong>${esc(label)}</strong><span>${hex(argb)}</span>${extra}</div>`;

const fontFaces = (base) => `
  @font-face { font-family: "Source Sans 3"; font-style: normal; font-weight: 200 900; font-display: swap; src: url("${base}SourceSans3-latin.woff2") format("woff2"); }
  @font-face { font-family: "Fraunces"; font-style: normal; font-weight: 600; font-display: swap; src: url("${base}Fraunces-600-latin.woff2") format("woff2"); }
  @font-face { font-family: "Source Serif 4"; font-style: normal; font-weight: 600; font-display: swap; src: url("${base}SourceSerif4-600-latin.woff2") format("woff2"); }`;

// Page chrome uses the neutral and primary light tokens (same for every option).
const chrome = (t) => `:root { ${cssVars({ surface: t.surface, surfaceContainer: t.surfaceContainer, onSurface: t.onSurface, onSurfaceVariant: t.onSurfaceVariant, lines: t.lines, outline: t.outline, primary: t.primary, onPrimary: t.onPrimary, error: t.error, success: t.success }, 'c-')} }`;

const sample = (t, mode, label) => {
  const title = mode === 'light' ? 'Light' : 'Dark';
  return `<div class="panel ${mode}" role="region" aria-label="${esc(label)} ${title} sample" style="${cssVars(t, 'p-')}">
  <p class="panel-title">${title}</p>
  <div class="sample">
    <div class="s-header"><span class="brand">PROAME</span><span>Quem somos</span><span>Projetos</span></div>
    <div class="s-card">
      <p class="card-title">Curso de informática</p>
      <p class="caption">Inscrições abertas até 15/12</p>
      <p><a href="#sample" class="s-link">Saiba mais</a></p>
      <p><span class="chip">Esportes</span> <span class="badge">Novo</span></p>
      <p><button type="button" class="btn btn-primary">Inscreva-se</button> <button type="button" class="btn btn-accent">Quero colaborar</button></p>
      <p class="msg m-error"><span aria-hidden="true">✕</span> Informe seu telefone com DDD.</p>
      <p class="msg m-success"><span aria-hidden="true">✓</span> Inscrição enviada com sucesso.</p>
      <p class="msg m-warning"><span aria-hidden="true">!</span> Vagas limitadas: restam 3.</p>
      <p class="msg m-info"><span aria-hidden="true">i</span> Confirme seus dados antes de enviar.</p>
    </div>
  </div>
</div>`;
};

const dot = (argb) => `<span class="dot" style="background:${hex(argb)}"></span>${hex(argb)}`;
const ROLE_ROWS = [
  ['Primary (fill, link, text button)', 'primary', 'One slot: light tone 40 with white ink, dark tone 70 with black ink'],
  ['On primary', 'onPrimary', 'Ink on primary fill and on the header bar'],
  ['Primary hover (8% layer)', 'primaryHover', 'Computed state fill'],
  ['Primary pressed (10% layer)', 'primaryPressed', 'Computed state fill'],
  ['Primary container', 'primaryContainer', 'Tonal buttons, selected items'],
  ['On primary container', 'onPrimaryContainer', 'Text on primary container'],
  ['Brand (decoration)', 'brand', 'Logo green, illustration, large fills. Never text'],
  ['Brand deep (decoration)', 'brandDeep', 'Logo deep green, large fills. Never text on light'],
  ['Lime (fill)', 'lime', 'Badges and highlights, dark ink only; never Text/Outlined'],
  ['On lime', 'onLime', 'Dark ink on lime'],
  ['Accent (fill)', 'accent', 'Option fill: light and dark values'],
  ['On accent', 'onAccent', 'Ink on accent fill'],
  ['Accent container', 'accentContainer', 'Chips and tags'],
  ['On accent container', 'onAccentContainer', 'Text in chips and tags'],
  ['Error', 'error', 'Text and icon'], ['Error container', 'errorContainer', 'Alert background'], ['On error container', 'onErrorContainer', 'Alert text'],
  ['Error fill', 'errorFill', 'Destructive button'], ['On error fill', 'onErrorFill', 'Ink on destructive button'],
  ['Success', 'success', 'Text and icon (teal)'], ['Success container', 'successContainer', 'Alert background'], ['On success container', 'onSuccessContainer', 'Alert text'],
  ['Warning', 'warning', 'Text and icon (gold-ochre)'], ['Warning container', 'warningContainer', 'Alert background'], ['On warning container', 'onWarningContainer', 'Alert text'],
  ['Info', 'info', 'Text and icon (azure)'], ['Info container', 'infoContainer', 'Alert background'], ['On info container', 'onInfoContainer', 'Alert text'],
  ['Surface (60%)', 'surface', 'Page background (MudBlazor Background)'],
  ['Surface container', 'surfaceContainer', 'Cards (MudBlazor Surface); 1 px lines border is mandatory'],
  ['On surface', 'onSurface', 'Body text'], ['On surface variant', 'onSurfaceVariant', 'Captions, secondary text'],
  ['Outline', 'outline', 'Input borders (3:1)'], ['Lines', 'lines', 'Card borders and dividers (decorative)'],
];
const roleTable = (opt) => `<div class="table-wrap"><table class="roles"><caption>Role tokens, light and dark (option ${opt.key})</caption><thead><tr><th scope="col">Role</th><th scope="col">Light</th><th scope="col">Dark</th><th scope="col">Use</th></tr></thead><tbody>${ROLE_ROWS
  .map(([label, k, use]) => `<tr><th scope="row">${esc(label)}</th><td>${dot(opt.tokens.light[k])}</td><td>${dot(opt.tokens.dark[k])}</td><td>${esc(use)}</td></tr>`).join('')}</tbody></table></div>`;
const contrastTable = (opt) => `<div class="table-wrap"><table class="contrast"><caption>Contrast checks, option ${opt.key} (WCAG 2.x; text ${AA_TEXT}:1, non-text ${AA_NONTEXT}:1)</caption><thead><tr><th scope="col">Pair</th><th scope="col">Use</th><th scope="col">Light</th><th scope="col">Dark</th><th scope="col">Result</th></tr></thead><tbody>${opt.checks
  .map((c) => `<tr><td>${esc(c.fg)} / ${esc(c.bg)}</td><td>${esc(c.use)}</td><td class="num">${c.light.toFixed(2)}:1</td><td class="num">${c.dark.toFixed(2)}:1</td><td class="${c.pass ? 'ok' : 'bad'}">${c.pass ? 'Pass' : 'Fail'}</td></tr>`).join('')}</tbody></table></div>`;

function optionSection(opt) {
  const L = opt.tokens.light, D = opt.tokens.dark;
  const proportion = `<div class="proportion" role="img" aria-label="Proportion: 60 percent neutral, 30 percent primary, 6 percent accent, 4 percent lime">
    <div style="flex:60;background:${hex(L.surfaceContainer)};color:${hex(L.onSurface)}">Neutral 60%</div>
    <div style="flex:30;background:${hex(L.primary)};color:${hex(L.onPrimary)}">Primary 30%</div>
    <div style="flex:6;background:${hex(L.accent)};color:${hex(L.onAccent)}">Accent</div>
    <div style="flex:4;background:${hex(L.lime)};color:${hex(L.onLime)}">Lime</div>
  </div>`;
  return `<section class="option" aria-labelledby="opt-${opt.key}">
  <h2 id="opt-${opt.key}">Option ${opt.key}: ${esc(opt.name)}</h2>
  <p>${esc(opt.note)} Palette hue ${opt.hue.toFixed(0)}°, chroma ${opt.chroma.toFixed(0)}, ${Math.abs(opt.hueFromBrand).toFixed(0)}° from the brand green.${opt.shift !== undefined ? ` Raw seed ${hex(opt.rawArgb)}, harmonized seed ${hex(opt.harmArgb)}.` : ''}</p>
  <h3>The colours that ship</h3>
  <div class="swatches">
    ${swatch('Light fill', L.accent, L.onAccent, `<span>ink ${hex(L.onAccent)}</span>`)}
    ${swatch('Light container', L.accentContainer, L.onAccentContainer, `<span>ink ${hex(L.onAccentContainer)}</span>`)}
    ${swatch('Dark fill', D.accent, D.onAccent, `<span>ink ${hex(D.onAccent)}</span>`)}
    ${swatch('Dark container', D.accentContainer, D.onAccentContainer, `<span>ink ${hex(D.onAccentContainer)}</span>`)}
  </div>
  <h3>Proportion (60-30-10, rule of thumb)</h3>
  ${proportion}
  <h3>Samples</h3>
  <div class="samples">${sample(L, 'light', 'Option ' + opt.key)}${sample(D, 'dark', 'Option ' + opt.key)}</div>
  <h3>Role tokens</h3>
  ${roleTable(opt)}
  <h3>Contrast</h3>
  <p class="meta">${opt.checks.length} pairs x 2 modes = ${opt.checks.length * 2} checks. Failing: ${opt.checks.filter((c) => !c.pass).length}.</p>
  ${contrastTable(opt)}
</section>`;
}

const SHARED_CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; font: 400 1rem/1.5 "Source Sans 3", "Segoe UI", Roboto, system-ui, sans-serif; color: var(--c-on-surface); background: var(--c-surface); }
  main { max-width: 1120px; margin: 0 auto; padding: 24px 16px 64px; }
  h1, h2 { font-family: Fraunces, Georgia, serif; font-weight: 600; line-height: 1.2; margin: 0; }
  h1 { font-size: clamp(1.75rem, 1.2rem + 2.4vw, 2.441rem); margin-bottom: 8px; }
  h2 { font-size: clamp(1.5rem, 1.1rem + 1.6vw, 1.953rem); margin: 48px 0 16px; padding-bottom: 8px; border-bottom: 1px solid var(--c-lines); }
  h3 { font-size: 1.25rem; font-weight: 600; margin: 24px 0 8px; }
  h4, .panel-title { font-size: 1.125rem; font-weight: 600; margin: 0 0 8px; }
  .card-title { font-size: 1rem; font-weight: 600; margin: 0 0 4px; }
  p { max-width: 70ch; margin: 0 0 12px; }
  a { color: var(--c-primary); }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--c-primary); outline-offset: 2px; }
  code { font-size: 0.9em; }
  .meta { color: var(--c-on-surface-variant); }
  .skip { position: absolute; left: -999px; } .skip:focus { left: 8px; top: 8px; background: var(--c-surface); padding: 8px; z-index: 5; }
  header.top { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--c-primary); color: var(--c-on-primary); }
  header.top img { height: 44px; width: auto; }
  header.top nav ul { display: flex; gap: 16px; flex-wrap: wrap; list-style: none; margin: 0; padding: 0; }
  header.top nav a { color: var(--c-on-primary); font-weight: 600; }
  header.top nav a:focus-visible { outline-color: var(--c-on-primary); }
  .status { border-left: 4px solid var(--c-primary); padding: 8px 16px; background: var(--c-surface-container); border-radius: 8px; max-width: 70ch; }
  .swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
  .sw { border-radius: 12px; padding: 12px; min-height: 96px; display: flex; flex-direction: column; justify-content: flex-end; font-size: 0.875rem; border: 1px solid var(--c-lines); }
  .sw strong { font-size: 1rem; }
  .proportion { display: flex; height: 56px; border-radius: 12px; overflow: hidden; font-size: 0.875rem; border: 1px solid var(--c-lines); }
  .proportion > div { display: flex; align-items: center; justify-content: center; padding: 4px; white-space: nowrap; overflow: hidden; }
  .samples, .modes { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 800px) { .samples, .modes { grid-template-columns: 1fr 1fr; } }
  .panel { border-radius: 16px; padding: 16px; background: var(--p-surface); color: var(--p-on-surface); border: 1px solid var(--p-lines); }
  .panel-title { color: var(--p-on-surface); }
  .sample { border-radius: 12px; overflow: hidden; background: var(--p-surface); border: 1px solid var(--p-lines); }
  .s-header { display: flex; gap: 16px; align-items: center; padding: 10px 14px; background: var(--p-primary); color: var(--p-on-primary); font-size: 0.9375rem; flex-wrap: wrap; }
  .s-header .brand { font-weight: 600; margin-right: auto; }
  .s-card { margin: 12px; padding: 12px; border-radius: 12px; background: var(--p-surface-container); color: var(--p-on-surface); border: 1px solid var(--p-lines); }
  .caption { margin: 0 0 8px; color: var(--p-on-surface-variant); font-size: 0.875rem; }
  .s-link { color: var(--p-primary); font-weight: 600; }
  .chip { display: inline-block; padding: 2px 12px; border-radius: 999px; background: var(--p-accent-container); color: var(--p-on-accent-container); font-size: 0.875rem; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; background: var(--p-lime); color: var(--p-on-lime); font-size: 0.875rem; font-weight: 600; border: 1px solid var(--p-on-lime); }
  .btn { font: 600 1rem/1.5 "Source Sans 3", sans-serif; border: 0; border-radius: 8px; padding: 8px 16px; margin: 4px 4px 4px 0; min-height: 48px; }
  .btn-primary { background: var(--p-primary); color: var(--p-on-primary); }
  .btn-accent { background: var(--p-accent); color: var(--p-on-accent); }
  .msg { margin: 0 0 6px; font-weight: 600; }
  .msg span { display: inline-block; width: 1.25em; text-align: center; }
  .m-error { color: var(--p-error); } .m-success { color: var(--p-success); } .m-warning { color: var(--p-warning); } .m-info { color: var(--p-info); }
  .table-wrap { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 0.9375rem; }
  th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid var(--c-lines); vertical-align: middle; }
  td.num { font-variant-numeric: tabular-nums; white-space: nowrap; }
  caption { text-align: left; font-weight: 600; padding: 4px 0; }
  .dot { display: inline-block; width: 14px; height: 14px; border-radius: 50%; border: 1px solid var(--c-outline); margin-right: 8px; vertical-align: middle; }
  .ok { color: var(--c-success); font-weight: 600; } .bad { color: var(--c-error); font-weight: 600; }
  footer { margin-top: 48px; padding: 0 16px 32px; color: var(--c-on-surface-variant); font-size: 0.875rem; max-width: 1120px; margin-inline: auto; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }`;

// Scrollable table wrappers must be keyboard focusable and labelled (axe: scrollable-region-focusable).
const scrollable = (html) => html.replace(/<div class="table-wrap">(\s*<table[^>]*>\s*<caption>([^<]*)<\/caption>)/g, '<div class="table-wrap" tabindex="0" role="region" aria-label="$2">$1');

const page = ({ title, lang = 'en', fontBase, logoBase, nav, body, extraCss = '' }) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" href="data:,">
<link rel="preload" href="${fontBase}SourceSans3-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${fontFaces(fontBase)}
  ${chrome(L0)}${SHARED_CSS}${extraCss}
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <img src="${logoBase}logo-light@2x.png" alt="PROAME.org">
  <nav aria-label="Identidade visual"><ul>${nav}</ul></nav>
</header>
${scrollable(body)}
</body>
</html>
`;

// ---- options page ----------------------------------------------------------------------------
const familyRows = [
  ['Brand (mid green)', L0.brand, 'Logo green. Decoration and large fills only; 3.6:1 on the page, so never text'],
  ['Brand deep', L0.brandDeep, 'Logo deep green, about 28% of the logo. Decoration, large fills'],
  ['Lime', L0.lime, 'Logo lime, measured. Fill with dark ink only'],
  ['Primary (light)', L0.primary, 'Tone 40 of the brand palette; white ink; links, buttons, tabs'],
  ['Primary (dark)', D0.primary, 'Tone 70; black ink'],
];
const optionsBody = (manualLink) => `<main id="main">
  <h1>PROAME accent options</h1>
  <p class="meta">Generated ${stamp} by <code>gen-accent-options.mjs</code> (Material Color Utilities 0.3.0), manual v1.1. Every option below shows the colours that actually ship (light fill, dark fill, container), not just a seed.</p>
  ${manualLink}
  <p class="status"><strong>No option is chosen.</strong> B was the tools' pick in v1.0 and stays provisional and unconfirmed. Helder chooses among A, B and C.</p>
  <nav aria-label="Options"><ul class="optnav">${OPTIONS.map((o) => `<li><a href="#opt-${o.key}">Option ${o.key}: ${esc(o.name)}</a></li>`).join('')}</ul></nav>

  <h2>Fixed brand colours (all options)</h2>
  <p>Re-measured from the logo with pixel sampling (sharp) and the Material Color Utilities quantizer and score. The v1.0 lime <code>#A8CF45</code> was a seed, not a measurement. Primary changed from the mid green to tone 40 because MudBlazor's single Primary slot also colours links and text buttons, and the mid green gives only ${ratio(L0.brand, L0.surface).toFixed(1)}:1 as text.</p>
  <div class="swatches">${familyRows.map(([n, a, u]) => swatch(n, a, bestTextOn(a), `<span>${esc(u)}</span>`)).join('')}</div>

  <h2>Semantic colours (independent of the accent)</h2>
  <div class="table-wrap"><table><caption>Text/icon colour, container and why</caption><thead><tr><th scope="col">Role</th><th scope="col">Light</th><th scope="col">Dark</th><th scope="col">Container (light / dark)</th><th scope="col">Note</th></tr></thead><tbody>
  ${SEMANTIC.map((s) => `<tr><th scope="row">${s.label}</th><td>${dot(L0[s.key])}</td><td>${dot(D0[s.key])}</td><td>${dot(L0[s.key + 'Container'])} ${dot(D0[s.key + 'Container'])}</td><td>${esc(s.note)}</td></tr>`).join('')}
  </tbody></table></div>
  <p>Teal was evaluated for Success: it stays 37° away from the brand green (hue 141), so a success message is not mistaken for the brand colour. The old dark-green success <code>#0E5300</code> sat next to the brand greens. Semantic colours are never the only signal: each carries an icon and a word.</p>

  <h2>Side by side</h2>
  <div class="table-wrap"><table><caption>Real fills and containers per option</caption><thead><tr><th scope="col">Option</th><th scope="col">Light fill (ink)</th><th scope="col">Light container</th><th scope="col">Dark fill (ink)</th><th scope="col">Dark container</th></tr></thead><tbody>
  ${OPTIONS.map((o) => `<tr><th scope="row">${o.key} ${esc(o.name)}</th><td>${dot(o.tokens.light.accent)} (${hex(o.tokens.light.onAccent)})</td><td>${dot(o.tokens.light.accentContainer)}</td><td>${dot(o.tokens.dark.accent)} (${hex(o.tokens.dark.onAccent)})</td><td>${dot(o.tokens.dark.accentContainer)}</td></tr>`).join('')}
  </tbody></table></div>
  ${OPTIONS.map(optionSection).join('\n')}
</main>
<footer><p>Contrast: ${total} checks (${PAIRS.length} pairs x ${OPTIONS.length} options x 2 modes). Failing: ${failing.length}. State pairs (hover 8%, pressed 10%) are included; disabled controls (38%) are exempt under WCAG 1.4.3.</p></footer>`;

const OPT_CSS = `
  .optnav { display: flex; gap: 16px; list-style: none; padding: 0; flex-wrap: wrap; }`;

const optionsPage = (fontBase, logoBase, manualLink) => page({
  title: 'PROAME accent options (visual identity v1.1)', fontBase, logoBase,
  nav: `<li><a href="index.html" aria-current="page">Accent options</a></li>${manualLink ? '<li><a href="manual.html">Brand board</a></li>' : ''}`,
  body: optionsBody(manualLink ? '<p><a href="manual.html">Brand board (manual v1.1): accent B shown, provisional</a></p>' : ''),
  extraCss: OPT_CSS,
});

await writeFile(OUT, optionsPage('../../../../Benchmark/prototype/assets/fonts/', '../../../../Benchmark/prototype/assets/logo/', false));
await writeFile(OUT_PAGES, optionsPage('../assets/fonts/', '../assets/logo/', true));

// ---- brand board (provisional accent B) --------------------------------------------------------
const B = OPTIONS.find((o) => o.key === 'B');
const BL = B.tokens.light, BD = B.tokens.dark;
const keyPairs = B.checks.filter((c) => ['onPrimary/primary', 'primary/surface', 'onSurface/surface', 'onAccent/accent', 'onAccentContainer/accentContainer', 'onLime/lime', 'error/surface', 'success/surface', 'warning/surface', 'info/surface', 'outline/surface'].includes(`${c.fg}/${c.bg}`));
const hexCol = (a) => `${hex(a)} · RGB ${rgb(a).join(', ')} · CMYK ${cmyk(a).join(', ')}`;
const boardBody = `<main id="main">
  <h1>PROAME visual identity</h1>
  <p class="meta">Brand board v1.1, ${stamp}. Same tokens as the manual (<code>Docs/Management/cross-cutting/visual-identity-manual-brand-guidelines/manual.md</code>); generated by <code>gen-accent-options.mjs</code>.</p>
  <p class="status"><strong>Accent: Option B (blue-violet), provisional and unconfirmed.</strong> Chosen by the tools in v1.0, not by the stakeholder. Helder chooses among <a href="index.html#opt-A">A</a>, <a href="index.html#opt-B">B</a> and <a href="index.html#opt-C">C</a>.</p>

  <h2>Logo</h2>
  <div class="logos">
    <figure class="logo-card light" style="margin:0"><img src="../assets/logo/logo-full@2x.png" alt="PROAME.org, logo completo em cores, sobre fundo claro"><figcaption class="meta">Full colour, on light surfaces only. Clear space: x = height of the capital P.</figcaption></figure>
    <figure class="logo-card green" style="margin:0"><img src="../assets/logo/logo-light@2x.png" alt="PROAME.org, logo em versão branca, sobre fundo verde"><figcaption>Reversed (white) on the primary green and on dark surfaces. Never the full-colour logo on green.</figcaption></figure>
  </div>
  <p class="meta">Symbol alone for icons: 24 px minimum, 32 px preferred (provisional; check on a real phone).</p>

  <h2>Colour roles</h2>
  <div class="swatches">
    ${swatch('Primary (light)', BL.primary, BL.onPrimary, `<span>${hexCol(BL.primary)}</span><span>white ink</span>`)}
    ${swatch('Primary (dark)', BD.primary, BD.onPrimary, `<span>${hex(BD.primary)}</span><span>black ink</span>`)}
    ${swatch('Brand (decoration)', BL.brand, BLACK, `<span>${hexCol(BL.brand)}</span>`)}
    ${swatch('Brand deep (decoration)', BL.brandDeep, WHITE, `<span>${hexCol(BL.brandDeep)}</span>`)}
    ${swatch('Lime (fill only)', BL.lime, BL.onLime, `<span>${hexCol(BL.lime)}</span><span>dark ink only</span>`)}
    ${swatch('Accent B (light fill)', BL.accent, BL.onAccent, `<span>${hexCol(BL.accent)}</span>`)}
    ${swatch('Accent B (dark fill)', BD.accent, BD.onAccent, `<span>${hex(BD.accent)}</span>`)}
    ${swatch('Surface', BL.surface, BL.onSurface, `<span>${hexCol(BL.surface)}</span>`)}
    ${swatch('Surface container', BL.surfaceContainer, BL.onSurface, `<span>${hexCol(BL.surfaceContainer)}</span>`)}
  </div>
  <p class="meta">The brand green (${hex(BL.brand)}) stays in the logo and in large decorative fills. As text it gives ${ratio(BL.brand, BL.surface).toFixed(1)}:1, so Primary uses tone 40 (${hex(BL.primary)}, ${ratio(BL.primary, BL.surface).toFixed(1)}:1). Never use <code>Color.Secondary</code> (lime) in Text or Outlined variants.</p>
  <h3>Semantic</h3>
  <div class="swatches">${SEMANTIC.map((s) => swatch(s.label + ' (light)', BL[s.key], bestTextOn(BL[s.key]), `<span>${hex(BL[s.key])} · container ${hex(BL[s.key + 'Container'])}</span>`)).join('')}</div>
  <h3>Proportions (60-30-10, rule of thumb)</h3>
  <div class="proportion" role="img" aria-label="Proporção aproximada: 60 por cento neutros, 30 por cento verde primário, 6 por cento acento e 4 por cento lima">
    <div style="flex:60;background:${hex(BL.surfaceContainer)};color:${hex(BL.onSurface)}">Neutrals 60%</div>
    <div style="flex:30;background:${hex(BL.primary)};color:${hex(BL.onPrimary)}">Primary 30%</div>
    <div style="flex:6;background:${hex(BL.accent)};color:${hex(BL.onAccent)}">Accent</div>
    <div style="flex:4;background:${hex(BL.lime)};color:${hex(BL.onLime)}">Lime</div>
  </div>
  <p class="meta">A rule of thumb, not a rule: measure it on the real screens (open item). Accent alone stays near 5% per screen.</p>

  <h2>Light and dark samples</h2>
  <div class="modes">${sample(BL, 'light', 'Accent B')}${sample(BD, 'dark', 'Accent B')}</div>
  <p class="meta">Buttons are non-interactive samples. Keyboard focus is a 2 px outline in the primary colour with a 2 px offset.</p>

  <h2>Contrast (key pairs, accent B)</h2>
  <p class="meta">Full table for every pair and option: <a href="index.html">accent options</a>. ${total} checks, ${failing.length} failing.</p>
  <div class="table-wrap"><table>
    <caption>WCAG 2.x. Text needs 4.5:1, non-text UI needs 3:1.</caption>
    <thead><tr><th scope="col">Pair</th><th scope="col">Light</th><th scope="col">Dark</th><th scope="col">Result</th></tr></thead>
    <tbody>${keyPairs.map((c) => `<tr><td>${esc(c.use)}</td><td class="num">${c.light.toFixed(2)}:1</td><td class="num">${c.dark.toFixed(2)}:1</td><td>${c.pass ? (c.min === AA_NONTEXT ? '3:1 pass' : 'AA') : 'Fail'}</td></tr>`).join('')}</tbody>
  </table></div>

  <h2>Typography</h2>
  <p>Body and UI: Source Sans 3 (SIL OFL 1.1), self-hosted, 16 px base. Headings: <strong>two candidates for Helder</strong>, shown below. Both are self-hosted from <code>assets/fonts/</code>; no request goes to Google.</p>
  <div class="type-compare">
    <div class="spec"><p class="k">Fraunces 600 (current)</p><p class="spec-h f1" style="font-size:2.441rem">Projetos que transformam</p><p class="spec-h f1" style="font-size:1.563rem">Cursos, esportes e dança</p></div>
    <div class="spec"><p class="k">Source Serif 4 600 (alternative)</p><p class="spec-h f2" style="font-size:2.441rem">Projetos que transformam</p><p class="spec-h f2" style="font-size:1.563rem">Cursos, esportes e dança</p></div>
  </div>
  <p class="spec-glyphs">Glifos pt-BR: ã ç õ é ê í ó ú · Ã Ç Õ É Ê Í Ó Ú · Gama, Distrito Federal</p>
  <div class="table-wrap"><table>
    <caption>Type scale: ratio 1.25 on desktop; phones use CSS clamp() on H1 to H3 (MudBlazor has no breakpoints in Typography)</caption>
    <thead><tr><th scope="col">MudBlazor style</th><th scope="col">Desktop</th><th scope="col">Weight, font</th></tr></thead>
    <tbody>
      <tr><td>H1</td><td class="num">2.441rem (39 px), clamp(1.75rem, 1.2rem + 2.4vw, 2.441rem)</td><td>600, heading font</td></tr>
      <tr><td>H2</td><td class="num">1.953rem (31 px), clamp(1.5rem, 1.1rem + 1.6vw, 1.953rem)</td><td>600, heading font</td></tr>
      <tr><td>H3</td><td class="num">1.563rem (25 px), clamp(1.25rem, 1rem + 1.2vw, 1.563rem)</td><td>600, heading font</td></tr>
      <tr><td>H4</td><td class="num">1.25rem (20 px)</td><td>600, Source Sans 3</td></tr>
      <tr><td>H5, Subtitle1</td><td class="num">1.125rem (18 px)</td><td>600, Source Sans 3</td></tr>
      <tr><td>H6, Subtitle2</td><td class="num">1rem (16 px)</td><td>600, Source Sans 3</td></tr>
      <tr><td>Body1, Button, Input</td><td class="num">1rem (16 px), line 1.5; consider 1.0625rem on phones</td><td>400 (Button 600), no uppercase</td></tr>
      <tr><td>Body2, Caption, Overline</td><td class="num">0.875rem (14 px), line 1.43</td><td>400 (Overline 600), no uppercase</td></tr>
    </tbody>
  </table></div>

  <h2>Foundations: states, elevation, shape, motion</h2>
  <div class="table-wrap"><table>
    <caption>Tokens beyond colour (M3-based)</caption>
    <thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Rule</th></tr></thead>
    <tbody>
      <tr><th scope="row">State layers</th><td>hover 8%, focus 10%, pressed 10%, disabled 38%</td><td>Layer in the ink colour over the fill; hover and pressed pairs are contrast-checked. Disabled is exempt.</td></tr>
      <tr><th scope="row">Focus ring</th><td>2 px, primary, 2 px offset</td><td>${ratio(BL.primary, BL.surface).toFixed(1)}:1 on the page (non-text, 3:1)</td></tr>
      <tr><th scope="row">Elevation</th><td>0 / 1 / 3 / 6 dp</td><td>Tonal surfaces plus the mandatory 1 px lines border; shadows only on dialogs and menus (the page sets Background and Surface close together, so a shadow alone would not separate cards).</td></tr>
      <tr><th scope="row">Shape</th><td>4 / 8 / 12 / 16 px, pill 999</td><td>Inputs and buttons 8, cards 12 to 16, chips and badges 4 or pill. MudTheme <code>DefaultBorderRadius</code> = 8.</td></tr>
      <tr><th scope="row">Spacing</th><td>4 px grid</td><td>Touch targets 48 px.</td></tr>
      <tr><th scope="row">Motion</th><td>150 ms standard, 250 ms emphasised</td><td>Ease-out. Everything respects <code>prefers-reduced-motion</code>.</td></tr>
    </tbody>
  </table></div>

  <h2>Sample copy (pt-BR)</h2>
  <ul class="copy-list">
    <li><span class="k">Primary CTA</span><span>Inscreva-se</span></li>
    <li><span class="k">Secondary CTA</span><span>Quero colaborar</span></li>
    <li><span class="k">Form error</span><span>Não conseguimos enviar sua inscrição. Confira os campos marcados com ✕ e tente de novo.</span></li>
    <li><span class="k">Plain language</span><span>Edital: documento oficial com as regras de um projeto ou seleção. Explique a palavra na primeira vez que aparecer.</span></li>
    <li><span class="k">Empty state</span><span>Nenhuma inscrição ainda. Quando alguém se inscrever, a inscrição aparece aqui.</span></li>
    <li><span class="k">Consent</span><span>Usamos seus dados só para organizar a inscrição. Você pode pedir a remoção a qualquer momento.</span></li>
  </ul>

  <h2>Imagery and LGPD</h2>
  <p>Photos of beneficiaries need separate written image-use consent (termo de uso de imagem). Minors need a guardian's consent; consent can be withdrawn at any time. Strip EXIF and GPS data before upload. Images stay at or below 150 KB. Never show documents or CadÚnico data. Every image has pt-BR alt text that describes the scene.</p>

  <h2>MudTheme</h2>
  <p>Light: Primary <code>${hex(BL.primary)}</code>, Secondary <code>${hex(BL.lime)}</code>, Tertiary <code>${hex(BL.accent)}</code>, Background <code>${hex(BL.surface)}</code>, Surface <code>${hex(BL.surfaceContainer)}</code>. Dark: Primary <code>${hex(BD.primary)}</code>, Tertiary <code>${hex(BD.accent)}</code>, Background <code>${hex(BD.surface)}</code>, Surface <code>${hex(BD.surfaceContainer)}</code>. Full PaletteLight, PaletteDark and Typography code: manual section 8.</p>
</main>
<footer><p>PROAME visual identity, brand board v1.1. Accent provisional (Option B). Values are generated; print values need a proof with the printer's profile.</p></footer>`;

const BOARD_CSS = `
  .logos { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 760px) { .logos { grid-template-columns: 1fr 1fr; } }
  .logo-card { border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
  .logo-card.light { background: var(--c-surface-container); border: 1px solid var(--c-lines); }
  .logo-card.green { background: var(--c-primary); color: var(--c-on-primary); }
  .logo-card img { height: 72px; width: auto; }
  .type-compare { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 800px) { .type-compare { grid-template-columns: 1fr 1fr; } }
  .spec { border: 1px solid var(--c-lines); border-radius: 12px; padding: 16px; background: var(--c-surface-container); }
  .spec .k { margin: 0 0 8px; color: var(--c-on-surface-variant); font-size: 0.875rem; }
  .spec-h { font-weight: 600; line-height: 1.2; margin: 0 0 8px; max-width: none; }
  .f1 { font-family: Fraunces, Georgia, serif; } .f2 { font-family: "Source Serif 4", Georgia, serif; }
  .spec-glyphs { font-size: 1.25rem; }
  .copy-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .copy-list li { display: grid; grid-template-columns: 180px 1fr; gap: 16px; border-bottom: 1px solid var(--c-lines); padding-bottom: 8px; }
  @media (max-width: 600px) { .copy-list li { grid-template-columns: 1fr; } }
  .copy-list .k { color: var(--c-on-surface-variant); }`;

await writeFile(OUT_BOARD, page({
  title: 'PROAME visual identity: brand board v1.1 (provisional accent B)', fontBase: '../assets/fonts/', logoBase: '../assets/logo/',
  nav: '<li><a href="index.html">Accent options</a></li><li><a href="manual.html" aria-current="page">Brand board</a></li>',
  body: boardBody, extraCss: BOARD_CSS,
}));

console.log(`Wrote ${OUT}\nWrote ${OUT_TOKENS}\nWrote ${OUT_PAGES}\nWrote ${OUT_BOARD}`);
process.exit(failing.length ? 1 : 0);
