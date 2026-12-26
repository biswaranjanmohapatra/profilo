# Biswa Ranjan Mohapatra: portfolio

The personal website of Biswa Ranjan Mohapatra, MCA student at Odisha University of Technology and Research, software engineer and frontend developer in Bhubaneswar, India. It shows two larger projects in depth, six smaller ones, coding practice on four platforms, education, and nine course certificates that anyone can open and download.

**Website: <https://profilo-khaki.vercel.app/>**

![The first screen: the name in white 3D letters on blue, the surname in a selection frame, a dark laptop beside it and a row of keycaps with logos below](design/screens/hero-dark.webp)

| Light theme | Phone |
| --- | --- |
| ![The first screen in the light theme, blue letters on light grey](design/screens/hero-light.webp) | <img src="design/screens/phone-hero.webp" alt="The first screen on a phone" width="260"> |

| Featured projects | Certificates |
| --- | --- |
| ![SDE Prep OS on a laptop and a phone](design/screens/project-sde-prep-os.webp) | ![The certificate gallery with its filters](design/screens/certificates.webp) |
| ![UNC ITM on a phone and a laptop](design/screens/project-unc-itm.webp) | ![The certificate viewer with details and download buttons](design/screens/certificate-viewer.webp) |

| Skills | Beyond the Code |
| --- | --- |
| ![The laptop taken apart, each layer named after a group of skills](design/screens/skills.webp) | [Picture of the whole coding section](design/screens/coding.webp) |

## What is on the site

- Thirteen parts from the hero to the footer, each with its own layout.
- A name that arrives letter by letter, about two seconds long, beside a floating laptop that never covers it. The letters are solid blocks whose depth follows the pointer.
- A moving belt of keycaps with the tools from the skills section. The pause button in the first screen stops all of it.
- Two case studies, **SDE Prep OS — Daily Task Manager** and **UNC ITM**, with real screenshots, workflow, architecture, technical challenges, my contribution, and what is not built yet.
- "Beyond the Code": LeetCode, Codeforces, CodeChef and GitHub on one board. Every figure has a date, and none is invented when a platform does not answer.
- Nine certificates with filters, a full viewer, single downloads and one ZIP.
- A dark and a light theme. Dark is the default, and the site remembers a visitor's choice.
- A résumé to read on the page, open or download as a PDF, or print as one sheet of A4.
- A contact form with clear error messages.

## The 3D scenes

The idea behind the design is a machine, opened up and drawn as a set of technical sheets.

| Where | What happens |
| --- | --- |
| Hero | A laptop types a real Java solution to "Valid Parentheses". The loose keys jump when the code needs them and return to the keyboard when you scroll. |
| Skills | The laptop comes apart into six layers. Each layer stands for a group of skills. |
| Projects | A laptop and a phone show the real apps and move with the story. The laptop can be turned by dragging. |

Every scene starts as a finished picture. The live version replaces it only when the page is idle and the device can handle it. It stays a picture with reduced motion, data saver, little memory, few processor cores or no WebGL, and nothing on the page depends on 3D. For a comparison, add `?render=still` or `?render=3d` to the address.

The models were built in code, see [design/3d](design/3d/README.md).

## Beyond the Code: where the figures come from

| Platform | Source | Refreshed |
| --- | --- | --- |
| Codeforces | official API, through `api/coding.js` | at most every six hours |
| GitHub | official API, through `api/coding.js` | at most every six hours |
| GitHub calendar | `npm run sync:github` | when the command is run |
| LeetCode | typed in from the public profile, because LeetCode has no public API and forbids scraping | by hand |
| CodeChef | typed in from the public profile, for the same reason | by hand |

All of it starts in `src/data/codingProfiles.js`. If an API does not answer, the figures from that file stay, with their own date. More in [docs/coding-platform-integrations.md](docs/coding-platform-integrations.md).

## Certificates

- **View Certificate** opens a viewer with zoom, full screen, previous and next. It works with a keyboard and on phones.
- **Download PDF** gives you the original file, byte for byte, under a readable name.
- **Download All Certificates** gives you one ZIP with all nine PDFs and a short index.
- **Verify Credential** appears only where the issuer has a public page for that credential.
- The counts in the filters come from the list, so they are always right.

No sign-in and no server are involved: all files are plain files in `public/certificates`.

### Add a new certificate

1. **Add the original PDF** to `public/certificates/pdf`, under the name visitors should get, for example `Biswa_Ranjan_Mohapatra_Python_Essentials_2.pdf`. Check first that the PDF contains nothing private.
2. **Add an entry** to the list in `src/data/certificates.js`. Copy an existing one and change the slug (a short name in lower case, such as `python-essentials-2`), title, category, date, credential ID and download name, which is the file name of the PDF. Leave `verificationUrl` as `null` unless the issuer has a public page for it.
3. **Make the pictures and the ZIP:**

   ```bash
   npm run certificates
   ```

   This needs `pdftoppm` from [Poppler](https://poppler.freedesktop.org). Without it, save the first page as `public/certificates/previews/<slug>.png` and run the command again.
4. **Check the files:**

   ```bash
   npm test
   ```

   The test compares every PDF with its copy in the ZIP and tells you if the ZIP size in `certificates.js` has to be changed.
5. **Look at it** with `npm run dev`: open the new certificate, download it, and download the ZIP.
6. **Commit and push.** Vercel publishes the new version by itself.

## Change the content

| To change | Edit |
| --- | --- |
| Name, links, email, about text, navigation | `src/data/profile.js` |
| Projects | `src/data/projects.js`, screenshots in `public/images/projects` |
| Skills | `src/data/skills.js` |
| Education and current learning | `src/data/education.js` |
| Certificates | `src/data/certificates.js` |
| GitHub figures and calendar | run `npm run sync:github` |
| LeetCode and CodeChef figures | `src/data/codingProfiles.js`; change `checkedOn` too |
| Coding usernames and links | `src/data/codingProfiles.js` |
| Résumé | the texts come from the files above; then `npm run build && npm run resume && npm run build` makes the PDF from the page |
| Colours of the sections and themes | `src/styles/tones.css` |

If the address of the site changes, replace `https://profilo-khaki.vercel.app/` in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/biswaranjanmohapatra/profilo.git
```

```bash
cd profilo
```

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | starts the site at <http://localhost:5173> |
| `npm run build` | builds the finished site into `dist`, with all text already in the HTML |
| `npm run preview` | serves `dist` at <http://localhost:4173> |
| `npm run lint` | checks the code |
| `npm run resume` | makes the résumé PDF from the built page |
| `npm test` | checks data, certificates, ZIP, form rules and the build |
| `npm run test:browser` | clicks through the whole site in a real browser |

The browser test covers nine window sizes, both themes, the order of the letters, names that must not be covered, failing coding APIs, every preview and download, the form, printing, reduced motion, missing WebGL, missing JavaScript and accessibility. Its tools are installed only when needed:

```bash
npm install --no-save playwright axe-core && npx playwright install chromium
```

Start `npm run preview` in one terminal and the test in another. To test the published site:

```bash
BASE_URL=https://profilo-khaki.vercel.app npm run test:browser
```

## Settings

The site needs no settings. Two are optional:

| Variable | Effect |
| --- | --- |
| `VITE_CONTACT_ENDPOINT` | The contact form sends messages to this address, for example a free form service. Without it, the form opens the visitor's own email app with the message filled in, and says so. |
| `GITHUB_TOKEN` | Raises GitHub's hourly limit for `api/coding.js`. A token without any permission is enough. It is read on the server only and never reaches the browser. |

Copy `.env.example` to `.env` to set it locally, or add it in the Vercel project. Everything that starts with `VITE_` is visible in the browser, so never put a secret there.

## Publish it

The Vercel project is connected to this repository, so every push to `main` is published. For a new project, import the repository at [vercel.com/new](https://vercel.com/new). The settings are in `vercel.json`: framework Vite, build command `npm run build`, output folder `dist`.

Every other branch gets a preview deployment, so a change can be tested before it is merged into `main`. If something goes wrong, open the last good deployment in Vercel and choose **Instant Rollback**.

## Built with

- [React 19](https://react.dev) and [Vite](https://vite.dev), in JavaScript
- [Three.js](https://threejs.org), [React Three Fiber](https://r3f.docs.pmnd.rs) and [Drei](https://drei.docs.pmnd.rs) for the live scenes, [Blender](https://www.blender.org) for models and pictures
- [GSAP](https://gsap.com) with ScrollTrigger and Flip for motion
- [Tailwind CSS](https://tailwindcss.com) and plain CSS
- [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org) for icons
- [Mona Sans](https://github.com/github/mona-sans) and [Monaspace Krypton](https://monaspace.githubnext.com), both under the SIL Open Font License

## Structure

```text
api/                 one server function for the Codeforces and GitHub figures
docs/                audit, feedback, animation, integrations, Figma, test results
design/              design decisions, motion specification, references, 3D sources, screenshots
public/
  certificates/      original PDFs, previews, ZIP
  images/ models/ textures/ fonts/ icons/
scripts/             certificates, pictures, models, GitHub figures, pre-rendering
src/
  data/              all content
  sections/          one file per section
  components/        shared parts, components/certificates for the gallery
  scenes/            the 3D scenes
  hooks/ services/ utils/ animations/
  styles/            tokens, themes and one file per group of sections
tests/               fast tests, tests/browser for the browser test
```

## Accessibility

- Made for WCAG 2.2 AA: text contrast, visible focus, a skip link, headings and landmarks in order.
- Everything works with a keyboard. Dialogs keep the focus inside, close with Escape and give the focus back.
- With reduced motion, nothing moves and nothing is hidden.
- Scrolling is always the browser's own.
- The page can be read, and every certificate downloaded, without JavaScript.

## Performance

- The HTML is written at build time, so the text is there before any script runs.
- The 3D code is a separate file that loads only where it is used.
- Pictures are AVIF with a WebP fallback, and only the first one loads right away.
- Scenes stop drawing when they are off screen, and the pixel ratio is limited.
- PDFs and the ZIP are never loaded in advance.

## Author

**Biswa Ranjan Mohapatra**, open to software engineering jobs, frontend roles, internships and collaborations.

[GitHub](https://github.com/biswaranjanmohapatra) · [LinkedIn](https://www.linkedin.com/in/biswa-ranjan-mohapatra-726417382/) · [LeetCode](https://leetcode.com/u/biswa_ranjan_mohapatra_10/) · [Codeforces](https://codeforces.com/profile/Biswa_Ranjan) · [CodeChef](https://www.codechef.com/users/biswa_ranjan_7) · [biswaranjanmohapatra371@gmail.com](mailto:biswaranjanmohapatra371@gmail.com)

The code is here to read and learn from. The certificates, the résumé, the texts and the name belong to Biswa Ranjan Mohapatra. Fonts keep their own licences, see `public/fonts`.
