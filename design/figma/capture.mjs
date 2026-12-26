/*
 * Takes the pictures and the measurements the design boards need from a running build, so the
 * boards always show the site as it is.
 *
 *   npm run build && npm run preview            in one window
 *   node design/figma/capture.mjs [part ...]    in another one; parts: screens wireframes name
 *
 * Needs Playwright, see "Browser test" in the README. BASE_URL chooses another address.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const OUT = new URL('./pictures/', import.meta.url);
const RAW = new URL('./out/raw/', import.meta.url);
const wanted = process.argv.slice(2);
const part = (name) => !wanted.length || wanted.includes(name);

const SIZES = { 1440: 900, 768: 1024, 390: 844 };
const file = (name, dir = OUT) => new URL(name, dir).pathname;
const webp = (image, name, quality = 74) => image.webp({ quality, effort: 6 }).toFile(file(name));

await mkdir(OUT, { recursive: true });
await mkdir(RAW, { recursive: true });

const browser = await chromium.launch();

async function open({ width = 1440, height = SIZES[width], theme = 'dark', render = 'still', motion = 'reduce', scale = 1, touch = width < 1000, paused = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: motion, hasTouch: touch, isMobile: touch });
  await context.addInitScript((choice) => localStorage.setItem('brm-theme', choice), theme);
  const page = await context.newPage();
  if (paused) {
    await page.route(BASE + '/?*', async (route) => {
      const answer = await route.fetch();
      await route.fulfill({ response: answer, body: (await answer.text()).replace('</head>', '<style>*{animation-play-state:paused!important}</style></head>') });
    });
  }
  await page.goto(`${BASE}/?render=${render}`, { waitUntil: 'load' });
  await page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager';
    await document.fonts.ready;
    await Promise.race([Promise.all([...document.images].map((image) => image.decode().catch(() => {}))), new Promise((done) => setTimeout(done, 4000))]);
  });
  return page;
}

const jump = (page, top) => page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);

/** Every section with its tone, height and headline, in page order. */
const measure = (page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll('main > [data-tone], main > * [data-tone], footer[data-tone]')];
    const sections = all.filter((s) => !all.some((other) => other !== s && other.contains(s)));
    return sections.map((s) => {
      const box = s.getBoundingClientRect();
      const heading = s.querySelector('.case__name, .solved__number, .entry__years') ?? s.querySelector('h2');
      return {
        id: s.id || 'footer',
        tone: s.dataset.tone,
        top: Math.round(box.top + window.scrollY),
        height: Math.round(box.height),
        headline: heading ? Math.round(parseFloat(getComputedStyle(heading).fontSize)) : null,
      };
    });
  });

/* ---- 03 04 05: whole pages, put together from what a visitor sees window by window -------- */
async function wholePage(width, theme) {
  const page = await open({ width, theme });
  // pinned parts would show up once per window
  await page.addStyleTag({ content: '.resume__side { position: static !important; } .about__keys { position: relative !important; top: 5vw !important; }' });
  const height = SIZES[width];
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const pieces = [];
  for (let y = 0; y < total; y += height) {
    const top = Math.min(y, total - height);
    await jump(page, top);
    await page.evaluate((hide) => document.querySelector('.nav').style.setProperty('visibility', hide ? 'hidden' : 'visible'), y > 0);
    await page.waitForTimeout(160);
    const shot = await page.screenshot();
    pieces.push({ input: y === top ? shot : await sharp(shot).extract({ left: 0, top: y - top, width, height: height - (y - top) }).toBuffer(), left: 0, top: y });
  }
  const sections = (await measure(page)).map((s) => ({ ...s, height: Math.min(s.height, total - s.top) }));
  await page.context().close();
  await sharp({ create: { width, height: total, channels: 3, background: '#0e0f12' }, limitInputPixels: false }).composite(pieces).png({ compressionLevel: 3 }).toFile(file(`page-${width}-${theme}.png`, RAW));
  return sections;
}

const COLUMNS = {
  1440: [['home', 'about', 'skills', 'projects'], ['unc-itm', 'more-projects', 'coding'], ['education', 'certifications', 'learning', 'resume', 'contact', 'footer']],
  768: [['home', 'about', 'skills'], ['projects', 'unc-itm'], ['more-projects', 'coding', 'education'], ['certifications', 'learning'], ['resume', 'contact', 'footer']],
  390: [['home', 'about', 'skills'], ['projects', 'more-projects'], ['unc-itm', 'coding'], ['education', 'learning'], ['certifications'], ['resume', 'contact', 'footer']],
};
const GAP = 40;
const SHEET = 1840;

/** Where each section goes on the overview: columns, top to bottom. */
function arrange(width, sections) {
  const columns = COLUMNS[width];
  const w = Math.floor((SHEET - GAP * (columns.length - 1)) / columns.length);
  const scale = w / width;
  const places = columns.flatMap((ids, c) => {
    let y = 0;
    return ids.map((id) => {
      const s = sections.find((one) => one.id === id);
      const place = { ...s, x: c * (w + GAP), y, w, h: Math.round(s.height * scale), column: c };
      y += place.h + 14;
      return place;
    });
  });
  return { places, scale, height: Math.max(...places.map((p) => p.y + p.h)) };
}

async function overview(width, theme, sections) {
  const { places, height } = arrange(width, sections);
  const source = file(`page-${width}-${theme}.png`, RAW);
  const layers = await Promise.all(
    places.map(async (p) => ({
      input: await sharp(source, { limitInputPixels: false }).extract({ left: 0, top: p.top, width, height: p.height }).resize(p.w, p.h).toBuffer(),
      left: p.x,
      top: p.y,
    })),
  );
  await webp(sharp({ create: { width: SHEET, height, channels: 4, background: '#0000' } }).composite(layers), `screens-${width}-${theme}.webp`);
}

if (part('screens')) {
  const measured = {};
  for (const width of [1440, 768, 390]) {
    const [dark, light] = await Promise.all(['dark', 'light'].map((theme) => wholePage(width, theme)));
    measured[width] = dark;
    await Promise.all([overview(width, 'dark', dark), overview(width, 'light', light)]);
    console.log('screens', width, dark.length, 'sections');
  }
  await writeFile(file('../measured.json'), `${JSON.stringify(measured, null, 1)}\n`);
}

/* ---- 02: wireframes, drawn from the boxes of the real page ------------------------------- */
async function wireframe(width) {
  const page = await open({ width });
  const sections = await measure(page);
  const boxes = await page.evaluate(() => {
    const seen = [];
    const round = (n) => Math.round(n * 10) / 10;
    const visible = (el) => {
      for (let at = el; at && at !== document.body; at = at.parentElement) {
        const css = getComputedStyle(at);
        if (css.visibility === 'hidden' || css.display === 'none' || Number(css.opacity) === 0) return false;
        if (at.classList.contains('sr-only') || at.matches('dialog:not([open]), .menu')) return false;
      }
      return true;
    };
    const push = (kind, el, box, extra = {}) => box.width > 3 && box.height > 3 && seen.push({ kind, in: el.closest('[data-tone][id], footer')?.id || 'footer', x: round(box.left), y: round(box.top + window.scrollY), w: round(box.width), h: round(box.height), ...extra });
    const picture = 'img, .hero__still:not(.hero__still--front), .calendar, .cable, .core, .dial, .heat, .lamp__screen';
    const control = 'a.btn, button.btn, .icon-btn, .filter, .returnkey, input, textarea, .parts__toggle, .copyid';
    for (const el of document.querySelectorAll(picture)) if (visible(el) && !el.closest('.nav')) push('picture', el, el.getBoundingClientRect());
    for (const el of document.querySelectorAll(control)) if (visible(el)) push('control', el, el.getBoundingClientRect());
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!node.data.trim() || !visible(el) || el.closest(`${control}, ${picture}, script, style`)) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      range.selectNodeContents(node);
      const lines = [];
      for (const box of range.getClientRects()) {
        const last = lines.at(-1);
        if (last && Math.abs(last.top - box.top) < 3) last.right = Math.max(last.right, box.right);
        else lines.push({ left: box.left, top: box.top, right: box.right, bottom: box.bottom });
      }
      for (const l of lines) push(size >= 40 ? 'headline' : size >= 23 ? 'title' : 'text', el, { left: l.left, top: l.top, width: l.right - l.left, height: l.bottom - l.top });
    }
    for (const el of document.querySelectorAll('.name__letter')) if (visible(el)) push('headline', el, el.getBoundingClientRect());
    return seen;
  });
  await page.context().close();

  const { places, scale, height } = arrange(width, sections);
  const f = (n) => Number((n * scale).toFixed(1));
  const names = { home: 'Hero', about: 'About', skills: 'Technical skills', projects: 'SDE Prep OS', 'unc-itm': 'UNC ITM', 'more-projects': 'More projects', coding: 'Beyond the Code', education: 'Education', certifications: 'Certifications', learning: 'Learning', resume: 'Résumé', contact: 'Contact', footer: 'Footer' };
  const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const parts = places.map((p) => {
    const mine = boxes.filter((b) => b.in === p.id && b.y < p.top + p.height && b.y + b.h > p.top && b.x < width && b.x + b.w > 0);
    const at = (b) => {
      const [left, top, right, bottom] = [Math.max(0, b.x), Math.max(0, b.y - p.top), Math.min(width, b.x + b.w), Math.min(p.height, b.y - p.top + b.h)];
      return { x: f(left), y: f(top), w: f(right - left), h: f(bottom - top) };
    };
    const shapes = mine
      .sort((a, b) => ['picture', 'headline', 'title', 'text', 'control'].indexOf(a.kind) - ['picture', 'headline', 'title', 'text', 'control'].indexOf(b.kind))
      .map((b) => {
        const r = at(b);
        if (b.kind === 'picture') return `<g><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#cfd8de" stroke="#8b98a5"/><path d="M${r.x} ${r.y}l${r.w} ${r.h}M${(r.x + r.w).toFixed(1)} ${r.y}l${-r.w} ${r.h}" stroke="#8b98a5" fill="none"/></g>`;
        if (b.kind === 'control') return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fff" stroke="#1a3fd6" stroke-width="1.5"/>`;
        const h = Math.max(1.5, r.h * (b.kind === 'text' ? 0.34 : 0.62));
        return `<rect x="${r.x}" y="${(r.y + (r.h - h) / 2).toFixed(1)}" width="${r.w}" height="${h.toFixed(1)}" fill="${{ headline: '#1a3fd6', title: '#3b4657', text: '#a3aeba' }[b.kind]}"/>`;
      })
      .join('');
    return `<g id="${escape(names[p.id])}" transform="translate(${p.x} ${p.y})"><rect width="${p.w}" height="${p.h}" fill="#fff"/>${shapes}<rect x="${p.w - names[p.id].length * 8.2 - 18}" y="0" width="${names[p.id].length * 8.2 + 18}" height="24" fill="#12141a"/><text x="${p.w - 9}" y="17" text-anchor="end" font-family="Mona Sans, sans-serif" font-size="14" font-weight="600" fill="#fff">${escape(names[p.id])}</text></g>`;
  });
  await writeFile(file(`wireframes-${width}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET}" height="${height}" viewBox="0 0 ${SHEET} ${height}">${parts.join('\n')}</svg>\n`);
  console.log('wireframe', width, boxes.length, 'boxes');
}

if (part('wireframes')) await Promise.all([1440, 768, 390].map(wireframe));

/* ---- the name, frozen at the moments the storyboard shows -------------------------------- */
if (part('name')) {
  // paused from the first paint, or the first letters are finished before they can be stopped
  const page = await open({ motion: 'no-preference', paused: true });
  await page.evaluate(() => {
    window.opening = document.getAnimations().filter((one) => one.effect.target.closest('.hero') && !one.effect.target.closest('.tblock'));
  });
  for (const at of [0, 260, 500, 800, 1100, 1400, 1700, 2600]) {
    await page.evaluate((ms) => window.opening.forEach((one) => (one.currentTime = ms)), at);
    await webp(sharp(await page.screenshot()).resize(960), `name-${String(at).padStart(4, '0')}.webp`);
  }
  await page.context().close();
  console.log('name');
}

await browser.close();
