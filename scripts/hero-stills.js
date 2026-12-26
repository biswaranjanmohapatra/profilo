/*
 * node scripts/hero-stills.js <render-dir>
 * Turns the path-traced passes from design/3d/render.py into the web images of the hero:
 * the machine per theme, the mask of its visible display, and the keys in front of the surname.
 */
import { statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) throw new Error('Pass the folder with the rendered PNG files.');
const out = 'public/images/hero';
const jobs = [];

/* On low windows the desktop picture is narrower than the page, so its light and shadow fade out before its edges. */
const ramp = (x2, y2, stops) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><linearGradient id="g" x2="${x2}" y2="${y2}">${stops.map(([at, a]) => `<stop offset="${at}" stop-opacity="${a}"/>`).join('')}</linearGradient><path fill="url(#g)" d="M0 0h100v100H0z"/></svg>`);
const across = ramp(1, 0, [[0, 0], [0.14, 1], [0.97, 1], [1, 0]]);
const down = ramp(0, 1, [[0, 0], [0.12, 1]]);

async function load(file, width, fade) {
  const { data, info } = await sharp(join(dir, file)).resize({ width }).ensureAlpha().png().toBuffer({ resolveWithObject: true });
  if (!fade) return sharp(data);
  const masks = await Promise.all([across, down].map((svg) => sharp(svg).resize(info.width, info.height, { fit: 'fill' }).png().toBuffer()));
  const once = await sharp(data).composite([{ input: masks[0], blend: 'dest-in' }]).png().toBuffer();
  return sharp(once).composite([{ input: masks[1], blend: 'dest-in' }]);
}

for (const [src, name, width] of [['desk', 'desktop', 1920], ['mob', 'phone', 1170]]) {
  for (const theme of ['dark', 'light']) {
    const file = `${out}/${name}-${theme}`;
    jobs.push(
      load(`${src}_${theme}.png`, width, name === 'desktop').then(async (image) => {
        const pixels = await image.png().toBuffer();
        return Promise.all([sharp(pixels).avif({ quality: 64, effort: 6, chromaSubsampling: '4:2:0' }).toFile(`${file}.avif`), sharp(pixels).webp({ quality: 80, alphaQuality: 82, effort: 6 }).toFile(`${file}.webp`)]);
      }),
    );
  }
  jobs.push(sharp(join(dir, `${src}_front.png`)).resize({ width: Math.round(width * 0.8) }).webp({ quality: 80, alphaQuality: 80, effort: 6 }).toFile(`${out}/${name}-front.webp`));
  // luminance of the mask pass becomes the alpha channel of a flat white image
  jobs.push(
    sharp(join(dir, `${src}_mask.png`)).resize({ width: Math.round(width * 0.6) }).removeAlpha().extractChannel(0).raw().toBuffer({ resolveWithObject: true }).then(({ data, info }) => {
      const rgba = Buffer.alloc(info.width * info.height * 4, 255);
      for (let i = 0; i < data.length; i += 1) rgba[i * 4 + 3] = Math.max(0, Math.min(255, Math.round((data[i] - 24) * 1.23)));
      return sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(`${out}/${name}-display.webp`);
    }),
  );
}
// soft shadow of the machine on the page, for the live scene
for (const [src, name, width] of [['desk', 'wide', 720], ['mob', 'phone', 480]]) {
  jobs.push(load(`${src}_shadow.png`, width, name === 'wide').then((image) => image.webp({ quality: 60, alphaQuality: 78, effort: 6 }).toFile(`public/textures/shadow-${name}.webp`)));
}
await Promise.all(jobs);
for (const n of ['desktop', 'phone']) for (const v of ['dark.avif', 'light.avif', 'dark.webp', 'light.webp', 'front.webp', 'display.webp']) console.log(`${n}-${v}`, Math.round(statSync(`${out}/${n}-${v}`).size / 1024), 'KB');
for (const n of ['wide', 'phone']) console.log(`shadow-${n}.webp`, Math.round(statSync(`public/textures/shadow-${n}.webp`).size / 1024), 'KB');
