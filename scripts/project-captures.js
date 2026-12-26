/*
 * Turns raw screenshots of the smaller projects into the WebP files the site uses.
 *   node scripts/project-captures.js <folder-with-screenshots>
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const from = process.argv[2];
if (!from) throw new Error('Pass the folder that holds the screenshots.');
const to = 'public/images/projects';

// `keep` is the share of the height to keep, from the top. The figures lower down on the
// EVO Fitness page are sample content, so the capture stops above them.
const captures = [
  { name: 'tic-tac-toe' },
  { name: 'rock-paper-scissors' },
  { name: 'studystreak' },
  { name: 'evo-fitness', keep: 0.845 },
];

await mkdir(to, { recursive: true });
for (const { name, keep = 1 } of captures) {
  const file = path.join(from, `${name}.png`);
  const { width, height } = await sharp(file).metadata();
  const info = await sharp(file)
    .extract({ left: 0, top: 0, width, height: Math.round(height * keep) })
    .resize({ width: 1280 })
    .webp({ quality: 80, effort: 6, smartSubsample: true })
    .toFile(`${to}/${name}.webp`);
  console.log(name, `${info.width}×${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
