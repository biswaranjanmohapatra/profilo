# Portfolio audit

The site before the refinement, version `698a8b0` of 26 December 2026, looked at in a real browser at 1920, 1440, 1024, 768, 600, 390 and 360 px in both themes. Every point below has been worked on in the branch `feature/senior-portfolio-refinement`.

| Before | After |
| --- | --- |
| ![Old first screen: the laptop covers parts of the name](pictures/before-desktop-hero-dark.webp) | ![New first screen: first names on top, surname at the foot, laptop beside them](pictures/after-desktop-hero-dark.webp) |

## In short, from four points of view

- **Recruiter:** the name was hard to read behind the laptop, the introduction could have been anyone's, and Codeforces and CodeChef were missing. A résumé could be read but not downloaded.
- **Senior engineer:** the case studies showed what the apps do, but not the workflow, the hard parts or the student's own contribution. GitHub figures were fetched by every visitor's browser, which runs into GitHub's hourly limit.
- **UI and UX designer:** skill markers were mixed, the résumé link disappeared on small phones, and two sections were cut off around 600 px.
- **Creative director:** the machine idea is strong and worth keeping. The first entrance was a single block, and the coding part looked like two separate reports instead of one.

## Critical

### 1. The laptop covered the name
- **Before:** the display hid part of RANJAN and the keyboard ran over MOHAPATRA.
- **Better:** name and laptop get a space each, on every screen.
- **How:** a grid with two areas on wide screens and stacked areas on phones. The 3D scene is drawn only inside its own area (`src/styles/hero.css`, `src/sections/Hero.jsx`).
- **Test:** ten window sizes, plus live 3D with a moving pointer and scrolling: no letter may be covered.

### 2. No résumé download
- **Before:** the résumé could be read and printed, and nothing more.
- **Better:** view, open and download one PDF.
- **How:** `npm run resume` prints the résumé part of the page into a one-page PDF without a phone number.
- **Test:** the file opens as a PDF and downloads as `Biswa_Ranjan_Mohapatra_Resume.pdf` on desktop and phone.

## High

### 3. The name arrived as a block
- **Better:** each of the twenty letters arrives on its own, in reading order.
- **How:** CSS animation, so it starts with the first paint and cannot leave the name hidden.
- **Test:** the order is read from the running page in every frame; everything is visible at the end; reduced motion shows the finished name at once.

### 4. Introduction and About said the same
- **Better:** one short sentence in the hero, and an About text that adds how Biswa works and what comes next.
- **Test:** `tests/content.test.js` and reading both next to each other.

### 5. Codeforces and CodeChef were missing
- **Before:** two separate parts, one for GitHub and one for LeetCode.
- **Better:** one part, "Beyond the Code", with four platforms and one total.
- **How:** see [coding-platform-integrations.md](coding-platform-integrations.md).
- **Test:** all, none, some, late and unusable answers.

### 6. Thin case studies
- **Before:** features and screenshots, but no users, workflow, challenges or contribution.
- **Better:** a full case study for both projects, with finished and planned features kept apart.
- **How:** new fields in `src/data/projects.js` and a new detail layout.
- **Test:** content test for every field, and links to the live site and the source.

### 7. One product, two names
- **Before:** "Daily Task Manager" and "SDE Prep OS" were both used as the main name.
- **Better:** **SDE Prep OS — Daily Task Manager** everywhere.
- **Test:** the content test fails if the second name appears alone.

## Medium

| Problem | Before | Improvement and approach | Test |
| --- | --- | --- | --- |
| Repeated screenshots | the strip under each project showed the same screens as the devices | new pictures of other screens, captured from the running apps | no screen may appear twice in a project |
| Devices over project names | the laptop touched "SDE" and "UNC" while scrolling | smaller devices with a lower first pose (`src/scenes/stagePoses.js`) | nine sizes, no overlap |
| Mixed skill markers | logos for some skills, letters or nothing for others | one icon in the same cell for each skill (`SkillIcon.jsx`) | every skill must have an icon |
| Vague skill notes | "used in projects" | each one names the project and the part it plays | content test and reading |
| Unclear part names | "What holds it together", "Still charging" | "Development workflow, infrastructure and deployment", "Active courses and technologies in progress" | reading |
| Reminders sounded like push messages | not clear that they need an open browser | "Local on-device reminders" as built, server-based push as planned | content test |
| Two résumé buttons in the first screen | menu and hero | one, in the menu | count in the browser |
| Résumé hidden on small phones | the button left the menu bar below 480 px | it stays at every size | view at 360 px |
| Cut-offs around 600 px | second column in Education, social icons in the hero strip | new breakpoints | every text and control must end inside the window |
| GitHub called by each visitor | limit of 60 requests an hour for each address | one server function with a cache of six hours | the browser must not call the platforms |

## Low

| Problem | Improvement |
| --- | --- |
| Buttons of the certificate viewer touched the edge on phones | moved inside the margin |
| Dark edges when the résumé is printed in the dark theme | print always uses light colours |
| Social card still showed the old first screen | new picture from the new hero |

## Kept on purpose

The blue identity, the 3D laptop, the exploded view, the certificate gallery with its original PDFs, both themes, the still pictures as a fallback for 3D, and native scrolling. They worked and they make the site recognisable.
