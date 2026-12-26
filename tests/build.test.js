import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { certificateArchive, certificates } from '../src/data/certificates.js';
import { navigation } from '../src/data/profile.js';
import { skillGroups } from '../src/data/skills.js';
import { pathOf } from './helpers.js';

/* Reads the finished page, so run `npm run build` first. Without a build these checks are skipped. */
const file = pathOf('dist/index.html');
const built = existsSync(file);
const html = built ? readFileSync(file, 'utf8') : '';
const skip = built ? false : 'no build yet';
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
const tags = (name) =>
  [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'g'))].map(([, inner]) => Object.fromEntries([...inner.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, key, value = '']) => [key.toLowerCase(), decode(value)])));
const meta = (key) => tags('meta').find((m) => m.name === key || m.property === key)?.content;
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));

test('the page is complete before any script runs', { skip }, () => {
  assert.doesNotMatch(html, /<!--(app|structured-data)-->/);
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
  for (const { id } of navigation) assert.ok(ids.has(id), `no section with the id ${id}`);
  for (const { title } of certificates) assert.ok(decode(html).includes(title), title);
});

test('every skill has an icon in its own cell', { skip }, () => {
  const cells = [...html.matchAll(/<span class="part__icon">(.*?)<\/span>/gs)];
  assert.equal(cells.length, skillGroups.flatMap((group) => group.skills).length);
  for (const [, cell] of cells) assert.match(cell, /<svg/);
});

test('the first screen offers the résumé once', { skip }, () => {
  const top = html.slice(html.indexOf('<body'), html.indexOf('id="about"'));
  assert.equal([...top.matchAll(/<a\b[^>]*class="btn[^>]*>\s*Resume/g)].length, 1);
  assert.doesNotMatch(top.slice(top.indexOf('class="hero')), /Resume/);
});

test('headings never skip a level', { skip }, () => {
  let last = 0;
  for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
    assert.ok(Number(level) <= last + 1, `an h${level} follows an h${last}`);
    last = Number(level);
  }
});

test('every link inside the page leads somewhere', { skip }, () => {
  for (const { href } of tags('a')) {
    assert.ok(href, 'a link without a target');
    if (href.startsWith('#')) assert.ok(ids.has(href.slice(1)), href);
    else if (href.startsWith('/')) assert.ok(existsSync(pathOf(`dist${decodeURI(href)}`)), href);
    else assert.match(href, /^(https:|mailto:)/);
  }
  for (const link of tags('a')) if (link.target === '_blank') assert.match(link.rel ?? '', /noopener|noreferrer/, link.href);
});

test('every picture, font and script is part of the build', { skip }, () => {
  const local = [...tags('img'), ...tags('script'), ...tags('source')].flatMap((t) => [t.src, ...(t.srcset ?? '').split(',').map((part) => part.trim().split(' ')[0])]);
  for (const url of [...local, ...tags('link').map((l) => l.href)]) if (url?.startsWith('/')) assert.ok(existsSync(pathOf(`dist${url}`)), url);
  for (const image of tags('img')) assert.ok('alt' in image, `${image.src} has no alt attribute`);
  for (const image of tags('img')) assert.ok(image.width && image.height, `${image.src} reserves no space`);
});

test('every certificate can be downloaded without a script', { skip }, () => {
  const downloads = tags('a').filter((a) => 'download' in a);
  for (const { pdfUrl, downloadFilename } of [...certificates, { pdfUrl: certificateArchive.url, downloadFilename: certificateArchive.downloadFilename }]) {
    assert.ok(downloads.some((a) => a.href === pdfUrl && a.download === downloadFilename), downloadFilename);
  }
});

test('search engines and link previews get what they need', { skip }, () => {
  assert.equal(html.match(/<title>([^<]*)<\/title>/)[1].replace('&amp;', '&'), 'Biswa Ranjan Mohapatra | Software Engineer & Frontend Developer');
  assert.ok(meta('description').length > 70 && meta('description').length < 200);
  const site = tags('link').find((l) => l.rel === 'canonical').href;
  assert.match(site, /^https:\/\/[\w.-]+\/$/);
  assert.equal(meta('og:url'), site);
  assert.ok(meta('og:image').startsWith(site));
  assert.ok(existsSync(pathOf(`dist/${meta('og:image').slice(site.length)}`)), 'the sharing picture is missing');
  assert.ok(readFileSync(pathOf('dist/sitemap.xml'), 'utf8').includes(`<loc>${site}</loc>`));
  assert.ok(readFileSync(pathOf('dist/robots.txt'), 'utf8').includes(`Sitemap: ${site}sitemap.xml`));

  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data.mainEntity['@type'], 'Person');
  assert.equal(data.mainEntity.hasCredential.length, certificates.length + 1);
  assert.ok(!('worksFor' in data.mainEntity) && !('jobTitle' in data.mainEntity), 'no employer may be claimed');
});
