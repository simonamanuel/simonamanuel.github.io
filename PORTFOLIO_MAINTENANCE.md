# Portfolio site notes

The site is deployed as static HTML/CSS/JavaScript through GitHub Pages. The landing page is `index.html`; the eight existing project pages are individual `.html` files. All original technical documents and existing media remain in their original paths.

## Shared components

- `editorial.css` is the site-wide visual system. It also provides presentation overrides for the legacy project pages.
- `portfolio.js` handles navigation, theme preference, project filtering, image viewing, the optional 3D viewer . There is no API key or paid model service.
- `engineering-case.css` styles the factual project problem/constraints/design decision briefs preserved on each project page.
- `assets/models/` holds web-optimised display models derived from the project's existing STEP and STL geometry. The PCB view contains the original board geometry and measured component locations, but simplified envelopes rather than every detailed package mesh. These GLB files are viewing aids only. The authoritative source geometry and manufacturing documentation remain in the SignalForge GitHub repository.

## Updating content

- Update project data on `index.html` and the corresponding individual project page together.
- Match every technical claim to the available source files or archived verification evidence.
- Verify all images, links, 3D viewer states, filtering, theme switching, keyboard image zoom and mobile navigation after changes.
- Keep distinction between software simulation, physical prototype, CAD-stage hardware and manufacturing release.
- The CV is not currently hosted as a public download. The site displays a truthful email request instead of a broken link.

## Interface and privacy

The former floating “Ask about my work” widget, prewritten question-answer data and associated styles have been removed. Portfolio visitors use the normal navigation, case studies and direct contact link instead. The optional `@google/model-viewer` script loads from jsDelivr only when a visitor chooses to open the real 3D CAD viewer. The static image and original CAD links remain available without it.

## Visual direction from the reference video

Warm ivory/cream base, dark forest-green accents, large expressive serif headings, quiet sans-serif labels, strict editorial grid, fine dividers and ample whitespace. The video also shows project-list to detail overlays and scroll-based card stacking; these are interaction references, not evidence that the existing site implements every animation. Keep engineering drawings and actual project imagery, not stock graphics, as the visual content. Avoid a chat assistant or any floating promotional widget.

## Preview and QA

Open with any static HTTP server and test multiple screen sizes. `index.html` links to assets already tracked by the repository; do not remove these originals. Images in the full-screen lightbox show real project screenshots, never generated diagrams.

## SignalForge interactive visitor lab

- `signalforge.html#interactive-lab` now contains a browser-only acquisition visualization. Its scoped styles and behaviour are in `signalforge-lab.css` and `signalforge-lab.js`.
- The generated sample pattern is based on `integration/software/signalforge_host.py:simulated_frames` at 250,000 samples/s. The 256-sample display window and selectable frequencies are visitor-facing illustrative controls, not recorded hardware capture settings.
- The bypass, four-tap and eight-tap filters implement the integer rolling-sum and signed right-shift behaviour documented in `rtl/fir_filter.v`, including zero-initialised history. The trigger crossing display is illustrative, not cycle-accurate HDL simulation.
- Do not label these browser waveforms as FPGA measurements, production accuracy, hardware timing evidence or an actual test run. The current SignalForge manufacturing release remains blocked per `closure/RELEASE_DECISION.md` in the design repository.
- To run dependency-free checks locally, install Node 22 or newer and run `node --test tests/*.test.cjs` at the portfolio root. GitHub Actions runs the same checks for pushes and pull requests targeting `main`.

## Ivory-first editorial layout (December 2026)

- The supplied reference video uses a predominantly warm-ivory canvas with fine dividers, large serif typography and restrained forest-green accents. Do not treat forest green as a full-page background.
- `editorial-stack.css` is loaded after `editorial.css` on the homepage. It keeps the project section cream-coloured and makes the light-mode contact and footer sections ivory instead of dark green. The email button remains forest green for contrast.
- Existing eight verified project cards are displayed as full-width alternating image/text panels on desktop, with a CSS-only sticky stack on sufficiently tall desktop screens. On narrow viewports or when reduced motion is requested, the existing non-sticky responsive grid remains available. Opening a project disclosure disables stacking so its content remains readable.
- New visitors start in the light/ivory theme, independently of OS appearance settings. The theme toggle still stores an explicit dark or light preference in localStorage. A previously saved dark setting continues to be respected until the visitor switches themes.
- The original project images, source links, engineering maturity statements, interactive SignalForge lab and CAD viewers have not been replaced.

## Source-matched neutral editorial revision — December 2026

The uploaded video was directly inspected across the hero, project listing, technical competencies, and experience sections. Its actual design is **nearly monochrome cream/off-white**, with dark charcoal body/heading text and only occasional muted green emphasis. Previous large evergreen surfaces and sticky, oversized project cards overstated the green treatment and did not match the visible project list.

- `editorial.css` now uses warm ivory, charcoal and warm-neutral text/border tokens across the site; muted forest green is reserved for selected controls and occasional italic emphasis.
- `editorial-stack.css` has been replaced with source-faithful homepage styling: centre-aligned typographic introduction, smaller neutral-framed real PCB image, compact horizontal project index with small genuine project thumbnails, slim separators and no sticky card overlap.
- The SignalForge 3D viewer's broad green frame, green loading overlay and green control panel have neutral backgrounds and dark readable text. Its real geometry, fallback image and model switching remain unchanged.
- Contact, capabilities, documents and footer stay on the same cream canvas, including when switching to the optional graphite dark theme (rather than an evergreen dark theme).
- Mobile project entries adapt from narrow thumbnail rows to stacked image/text as space allows. Filtering and expandable evidence still work because the original markup and JS were preserved.
- Preserve the case study content and all engineering verification status statements. Do not add generic imagery or claim source-fidelity animations not shown in the supplied recording.

## Public copy and decorative typography (December 14, 2026)

- Use conventional punctuation in headings, case studies, link labels, metadata and descriptions. Avoid em dashes and repeated diagonal arrow decorations.
- Keep meaningful technical symbols in real diagrams, unit ranges, equations and engineering measurements. Examples include signal-flow arrows, multiplication signs and the 4–20 mA instrumentation range.
- The navigation theme control now shows a text action, Dark or Light, rather than an ornamental moon/sun character. Buttons and links remain accessible and keyboard operable.
- Project links no longer append decorative glyphs. The engineering evidence index now has a three-column document layout without empty arrow placeholders.
- To maintain site fidelity, avoid generic endorsement badges, gratuitous checkmarks, sparkle characters or decorative Unicode arrows in future published copy.
