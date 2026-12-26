/*
 * node scripts/product-stills.js <render-dir>
 * Path-traced pictures of the sections: keycaps, exploded machine, project devices, network cable.
 * The soft shadow is faded out towards the frame, so no picture shows its edges.
 * Every picture is written as AVIF and, for older browsers, as WebP.
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) throw new Error('Pass the folder with the rendered PNG files.');

const jobs = [
  ['brm.png', 'public/images/about/brm-keys.webp', 1500],
  ['exploded.png', 'public/images/skills/exploded.webp', 1400],
  ['ex_shadow.png', 'public/textures/shadow-exploded.webp', 500, { quality: 60 }], // for the live scene
  ['dtm.png', 'public/images/projects/daily-task-manager-devices.webp', 1500],
  ['unc.png', 'public/images/projects/unc-itm-devices.webp', 1500],
  // the cable runs off the left edge of the page, so that side is not faded
  ['cable-desk.png', 'public/images/education/cable-desk.webp', 2000, { left: false, quality: 74 }],
  ['cable-phone.png', 'public/images/education/cable-phone.webp', 1100, { left: false, quality: 74 }],
];

await Promise.all(
  jobs.map(async ([src, out, width, { left = true, quality = 82 } = {}]) => {
    await mkdir(dirname(out), { recursive: true });
    const { data, info } = await sharp(join(dir, src)).resize({ width }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info;
    const reach = w * 0.11;
    const ramp = (d) => {
      const t = Math.min(1, d / reach);
      return t * t * (3 - 2 * t);
    };
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        const a = data[i + 3];
        if (a === 0 || a > 235) continue; // the objects themselves stay untouched
        data[i + 3] = Math.round(a * ramp(left ? Math.min(x, w - 1 - x) : w - 1 - x) * ramp(Math.min(y, h - 1 - y)));
      }
    }
    const picture = sharp(data, { raw: { width: w, height: h, channels: 4 } });
    const kb = ({ size }) => `${Math.round(size / 1024)} KB`;
    const webp = kb(await picture.clone().webp({ quality, alphaQuality: 85, effort: 6 }).toFile(out));
    const texture = out.includes('/textures/'); // the live scene reads only the WebP
    const avif = texture ? '' : `, AVIF ${kb(await picture.clone().avif({ quality: 64, effort: 6, chromaSubsampling: '4:2:0' }).toFile(out.replace('.webp', '.avif')))}`;
    console.log(out, w, 'x', h, webp + avif);
  }),
);
