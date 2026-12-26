/*
 * npm run certificates
 *
 * Reads src/data/certificates.js, then
 *   1. checks that every original PDF is present,
 *   2. makes the preview and thumbnail images (needs `pdftoppm` from Poppler; without it,
 *      drop a PNG export at public/certificates/previews/<slug>.png and run again),
 *   3. packs all originals, untouched, into the "Download All Certificates" ZIP.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { certificateArchive, certificates, PREVIEW_SIZE, THUMB_SIZE } from '../src/data/certificates.js';
import { createZip } from './zip.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'certificates-'));
const files = [];

for (const cert of certificates) {
  const pdf = join(publicDir, cert.pdfUrl);
  if (!existsSync(pdf)) throw new Error(`Missing PDF: ${pdf}`);
  const data = readFileSync(pdf);
  if (data.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Not a PDF: ${pdf}`);
  files.push({ name: cert.downloadFilename, data });

  const manual = join(publicDir, `/certificates/previews/${cert.slug}.png`);
  let page = manual;
  if (!existsSync(manual)) {
    const out = join(temp, cert.slug);
    execFileSync('pdftoppm', ['-png', '-singlefile', '-r', '288', pdf, out]);
    page = `${out}.png`;
  }
  const fit = { fit: 'contain', background: '#ffffff' };
  await sharp(page)
    .resize(PREVIEW_SIZE.width, PREVIEW_SIZE.height, fit)
    .webp({ quality: 88, effort: 6 })
    .toFile(join(publicDir, cert.preview));
  await sharp(page)
    .resize(THUMB_SIZE.width, THUMB_SIZE.height, fit)
    .webp({ quality: 80, effort: 6 })
    .toFile(join(publicDir, cert.thumbnail));
  console.log('preview', cert.slug);
}

const index = [
  'Biswa Ranjan Mohapatra: course certificates (Cisco Networking Academy)',
  '',
  ...certificates.map((c) => `${c.completionDate}  ${c.title}\n            ${c.downloadFilename}\n            ID ${c.credentialId}`),
  '',
].join('\r\n');
files.push({ name: 'Certificate_Index.txt', data: Buffer.from(index, 'utf8') });

writeFileSync(join(publicDir, certificateArchive.url), createZip(files));
rmSync(temp, { recursive: true, force: true });
console.log(`archive: ${files.length - 1} certificates + index`);
