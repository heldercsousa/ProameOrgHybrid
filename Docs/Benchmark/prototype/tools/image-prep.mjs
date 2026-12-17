// Prepares photos for the site: orient -> crop -> resize -> compress, in that order.
//   1. orient:   applies the EXIF rotation, then drops all metadata (EXIF holds GPS and camera data).
//   2. crop:     manual box if given, otherwise automatic "attention" crop (keeps the most detailed, saturated
//                region, so people and the subject are favoured over empty floor and sky).
//   3. resize:   to the target width, never enlarging.
//   4. compress: mozjpeg (or WebP), quality 80 by default.
// Cropping happens before resizing so no pixels are wasted, and compression is last so it runs once.
//
// Use (inside tools/):
//   node image-prep.mjs <input> <output> [--ratio 4:3] [--width 1200] [--quality 80] [--format jpeg|webp]
//                                         [--crop left,top,width,height]   fractions 0-1 of the source image
//   node image-prep.mjs --manifest picks.json [--ratio ...]   JSON list of { src, out, crop?, ratio? }
//   add --keep-ratio to skip the crop (resize and compress only).
// A manual --crop always wins over the automatic crop. Reuse this module for avatars or any upload pipeline.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

/** Crops (auto or manual), resizes and compresses one image. Returns { width, height, bytes }. */
export async function prepareImage(src, out, opts = {}) {
  const { ratio = '4:3', width = 1200, quality = 80, format = 'jpeg', crop, keepRatio = false } = opts;
  const oriented = sharp(src).rotate(); // EXIF orientation, metadata is not written back
  const { width: w, height: h } = await sharp(await oriented.clone().toBuffer()).metadata();
  let pipeline = oriented.clone();

  if (crop) {
    const [l, t, cw, ch] = crop;
    pipeline = sharp(await pipeline.extract({
      left: Math.round(l * w), top: Math.round(t * h), width: Math.round(cw * w), height: Math.round(ch * h),
    }).toBuffer());
  } else if (!keepRatio) {
    const [rw, rh] = ratio.split(':').map(Number);
    const targetH = Math.round(Math.min(width, w) * rh / rw);
    const lost = 1 - Math.min(1, (w / h) / (rw / rh), (rw / rh) / (w / h));
    if (lost > 0.25) console.warn(`WARN ${path.basename(out)}: automatic crop removes about ${Math.round(lost * 100)}% of the image; check it, or pass --crop / --ratio`);
    // Materialised so the later width-only resize below does not replace this one (sharp keeps the last resize).
    pipeline = sharp(await pipeline.resize({ width: Math.min(width, w), height: targetH, fit: 'cover', position: sharp.strategy.attention }).toBuffer());
  }

  pipeline = pipeline.resize({ width, withoutEnlargement: true });
  pipeline = format === 'webp' ? pipeline.webp({ quality }) : pipeline.jpeg({ quality, mozjpeg: true });
  const info = await pipeline.toFile(out);
  return { width: info.width, height: info.height, bytes: info.size };
}

function parseArgs(argv) {
  const pos = []; const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { pos.push(a); continue; }
    const k = a.slice(2);
    if (k === 'keep-ratio') o.keepRatio = true;
    else o[k] = argv[++i];
  }
  return { pos, o };
}

const toOpts = (o) => ({
  ratio: o.ratio, width: o.width && Number(o.width), quality: o.quality && Number(o.quality), format: o.format,
  crop: o.crop && (Array.isArray(o.crop) ? o.crop : o.crop.split(',').map(Number)), keepRatio: o.keepRatio,
});
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { pos, o } = parseArgs(process.argv.slice(2));
  const jobs = o.manifest
    ? JSON.parse(await readFile(o.manifest, 'utf8')).map((j) => ({ src: j.src, out: j.out, opts: { ...clean(toOpts(o)), ...clean(toOpts(j)) } }))
    : [{ src: pos[0], out: pos[1], opts: clean(toOpts(o)) }];
  if (!jobs[0]?.src || !jobs[0]?.out) { console.error('usage: node image-prep.mjs <input> <output> [options] | --manifest file.json'); process.exit(1); }
  for (const j of jobs) {
    const r = await prepareImage(j.src, j.out, j.opts);
    console.log(`${path.basename(j.out)}  ${r.width}x${r.height}  ${(r.bytes / 1024).toFixed(0)} KB`);
  }
}
