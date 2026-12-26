/*
 * The coding profiles, in one place. Figures with a date were read from the public profile on that
 * day. Codeforces and GitHub are refreshed through their official APIs (api/coding.js), and the
 * figures here are what visitors see until the answer arrives, or when there is none.
 * LeetCode and CodeChef have no open API and forbid scraping, so their figures are updated by hand.
 */
export const codingProfiles = {
  leetcode: {
    name: 'LeetCode',
    username: 'biswa_ranjan_mohapatra_10',
    url: 'https://leetcode.com/u/biswa_ranjan_mohapatra_10/',
    checkedOn: '2026-12-26',
    figures: {
      solved: 203,
      difficulty: [
        { name: 'Easy', solved: 115 },
        { name: 'Medium', solved: 77 },
        { name: 'Hard', solved: 11 },
      ],
      contest: { rating: 1440, attended: 3 },
      ranking: 883976,
      badges: ['50 Days Badge 2026', '100 Days Badge 2026'],
      languages: [
        { name: 'Java', solved: 199 },
        { name: 'MySQL', solved: 4 },
        { name: 'Python', solved: 1 },
      ],
      topics: [
        { name: 'Array', solved: 108 },
        { name: 'Math', solved: 38 },
        { name: 'Hash Table', solved: 34 },
        { name: 'Two Pointers', solved: 33 },
        { name: 'String', solved: 31 },
        { name: 'Tree', solved: 25 },
        { name: 'Dynamic Programming', solved: 20 },
        { name: 'Divide and Conquer', solved: 9 },
        { name: 'Backtracking', solved: 5 },
      ],
    },
  },

  codeforces: {
    name: 'Codeforces',
    username: 'Biswa_Ranjan',
    url: 'https://codeforces.com/profile/Biswa_Ranjan',
    checkedOn: '2026-12-26',
    // the shape normaliseCodeforces() returns
    figures: {
      rating: null,
      rank: null,
      maxRating: null,
      contests: [],
      solved: 27,
      accepted: 30,
      submissions: 43,
      levels: [{ rating: 800, solved: 24 }, { rating: 1000, solved: 2 }, { rating: 1200, solved: 1 }],
      days: {
        '2026-09-05': 2,
        '2026-09-07': 12,
        '2026-09-08': 3,
        '2026-09-09': 1,
        '2026-09-10': 6,
        '2026-09-11': 3,
        '2026-09-12': 1,
        '2026-09-15': 1,
        '2026-09-16': 4,
        '2026-09-17': 3,
        '2026-09-18': 1,
        '2026-09-19': 1,
        '2026-10-07': 1,
        '2026-10-09': 2,
        '2026-10-11': 1,
        '2026-11-05': 1,
      },
    },
  },

  codechef: {
    name: 'CodeChef',
    username: 'biswa_ranjan_7',
    url: 'https://www.codechef.com/users/biswa_ranjan_7',
    checkedOn: '2026-12-26',
    figures: {
      solved: 20,
      // CodeChef calls a rating provisional until five rated contests
      rating: 970,
      provisional: true,
      highest: 970,
      stars: 1,
      division: 4,
      globalRank: 147782,
      countryRank: 143475,
      contests: [{ name: 'Starters 258', on: '2026-09-30', rating: 970, place: 15472 }],
      challenges: [{ name: 'Monday Munch, DSA Challenge 021', on: '2026-09-21', place: 2993 }],
      days: {
        '2026-01-20': 20,
        '2026-05-28': 3,
        '2026-09-17': 8,
        '2026-09-19': 1,
        '2026-09-20': 2,
        '2026-09-21': 5,
        '2026-09-22': 2,
        '2026-09-26': 1,
        '2026-09-30': 5,
      },
    },
  },

  github: {
    name: 'GitHub',
    username: 'biswaranjanmohapatra',
    url: 'https://github.com/biswaranjanmohapatra',
  },
};
