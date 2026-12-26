import { codingProfiles } from '../data/codingProfiles.js';

/*
 * CodeChef has no open public API, and its terms forbid crawling and scraping. So nothing is
 * fetched here: the card shows the figures read from the profile on the date it names. To update
 * them, edit `codechef.figures` in src/data/codingProfiles.js.
 */
export const loadCodechef = () => ({ status: 'dated', data: codingProfiles.codechef.figures, checkedAt: Date.parse(codingProfiles.codechef.checkedOn) });
