# Animation specifications

Everything on the page that moves is listed in [design/motion-specifications.md](../design/motion-specifications.md). This file covers what the refinement added.

## The name

About 2.5 seconds, once per visit, in CSS (`src/styles/hero.css`).

| Time | What happens |
| --- | --- |
| 0 s | "Hello, I'm", menu and the strip at the bottom are there |
| 0.10 s + 0.07 s per letter | B, I, S, W, A, then RANJAN, then MOHAPATRA. Each letter comes up by 55 % of its height, turns up from −65° and gets sharp, in 0.55 s with `cubic-bezier(0.16, 1, 0.3, 1)` |
| 1.30 s | the introduction rises 1.1 rem, 0.5 s |
| 1.45 s, 1.53 s | the two buttons |
| 1.50 s | the laptop rises 16 % and grows from 92 %, 1 s |
| 1.98 s | the last letter stands |

![Eight moments of the opening](../design/figma/pictures/name-0800.webp)

All eight moments are in `design/figma/pictures/name-*.webp`; the number is the time in milliseconds.

- Screen readers get the name as one text. The twenty drawn letters are hidden from them.
- The letters are outlines of the site's own font. They do not wait for a font file and do not move the layout.
- Moves use `transform`, `opacity` and `filter` only.

## Laptop

- It lives in its own grid area to the right of the name, and below the buttons on phones.
- The live 3D scene fades in over 0.35 s when the page is idle. It has the same size and angle as the picture it replaces.
- It leans up to 3.6° with the pointer. Loose keys fly home while the page scrolls.

## Beyond the Code

| Element | Motion | Time |
| --- | --- | --- |
| Figures | count up from 0 when they come into view | 0.9 s, power2.out, once |
| LeetCode ring | closes to its three parts | 1.1 s, power2.inOut, once |
| Traces between the chips | short signals run to the total | 0.9 s, three times, then still |
| Chips | lean towards the mouse | follows the pointer; not on touch screens |

The final figures are in the HTML, so nobody has to wait for an animation or a script to read them.

## Reduced motion

With `prefers-reduced-motion: reduce` there is no opening, no counting, no signals, no leaning and no live 3D. The finished state shows at once. The browser test checks this.
