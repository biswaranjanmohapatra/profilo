import { codingProfiles } from '../data/codingProfiles.js';

/*
 * LeetCode offers no public API to other sites, and its terms forbid crawling and scraping. So
 * nothing is fetched here: the card shows the figures read from the profile on the date it names.
 * To update them, edit `leetcode.figures` in src/data/codingProfiles.js. If LeetCode ever offers an
 * official API, return its answer from here and the card picks it up.
 */
export const loadLeetcode = () => ({ status: 'dated', data: codingProfiles.leetcode.figures, checkedAt: Date.parse(codingProfiles.leetcode.checkedOn) });
