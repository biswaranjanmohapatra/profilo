/*
 * What the browser does for the coding section. It asks /api/coding once. For every platform the
 * first of these that works is shown, each with its own date: the fresh answer, GitHub's API asked
 * directly, the last good answer this browser has seen, the dated figures in codingProfiles.js.
 */
import { codingProfiles } from '../data/codingProfiles.js';
import { githubSnapshot } from '../data/githubSnapshot.js';
import { loadCodechef } from './codechef.js';
import { loadGithub } from './github.js';
import { loadLeetcode } from './leetcode.js';

const KEY = 'brm-coding-v1';
const TIMEOUT = 25_000; // a cold answer takes about five seconds, because Codeforces is asked in turn

const saved = (data, checkedOn, status) => ({ status, data, checkedAt: Date.parse(checkedOn) });

/** Figures that need no request. `status` is what the live platforms say about themselves meanwhile. */
export const savedFigures = (status = 'saved') => ({
  leetcode: loadLeetcode(),
  codeforces: saved(codingProfiles.codeforces.figures, codingProfiles.codeforces.checkedOn, status),
  codechef: loadCodechef(),
  github: saved(githubSnapshot, githubSnapshot.takenOn, status),
});

function readLastGood() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

function keep(answers) {
  try {
    localStorage.setItem(KEY, JSON.stringify(answers));
  } catch {
    // storage can be full or switched off; the page works without it
  }
}

const isFigures = { codeforces: (d) => Number.isInteger(d?.solved) && Array.isArray(d.contests), github: (d) => Number.isInteger(d?.publicRepos) && Array.isArray(d.languages) && d.languages.length > 0 };

export async function loadCoding() {
  let answer = {};
  try {
    const response = await fetch('/api/coding', { signal: AbortSignal.timeout(TIMEOUT) });
    if (response.ok) answer = await response.json();
  } catch {
    // offline, too slow, or not JSON: the figures below are used
  }

  if (!answer.github?.ok) {
    answer.github = await loadGithub(codingProfiles.github.username).then(
      ({ data, checkedAt }) => ({ ok: true, data, checkedAt }),
      () => null,
    );
  }

  const result = savedFigures('failed');
  const lastGood = readLastGood();
  for (const id of ['codeforces', 'github']) {
    const live = answer[id];
    if (live?.ok && isFigures[id](live.data)) {
      lastGood[id] = { data: live.data, checkedAt: live.checkedAt };
      result[id] = { status: 'live', ...lastGood[id] };
    } else if (isFigures[id](lastGood[id]?.data) && lastGood[id].checkedAt > result[id].checkedAt) {
      result[id] = { status: 'failed', ...lastGood[id] };
    }
  }
  keep(lastGood);
  return result;
}
