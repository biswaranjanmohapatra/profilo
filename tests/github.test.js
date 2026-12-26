import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import { readCalendar, snapshotFile } from '../scripts/sync-github.js';
import { contributions, githubSnapshot } from '../src/data/github.js';
import { loadGithub, summarise } from '../src/services/github.js';
import { pathOf } from './helpers.js';

const user = { login: 'biswa', public_repos: 3, followers: 2 };
const repos = [
  { name: 'one', language: 'TypeScript', stargazers_count: 1, pushed_at: '2026-12-01T00:00:00Z' },
  { name: 'two', language: 'TypeScript', stargazers_count: 0, pushed_at: '2026-11-01T00:00:00Z' },
  { name: 'three', language: null, stargazers_count: 4, pushed_at: '2026-10-01T00:00:00Z' },
];
const events = [
  { type: 'PushEvent', repo: { name: 'biswa/one' }, payload: {}, created_at: '2026-12-02T00:00:00Z' },
  { type: 'PushEvent', repo: { name: 'biswa/one' }, payload: {}, created_at: '2026-12-01T00:00:00Z' },
  { type: 'PullRequestEvent', repo: { name: 'biswa/two' }, payload: { action: 'closed', pull_request: { merged: false } }, created_at: '2026-11-30T00:00:00Z' },
  { type: 'PullRequestEvent', repo: { name: 'biswa/two' }, payload: { action: 'closed', pull_request: { merged: true } }, created_at: '2026-11-29T00:00:00Z' },
  { type: 'GollumEvent', repo: { name: 'biswa/two' }, payload: {}, created_at: '2026-11-28T00:00:00Z' },
  { type: 'CreateEvent', repo: { name: 'team/app' }, payload: { ref_type: 'repository' }, created_at: '2026-11-27T00:00:00Z' },
];

test('summarise counts what is there and skips what it does not know', () => {
  const summary = summarise(user, repos, events);
  assert.deepEqual(summary.languages, [{ name: 'TypeScript', repos: 2 }]);
  assert.equal(summary.stars, 5);
  assert.deepEqual(
    summary.activity.map((a) => `${a.phrase} ${a.name}`),
    ['Pushed to one', 'Merged a pull request in two', 'Created team/app'],
  );
  assert.equal(summary.activity[2].href, 'https://github.com/team/app');
});

/* ----- the browser side: cache, limits, being offline ----- */

const answers = { [`/users/biswa`]: user, '/users/biswa/repos': repos, '/users/biswa/events/public': events };
let store;
let calls;
let refuse;
beforeEach(() => {
  store = new Map();
  calls = 0;
  refuse = null;
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  globalThis.fetch = async (url) => {
    calls += 1;
    if (refuse) return refuse();
    return { ok: true, json: async () => answers[new URL(url).pathname] };
  };
});
const { fetch: realFetch } = globalThis;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete globalThis.localStorage;
});

test('answers are kept for an hour', async () => {
  const first = await loadGithub('biswa');
  assert.equal(first.data.publicRepos, 3);
  assert.equal(calls, 3);
  await loadGithub('biswa');
  assert.equal(calls, 3);
});

test('after a refusal GitHub is left alone until the time it names', async () => {
  const reset = Math.floor(Date.now() / 1000) + 900;
  refuse = () => ({ ok: false, status: 403, headers: new Headers({ 'x-ratelimit-reset': String(reset) }) });
  await assert.rejects(loadGithub('biswa'), /403/);
  const before = calls;
  refuse = null;
  await assert.rejects(loadGithub('biswa'), /wait/);
  assert.equal(calls, before);
});

test('older answers are better than none', async () => {
  await loadGithub('biswa');
  const [key, value] = [...store][0];
  store.set(key, JSON.stringify({ ...JSON.parse(value), checkedAt: Date.now() - 2 * 60 * 60 * 1000 }));
  refuse = () => {
    throw new TypeError('offline');
  };
  assert.equal((await loadGithub('biswa')).data.publicRepos, 3);
});

/* ----- npm run sync:github ----- */

const calendarPage = ({ from, counts }) =>
  counts
    .map((n, i) => {
      const date = new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10);
      const id = `contribution-day-component-${i % 7}-${Math.floor(i / 7)}`;
      return `<td tabindex="0" data-ix="${i}" style="width: 10px" data-date="${date}" id="${id}" data-level="1" class="ContributionCalendar-day"></td>
      <tool-tip id="tip-${i}" for="${id}" popover="manual" class="sr-only">${n || 'No'} contribution${n === 1 ? '' : 's'} on some day.</tool-tip>`;
    })
    .sort(() => Math.random() - 0.5) // GitHub lists the days row by row, not in order
    .join('\n');

test('the calendar is read from the profile page', () => {
  assert.deepEqual(readCalendar(calendarPage(contributions)), { from: contributions.from, to: contributions.to, total: contributions.total, counts: contributions.counts });
  assert.throws(() => readCalendar('<html></html>'), /calendar/);
  assert.throws(() => readCalendar(calendarPage(contributions).replace(/for="contribution-day-component-3-20"/, 'for="gone"')), /calendar/);
});

test('the script writes exactly the file that is in the repository', () => {
  const { takenOn, ...rest } = githubSnapshot;
  assert.equal(snapshotFile(rest, contributions, takenOn), readFileSync(pathOf('src/data/githubSnapshot.js'), 'utf8'));
});
