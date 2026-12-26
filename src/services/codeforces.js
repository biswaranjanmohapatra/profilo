/*
 * Codeforces has an official public API, https://codeforces.com/apiHelp: no key, one request every
 * two seconds. It is asked from api/coding.js only. This file turns its answers into our figures.
 */
export const CODEFORCES_API = 'https://codeforces.com/api';

const DAY_SHIFT = 5.5 * 3600; // days are counted in Indian time
const dayOf = (seconds) => new Date((seconds + DAY_SHIFT) * 1000).toISOString().slice(0, 10);
const countBy = (list, key) => list.reduce((counts, item) => ({ ...counts, [key(item)]: (counts[key(item)] ?? 0) + 1 }), {});

/** user.info, user.rating and user.status in; what the card shows out. A missing rating stays null. */
export function normaliseCodeforces(user, contests, submissions) {
  const accepted = submissions.filter((s) => s.verdict === 'OK');
  // a problem that was accepted twice is one solved problem
  const unique = new Map(accepted.map(({ problem }) => [`${problem.contestId ?? problem.problemsetName}-${problem.index}`, problem]));
  const levels = countBy([...unique.values()].filter((p) => p.rating), (p) => p.rating);

  return {
    rating: user.rating ?? null,
    rank: user.rank ?? null,
    maxRating: user.maxRating ?? null,
    contests: contests.map((c) => ({ name: c.contestName, on: dayOf(c.ratingUpdateTimeSeconds), rating: c.newRating, place: c.rank })),
    solved: unique.size,
    accepted: accepted.length,
    submissions: submissions.length,
    levels: Object.entries(levels).map(([rating, solved]) => ({ rating: Number(rating), solved })),
    days: countBy(submissions, (s) => dayOf(s.creationTimeSeconds)),
  };
}
