/* Draws every icon from the BRM lettering: node scripts/build-favicons.js */
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { nameOutline } from '../src/data/nameOutline.js';

const [{ d, height }] = nameOutline.mark;
const BLUE = '#1a3fd6';

/** `margin` is the free space left and right of the letters, `stretch` makes them taller for tiny sizes. */
function icon(size, margin, stretch = 1) {
  const scale = (size * (1 - 2 * margin)) / 1000;
  const top = (size - height * scale * stretch) / 2;
  const n = (value) => Number(value.toFixed(4));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><path fill="${BLUE}" d="M0 0h${size}v${size}H0z"/><path fill="#f3f5f8" transform="matrix(${n(scale)} 0 0 ${n(scale * stretch)} ${n(size * margin)} ${n(top)})" d="${d}"/></svg>`;
}

const out = new URL('../public/', import.meta.url);
await mkdir(new URL('icons/', out), { recursive: true });
await writeFile(new URL('favicon.svg', out), `${icon(64, 0.07, 1.55)}\n`);

const png = (name, size, svg) => sharp(Buffer.from(svg), { density: 72 * (size / 64) * 8 }).resize(size, size).png({ compressionLevel: 9, palette: true }).toFile(new URL(`icons/${name}`, out).pathname);
await Promise.all([
  png('favicon-32.png', 32, icon(64, 0.05, 1.6)),
  png('apple-touch-icon.png', 180, icon(64, 0.14, 1.25)),
  png('icon-192.png', 192, icon(64, 0.18, 1.25)),
  png('icon-512.png', 512, icon(64, 0.18, 1.25)),
]);

await writeFile(
  new URL('site.webmanifest', out),
  `${JSON.stringify(
    {
      name: 'Biswa Ranjan Mohapatra',
      short_name: 'BRM',
      description: 'Portfolio of Biswa Ranjan Mohapatra',
      start_url: '/',
      display: 'browser',
      background_color: BLUE,
      theme_color: BLUE,
      icons: [192, 512].map((size) => ({ src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any maskable' })),
    },
    null,
    2,
  )}\n`,
);
