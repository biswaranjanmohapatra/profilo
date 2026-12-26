# Art direction

## Three directions that were developed

### 1. Cinematic Developer Workstation

- **Central visual idea:** one machine on a stage, as in a product film.
- **Hero composition:** laptop in the centre, name above, dark room.
- **Typography:** wide grotesque, medium weight, a lot of air.
- **Materials:** brushed aluminium, dark glass, a little warm light from the display.
- **Palette:** graphite, silver, one blue light.
- **Layout:** full-width scenes, one after another.
- **Signature 3D experience:** the camera circles the laptop, the screen shows the projects.
- **Animation style:** slow, continuous camera moves.
- **Mobile adaptation:** pre-rendered pictures of the same angles.
- **Weak point:** close to every laptop launch page, and the name is only a caption.

### 2. Interactive Digital Engineering Universe

- **Central visual idea:** skills and projects as bodies in space, joined by lines.
- **Hero composition:** the name in the middle of a constellation.
- **Typography:** monospace labels, light headings.
- **Materials:** glass spheres, glowing edges.
- **Palette:** black, cyan, violet.
- **Layout:** one scene, content in panels on top.
- **Signature 3D experience:** flying from topic to topic.
- **Animation style:** constant drift.
- **Mobile adaptation:** a list, because dragging a galaxy on a phone is hard work.
- **Weak point:** says "tech" but nothing about this person, hides content, and looks like many other sites.

### 3. Futuristic Editorial Software Portfolio

- **Central visual idea:** a printed technical journal.
- **Hero composition:** the name over the full width, cut by a picture.
- **Typography:** very heavy condensed grotesque against small quiet text.
- **Materials:** paper, ink.
- **Palette:** one ink colour on white.
- **Layout:** asymmetric, a different page for every topic.
- **Signature 3D experience:** none of its own.
- **Animation style:** type that moves with the scroll.
- **Mobile adaptation:** strong, type scales down well.
- **Weak point:** flat; depth and hardware are missing.

## Decision: "Exploded View"

The machine of direction 1 with the page of direction 3. **One laptop, opened up. The website is its set of engineering drawings.** An exploded view is how engineers explain a thing, so it can carry real content: the display stands for frontend, the keyboard for languages, the logic board for computer science, storage for databases, the chassis for tools, and the battery is still charging with what is being learned.

The blueprint gives the colour, the sheet gives the layout, the machine gives the depth. No grid pattern, crosshairs or "FIG. 01" labels: the drawing is a working method here, not a costume.

### The hero

The first names stand on top, the words in the middle and the surname at the foot, in letters about half the size of the first version. The laptop has a space of its own beside them and never covers a letter. The letters are solid blocks: their depth turns with the pointer. The surname sits in the selection frame of a design tool, with its maker's cursor at the corner. Seven punctuation keys have left the keyboard: brackets, comma, semicolon, equals. The display types a Java solution of his own (valid parentheses, from his public LeetCode repository), and whenever the code needs one of those characters, that key jumps. When the page scrolls on, the keys fly home and click into place.

### Colour

| Role | Value | Where |
| --- | --- | --- |
| Blueprint blue (dominant) | `#1a3fd6` | Hero, skills, coding, contact, light theme ink |
| Drafting film | `#edf0f2` | Light ground, certificate wall |
| Graphite | `#0e0f12` | Dark ground |
| Ink white | `#f3f5f8` | Text on blue and graphite |
| Redline (accent) | `#ff5a2e`, darker on light grounds | One small mark per screen: the return key, the status square, the reading bar |
| Navy and gold | `#0d1d48`, `#e8b04a` | Only the UNC ITM case, taken from that site |

Every section sets `data-tone`, and a tone defines its own background, text, secondary text, rules, accent and mark (`src/styles/tones.css`). The **Blueprint** theme is dark and the default. The **Whiteprint** theme turns the hero into blue ink on film and the graphite sections into film.

### Typography

- **Mona Sans** (variable, SIL Open Font License): the width axis at 84 % and weight 900 for display type, 100 % for text.
- **Monaspace Krypton** (SIL Open Font License): only where a machine is speaking, such as part names, credential IDs, dates in the title block.
- Body text 17 px on phones and up to 20 px on wide screens. Section headlines are 78 to 115 px at 1440 px wide and 44 to 72 px on a phone. The names of the two main projects are larger still.
- The name is drawn as outlines, so both lines are exactly equally wide at every size.

### Layout

Twelve columns at 1440 px (28 px margins, 24 px gaps), eight at 768 px, four at 390 px, spacing in steps of 8 px. Neighbouring sections never share a layout:

| Section | Ground | Layout |
| --- | --- | --- |
| Hero | blue | two lines of type with the words between them, machine beside, title block and keycap belt below |
| About | graphite | statement across, keycaps cropped at the right edge, fact list |
| Skills | blue | exploded machine with leader lines, then an unfolding parts list |
| SDE Prep OS | film | devices held on the left, story passes on the right |
| UNC ITM | navy | mirrored, name as a switched-on lamp |
| More projects | graphite | one large index, picture follows the row |
| Beyond the Code | blue | a circuit board: one chip per platform, wired to the chip with the total |
| Education | graphite | a network cable runs from the first degree to the next port |
| Certifications | film | wall of nine prints, filter row, one download bar |
| Learning | graphite | one battery outline that holds the text and charges with the scroll |
| Résumé | desk | a sheet of paper on a desk |
| Contact | blue | two words that click together, ruled form, return key as button |
| Footer | graphite | title block of the last sheet |

### Rules that keep it consistent

- Corners are square. Radii appear only where the real thing is round: keycaps, devices, the battery.
- One loud thing per screen.
- Buttons fill from one side, they never glow or float.
- Real screenshots only, captured from the running apps. No invented numbers, quotes or dashboards.
- Skills carry the place where they were used instead of percentages.
