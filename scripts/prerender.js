/*
 * Last step of `npm run build`. Writes the finished page into dist/index.html, so all text is
 * there before any JavaScript runs, and adds the structured data for search engines.
 */
import { readFile, rm, writeFile } from 'node:fs/promises';
import { render } from '../.ssr/entry-server.js';
import { structuredData } from './structured-data.js';

const file = new URL('../dist/index.html', import.meta.url);
const template = await readFile(file, 'utf8');
const site = template.match(/<link rel="canonical" href="([^"]+)"/)[1];

const data = JSON.stringify(structuredData(site)).replaceAll('<', '\\u003c');
const parts = {
  '<!--app-->': render(),
  '<!--structured-data-->': `<script type="application/ld+json">${data}</script>`,
};

let html = template;
for (const [mark, content] of Object.entries(parts)) {
  if (html.split(mark).length !== 2) throw new Error(`index.html needs ${mark} exactly once`);
  html = html.replace(mark, () => content);
}

await writeFile(file, html);
await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true });
console.log(`dist/index.html: page pre-rendered, ${Math.round(html.length / 1024)} KB`);
