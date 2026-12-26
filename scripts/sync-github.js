/*
 * npm run sync:github
 * Refreshes src/data/githubSnapshot.js from the public GitHub API and the public contribution
 * calendar. Works without a token; set GITHUB_TOKEN if you run it more than 60 times an hour.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { codingProfiles } from '../src/data/codingProfiles.js';
import { summarise } from '../src/services/github.js';

const githubUser = codingProfiles.github.username;

const DAY = 24 * 60 * 60 * 1000;

/** Reads the calendar GitHub shows on the profile page. Returns whole weeks from a Sunday to the last day. */
export function readCalendar(html) {
  const tips = new Map([...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?/g)].map(([, id, n]) => [id, n === 'No' ? 0 : Number(n.replaceAll(',', ''))]));
  const days = [];
  for (const [cell] of html.matchAll(/<td[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = cell.match(/data-date="([^"]+)"/)[1];
    const count = tips.get(cell.match(/\bid="([^"]+)"/)?.[1]);
    if (count === undefined) throw new Error(`No count for ${date}: GitHub changed its calendar`);
    days.push({ date, count });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 360) throw new Error(`Only ${days.length} days found: GitHub changed its calendar`);
  days.forEach(({ date }, i) => {
    if (Date.parse(date) - Date.parse(days[0].date) !== i * DAY) throw new Error(`The calendar has a gap before ${date}`);
  });
  if (new Date(days[0].date).getUTCDay() !== 0) throw new Error('The calendar no longer starts on a Sunday');
  return { from: days[0].date, to: days.at(-1).date, total: days.reduce((sum, d) => sum + d.count, 0), counts: days.map((d) => d.count) };
}

export function snapshotFile({ publicRepos, followers, stars, languages }, calendar, today) {
  const rows = languages.map(({ name, repos }) => `    { name: '${name}', repos: ${repos} },`).join('\n');
  return `/*
 * Written by \`npm run sync:github\` from the public GitHub API and profile page. Do not edit by hand.
 * The site shows these figures with their date, and replaces what it can with live ones.
 */
export const githubSnapshot = {
  takenOn: '${today}',
  publicRepos: ${publicRepos},
  followers: ${followers},
  stars: ${stars},
  // main language of the public repositories that have one
  languages: [
${rows}
  ],
};

/** Contributions per day from the public profile calendar. The first entry is a Sunday. */
export const contributions = {
  from: '${calendar.from}',
  to: '${calendar.to}',
  total: ${calendar.total},
  // prettier-ignore
  counts: [${calendar.counts.join(',')}],
};
`;
}

async function get(url, as) {
  const token = process.env.GITHUB_TOKEN;
  const api = url.startsWith('https://api.github.com');
  const response = await fetch(url, { headers: { 'User-Agent': 'portfolio-sync', ...(api && token && { Authorization: `Bearer ${token}` }) } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response[as]();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const api = `https://api.github.com/users/${githubUser}`;
  const [user, repos, page] = await Promise.all([get(api, 'json'), get(`${api}/repos?per_page=100`, 'json'), get(`https://github.com/users/${githubUser}/contributions`, 'text')]);
  const file = new URL('../src/data/githubSnapshot.js', import.meta.url);
  const next = snapshotFile(summarise(user, repos, []), readCalendar(page), new Date().toISOString().slice(0, 10));
  const changed = next !== (await readFile(file, 'utf8'));
  await writeFile(file, next);
  console.log(changed ? 'src/data/githubSnapshot.js updated' : 'Nothing changed');
}
