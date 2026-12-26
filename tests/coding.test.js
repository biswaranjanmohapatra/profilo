import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { GET } from '../api/coding.js';
import { codingProfiles } from '../src/data/codingProfiles.js';
import { normaliseCodeforces } from '../src/services/codeforces.js';
import { loadCoding, savedFigures } from '../src/services/coding.js';

const at = (iso) => Date.parse(iso) / 1000;
const submission = (contestId, index, verdict, when, rating = 800) => ({ verdict, creationTimeSeconds: at(when), problem: { contestId, index, name: 'x', rating } });

/* ----- Codeforces figures ----- */

test('a problem accepted twice counts once, and a wrong answer does not count', () => {
  const figures = normaliseCodeforces({ handle: 'x' }, [], [
    submission(1, 'A', 'OK', '2026-09-05T10:00:00Z'),
    submission(1, 'A', 'OK', '2026-09-06T10:00:00Z'),
    submission(1, 'B', 'WRONG_ANSWER', '2026-09-06T10:00:00Z'),
    submission(2, 'A', 'OK', '2026-09-06T20:00:00Z', 1200),
  ]);
  assert.equal(figures.solved, 2);
  assert.equal(figures.accepted, 3);
  assert.equal(figures.submissions, 4);
  assert.deepEqual(figures.levels, [{ rating: 800, solved: 1 }, { rating: 1200, solved: 1 }]);
  // 20:00 in London is the next day in Bhubaneswar
  assert.deepEqual(figures.days, { '2026-09-05': 1, '2026-09-06': 2, '2026-09-07': 1 });
});

test('no contest means no rating, never a zero', () => {
  const { rating, rank, maxRating, contests } = normaliseCodeforces({ handle: 'x' }, [], []);
  assert.deepEqual({ rating, rank, maxRating, contests }, { rating: null, rank: null, maxRating: null, contests: [] });
});

test('contests are kept in order with their date, place and new rating', () => {
  const { rating, contests } = normaliseCodeforces({ rating: 812, rank: 'newbie', maxRating: 812 }, [{ contestName: 'Round 1', ratingUpdateTimeSeconds: at('2027-01-05T17:00:00Z'), newRating: 812, rank: 9000 }], []);
  assert.equal(rating, 812);
  assert.deepEqual(contests, [{ name: 'Round 1', on: '2027-01-05', rating: 812, place: 9000 }]);
});

test('the saved figures add up', () => {
  const { leetcode, codeforces, codechef } = codingProfiles;
  assert.equal(leetcode.figures.difficulty.reduce((sum, d) => sum + d.solved, 0), leetcode.figures.solved);
  assert.ok(leetcode.figures.topics.every((t, i, all) => i === 0 || all[i - 1].solved >= t.solved));
  const total = (days) => Object.values(days).reduce((a, b) => a + b, 0);
  assert.equal(total(codeforces.figures.days), codeforces.figures.submissions);
  assert.equal(codeforces.figures.levels.reduce((sum, l) => sum + l.solved, 0), codeforces.figures.solved);
  assert.ok(codechef.figures.provisional === codechef.figures.contests.length < 5, 'a CodeChef rating is provisional until five rated contests');
  for (const { checkedOn } of [leetcode, codeforces, codechef]) assert.match(checkedOn, /^\d{4}-\d\d-\d\d$/);
});

/* ----- the server function ----- */

const user = { login: codingProfiles.github.username, public_repos: 20, followers: 0 };
const repos = [{ name: 'one', language: 'TypeScript', stargazers_count: 0, pushed_at: '2026-12-01T00:00:00Z' }];
let answers;
let asked;
let store;
const { fetch: realFetch, setTimeout: realTimeout } = globalThis;
const { error: realError } = console;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

beforeEach(() => {
  asked = [];
  store = new Map();
  answers = {
    'user.info': () => json({ status: 'OK', result: [{ handle: 'Biswa_Ranjan' }] }),
    'user.rating': () => json({ status: 'OK', result: [] }),
    'user.status': () => json({ status: 'OK', result: [submission(1, 'A', 'OK', '2026-09-05T10:00:00Z')] }),
    [user.login]: () => json(user),
    repos: () => json(repos),
    public: () => json([]),
    coding: () => json({ codeforces: { ok: false }, github: { ok: false } }),
  };
  globalThis.fetch = async (url, options) => {
    asked.push({ url: String(url), headers: options?.headers ?? {} });
    return answers[new URL(url, 'http://localhost').pathname.split('/').at(-1)]();
  };
  // the pauses for Codeforces take no time here
  globalThis.setTimeout = (run, ms, ...rest) => realTimeout(run, ms === 2100 ? 0 : ms, ...rest);
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  console.error = () => {};
});
afterEach(() => {
  globalThis.fetch = realFetch;
  globalThis.setTimeout = realTimeout;
  console.error = realError;
  delete globalThis.localStorage;
  delete process.env.GITHUB_TOKEN;
});

test('/api/coding answers for both platforms and is kept for six hours', async () => {
  const response = await GET();
  const body = await response.json();
  assert.equal(body.codeforces.data.solved, 1);
  assert.equal(body.github.data.publicRepos, 20);
  assert.match(response.headers.get('cache-control'), /s-maxage=21600/);
  assert.ok(asked.every(({ url }) => /^https:\/\/(codeforces\.com\/api|api\.github\.com)\//.test(url)), 'only the two official APIs are asked');
});

test('/api/coding: one platform can fail without the other, and is asked again soon', async () => {
  answers['user.rating'] = () => json({ status: 'FAILED', comment: 'Call limit exceeded' });
  let response = await GET();
  let body = await response.json();
  assert.deepEqual(body.codeforces, { ok: false });
  assert.equal(body.github.ok, true);
  assert.match(response.headers.get('cache-control'), /s-maxage=600/);

  answers.repos = () => json({ message: 'rate limit' }, 403);
  response = await GET();
  body = await response.json();
  assert.deepEqual(body, { codeforces: { ok: false }, github: { ok: false } });
});

test('/api/coding: a token goes to GitHub only and never into the answer', async () => {
  process.env.GITHUB_TOKEN = 'secret-for-the-test';
  const text = await (await GET()).text();
  assert.ok(!text.includes('secret-for-the-test'));
  for (const { url, headers } of asked) assert.equal('Authorization' in headers, url.startsWith('https://api.github.com/'), url);
});

/* ----- the browser's side ----- */

const live = (data) => ({ ok: true, data, checkedAt: Date.parse('2027-01-02T10:00:00Z') });
const forces = { ...codingProfiles.codeforces.figures, solved: 41 };

test('a fresh answer is shown and remembered', async () => {
  answers.coding = () => json({ codeforces: live(forces), github: live({ publicRepos: 22, languages: [{ name: 'Java', repos: 1 }] }) });
  const first = await loadCoding();
  assert.equal(first.codeforces.status, 'live');
  assert.equal(first.codeforces.data.solved, 41);
  assert.equal(first.github.data.publicRepos, 22);
  assert.equal(asked.length, 1, 'one request is enough');

  // later both are down: the remembered answer is used, with its own date, and is not called live
  answers.coding = () => new Response('', { status: 503 });
  answers[user.login] = () => json({}, 500);
  const second = await loadCoding();
  assert.equal(second.codeforces.status, 'failed');
  assert.equal(second.codeforces.data.solved, 41);
  assert.equal(second.codeforces.checkedAt, Date.parse('2027-01-02T10:00:00Z'));
});

test('without a server the browser asks GitHub itself', async () => {
  answers.coding = () => {
    throw new TypeError('offline');
  };
  const { github, codeforces } = await loadCoding();
  assert.equal(github.status, 'live');
  assert.equal(github.data.publicRepos, 20);
  assert.equal(codeforces.status, 'failed');
  assert.deepEqual(codeforces.data, codingProfiles.codeforces.figures);
});

test('an answer that makes no sense is not shown', async () => {
  answers.coding = () => json({ codeforces: live({ solved: 'many' }), github: live({ publicRepos: 5 }) });
  const { codeforces, github } = await loadCoding();
  assert.equal(codeforces.status, 'failed');
  assert.deepEqual(codeforces.data, codingProfiles.codeforces.figures);
  assert.equal(github.status, 'failed');
});

test('LeetCode and CodeChef are never asked', async () => {
  await loadCoding();
  assert.ok(asked.every(({ url }) => !/leetcode|codechef/i.test(url)));
  assert.equal(savedFigures().leetcode.status, 'dated');
  assert.equal(savedFigures().codechef.status, 'dated');
});
