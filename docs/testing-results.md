# Test results

26 December 2026, Chromium on Linux. "Local" means the finished build, served with the same headers and compression as on Vercel. The machine has no graphics card, so live 3D was drawn by the processor.

## Summary

| Check | Result |
| --- | --- |
| `npm run lint` | no findings |
| `npm test` | 55 of 55 pass |
| `npm run test:browser`, local | 47 of 47 pass |
| axe, WCAG 2.2 AA rules, desktop and phone, dark and light, page and open viewer | no violations |
| Private data in all files and in the build | none: no phone number, key, token or private address |

## Browser test

| Area | What was checked |
| --- | --- |
| Sizes | 1920, 1440, 1280, 1024, 768, 600, 430, 390, 360 px: no errors, no sideways scrolling, no text or control outside the window, every picture loads |
| Name | twenty letters in order, all visible at the end, readable as one text |
| Laptop | covers no letter at ten sizes; in live 3D also with a moving pointer and while scrolling |
| Movement | belt runs, pause button stops every loop, depth follows the pointer, all headings visible once reached |
| Project names | not covered by the devices at nine sizes |
| Menu, theme, back to top | links, marking, focus, Escape, remembered choice |
| Certificates | five categories and "all", nine previews, zoom, next and previous, focus |
| Downloads | nine originals compared byte for byte, the ZIP, the résumé; desktop and phone |
| Coding | all, some, none, late and unusable answers; four profile links; LeetCode and CodeChef are never called |
| Contact | missing fields are named; nothing claims to be sent when it is not |
| Fallbacks | reduced motion, no WebGL, no JavaScript, print |

## Lighthouse 13, local, middle of three runs

| | Phone | Desktop | Aim |
| --- | --- | --- | --- |
| Performance | 92 | 100 | 90 |
| Accessibility | 100 | 100 | 95 |
| Best practices | 100 | 100 | 90 |
| SEO | 100 | 100 | 95 |
| Largest Contentful Paint | 1.09 s | 0.32 s | under 2.5 s |
| Cumulative Layout Shift | 0 | 0 | under 0.1 |
| Total Blocking Time | 345 ms | 0 ms | |
| Transferred | 497 KB | 497 KB | |

The previous version scored 88 to 89 on a phone on the same machine and day; without the movement on the first screen the new one reached 94. Two changes made the difference: the coding section sets up its animations only when it comes near, and every section starts on its own instead of all in one long task.

Interaction to Next Paint needs real visitors, so Lighthouse does not report it. It was not measured.

## Found on the live site

The first run against the published site failed for all nine PDF downloads: Vercel sends each PDF with its own file name, and browsers prefer that name to the one on the link, so visitors got `cybersecurity-essentials.pdf`. The PDFs now carry the readable names themselves, the old addresses lead to the new ones, and a test keeps both names the same. The contents are unchanged.

## Not tested

- Real phones, Safari and Firefox.
- A screen reader, by a person. Roles, names and focus were checked by the tests.
- Delivery through a form service, because none is set up. The form opens the visitor's own email app.
