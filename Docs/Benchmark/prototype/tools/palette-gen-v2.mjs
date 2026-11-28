// Generates v2/themes.css: three logo-derived palettes (A, B, C) x light/dark, mapped onto the
// v2 token names (paper, surface, ink, ink-soft, brand, brand-ink, brand-text, ocre, ocre-ink,
// danger, danger-tint). Seeds and schemes are identical to palette-gen.mjs (v1), so the two
// prototypes stay in the same colour family. Derived v2 tokens (line, zebra, ok-tint) are NOT
// emitted: styles.css defines them as color-mix() over the palette tokens, so they follow.
//   A = original brand seed #A8CF45, SchemeTonalSpot
//   B = logo top colour #3e9528, SchemeTonalSpot (default)
//   C = same logo seed under SchemeVibrant
// Run: `npm run palette-v2` inside tools/.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import {
  argbFromHex, hexFromArgb, Hct, SchemeTonalSpot, SchemeVibrant,
} from '@material/material-color-utilities';

const here = path.dirname(fileURLToPath(import.meta.url));
const protoDir = path.resolve(here, '..');
const LOGO = path.join(protoDir, 'assets', 'Logo-PROAME-2.png');
const OUT = path.join(protoDir, 'v2', 'themes.css');
const SEED_A = '#A8CF45';
const SEED_LOGO = '#3e9528'; // pinned, see palette-gen.mjs
const MIN_CONTRAST = 4.5;

// ---- logo pixels (same extraction as v1, used for the cross-check and the header) ---------
async function logoInfo() {
  const { data, info } = await sharp(await readFile(LOGO))
    .resize({ width: 512, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    out.push((0xff << 24) | (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
  }
  return { width: info.width, height: info.height, samples: out.length };
}

// ---- WCAG 2.x contrast (independent gate) -------------------------------------------------
function luminance(argb) {
  const ch = [(argb >> 16) & 255, (argb >> 8) & 255, argb & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const logo = await logoInfo();
const seedB = argbFromHex(SEED_LOGO);
const seeds = { a: argbFromHex(SEED_A), b: seedB, c: seedB };
const schemes = { a: SchemeTonalSpot, b: SchemeTonalSpot, c: SchemeVibrant };

// ---- brand fill: the seed, lifted in tone only when dark ink on it would fail AA ----------
// Brand is a fill (dark ink on it), never text on a light surface.
function brandFill(seed, inkTone) {
  const h = Hct.fromInt(seed);
  for (let tone = Math.round(h.tone); tone <= 90; tone++) {
    const cand = tone === Math.round(h.tone) ? seed : Hct.from(h.hue, h.chroma, tone).toInt();
    const ink = Hct.from(h.hue, Math.min(h.chroma, 40), inkTone).toInt();
    if (contrast(ink, cand) >= MIN_CONTRAST) return { fill: cand, ink };
  }
  throw new Error('no brand fill passes AA');
}

// ---- scheme -> v2 token map ----------------------------------------------------------------
function tokensFor(seed, isDark, Scheme) {
  const sc = new Scheme(Hct.fromInt(seed), isDark, 0);
  const hueWarn = 70; // amber, as v1
  const t = {};
  t['paper'] = hexFromArgb(isDark ? sc.surface : sc.surfaceContainerLow);
  t['surface'] = hexFromArgb(isDark ? sc.surfaceContainer : sc.surfaceContainerLowest);
  t['ink'] = hexFromArgb(sc.onSurface);
  t['ink-soft'] = hexFromArgb(sc.onSurfaceVariant);
  const bf = brandFill(seed, 10);
  t['brand'] = hexFromArgb(bf.fill);
  t['brand-ink'] = hexFromArgb(bf.ink);
  t['brand-text'] = hexFromArgb(sc.primary);
  if (isDark) {
    t['ocre'] = hexFromArgb(Hct.from(hueWarn, 40, 30).toInt());
    t['ocre-ink'] = hexFromArgb(Hct.from(hueWarn, 30, 90).toInt());
  } else {
    t['ocre'] = hexFromArgb(Hct.from(hueWarn, 45, 90).toInt());
    t['ocre-ink'] = hexFromArgb(Hct.from(hueWarn, 40, 15).toInt());
  }
  t['danger'] = hexFromArgb(sc.error);
  t['danger-tint'] = hexFromArgb(sc.errorContainer);
  return t;
}

// ---- WCAG AA gate on every text-bearing pair (v2 names) -----------------------------------
const PAIRS = [
  ['ink', 'paper'], ['ink', 'surface'], ['ink-soft', 'paper'], ['ink-soft', 'surface'],
  ['brand-text', 'paper'], ['brand-text', 'surface'], ['brand-ink', 'brand'],
  ['ocre-ink', 'ocre'], ['danger', 'paper'], ['danger', 'surface'], ['danger', 'danger-tint'],
];

const failures = [];
const report = [];
const palettes = {};
for (const [key, seed] of Object.entries(seeds)) {
  palettes[key] = {};
  for (const mode of ['light', 'dark']) {
    const t = tokensFor(seed, mode === 'dark', schemes[key]);
    palettes[key][mode] = t;
    for (const [fg, bg] of PAIRS) {
      const r = contrast(argbFromHex(t[fg]), argbFromHex(t[bg]));
      report.push(`${key.toUpperCase()} ${mode.padEnd(5)} ${fg} / ${bg}: ${r.toFixed(2)}:1`);
      if (r < MIN_CONTRAST) failures.push(`${key}/${mode} ${fg} on ${bg} = ${r.toFixed(2)}`);
    }
  }
}

// ---- emit CSS ------------------------------------------------------------------------------
const header = `/* GENERATED by tools/palette-gen-v2.mjs — do not hand-edit.
   Source logo: assets/Logo-PROAME-2.png (${logo.width}x${logo.height}, ${logo.samples} opaque samples).
   Seeds: A ${hexFromArgb(seeds.a)} (original brand, TonalSpot) · B ${hexFromArgb(seeds.b)} (logo top colour, TonalSpot, default)
          · C ${hexFromArgb(seeds.c)} (same logo seed, SchemeVibrant).
   Method: Material Color Utilities 0.3.0 schemes mapped onto v2 token names. line / zebra / ok-tint
   are color-mix() in styles.css and follow these tokens. Selectors: [data-palette][data-theme].
   Brand fill is lifted in tone only when dark ink on the seed fails 4.5:1. */\n`;
let css = header;
for (const key of ['a', 'b', 'c']) {
  for (const mode of ['light', 'dark']) {
    const t = palettes[key][mode];
    css += `\n[data-palette="${key}"][data-theme="${mode}"] {\n`;
    for (const [name, hex] of Object.entries(t)) css += `  --${name}: ${hex};\n`;
    css += `}\n`;
  }
}
await writeFile(OUT, css);

console.log(report.join('\n'));
console.log(`\nWrote ${OUT}`);
if (failures.length) {
  console.error(`\nWCAG AA FAILURES:\n${failures.join('\n')}`);
  process.exitCode = 1;
}
