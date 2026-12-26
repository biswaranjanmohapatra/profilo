/*
 * Written by `npm run sync:github` from the public GitHub API and profile page. Do not edit by hand.
 * The site shows these figures with their date, and replaces what it can with live ones.
 */
export const githubSnapshot = {
  takenOn: '2026-12-26',
  publicRepos: 19,
  followers: 0,
  stars: 0,
  // main language of the public repositories that have one
  languages: [
    { name: 'TypeScript', repos: 13 },
    { name: 'Java', repos: 1 },
    { name: 'JavaScript', repos: 1 },
  ],
};

/** Contributions per day from the public profile calendar. The first entry is a Sunday. */
export const contributions = {
  from: '2025-12-21',
  to: '2026-12-26',
  total: 430,
  // prettier-ignore
  counts: [1,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,3,12,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,1,2,1,1,1,1,1,1,1,2,1,1,2,1,3,1,1,1,1,1,1,1,2,2,1,1,1,13,5,5,6,2,3,2,1,2,1,1,1,1,1,24,1,1,1,1,1,1,1,5,10,3,13,6,1,2,6,1,1,1,16,5,9,9,1,1,1,18,2,10,3,1,1,6,1,1,2,1,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,16,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,2,1,1,0,0,0,3,3,2,1,1,0,1,1,0,2,0,1,6,3,0,1,2,1,1,1,0,1,4,1,2,1,0,1,9,6,0,1,1,0,1,1,0,0,0,0,0,2,0,5,0,0,0,18,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,2,0,0,0,0,9,1,1,5,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,7,4,0,0,1],
};
