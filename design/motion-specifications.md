# Motion specifications

Durations: feedback 0.1 to 0.25 s, entrances 0.4 to 0.8 s. Scrubbed motion follows the scroll bar and has no duration of its own. The page always scrolls natively.

Easings: `out-quint` = `cubic-bezier(0.22, 1, 0.36, 1)`, `in-out-quint` = `cubic-bezier(0.83, 0, 0.17, 1)`, and the GSAP names below.

## Interface feedback

| Element | Trigger | Motion | Time and easing |
| --- | --- | --- | --- |
| Buttons | hover | fill wipes in from the left | 0.25 s, out-quint |
| Text links | hover | underline moves away from the text | 0.18 s, out-quint |
| Form fields | focus | a bar appears on the left, the label steps in 16 px | 0.18 s, out-quint |
| Return key (Send Message) | hover, press | key goes down 2 px, then 7 px | 0.12 s, out-quint |
| Certificate prints | pointer move | tilt up to 7° around the pointer, the print is lifted 8 px and straightened | 0.18 s, 0.35 s |
| Parts list | click | the row unfolds with `grid-template-rows` | 0.45 s, out-quint |
| Mobile menu | open | the sheet comes down from the top edge, its lines follow | 0.45 s, in-out-quint |
| Theme | click | colours change at once, no cross-fade of large areas | 0 s |
| Role line in the hero | every few seconds | one role rolls up, the next follows | 0.45 s, in-out-quint |

## Section entrances: each its own, each once

| Section | Motion | Time and easing |
| --- | --- | --- |
| Hero | twenty letters arrive one after the other, then the words, the buttons and the laptop; see `docs/animation-specifications.md` | 2.5 s, once, on load |
| About | the blue sheet slides open from the right, the keycaps then drift with the scroll | 0.8 s, power4.out; scrub 0.6 |
| Skills | the machine opens while it travels up the window | scrubbed, damped |
| SDE Prep OS | the name fills up like a finished day | scrub 0.4 |
| UNC ITM | the name flickers on like the lamp on its sign-in page | 0.7 s, steps |
| Beyond the Code | figures count up and rings close when a chip comes into view, traces light up between the chips, chips lean up to a few degrees towards the pointer | once; pointer |
| Education | the cable is laid from one school to the next, years rise | scrub 0.5; 0.7 s |
| Certifications | filtered prints glide to their new places (GSAP Flip) | 0.5 s, power3.inOut |
| Certificate viewer | the print grows out of its place on the wall | 0.5 s, power3.out |
| Learning | the battery charges with the scroll and stops at 86 %, never full | scrub 0.6 |
| Résumé | the sheet is put down on the desk and straightens by 2.4° | 0.8 s, power3.out |
| Contact | the words of the headline click together | scrub 0.4 |

Headings below the first screen also swing up from −55° as they are reached, 0.9 s, once (`src/hooks/usePageMotion.js`).

## 3D scenes

All scenes use a 26° lens. One unit is 100 px of the design frame and the page is the plane z = 0, so pictures and live scenes line up exactly.

### Hero (`src/scenes/Workstation.jsx`)

| Beat | What happens |
| --- | --- |
| 0 s | The path-traced still is there. Text, name and buttons never wait for 3D. |
| idle | On capable devices the live scene is compiled off-screen and swapped in: canvas fades in over 0.35 s, still goes. |
| 0.7 s on | The editor types the solution, 50 to 100 ms per key, and starts again 7 s after the last one. The matching key on the keyboard goes down 0.03 units. If it is one of the seven loose keys, that key jumps. |
| pointer | The machine floats, swings by up to 2.6° and leans up to 5° with the pointer, loose keys dodge the pointer and spring back. |
| keyboard | Typing on a real keyboard presses the same key on the machine. |
| scroll 16 to 73 % of the hero | The loose keys fly home one after another, 4.5 % apart. The machine turns away by 9°, −12° and −3°. |

### Exploded view (`src/scenes/Exploded.jsx`)

Camera fixed, machine at 29° / −31°. Six layers move along the machine's own height; the display travels furthest (2.0 units), the bottom goes down 1.6. Opening follows the scroll from 86 % to 24 % of the window height with damping 6. Hovering or choosing a part dissolves the other layers into their line drawings in about 0.3 s. The layers mirror the layer above them, computed in the shader.

### Project scenes (`src/scenes/DeviceStage.jsx`)

| Stop | SDE Prep OS | UNC ITM |
| --- | --- | --- |
| 1 Name | devices low in the frame, dashboard on both | landing page, phone with the lamp off |
| 2 Overview | devices rise next to the text | the same, closer |
| 3 Problem and solution | close to the laptop, roadmap; the phone leaves | close to the laptop, batch cards |
| 4 Features | phone in front with today's plan, laptop behind | phone in front, its lamp goes on and lights the table |
| 5 Under the hood | both step back, analytics | both step back, registration |

Poses are in `src/scenes/stagePoses.js`: position, rotation, scale and lid angle for both devices, and which screen each one shows. The scene moves between them with damping 7, so it follows the scroll with a short delay and never holds it. The laptop can be turned by dragging and returns by itself. The stage is `position: sticky`, nothing is pinned by script.

## Reduced motion

With `prefers-reduced-motion: reduce` no timeline is created, all transitions take 0 s, live 3D is not loaded and the stills stay. Every end state is the default state in the CSS, so nothing depends on an animation having run.

## Cost limits

- Pixel ratio at most 1.75, and 2 for the small hero canvas on phones.
- One shadow map, one environment made of a few light cards at 256 px, no HDR download.
- A scene is mounted when it comes near and stops drawing when it leaves the window or the tab is hidden. The two project scenes, the largest ones, are removed again far away.
- Live 3D is skipped on reduced motion, data saver, less than 4 GB memory, fewer than 4 cores or software rendering.
