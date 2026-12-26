/*
 * node scripts/hero-stills.js <render-dir>
 * Turns the path-traced passes from design/3d/render.py into the web images of the hero:
 * the machine in both themes, and its soft shadow, which the live scene uses as well.
 */
import { statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) throw new Error('Pass the folder with the rendered PNG files.');

/* the shadow has to be gone before it reaches the edge of its picture */
const ramp = (x2, y2) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><linearGradient id="g" x2="${x2}" y2="${y2}"><stop stop-opacity="0"/><stop offset=".2"/><stop offset=".78"/><stop offset="1" stop-opacity="0"/></linearGradient><path fill="url(#g)" d="M0 0h100v100H0z"/></svg>`);

async function shadow() {
  const { data, info } = await sharp(join(dir, 'hero_shadow.png')).resize({ width: 480 }).ensureAlpha().png().toBuffer({ resolveWithObject: true });
  let image = data;
  for (const svg of [ramp(1, 0), ramp(0, 1)]) {
    const mask = await sharp(svg).resize(info.width, info.height, { fit: 'fill' }).png().toBuffer();
    image = await sharp(image).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  }
  await sharp(image).webp({ quality: 60, alphaQuality: 80, effort: 6 }).toFile('public/textures/shadow-hero.webp');
}

const machine = (theme) => {
  const source = sharp(join(dir, `hero_${theme}.png`)).resize({ width: 1240 });
  const file = `public/images/hero/machine-${theme}`;
  return [
    source.clone().avif({ quality: 62, effort: 6, chromaSubsampling: '4:2:0' }).toFile(`${file}.avif`),
    source.clone().webp({ quality: 80, alphaQuality: 84, effort: 6 }).toFile(`${file}.webp`),
  ];
};

await Promise.all([shadow(), ...machine('dark'), ...machine('light')]);
for (const file of ['images/hero/machine-dark.avif', 'images/hero/machine-dark.webp', 'images/hero/machine-light.avif', 'images/hero/machine-light.webp', 'textures/shadow-hero.webp']) {
  console.log(file, Math.round(statSync(`public/${file}`).size / 1024), 'KB');
}
