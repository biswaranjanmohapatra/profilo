import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { statSync } from 'node:fs';
import { test } from 'node:test';
import sharp from 'sharp';
import { careerPathBadge, CERTIFICATE_CATEGORIES, certificateArchive, certificates, countByCategory, PREVIEW_SIZE, RECIPIENT, THUMB_SIZE } from '../src/data/certificates.js';
import { bytes, publicFile, readZip } from './helpers.js';

/* SHA-256 of the PDFs as they were issued. If one of these fails, somebody changed an original. */
const ORIGINALS = {
  'python-essentials-1': '2108f856f149f705351d30f48f874de27ba9c51a9447333ce6f5ae117b2827bb',
  'introduction-to-data-science': '6eab7d12c5267151c2cb9982c154742d2896f688f967ed0f630bbe6b1a89795f',
  'cybersecurity-essentials': '8e0efdabde62a12a63f3a49432e1156b04406a626b45d4711c6be1087a188809',
  'ccna-switching-routing-wireless': 'b25ac4313f97af4b61de7ddd49daf78b33040b6594041949a44377b64e57cce1',
  'python-essentials-2': 'd52ff2d02be9f63834cb4a76fda00481b744a3513a5d43fd2265fdec5959cb65',
  'ccna-enterprise-networking': 'ecbbf5032981ca7c39044f1d5c61fef31af76febb319eedcd12e196a3c93df00',
  'apply-ai-customer-reviews': 'ed0e0415dadcaf45a81e4896b1388a53045a6fefd7948d9cb88456c2e2505e96',
  'ccna-introduction-to-networks': 'f7302509e472ae5e666b906a766d7b80a518ee9804845e3e85cf0e9916f61227',
  'introduction-to-modern-ai': 'f7d4ac1c7a1f8fcaf39ba84c1a108aac736a9f1ad2eac3900c3fb201e782964f',
};
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const pdfOf = (certificate) => bytes(`public${certificate.pdfUrl}`);

for (const certificate of certificates) {
  test(`certificate: ${certificate.title}`, async () => {
    const pdf = pdfOf(certificate);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    if (ORIGINALS[certificate.id]) assert.equal(sha256(pdf), ORIGINALS[certificate.id], 'the PDF is not the original any more');

    assert.equal(certificate.recipient, RECIPIENT);
    assert.ok(CERTIFICATE_CATEGORIES.includes(certificate.category), `unknown category ${certificate.category}`);
    assert.match(certificate.credentialId, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
    assert.ok(!Number.isNaN(Date.parse(certificate.completionDate)), 'the date is not a date');
    assert.equal(certificate.pdfUrl.split('/').at(-1), certificate.downloadFilename, 'servers send the file name along, so both have to be the same');
    assert.match(certificate.downloadFilename, /^Biswa_Ranjan_Mohapatra_\w+\.pdf$/);
    if (certificate.verificationUrl) assert.match(certificate.verificationUrl, /^https:\/\/www\.credly\.com\/badges\/[0-9a-f-]{36}$/);

    for (const [file, size] of [[certificate.preview, PREVIEW_SIZE], [certificate.thumbnail, THUMB_SIZE]]) {
      const { width, height, format } = await sharp(publicFile(file)).metadata();
      assert.deepEqual({ width, height, format }, { ...size, format: 'webp' }, file);
    }
  });
}

test('no two certificates share a file, an ID or a download name', () => {
  for (const key of ['id', 'credentialId', 'downloadFilename', 'pdfUrl', 'title']) {
    assert.equal(new Set(certificates.map((c) => c[key])).size, certificates.length, key);
  }
});

test('category counts add up to the total', () => {
  assert.equal(countByCategory().reduce((sum, { count }) => sum + count, 0), certificates.length);
  assert.ok(countByCategory().every(({ count }) => count > 0), 'an empty category has a filter button');
});

test('the career path is a badge of its own and never a PDF title', () => {
  assert.ok(certificates.every((c) => c.title !== careerPathBadge.title));
});

test('the ZIP holds every original, unchanged, under its download name', () => {
  const zip = bytes(`public${certificateArchive.url}`);
  const files = readZip(zip);
  for (const certificate of certificates) {
    const packed = files.get(certificate.downloadFilename);
    assert.ok(packed, `${certificate.downloadFilename} is missing: run npm run certificates`);
    assert.ok(packed.equals(pdfOf(certificate)), `${certificate.downloadFilename} differs: run npm run certificates`);
  }
  assert.deepEqual([...files.keys()].filter((name) => name.endsWith('.pdf')).length, certificates.length, 'the ZIP has PDFs the site does not list');

  const index = files.get('Certificate_Index.txt').toString();
  for (const { title, credentialId } of certificates) assert.ok(index.includes(title) && index.includes(credentialId));
  assert.equal(certificateArchive.size, `${(statSync(publicFile(certificateArchive.url)).size / 1e6).toFixed(1)} MB`, 'the size on the button is out of date');
});
