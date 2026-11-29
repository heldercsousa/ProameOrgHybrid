// Measures the real colours of the PROAME logo (assets/Logo-PROAME-2-original.png, 2048x768, full colour).
// Method: read pixels with sharp; drop near-white and low-chroma pixels (background, anti-aliasing);
// (1) Material Color Utilities QuantizerCelebi + Score (what a theme builder would pick), and
// (2) split the remaining pixels by HCT hue/tone into lime (hue < 132), deep green (hue >= 148 or tone < 44)
//     and mid green (rest) and report each cluster's per-channel median plus tone p10/p50/p90.
// Run: node measure-logo-colours.mjs   (needs `npm ci` in Docs/Benchmark/prototype/tools)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const T = path.join(repo, 'Docs/Benchmark/prototype/tools/node_modules/');
const { QuantizerCelebi, Score, hexFromArgb, argbFromRgb, Hct } = await import(pathToFileURL(T + '@material/material-color-utilities/index.js').href);
const sharp = (await import(pathToFileURL(T + 'sharp/lib/index.js').href)).default;

const file = path.join(repo, 'Docs/Benchmark/prototype/assets/Logo-PROAME-2-original.png');
const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const all = [];
for (let i = 0; i < data.length; i += 4) if (data[i + 3] >= 250) all.push(argbFromRgb(data[i], data[i + 1], data[i + 2]));
console.log(`Logo-PROAME-2-original.png ${info.width}x${info.height}, opaque pixels ${all.length}`);

const q = QuantizerCelebi.quantize(all, 128);
const total = [...q.values()].reduce((a, b) => a + b, 0);
console.log('Score.score (filtered, desired 6):', Score.score(q, { desired: 6 }).map((a) => hexFromArgb(a).toUpperCase()).join(' '));
const top = [...q.entries()].filter(([a]) => Hct.fromInt(a).chroma >= 25).sort((a, b) => b[1] - a[1]).slice(0, 6);
for (const [a, n] of top) {
  const h = Hct.fromInt(a);
  console.log(`  cluster ${hexFromArgb(a).toUpperCase()} ${(100 * n / total).toFixed(1)}% of all pixels  H${h.hue.toFixed(0)} C${h.chroma.toFixed(0)} T${h.tone.toFixed(0)}`);
}

const g = { lime: [], mid: [], deep: [] };
for (const a of all) {
  const h = Hct.fromInt(a);
  if (h.chroma < 25 || h.tone >= 90) continue;
  (h.hue < 132 ? g.lime : (h.hue >= 148 || h.tone < 44) ? g.deep : g.mid).push(a);
}
const coloured = g.lime.length + g.mid.length + g.deep.length;
for (const [k, v] of Object.entries(g)) {
  const med = (c) => v.map(c).sort((x, y) => x - y)[v.length >> 1];
  const m = argbFromRgb(med((a) => (a >> 16) & 255), med((a) => (a >> 8) & 255), med((a) => a & 255));
  const tones = v.map((a) => Hct.fromInt(a).tone).sort((x, y) => x - y);
  const t = (p) => tones[Math.floor(v.length * p)].toFixed(0);
  console.log(`${k.padEnd(5)} ${(100 * v.length / coloured).toFixed(0)}% of coloured pixels  median ${hexFromArgb(m).toUpperCase()}  tone p10/p50/p90 ${t(0.1)}/${t(0.5)}/${t(0.9)}`);
}
