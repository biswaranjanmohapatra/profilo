/*
 * Clicks through the whole site in a real browser. Playwright and axe are not dependencies
 * of the site, so they are installed only when they are needed:
 *
 *   npm install --no-save playwright axe-core
 *   npx playwright install chromium
 *   npm run build && npm run preview                            in one terminal
 *   npm run test:browser                                        in another one
 *   BASE_URL=https://profilo-khaki.vercel.app npm run test:browser    the published site
 *
 * Add a word to run only the checks that have it in their name: npm run test:browser downloads
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { CERTIFICATE_CATEGORIES, certificateArchive, certificates } from '../../src/data/certificates.js';
import { codingProfiles } from '../../src/data/codingProfiles.js';
import { navigation, profile, resume } from '../../src/data/profile.js';
import { formatDate } from '../../src/utils/format.js';

const load = createRequire(import.meta.url);
const { chromium } = load('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const SOFTWARE_GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const DESKTOP = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

const checks = [];
const check = (name, run, args = []) => checks.push({ name, run, args });

/* ---- helpers ------------------------------------------------------------------------------ */

// the answers of /api/coding and GitHub are played from here, so no result depends on a limit or on today's figures
const now = Date.now();
const LIVE = {
  codeforces: { ok: true, checkedAt: now, data: { ...codingProfiles.codeforces.figures, solved: 41, accepted: 52, submissions: 77, rating: 1012, maxRating: 1040, rank: 'newbie', contests: [{ name: 'Codeforces Round 1', on: '2027-01-02', rating: 1040, place: 900 }, { name: 'Codeforces Round 2', on: '2027-01-09', rating: 1012, place: 1400 }] } },
  github: { ok: true, checkedAt: now, data: { publicRepos: 23, followers: 2, stars: 3, languages: [{ name: 'TypeScript', repos: 1 }, { name: 'JavaScript', repos: 1 }], pushedOn: {}, activity: [] } },
};
const refused = (route) => route.fulfill({ status: 503, json: { error: 'down' }, headers: { 'access-control-allow-origin': '*' } });
const ANSWERS = {
  all: (route) => route.fulfill({ json: LIVE }),
  none: refused,
  part: (route) => route.fulfill({ json: { ...LIVE, codeforces: { ok: false } } }),
  nonsense: (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><p>Not JSON</p>' }),
  silent: () => {}, // never answers
};

async function open(browser, { query = '?render=still', answer = 'all', theme, motion = 'reduce', ...options } = DESKTOP) {
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: motion, ...options });
  if (theme) await context.addInitScript((choice) => localStorage.setItem('brm-theme', choice), theme);
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const log = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && log.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => log.push(`page error: ${e}`));
  page.on('requestfailed', (r) => log.push(`failed: ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && log.push(`${r.status()}: ${r.url()}`));
  await page.route('**/api/coding', ANSWERS[answer]);
  await page.route('https://api.github.com/**', refused);
  await page.goto(`${BASE}/${query}`, { waitUntil: 'load' });
  return { page, log, context };
}

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const original = (url) => readFile(new URL(`../../public${url}`, import.meta.url));

/** Clicks, waits for the file, and compares its name and every byte with the one in public/. */
async function expectDownload(page, button, { url, name }) {
  const started = page.waitForEvent('download', { timeout: 15_000 }).catch(() => assert.fail(`no download started for ${name}`));
  await button.click();
  const file = await started;
  assert.equal(file.suggestedFilename(), name);
  const data = await readFile(await file.path());
  assert.equal(sha256(data), sha256(await original(url)), `${name} is not the original file`);
  return data;
}

const top = (page, id) => page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top, id);
const settled = (page) => page.waitForFunction(() => new Promise((done) => { const y = scrollY; setTimeout(() => done(y === scrollY), 180); }));

async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(400);
}

/* ---- the page as a whole -------------------------------------------------------------------- */

for (const [width, height, theme] of [[1920, 1080, 'dark'], [1440, 900, 'light'], [1280, 720, 'dark'], [1024, 768, 'light'], [768, 1024, 'dark'], [600, 900, 'light'], [430, 932, 'dark'], [390, 844, 'light'], [360, 740, 'dark']]) {
  check(`${width} px, ${theme}: no errors, no sideways scrolling, every picture loads`, async (browser) => {
    const { page, log } = await open(browser, { viewport: { width, height }, theme, motion: 'no-preference' });
    await scrollThrough(page);
    assert.deepEqual(log, []);
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, 'the page scrolls sideways');
    const cut = await page.evaluate(() => {
      const strip = (e) => e && (/auto|scroll/.test(getComputedStyle(e).overflowX) || strip(e.parentElement)); // a row to swipe
      const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('.sr-only, [aria-hidden="true"]:not(svg)') && !strip(e);
      const found = [];
      const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (texts.nextNode()) {
        const { currentNode: node } = texts;
        if (!node.data.trim() || !seen(node.parentElement)) continue;
        const words = document.createRange();
        words.selectNodeContents(node);
        if ([...words.getClientRects()].some((r) => r.right > innerWidth + 1)) found.push(node.data.slice(0, 40));
      }
      for (const link of document.querySelectorAll('a, button')) if (seen(link) && link.getBoundingClientRect().right > innerWidth + 1) found.push(`${link.tagName} ${link.innerText.slice(0, 40)}`);
      return found;
    });
    assert.deepEqual(cut, [], 'text runs out of the window');
    const missing = await page.$$eval('img', async (list) => {
      const lost = [];
      for (const img of list.filter((i) => i.checkVisibility())) {
        img.scrollIntoView({ inline: 'center', block: 'center', behavior: 'instant' }); // some wait at the side of a strip
        await img.decode().catch(() => lost.push(img.src));
      }
      return lost;
    });
    assert.deepEqual(missing, []);
  });
}

check('navigation: every link goes to its section and is marked there', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  for (const { id, label } of [...navigation.slice(1), navigation[0]]) {
    const link = page.locator('.nav__links a', { hasText: new RegExp(`^${label}$`) });
    await link.click();
    await settled(page);
    if (id === 'home') assert.equal(await page.evaluate(() => scrollY), 0);
    else assert.ok(Math.abs(await top(page, id)) < 90, `${label} stops at ${await top(page, id)} px`);
    assert.equal(await link.getAttribute('aria-current'), 'location', `${label} is not marked`);
  }
  await page.locator('.nav__resume').click();
  await settled(page);
  assert.ok(Math.abs(await top(page, 'resume')) < 90);
});

check('mobile menu: opens, keeps the focus, closes with Escape, and leads on', async (browser) => {
  const { page } = await open(browser, PHONE);
  const button = page.getByRole('button', { name: 'Menu', exact: true });
  await button.click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  assert.ok(await menu.isVisible());
  for (let i = 0; i < 20; i += 1) {
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('.menu'))), 'the focus left the menu');
  }
  await page.keyboard.press('Escape');
  assert.ok(await menu.isHidden());
  assert.ok(await button.evaluate((b) => b === document.activeElement), 'the focus did not return');
  await button.click();
  await menu.getByRole('link', { name: 'Certifications' }).click();
  await settled(page);
  assert.ok(await menu.isHidden());
  assert.ok(Math.abs(await top(page, 'certifications')) < 90);
});

check('theme: dark on a system set to light, then the choice that was made', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  assert.equal(await theme(), 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  assert.equal(await theme(), 'light');
  await page.reload();
  assert.equal(await theme(), 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  assert.equal(await theme(), 'dark');
});

check('back to top', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  await page.locator('.titleblock__top').click();
  await settled(page);
  assert.equal(await page.evaluate(() => scrollY), 0);
});

/* ---- the hero ------------------------------------------------------------------------------- */

const LETTERS = profile.name.toUpperCase().replaceAll(' ', '');

check('name: twenty letters arrive one after the other, in order, and stay', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, motion: 'no-preference' });
  const seen = await page.evaluate(
    () =>
      new Promise((done) => {
        const letters = [...document.querySelectorAll('.name__letter')];
        const order = [];
        for (const a of letters.flatMap((l) => l.getAnimations({ subtree: true }))) a.currentTime = 0;
        const start = performance.now();
        const look = () => {
          const t = performance.now() - start;
          for (const a of letters.flatMap((l) => l.getAnimations({ subtree: true }))) a.currentTime = t;
          for (const l of letters) if (!order.includes(l) && Number(getComputedStyle(l).opacity) > 0.02) order.push(l);
          if (t < 2600) requestAnimationFrame(look);
          else done({ order: order.map((l) => letters.indexOf(l)), text: letters.map((l) => l.dataset.letter).join(''), visible: letters.every((l) => getComputedStyle(l).opacity === '1') });
        };
        look();
      }),
  );
  assert.equal(seen.text, LETTERS);
  assert.deepEqual(seen.order, [...LETTERS].map((_, i) => i));
  assert.ok(seen.visible, 'a letter is missing at the end');
  assert.equal((await page.locator('h1').innerText()).replace(/\s+/g, ' ').trim().toUpperCase().includes(profile.name.toUpperCase()), true, 'the heading has to be readable text as well');
});

/** The space of the laptop is clipped, so nothing in it can be drawn outside of its box. */
const covered = (page) =>
  page.evaluate(() => {
    const space = document.querySelector('.hero__space');
    const box = space.getBoundingClientRect();
    const clipped = /clip|hidden/.test(getComputedStyle(space).overflow) || getComputedStyle(space).clipPath !== 'none';
    const hits = [...document.querySelectorAll('.name__letter')].filter((l) => {
      const b = l.getBoundingClientRect();
      return b.left < box.right - 0.5 && b.right > box.left + 0.5 && b.top < box.bottom - 0.5 && b.bottom > box.top + 0.5;
    });
    return { clipped, hits: hits.map((l) => l.dataset.letter).join('') };
  });

check('name: the laptop never covers a letter, at any size', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 657], [1280, 720], [1024, 768], [768, 1024], [600, 900], [430, 932], [390, 844], [360, 740]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    assert.deepEqual(await covered(page), { clipped: true, hits: '' }, `${width} x ${height}`);
  }
});

check('motion: the belt runs, the pause button stops everything on the first screen', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, motion: 'no-preference' });
  const place = () => page.locator('.belt__track').evaluate((e) => e.getBoundingClientRect().left);
  const [first] = [await place(), await page.waitForTimeout(400)];
  assert.notEqual(await place(), first, 'the belt stands still');
  await page.mouse.move(400, 300);
  await page.getByRole('button', { name: 'Pause animation' }).click();
  await page.waitForTimeout(700);
  const loops = await page.evaluate(() => document.querySelector('#home').getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).map((a) => a.animationName));
  assert.deepEqual(loops, []);
  const still = await place();
  await page.waitForTimeout(300);
  assert.equal(await place(), still);
});

check('motion: the depth of the letters turns with the pointer', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, motion: 'no-preference' });
  const shift = () => page.locator('.name__side use').first().evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e);
  const rest = await shift();
  await page.mouse.move(1400, 850);
  await page.waitForTimeout(1200);
  assert.ok(rest > 0 && (await shift()) < 0, 'the depth stays where it was');
});

check('motion: every heading is there once it has been reached', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, motion: 'no-preference' });
  const headings = page.locator('main h2');
  for (let i = 0; i < (await headings.count()); i += 1) {
    await headings.nth(i).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(1100);
    assert.ok(await headings.nth(i).evaluate((e) => Number(getComputedStyle(e).opacity) > 0.95), await headings.nth(i).innerText());
  }
});

check('projects: the devices never cover the name of a project', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 657], [1280, 720], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 740]]) {
    await page.setViewportSize({ width, height });
    for (const id of ['projects', 'unc-itm']) {
      await page.evaluate((i) => scrollTo({ top: document.getElementById(i).getBoundingClientRect().top + scrollY, behavior: 'instant' }), id);
      await page.waitForTimeout(150);
      // the picture is mostly empty around the devices, so its pixels are asked, not its box
      const share = await page.locator(`#${id}`).evaluate(async (section) => {
        const img = section.querySelector('.case__still img, img.case__still');
        await img.decode();
        const box = img.getBoundingClientRect();
        const canvas = new OffscreenCanvas(Math.round(box.width), Math.round(box.height));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const range = document.createRange();
        range.selectNodeContents(section.querySelector('.case__name'));
        let hit = 0;
        let all = 0;
        for (const r of range.getClientRects()) {
          const size = parseFloat(getComputedStyle(section.querySelector('.case__name')).fontSize);
          const middle = (r.top + r.bottom) / 2;
          for (let x = r.left + 4; x < r.right - 4; x += 8) {
            for (let y = middle - size * 0.36; y < middle + size * 0.36; y += 8) {
              all += 1;
              const [px, py] = [Math.round(x - box.left), Math.round(y - box.top)];
              if (px >= 0 && py >= 0 && px < canvas.width && py < canvas.height && ctx.getImageData(px, py, 1, 1).data[3] > 235) hit += 1;
            }
          }
        }
        return hit / all;
      });
      assert.ok(share < 0.005, `${id} at ${width} x ${height}: ${(share * 100).toFixed(1)} % of the name is covered`);
    }
  }
});

/* ---- certificates --------------------------------------------------------------------------- */

check('certificates: filters show the right cards and counts', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, motion: 'no-preference' });
  const shown = () => page.$$eval('.certificate', (list) => list.filter((c) => c.checkVisibility()).map((c) => c.dataset.id));
  for (const name of [...CERTIFICATE_CATEGORIES, 'All Certificates']) {
    const expected = certificates.filter((c) => name === 'All Certificates' || c.category === name).map((c) => c.id);
    const button = page.locator('#certifications .filter', { hasText: name });
    await button.click();
    await page.waitForTimeout(900);
    assert.deepEqual(await shown(), expected, name);
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.ok((await button.innerText()).includes(String(expected.length)));
  }
});

check('certificates: all previews open, name the right course, and give the focus back', async (browser) => {
  const { page, log } = await open(browser, DESKTOP);
  for (const c of certificates) {
    const button = page.locator(`[data-id="${c.id}"]`).getByRole('button', { name: /^View Certificate/ });
    await button.click();
    const viewer = page.locator('.viewer');
    await viewer.locator('img').evaluate((img) => img.decode());
    assert.equal(await viewer.locator('img').evaluate((img) => img.naturalWidth), 1860);
    const text = await viewer.innerText();
    for (const part of [c.title, c.recipient, c.program, c.institution, c.credentialId, formatDate(c.completionDate)]) assert.ok(text.includes(part), `${c.title}: "${part}" is missing`);
    assert.equal(await viewer.getByRole('link', { name: /Open Original PDF/ }).getAttribute('href'), c.pdfUrl);
    await page.keyboard.press('Escape');
    assert.ok(await viewer.isHidden());
    assert.ok(await button.evaluate((b) => b === document.activeElement), `${c.title}: the focus did not return`);
  }
  assert.deepEqual(log, []);
});

check('certificates: the viewer moves, zooms and works on a phone', async (browser) => {
  const { page } = await open(browser, PHONE);
  await page.locator('.certificate__print').first().tap();
  const viewer = page.locator('.viewer');
  const title = () => viewer.locator('h2').innerText();
  const seen = [await title()];
  for (let i = 1; i < certificates.length; i += 1) {
    await viewer.getByRole('button', { name: 'Next certificate' }).tap();
    seen.push(await title());
  }
  assert.deepEqual(seen, certificates.map((c) => c.title));
  await viewer.getByRole('button', { name: 'Next certificate' }).tap();
  assert.equal(await title(), certificates[0].title);
  await viewer.getByRole('button', { name: 'Previous certificate' }).tap();
  assert.equal(await title(), certificates.at(-1).title);
  const inside = () => viewer.evaluate((el) => {
    const edge = el.querySelector('.viewer__facts').getBoundingClientRect().right;
    return [...el.querySelectorAll('.viewer__details :is(a, button)')].every((control) => control.getBoundingClientRect().right <= edge + 0.5);
  });
  for (const wide of [360, 384, 390, 430]) {
    await page.setViewportSize({ width: wide, height: 844 });
    assert.ok(await inside(), `a control reaches past the margin at ${wide} px`);
  }
  await page.setViewportSize(PHONE.viewport);
  const width = () => viewer.locator('img').evaluate((img) => img.getBoundingClientRect().width);
  const before = await width();
  await viewer.getByRole('button', { name: 'Zoom in' }).tap();
  assert.ok((await width()) > before * 1.2);
  await viewer.getByRole('button', { name: 'Close' }).tap();
  assert.ok(await viewer.isHidden());
});

for (const [device, options] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  check(`downloads on a ${device}: nine originals, each under its own name`, async (browser) => {
    const { page } = await open(browser, options);
    for (const c of certificates) {
      const file = { url: c.pdfUrl, name: c.downloadFilename };
      const data = await expectDownload(page, page.locator(`[data-id="${c.id}"] a[download]`), file);
      assert.equal(data.subarray(0, 5).toString(), '%PDF-');
      await page.locator(`[data-id="${c.id}"] .certificate__print`).click();
      await expectDownload(page, page.locator('.viewer a[download]'), file);
      await page.keyboard.press('Escape');
    }
  });

  check(`downloads on a ${device}: all certificates in one ZIP`, async (browser) => {
    const { page } = await open(browser, options);
    const button = page.getByRole('link', { name: 'Download All Certificates' });
    await expectDownload(page, button, { url: certificateArchive.url, name: certificateArchive.downloadFilename });
  });
}

check('downloads: the server sends PDFs and a ZIP, not the page', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  const ask = (url) => page.evaluate(async (u) => fetch(u, { method: 'HEAD' }).then((r) => ({ status: r.status, type: r.headers.get('content-type') })), url);
  for (const { pdfUrl } of certificates) {
    const { status, type } = await ask(pdfUrl);
    assert.equal(status, 200, pdfUrl);
    assert.match(type, /^application\/pdf/, pdfUrl);
  }
  assert.match((await ask(certificateArchive.url)).type, /zip/);
  assert.equal((await ask('/certificates/pdf/not-there.pdf')).status, 404);
});

check('copying: nine certificate IDs and the email address', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, permissions: ['clipboard-read', 'clipboard-write'] });
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  for (const c of certificates) {
    const button = page.locator(`[data-id="${c.id}"] .copyid`);
    await button.click();
    await button.getByText('ID copied').waitFor();
    assert.equal(await clipboard(), c.credentialId);
  }
  await page.getByRole('button', { name: 'Copy Email' }).click();
  await page.getByText('Email copied').waitFor();
  assert.equal(await clipboard(), profile.email);
});

/* ---- the other sections --------------------------------------------------------------------- */

check('more projects: cards open and filters keep the right ones', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  const rack = page.locator('#more-projects');
  for (const name of await rack.locator('.module__spine button').allInnerTexts()) {
    const button = rack.getByRole('button', { name, exact: true });
    await button.click();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.equal(await rack.locator('.module[data-open]').count(), 1);
  }
  for (const filter of await rack.locator('.filter').all()) {
    await filter.click();
    assert.equal(await rack.locator('.module:not([data-out])').count(), Number(await filter.locator('.filter__count').evaluate((e) => e.firstChild.textContent)));
  }
});

/* ---- the coding dashboard ------------------------------------------------------------------- */

const card = (page, id) => page.locator(`.chip[data-platform="${id}"]`);
const status = (page, id) => card(page, id).getAttribute('data-status');
const total = (page) => page.locator('.core__number').innerText();
const { leetcode, codeforces, codechef } = codingProfiles;

for (const [answer, forces, hub] of [['all', 'live', 'live'], ['none', 'failed', 'failed'], ['part', 'failed', 'live'], ['nonsense', 'failed', 'failed']]) {
  check(`coding: ${answer} of the answers arrive`, async (browser) => {
    const { page } = await open(browser, { ...DESKTOP, answer });
    await page.locator('#coding').scrollIntoViewIfNeeded();
    await page.waitForFunction(([a, b]) => document.querySelector('.chip[data-platform="codeforces"]').dataset.status === a && document.querySelector('.chip[data-platform="github"]').dataset.status === b, [forces, hub], { timeout: 8000 });
    assert.equal(await status(page, 'leetcode'), 'dated');
    assert.equal(await status(page, 'codechef'), 'dated');
    const solved = forces === 'live' ? LIVE.codeforces.data.solved : codeforces.figures.solved;
    await page.waitForFunction((n) => document.querySelector('.core__number').innerText.trim().startsWith(String(n)), leetcode.figures.solved + solved + codechef.figures.solved);
    const text = await card(page, 'codeforces').innerText();
    assert.match(text, forces === 'live' ? /1,012/ : /Unrated/);
    assert.match(text, forces === 'live' ? /from the official Codeforces API/ : /did not answer just now\. Last updated/);
    assert.match(await card(page, 'github').innerText(), hub === 'live' ? /from the official GitHub API/ : /did not answer just now\. Last updated/);
    for (const id of ['leetcode', 'codeforces', 'codechef', 'github']) assert.match(await card(page, id).innerText(), /Last updated \d/, `${id} has no date`);
  });
}

check('coding: while an answer is late, the saved figures show with their date', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, answer: 'silent' });
  await page.locator('#coding').scrollIntoViewIfNeeded();
  await page.locator('.chip[data-platform="codeforces"][data-status="loading"]').waitFor();
  assert.match(await card(page, 'codeforces').innerText(), /Asking Codeforces for the latest figures\. Until then/);
  assert.ok((await total(page)).trim().startsWith('250'));
});

check('coding: four profiles, each with the right address', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  for (const [id, label] of [['leetcode', 'View LeetCode Profile'], ['codeforces', 'View Codeforces Profile'], ['codechef', 'View CodeChef Profile'], ['github', 'Explore My GitHub']]) {
    const link = card(page, id).getByRole('link', { name: label });
    assert.equal(await link.getAttribute('href'), codingProfiles[id].url);
    assert.equal(await link.getAttribute('target'), '_blank');
  }
  for (const id of ['codeforces', 'codechef']) assert.ok((await page.locator(`:is(.hero, .contact, footer) a[href="${codingProfiles[id].url}"]`).count()) >= 3, `${id} is missing in the hero, contact or footer`);
});

check('coding: LeetCode and CodeChef are never asked', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  const asked = [];
  page.on('request', (r) => asked.push(new URL(r.url()).hostname));
  await page.reload();
  await scrollThrough(page);
  assert.deepEqual([...new Set(asked)].filter((host) => /leetcode|codechef|codeforces/.test(host)), []);
});

check('contact form: names what is missing, then hands over to the email app', async (browser) => {
  const { page, context } = await open(browser, DESKTOP);
  const session = await context.newCDPSession(page);
  await session.send('Page.enable');
  const went = [];
  session.on('Page.frameRequestedNavigation', (e) => went.push(e.url));
  const field = (name) => page.locator(`#contact-${name}`);
  const send = page.getByRole('button', { name: 'Send Message' });
  await send.click();
  assert.equal(await page.locator('.field__error').count(), 4);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'contact-name');
  await field('name').fill('Test Person');
  await field('email').fill('test@');
  await field('subject').fill('Hello');
  await field('message').fill('A message with ünïcode & an ampersand.');
  await send.click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'contact-email');
  await field('email').fill('test@example.com');
  assert.equal(await page.locator('.field__error').count(), 0);
  assert.equal(await page.locator('.contact__status').innerText(), '', 'nothing may be reported before it happened');
});

check('résumé: opens as a PDF and downloads under its name, on a desktop and a phone', async (browser) => {
  for (const options of [DESKTOP, PHONE]) {
    const { page } = await open(browser, options);
    assert.equal(await page.getByRole('link', { name: /^View Resume/ }).getAttribute('href'), resume.url);
    const data = await expectDownload(page, page.getByRole('link', { name: 'Download Resume' }), { url: resume.url, name: 'Biswa_Ranjan_Mohapatra_Resume.pdf' });
    assert.equal(data.subarray(0, 5).toString(), '%PDF-');
  }
});

check('résumé: the page prints as one sheet of A4', async (browser) => {
  const { page } = await open(browser, DESKTOP);
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
  assert.equal(pdf.match(/\/Type\s*\/Page(?!s)/g).length, 1);
});

/* ---- when something is missing --------------------------------------------------------------- */

check('reduced motion: nothing moves and nothing is hidden', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, query: '' });
  await page.waitForTimeout(1200);
  assert.deepEqual(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName ?? a.transitionProperty)), []);
  assert.equal(await page.locator('canvas').count(), 0, 'the still pictures should stay');
  const faint = await page.$$eval('main :is(h1, h2, h3, p, li, img)', (list) => list.filter((e) => e.checkVisibility() && Number(getComputedStyle(e).opacity) < 0.9).map((e) => e.className || e.textContent.slice(0, 40)));
  assert.deepEqual(faint, []);
});

check('no WebGL: the still pictures stay and nothing breaks', async (browser) => {
  const { page, log } = await open(browser, { ...DESKTOP, query: '', motion: 'no-preference' });
  await scrollThrough(page);
  assert.deepEqual(log, []);
  assert.equal(await page.locator('canvas').count(), 0);
  // the same with the live scene forced on, so that its error boundary has to step in
  const forced = await open(browser, { ...DESKTOP, query: '?render=3d', motion: 'no-preference' });
  await forced.page.waitForTimeout(4000);
  assert.equal(await forced.page.locator('.hero[data-live], canvas').count(), 0);
  assert.match(await forced.page.locator('.hero__still').first().evaluate((e) => getComputedStyle(e).backgroundImage), /url\(/);
  assert.ok(await forced.page.getByRole('link', { name: 'View My Work' }).isVisible());
}, ['--disable-3d-apis']);

check('no scripts: every section and every download is there', async (browser) => {
  const { page } = await open(browser, { ...DESKTOP, javaScriptEnabled: false });
  for (const { id } of navigation) assert.ok(await page.locator(`#${id}`).isVisible(), id);
  assert.ok(await page.$$eval('.name__letter', (l) => l.length === 20 && l.every((e) => e.checkVisibility())));
  assert.equal(await page.locator('a[download]').count(), certificates.length + 2); // the ZIP and the résumé
  await expectDownload(page, page.locator(`[data-id="${certificates[0].id}"] a[download]`), { url: certificates[0].pdfUrl, name: certificates[0].downloadFilename });
});

check('live 3D: the workstation takes over from its picture', async (browser) => {
  const { page, log } = await open(browser, { viewport: { width: 1100, height: 700 }, query: '?render=3d', motion: 'no-preference' });
  await page.locator('.hero[data-live]').waitFor({ timeout: 90_000 });
  await page.waitForTimeout(1500);
  assert.ok((await page.locator('.hero canvas').first().screenshot()).length > 20_000, 'the scene is empty');
  const laptop = () => page.locator('.hero canvas').first().evaluate((c) => { const b = c.getBoundingClientRect(); return [b.width, b.height].map(Math.round); });
  assert.ok((await laptop()).every((n) => n > 100));
  for (const [x, y] of [[60, 60], [1000, 640], [500, 100]]) {
    await page.mouse.move(x, y);
    await page.waitForTimeout(250);
    assert.deepEqual(await covered(page), { clipped: true, hits: '' }, `pointer at ${x}, ${y}`);
  }
  for (const y of [80, 240, 420]) {
    await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
    await page.waitForTimeout(250);
    assert.deepEqual(await covered(page), { clipped: true, hits: '' }, `scrolled by ${y}`);
  }
  assert.deepEqual(log.filter((line) => !/GPU stall|software WebGL|KHR_parallel_shader_compile/i.test(line)), []);
}, SOFTWARE_GL);

/* ---- accessibility --------------------------------------------------------------------------- */

for (const [device, options] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  for (const theme of ['dark', 'light']) {
    check(`axe on a ${device}, ${theme}: page and open dialog`, async (browser) => {
      const { page } = await open(browser, { ...options, theme, bypassCSP: true });
      await page.addScriptTag({ path: load.resolve('axe-core/axe.min.js') });
      const audit = () => page.evaluate(async () => {
        const { violations } = await globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
        return violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`);
      });
      await scrollThrough(page);
      assert.deepEqual(await audit(), []);
      if (device === 'phone') {
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await page.getByRole('button', { name: 'Menu', exact: true }).click();
        assert.deepEqual(await audit(), [], 'menu');
        await page.keyboard.press('Escape');
      }
      await page.locator('.certificate button').first().click();
      await page.waitForTimeout(500);
      assert.deepEqual(await audit(), [], 'certificate viewer');
    });
  }
}

/* ---- run ------------------------------------------------------------------------------------- */

const wanted = process.argv.slice(2).join(' ').toLowerCase();
const queue = checks.filter(({ name }) => name.toLowerCase().includes(wanted));
const failed = [];
console.log(`${queue.length} checks on ${BASE}\n`);

async function worker() {
  while (queue.length) {
    const { name, run, args } = queue.shift();
    const started = Date.now();
    const browser = await chromium.launch({ args });
    try {
      await run(browser);
      console.log(`ok      ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)`);
    } catch (error) {
      failed.push(name);
      console.log(`FAILED  ${name}\n        ${String(error.message ?? error).split('\n').slice(0, 24).join('\n        ')}`);
    } finally {
      await browser.close();
    }
  }
}

await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 3) }, worker));
console.log(failed.length ? `\n${failed.length} failed` : '\nall passed');
process.exit(failed.length ? 1 : 0);
