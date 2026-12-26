/*
 * npm run build && npm run resume
 * Prints the one-page sheet of the Résumé section to public/resume, then build again.
 * It needs Playwright with Chromium. Everything in the PDF is already on the site.
 */
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { preview } from 'vite';
import { resume } from '../src/data/profile.js';

const { chromium } = createRequire(import.meta.url)('playwright');

const server = await preview({ preview: { port: 4390, strictPort: true }, logLevel: 'warn' });
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: 'reduce', javaScriptEnabled: false });
await page.goto('http://localhost:4390/', { waitUntil: 'load' });
await page.emulateMedia({ media: 'print' });
await page.evaluate(() => document.fonts.ready);
await mkdir('public/resume', { recursive: true });
const pdf = await page.pdf({ path: `public${resume.url}`, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
console.log(`${resume.url}, ${Math.round(pdf.length / 1024)} KB`);
await browser.close();
await server.close();
