# Design

A bound engineering document: typographic spreads for reading, drawn plates
for explaining, and one interaction for exploring, in which a text label lights
its drawing and the drawing lights its label. Dark graphite, ivory type, a cool
steel for structure and one signal red. It should read as a datasheet with
cinematic typography, not as a SaaS landing page or a cyberpunk dashboard.

Voice: **datasheet · drafting plate · bench instrument.** Nothing is decoration:
a line connects something, a label names something.

## Tokens (`src/styles/tokens.css`)

- **Surfaces:** graphite in OKLCH at hue 255 with chroma under 0.01
  (`--ink-0` to `--ink-3`, `--ink-deep`). Hairlines use `--line`,
  `--line-soft` and `--line-strong`.
- **Type colour:** warm ivory `--fg` and `--fg-2` on cool graphite, with
  `--fg-3` for metadata. All pairs pass WCAG AA; axe checks every page.
- **Signal:** `--signal` (red) marks the brand square, the production and live
  status glyphs and the home "Selected work" index, and nothing else.
- **Project accents:** each project sets `data-accent`, which maps `--accent`
  to its identity. There is never more than one accent per element.
- **Type axes:** `--wide-1/2/3` (Hubot width), `--w-text` to `--w-heavy`,
  `--track-display`, `--track-heading`, `--track-label`, `--text-label`,
  `--text-caption`.
- **Lighting:** the registered numbers `--lit` and `--plate-lit` (0 or 1)
  drive every "lights up" state, so colour changes interpolate.

| Project       | Accent                  | Reason                         |
| ------------- | ----------------------- | ------------------------------ |
| Zone 32-19    | `oklch(0.7 0.15 305)`   | the brand's purple triangle    |
| J.A.R.V.I.S.  | `oklch(0.86 0.085 205)` | a cold instrument cyan         |
| USS X Academy | `oklch(0.78 0.11 250)`  | an institutional blue          |
| KObait        | `oklch(0.82 0.12 170)`  | marine-chart green             |
| Malrynth      | `oklch(0.83 0.13 78)`   | firmware amber                 |
| Stemini       | `oklch(0.8 0.13 58)`    | filament orange, kept off Zone |

## Type

- **Hubot Sans** (display, variable width): names and headings, usually at
  `font-stretch` 110–118% with tight tracking. Its zero has a crossbar, so
  strings people retype (the email address) are set in Mona Sans instead.
- **Mona Sans** (body): reading text, notes, kickers and links, 68ch measure.
- **Martian Mono** (labels): only uppercase labels of four words or fewer and
  machine values (dates, counts, identifiers, diagram tags). Never sentences.
- Hierarchy on the home page: hero name, then project names, then section
  titles. Section headings come in two tiers (`SectionHeader tier`).
- Fluid scale from `--step--2` to `--step-hero`. The hero name is sized by
  container query so it fills its column without overflowing.

## Layout

- `--max` 92rem container with a fluid `--gutter`.
- Home chapters vary their composition per project (open, mirror, lead, essay)
  and each fits one laptop screen. No two neighbouring sections share a
  scaffold: Capabilities has a sticky rail header, Experience hangs its header
  over the text column with dates in the margin, and Lab is a ruled ledger.
- Case studies: Overview, Architecture, Media, Hard problems, Decisions, What I
  built, Status (Today / Next), What I learned, Stack. A sticky contents rail
  with an active section from 1180px, a compact contents bar below it. From
  1180px the diagrams widen under the rail.
- Borders only for objects (plates, spec sheet, diagrams, controls, images)
  and semantic boundaries (built vs not built). Radii are 2, 4 and 8px.
- Tested at 360, 390, 430, 768, 1024, 1366, 1440, 1920 and 2560 px wide.

## Signature: text lights its drawing

- **Layer stack** (hero, FIG. 01): hovering or focusing a layer label lights
  its plate with `:has()` and `--lit`; hovering a plate lights its label; the
  statement's four phrases light their plates; on touch screens the plates
  light in order as the figure scrolls through the viewport. Each plate
  etches one motif for its layer (panels, a table, a route, a hub, a package,
  a lattice) on a shared grid, in three weights: quiet solid structure, a few
  brighter key marks, and one flow whose dashes travel along a solid track.
  Key marks stay in the front of the plate, clear of the plate above.
- **Layer glyph** (`LayerGlyph`): a miniature of the stack beside each project
  with its layers lit, so every project points back to FIG. 01.
- **Project plates** (`components/work/art`, framed by `PlateFrame`): one drawn
  technical plate per project with a parts list. In a case-study hero the list
  is shown and each item lights its part. A chapter's title link lights its
  whole plate. Plates are illustrations built from repository facts, captioned
  as such; no telemetry, no screenshots, nothing that spins.
- **Architecture diagrams** (`lib/diagram.ts`): typed nodes on a grid,
  orthogonal routing, dashed planned parts, and a text list for phones and
  screen readers. Hovering a node lights its edges and neighbours; the legend
  links to Today and Next and dims the other category.
- **Capabilities:** pointing at a project lights the technologies it proves,
  and pointing at a technology lights its projects.
- **Status badge:** shape plus label, drawn as SVG so it survives forced
  colours. Production solid red; live pre-launch red outline, half filled;
  active solid ivory; prototype, research and experimental hollow; paused
  hollow with a diagonal stroke; planned and concept dashed. Nothing pulses.

## Motion

One system, four tiers and four curves (`tokens.css`):

| Tier      | Token                        | Used for                               |
| --------- | ---------------------------- | -------------------------------------- |
| Fast      | `--dur-press` / `--dur-fast` | press, hover colour, icon tint         |
| Interface | `--dur-ui` / `--dur-panel`   | control state, lighting, menus         |
| Content   | `--dur-content`              | one-time reveals, diagram build stages |
| Cinematic | `--dur-cinematic`            | the hero entrance only                 |

`--ease-out` answers input, `--ease-out-expo` runs entrances, `--ease-in-out`
moves things between two resting states (view transitions, line draws), and
`--ease-drawer` opens the mobile menu. No bounce, no springs, never ease-in.

- Every hover response is also a `:focus-visible` response. Pressables scale
  to 0.97. Arrows nudge in the direction they point.
- `.reveal` plays once as a block arrives (`scripts/reveal.ts`); diagrams run
  their own build (core, neighbours, edges, labels, packets) once, and skip to
  the end on interaction, deep links and back/forward.
- `.reveal-parts` blocks animate their parts instead of fading as one, from a
  shared vocabulary in `base.css` (`m-rise` text out of its baseline, `m-wipe`
  labels drawn on, `m-draw` rules, `m-dash` strokes, `m-up`, `m-fade`):
  section headers, home chapters and the footer finale. `.reveal.stagger`
  brings a list in item by item (an animation, so items keep their hovers).
- **Blueprint build:** a homepage chapter's plate (`ProjectArt build`) draws
  its frame and rule, then its parts arrive in drawing order with their lines
  drawn along their paths. Each project has its own way in: Caelora assembles
  its voxels, J.A.R.V.I.S. lights from standby, USS X Academy opens its
  panels, Zone seats its modules before the connections, KObait draws its
  link, Malrynth boots in steps. Case-study and listing plates never build.
- The hero is one sequence: the name rises from its line mask over a drafting
  rule that is drawn and lifted off, FIG. 01 assembles 140ms behind it, and
  the page is readable by 900ms. The statement (LCP) is never transparent.
- Every page opens with the same entrance: its label types on, its title
  rises out of its baseline, its lede settles (never transparent). Case
  studies keep their title and plate still (they travel in the view
  transition) and bring the breadcrumb, summary and meta strip in around
  them; their section titles draw their rule, type their number and rise.
- **Photographs** (`.reveal.photo`): the frame opens upward while the image
  rises 24px inside it, then the caption settles; the clip keeps the image's
  radius (`--photo-r`). The About portrait opens inside its mat on load and
  settles from a slight zoom.
- **Long text** (`.reveal-each`): a case study's prose arrives paragraph by
  paragraph as it is reached; whatever is on screen at load is simply there.
- **The stack:** each Capabilities group lifts in, then its technologies
  arrive one after another and the projects that prove them follow. Lists on
  Setup, Lab, Open Source and the case studies use `.reveal.stagger`.
- **Typed labels** (`.type`): short mono labels only (eyebrows, the hero's
  role line, the contact label, case section numbers). The text is in the
  HTML; a stepped clip reveals one character width at a time, at one pace
  everywhere (`--chars` from `scripts/reveal.ts`). Never sentences, never a
  caret, never a fake terminal.
- On wide screens a chapter's plate drifts 12px against its copy while the
  chapter crosses the viewport (scroll-linked, native timelines only).
- Cross-document view transitions carry a project's title and plate between
  the index, the homepage and its case study (`data-vt-title`, `data-vt-art`);
  the page itself lifts 6px as it leaves and rises 12px as the next arrives.
- The contact finale has one soft, static signal-red light; it breathes in
  once with the statement. Particles and looping light were considered and
  left out: they never stop, and nothing here is decoration.
- The street under it is the one scene that keeps moving, by the owner's
  decision (November 2026). Its rules are in "The street" below.
- `prefers-reduced-motion: reduce` removes all movement and keeps short colour
  and opacity changes. Diagram packets and view transitions are off.
- There is no loader, no fake terminal, no scroll hijacking, and no animation
  library. WebGL appears on `/setup` only (below); the street is Canvas 2D.

## The street

The footer of every page ends on an evening street (`components/layout/Street.astro`,
`scripts/street`): a wet pavement in front of a lit concrete hoarding, people
walking past, and the owner standing still. "The page ends. The building
doesn't."

- **One photograph.** The street is a single night photograph
  (`src/assets/media/street/street-plate.webp`, the owner's approved concept
  with the people and interface taken out). It is never rebuilt from shapes:
  no drawn skyline, window grids, gradient pavement or circuitry over it.
  `scripts/street-plate.mjs` cuts its phone crop and the two canopies that
  sway. From a laptop up the stage is the screen under the header, with the
  words in its dark upper corners and the project cards along its foot; on a
  phone the words and cards sit above and below an upright crop.
- **One perspective.** `.plate` is the photograph's own box; it always covers
  the stage and is cropped, never stretched. The figure, the lanes, the lamps
  and the stencil are fractions of that box, so feet stay on the pavement at
  any screen shape. The horizon is 47% down the frame: someone whose feet are
  at `y` is `1.69 * (y - 0.47)` of the frame tall. New lanes follow that line.
- **One light.** Warm from the lamps on the wall, cool everywhere else. Each
  canvas layer gets one pass of night that clears under each lamp, so people
  brighten as they walk under one. Reflections are upright, strongest at the
  soles and gone by the knees. No blur, blend mode or filter sits over the
  moving canvases; the cards are a plain translucent fill for that reason.
- **What moves by itself** is small and slow: the canopies by a fraction of a
  degree, the mast light, a far crossing signal, two windows that go dark, the
  wall lamps breathing. No rain, no particles, nothing that loops in step.
- **The stencil on the wall is live text**, so it reads in either language.
- **The figure** is three stacked layers of one image, cut by
  `scripts/street-avatar.mjs` from `src/assets/media/street/source`: body,
  chest and head. The chest widens by about 1% on a 4.4 s breath, the head
  rides on it, turns by under a degree toward whoever passes, and blinks every
  4 to 8 s. The artwork is never redrawn or warped. Replace the source and
  re-run the script to change him; the polygons in it follow the new art.
- **The crowd** is 16 photographed people in sprite atlases built by
  `scripts/street-crowd-atlas.mjs` (`crowd-core`, `crowd-city`). Six of them
  are built again at 2.5x (`crowd-near`, wide screens only) and only those six
  walk in the two lanes in front of him, so nobody close is softer than he is.
  Five lanes; two canvases sandwich the figure, so the near lanes pass in
  front of him and the far ones behind. Nobody is on the street twice. Seven
  carry something from a project.
- **Walking is filmed.** All sixteen people walk from film: a clean side-on
  cut-out animated on a green background, cut into sixteen frames by
  `scripts/street-walk-strip.mjs` (`src/assets/media/street/crowd-walk`). The
  script measures the ground under their planted feet, and the scene advances
  their frames by that distance, so feet do not slide. A new character gets a
  cut-out and a clip first; there is no rigged fallback in the atlases.
- **Text lights its drawing, again.** The seven labels under the scene are
  links to the case studies. Pointing at or focusing one brings its figure on
  and lights it in the project's colour; pointing at the figure lights the
  label.
- **It runs only when it should.** The scene's code is a separate chunk fetched
  as the footer nears. The loop exists only while the stage is on screen in a
  visible tab; off screen or in a background tab nothing is scheduled. A
  device that cannot keep up gets fewer people, once. Phones get about half
  the crowd of a desktop.
- **Reduced motion:** one composed still frame, no breathing, no count.
  **No JavaScript:** the photograph and the figure, which is a finished picture.
- The canvases are hidden from assistive technology; a written description of
  the scene is not. The figure is a button; the project figures are reachable
  through their labels. Nothing in the scene takes the wheel, a drag or a
  touch away from the page.

## 3D on /setup

The equipment explorers load an isolated Three.js module
(`src/scripts/setup3d`) when a view nears the screen, and release its GPU
resources when it leaves. It is an enhancement: the SVG drawing and the parts
list stay the accessible version and the fallback (no WebGL, WebGL rendered
in software, Save-Data, a failed load, no JavaScript). The tests opt in to
software rendering with `localStorage['ng-setup:3d'] = 'software'`. Rules:

- Models are built in code (bevelled boxes, extrusions, canvas textures); no
  model or texture files are downloaded.
- Render on demand, never an idle loop. The wheel scrolls the page and one
  finger scrolls on touch; turning and zoom are buttons. Drag turns the model
  with a fine pointer only.
- The chosen part gets corner brackets in `--signal` and the rest darkens,
  the 3D version of "the rest steps back". Numbered pins repeat the list's
  numbers and select on click.
- Planned kit is a ghost: translucent steel with dashed edges.
- The entertainment station adds a television power toggle, a night/daylight
  lighting switch and per-device camera inspection poses; its lightweight
  console-style home screen (original icons and tiles, Caelora as the featured
  game) updates only while the stage is on screen, powered on, in a visible tab
  and outside `prefers-reduced-motion`. The 3-sided Ambilight is one additive
  wall-wash plane whose edge colours come from a 32 × 18 sample of the screen
  every 1.2 s: no real-time lights and no per-frame readback.
- Reduced motion makes camera moves, lighting shifts and exploded views instant.

## Icons

Technology icons come from simple-icons (CC0) through one content-hashed SVG
sprite (`/icons/tech-<hash>.svg`), referenced with `<use>`, as bare glyphs
beside the name. Brand colour appears only when the technology or a link that
contains it is pointed at or focused. Technologies without a logo get a two or
three letter monogram.

## CSP

`security.csp` hashes every bundled script and style. Styles generated at build
time into a `<style set:html>` block inside the page body are not hashed and
are blocked in production, so interaction rules are written statically or
driven by a class toggle from a bundled script. Test anything interactive
against `npm run build` and `astro preview`, not only the dev server.

## Production-only pitfalls

- **CSP:** see above. `tests/e2e/interaction.spec.ts` checks the plate,
  diagram and Capabilities lighting against the production build.
- **CSS minifier:** the build folds `animation-timeline` into the `animation`
  shorthand, which browsers reject, and the scroll-driven animation disappears.
  Write scroll- and view-timeline animations with longhands only
  (`animation-name`, `animation-timing-function`, `animation-timeline`). The
  e2e suite asserts the layer-stack and header timelines survive the build.
