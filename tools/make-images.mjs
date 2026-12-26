// Turns portrait.png and rider.png into the two aligned hero layers. Runs locally; nothing is uploaded.
// Setup:  npm i @imgly/background-removal-node@1 sharp@0.32
// Run:    node tools/make-images.mjs [sourceDir] [outputDir] [cacheDir]     (from the project root)
import { removeBackground } from '@imgly/background-removal-node';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const [SRC = '.', OUT = 'assets', CACHE = '.cutouts'] = process.argv.slice(2).map(p => path.resolve(p));
// Canvas in source pixels (sources are 941x1672). It holds the whole portrait, wide enough for the
// enlarged rider too; only the empty space above the head is left out.
const W = 1054, H = 1552;
const OUT_W = 1391, OUT_H = 2048;

// scale / dx / dy place each source on the canvas. The rider is fitted over the portrait's head and shoulders.
const layers = [
  { src: 'portrait.png', out: 'front.webp', scale: 1, dx: 34, dy: -120 },
  { src: 'rider.png', out: 'back.webp', scale: 1.12, dx: 0, dy: -86, flatBackground: true,
    keep: { x0: 458, x1: 486, y0: 86, y1: 332 } },   // white helmet stripe: near the background colour, never erase
];

// For a plain studio background: remove only the background colour connected to the image border.
async function cutFlat(file, keep) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, bg = [0, 1, 2].map(k => data[4 * (w * 5 + 5) + k]);
  const kept = i => { const x = i % w, y = (i - x) / w; return x >= keep.x0 && x <= keep.x1 && y >= keep.y0 && y <= keep.y1; };
  const isBg = i => !kept(i) && Math.hypot(data[4 * i] - bg[0], data[4 * i + 1] - bg[1], data[4 * i + 2] - bg[2]) < 60;
  const seen = new Uint8Array(w * h), stack = [];
  const push = i => { if (!seen[i] && isBg(i)) { seen[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) push(x);
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w;
    if (x) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w);
  }
  const alpha = await sharp(Buffer.from(seen.map(v => v ? 0 : 255)), { raw: { width: w, height: h, channels: 1 } })
    .blur(1).toColourspace('b-w').raw().toBuffer();
  for (let i = 0; i < w * h; i++) data[4 * i + 3] = Math.max(0, Math.min(255, (alpha[i] - 100) * 1.65));
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

await Promise.all(layers.map(async l => {
  const cut = path.join(CACHE, l.src);           // cached: delete to redo the cutout
  if (l.flatBackground) fs.writeFileSync(cut, await cutFlat(path.join(SRC, l.src), l.keep));
  else if (!fs.existsSync(cut)) {
    const blob = await removeBackground(pathToFileURL(path.join(SRC, l.src)).href, { model: 'medium', output: { format: 'image/png' } });
    fs.writeFileSync(cut, Buffer.from(await blob.arrayBuffer()));
  }
  const m = await sharp(cut).metadata();
  const sw = Math.round(m.width * l.scale), sh = Math.round(m.height * l.scale);
  const scaled = await sharp(cut).resize(sw, sh).png().toBuffer();
  const left = Math.max(0, -l.dx), top = Math.max(0, -l.dy);
  const x = Math.max(0, l.dx), y = Math.max(0, l.dy);
  const part = await sharp(scaled).extract({ left, top, width: Math.min(W - x, sw - left), height: Math.min(H - y, sh - top) }).png().toBuffer();
  const placed = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: part, left: x, top: y }]).png().toBuffer();
  const px = await sharp(placed).resize(OUT_W, OUT_H, { fit: 'fill' }).ensureAlpha().raw().toBuffer();
  // Tighten the alpha edge so faint background remnants disappear.
  for (let i = 3; i < px.length; i += 4) px[i] = Math.max(0, Math.min(255, (px[i] - 110) * 255 / 120));
  await sharp(px, { raw: { width: OUT_W, height: OUT_H, channels: 4 } }).webp({ quality: 88 }).toFile(path.join(OUT, l.out));
}));
console.log('Wrote front.webp and back.webp');
