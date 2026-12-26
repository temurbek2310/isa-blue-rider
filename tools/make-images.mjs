// Turns assets/source/portrait.png and rider.png (both 1728x2304, background already removed) into the two aligned hero layers.
// Setup:  npm i sharp@0.32
// Run:    node tools/make-images.mjs [sourceDir] [outputDir]     (from the project root)
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const [SRC = 'assets/source', OUT = 'assets'] = process.argv.slice(2).map(p => path.resolve(p));
// The canvas holds the whole portrait; only the empty space above the head is left out.
const W = 1728, H = 2194;

// scale / dx / dy place each source on the canvas. The rider is fitted over the portrait's head and shoulders.
const layers = [
  { src: 'portrait.png', out: 'front.webp', scale: 1, dx: 0, dy: -110 },
  { src: 'rider.png', out: 'back.webp', scale: 1.11, dx: -112, dy: -105, whiten: true },
];

fs.mkdirSync(OUT, { recursive: true });
await Promise.all(layers.map(async l => {
  const file = path.join(SRC, l.src);
  const m = await sharp(file).metadata();
  const sw = Math.round(m.width * l.scale), sh = Math.round(m.height * l.scale);
  const scaled = await sharp(file).resize(sw, sh).png().toBuffer();
  const left = Math.max(0, -l.dx), top = Math.max(0, -l.dy);
  const x = Math.max(0, l.dx), y = Math.max(0, l.dy);
  const part = await sharp(scaled).extract({ left, top, width: Math.min(W - x, sw - left), height: Math.min(H - y, sh - top) }).png().toBuffer();
  const px = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: part, left: x, top: y }]).raw().toBuffer();
  // Tighten the alpha edge so faint background remnants disappear.
  for (let i = 3; i < px.length; i += 4) px[i] = Math.max(0, Math.min(255, (px[i] - 110) * 255 / 120));
  // Match the beige rider suit to the portrait's whiter one. Only pale, slightly warm pixels change, not the red or blue.
  if (l.whiten) for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    const warm = r - b;
    if (warm <= 0 || r < g) continue;
    const w = Math.min(1, warm / 10) * Math.max(0, Math.min(1, (55 - warm) / 20)) * Math.min(1, r / 120);
    const grey = Math.min(250, (r + g + b) / 3 * 1.07);
    [1.004, 1, 0.985].forEach((tint, k) => { px[i + k] = px[i + k] * (1 - 0.85 * w) + Math.min(255, grey * tint) * 0.85 * w; });
  }
  await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 88 }).toFile(path.join(OUT, l.out));
}));
console.log('Wrote front.webp and back.webp');
