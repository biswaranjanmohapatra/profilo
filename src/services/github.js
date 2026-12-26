/*
 * Figures from the public GitHub API. `summarise` is used by api/coding.js and by the browser.
 * `loadGithub` is the browser's way around a server that does not answer. There is no token here on
 * purpose: anything in this file reaches the visitor's browser. Anonymous visitors get 60 requests
 * an hour, so answers are kept for an hour, and after a refusal GitHub is left alone until it says
 * we may ask again.
 */
export const GITHUB_API = 'https://api.github.com';
const KEY = 'brm-github-v1';
const HOUR = 60 * 60 * 1000;

const phrases = {
  PushEvent: () => 'Pushed to',
  PullRequestEvent: ({ action, pull_request: pr }) => (action === 'opened' ? 'Opened a pull request in' : pr?.merged || action === 'merged' ? 'Merged a pull request in' : null),
  PullRequestReviewEvent: () => 'Reviewed a pull request in',
  CreateEvent: ({ ref_type: type }) => (type === 'repository' ? 'Created' : type === 'branch' ? 'Started a branch in' : 'Tagged a version of'),
  ReleaseEvent: () => 'Published a release of',
  IssuesEvent: ({ action }) => (action === 'opened' ? 'Opened an issue in' : null),
  IssueCommentEvent: () => 'Commented in',
  ForkEvent: () => 'Forked',
  WatchEvent: () => 'Starred',
};

/** Turns three API answers into what the section shows. */
export function summarise(user, repos, events) {
  const languages = new Map();
  for (const { language } of repos) if (language) languages.set(language, (languages.get(language) ?? 0) + 1);

  const activity = [];
  for (const { type, payload, repo, created_at: at } of events) {
    const phrase = phrases[type]?.(payload ?? {});
    const name = repo.name.replace(`${user.login}/`, '');
    if (!phrase || activity.some((a) => a.phrase === phrase && a.name === name)) continue;
    activity.push({ phrase, name, href: `https://github.com/${repo.name}`, on: at });
    if (activity.length === 4) break;
  }

  return {
    publicRepos: user.public_repos,
    followers: user.followers,
    stars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    languages: [...languages].map(([name, count]) => ({ name, repos: count })).sort((a, b) => b.repos - a.repos),
    pushedOn: Object.fromEntries(repos.map((r) => [r.name, r.pushed_at])),
    activity,
  };
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

function writeCache(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // storage can be full or switched off; the page works without it
  }
}

async function get(path) {
  const response = await fetch(GITHUB_API + path, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(8000) });
  if (response.ok) return response.json();
  const error = new Error(`GitHub answered ${response.status}`);
  if (response.status === 403 || response.status === 429) error.retryAt = Number(response.headers.get('x-ratelimit-reset')) * 1000 || Date.now() + HOUR;
  throw error;
}

/** Resolves with { data, checkedAt }, from the cache when it is fresh. Rejects when there is nothing live to show. */
export async function loadGithub(user) {
  const cache = readCache();
  if (cache.user !== user) cache.data = undefined;
  const fresh = cache.data && Date.now() - cache.checkedAt < HOUR;
  if (fresh || (cache.data && cache.retryAt > Date.now())) return cache;
  if (cache.retryAt > Date.now()) throw new Error('GitHub asked us to wait');

  try {
    const [profile, repos, events] = await Promise.all([
      get(`/users/${user}`),
      get(`/users/${user}/repos?per_page=100&sort=pushed`),
      get(`/users/${user}/events/public?per_page=40`),
    ]);
    const next = { user, data: summarise(profile, repos, events), checkedAt: Date.now() };
    writeCache(next);
    return next;
  } catch (error) {
    if (error.retryAt) writeCache({ ...cache, user, retryAt: error.retryAt });
    if (cache.data) return cache;
    throw error;
  }
}
