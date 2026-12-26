# Figma: state and specification

## What is in the Figma file, and what is not

**The revised design is not in the Figma file.** The Figma connection stopped with "You've reached the Figma MCP tool call limit on the Starter plan" on 26 December 2026, and again on every later try.

| In the file | State |
| --- | --- |
| Page 1 | Biswa's own page, untouched |
| Design system page | 156 variables, 52 text styles, 5 effect styles and components, all from the first version, with the old project name in places. Some components still need small corrections |
| Second page | empty, meant for the revised boards |

This document and the files in `design/figma/pictures` are the full hand-off until then.

## Put the revision into Figma

1. Open the file and add a page named "Revision, December 2026".
2. Drag the three `wireframes-*.svg` files onto it. They become editable layers, one group for each section, measured from the real page.
3. Drag the `screens-*.webp` pictures next to them as the visual reference, dark and light.
4. Drag the eight `name-*.webp` pictures into one row: the storyboard of the name.
5. Use the variables of the design system page for colours and spacing.

The free Chrome extension [Figma](https://help.figma.com/hc/en-us/articles/9067379354135-Figma-Chrome-extension) can also bring the live page into Figma as layers, without the limit above.

New pictures after a change:

```bash
npm run build && npm run preview
```

```bash
BASE_URL=http://localhost:4173 node design/figma/capture.mjs
```

## Boards

| Board | Content | Source |
| --- | --- | --- |
| Audit | before and after, list of findings | [portfolio-audit.md](portfolio-audit.md) |
| Hero | first names, text, surname in a selection frame, laptop beside them, keycap belt below | `screens-1440-dark.webp`, top left |
| Name storyboard | 0, 260, 500, 800, 1100, 1400, 1700, 2600 ms | `name-*.webp`, [animation-specifications.md](animation-specifications.md) |
| Skills, projects, coding, education, certificates, contact | all sections in page order | `screens-*`, `wireframes-*` |
| Sizes | 1440, 768, 390 | one file each |

## Measurements

| | 1440 | 768 | 390 |
| --- | --- | --- | --- |
| Outer margin | 28 px | 16 px | 16 px |
| Hero | two columns: first names, text, surname; laptop | first names; text beside the laptop; surname | one column: first names, laptop, surname, text, buttons |
| Capitals of the first line | 80 px | 86 px | 41 px |
| Projects | text beside sticky devices | text over pictures | text over pictures |
| Beyond the Code | three columns, GitHub over the full width | one column | one column |

Section positions and headline sizes for all three widths are in `design/figma/measured.json`.

## Colours and type

| Token | Value | Use |
| --- | --- | --- |
| Blueprint blue | `#1a3fd6` | hero, skills, coding, contact |
| Other tones | `src/styles/tones.css` | one set for each section and theme |
| Mona Sans Variable | wide range of weights and widths | everything people read |
| Monaspace Krypton | regular | usernames, IDs, part names |

Corners are square, edges are 1 or 1.5 px lines, and there are no gradients. Focus is always visible.

## Coding chips

- One dark chip for each platform with contact pins on both sides. The logo sits on a raised key.
- Order: logo and username, main figures, one drawing that fits the platform, profile button, date and source.
- States: saved figures, loading, updated, failed with the saved figures and their date.
- The light chip in the middle holds the total and its three parts.
