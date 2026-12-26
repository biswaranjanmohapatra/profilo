/*
 * GET /api/coding: figures from the official Codeforces and GitHub APIs, for the "Beyond the Code"
 * section. The accounts are fixed here, so this cannot be used to ask about anybody else.
 *
 * Vercel's edge network keeps an answer for six hours, so both APIs are asked a few times a day
 * however many people visit. One platform can fail without the other: it then says `ok: false`, and
 * the page keeps the figures it has. No key is needed. If GITHUB_TOKEN is set in the project's
 * settings it raises GitHub's hourly limit; it is read here, on the server, and never sent out.
 */
import { codingProfiles } from '../src/data/codingProfiles.js';
import { CODEFORCES_API, normaliseCodeforces } from '../src/services/codeforces.js';
import { GITHUB_API, summarise } from '../src/services/github.js';

export const config = { maxDuration: 30 };

const SIX_HOURS = 6 * 60 * 60;
const TEN_MINUTES = 10 * 60;
const TIMEOUT = 7000;
const CODEFORCES_PAUSE = 2100; // Codeforces allows one request every two seconds

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function getJson(url, headers = {}) {
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'portfolio', ...headers }, signal: AbortSignal.timeout(TIMEOUT) });
  if (!response.ok) throw new Error(`${new URL(url).hostname} answered ${response.status}`);
  return response.json();
}

async function codeforces(pause) {
  const handle = codingProfiles.codeforces.username;
  const ask = async (method) => {
    const { status, result, comment } = await getJson(`${CODEFORCES_API}/${method}`);
    if (status !== 'OK') throw new Error(`Codeforces: ${comment}`);
    return result;
  };
  const [user] = await ask(`user.info?handles=${handle}`);
  await wait(pause);
  const contests = await ask(`user.rating?handle=${handle}`);
  await wait(pause);
  return normaliseCodeforces(user, contests, await ask(`user.status?handle=${handle}`));
}

async function github() {
  const token = process.env.GITHUB_TOKEN;
  const headers = { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) };
  const path = `${GITHUB_API}/users/${codingProfiles.github.username}`;
  return summarise(...(await Promise.all([getJson(path, headers), getJson(`${path}/repos?per_page=100&sort=pushed`, headers), getJson(`${path}/events/public?per_page=40`, headers)])));
}

const settle = (work) =>
  work.then(
    (data) => ({ ok: true, data, checkedAt: Date.now() }),
    (error) => {
      console.error(error.message);
      return { ok: false };
    },
  );

export async function collect({ pause = CODEFORCES_PAUSE } = {}) {
  const [forces, hub] = await Promise.all([settle(codeforces(pause)), settle(github())]);
  return { codeforces: forces, github: hub };
}

export async function GET() {
  const body = await collect();
  const complete = Object.values(body).every(({ ok }) => ok);
  const keep = complete ? `s-maxage=${SIX_HOURS}, stale-while-revalidate=${4 * SIX_HOURS}` : `s-maxage=${TEN_MINUTES}`;
  return Response.json(body, { headers: { 'Cache-Control': `public, max-age=0, ${keep}` } });
}
