# Coding platform integrations

One file holds usernames, links and the last verified figures: `src/data/codingProfiles.js`.

| | LeetCode | Codeforces | CodeChef | GitHub |
| --- | --- | --- | --- | --- |
| Profile | [biswa_ranjan_mohapatra_10](https://leetcode.com/u/biswa_ranjan_mohapatra_10/) | [Biswa_Ranjan](https://codeforces.com/profile/Biswa_Ranjan) | [biswa_ranjan_7](https://www.codechef.com/users/biswa_ranjan_7) | [biswaranjanmohapatra](https://github.com/biswaranjanmohapatra) |
| Source | read by hand from the public profile | official API | read by hand from the public profile | official API; calendar by `npm run sync:github` |
| Updates | by hand | by itself, at most every six hours | by hand | by itself, at most every six hours; calendar when the command runs |
| Last checked | 26 December 2026 | 26 December 2026 | 26 December 2026 | 26 December 2026 |
| Shown | 203 solved (115 easy, 77 medium, 11 hard), rating 1,440 after 3 contests, rank, badges, languages, topics | 27 solved, 30 accepted of 43 submissions, unrated, problem ratings, activity | 20 solved, provisional rating 970, 1 star, Division 4, global rank | 19 public repositories, 430 contributions on 141 days, repositories, languages, activity |
| If it fails | does not apply | saved figures with their date | does not apply | saved figures with their date |

## Why LeetCode and CodeChef are not automatic

Neither offers a public API, and both forbid scraping in their terms. Unofficial services exist, but they break those terms and can stop at any time. A dated, checked figure is honest; a scraped one is a risk for the account.

**To update them:** open the profile, copy the figures into `src/data/codingProfiles.js`, change `checkedOn`, run `npm test`, commit and push.

## How the automatic part works

```text
browser ── /api/coding ── Vercel cache (6 h) ── api/coding.js ─┬─ codeforces.com/api
                                                               └─ api.github.com
```

1. The page shows the saved figures at once. They are in the HTML.
2. When the section comes near, the browser asks `/api/coding` once.
3. The function asks both APIs with a limit of 7 seconds each. Codeforces allows one request every two seconds, so it waits between two.
4. Each platform reports for itself. If one fails, the other is still updated.
5. The answer is checked before it is used. Anything unexpected counts as a failure, and the saved figures stay.

The accounts are fixed in the function, so nobody can use it to look up other people.

## The total

"Total solved" adds LeetCode, Codeforces and CodeChef: 203 + 27 + 20 = 250. GitHub is not part of it. A problem solved on two platforms counts on both, and the page says so. Unrated and provisional ratings are named as such.

## Limits and safety

- No key is needed. `GITHUB_TOKEN` in the Vercel settings is optional and raises GitHub's hourly limit. It is read on the server only.
- GitHub's API does not include the contribution calendar without a token, so the calendar comes from the sync command.
- After a rated Codeforces contest, the rating chart appears by itself.
