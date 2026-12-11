# Portfolio site notes

The site is deployed as static HTML/CSS/JavaScript through GitHub Pages. The landing page is `index.html`; the eight existing project pages are individual `.html` files. All original technical documents and existing media remain in their original paths.

## Shared components

- `editorial.css` is the site-wide visual system. It also provides presentation overrides for the legacy project pages.
- `portfolio.js` handles navigation, theme preference, project filtering, image viewing, the optional 3D viewer and the offline portfolio guide. There is no API key or paid model service.
- `engineering-case.css` styles the factual project problem/constraints/design decision briefs preserved on each project page.
- `assets/models/` holds web-optimised display models derived from the project's existing STEP and STL geometry. The PCB view contains the original board geometry and measured component locations, but simplified envelopes rather than every detailed package mesh. These GLB files are viewing aids only. The authoritative source geometry and manufacturing documentation remain in the SignalForge GitHub repository.

## Updating content

- Update project data on `index.html` and the corresponding individual project page together.
- Match every technical claim to the available source files or archived verification evidence.
- Verify all images, links, 3D viewer states, filtering, theme switching, keyboard image zoom and mobile navigation after changes.
- Keep distinction between software simulation, physical prototype, CAD-stage hardware and manufacturing release.
- The CV is not currently hosted as a public download. The site displays a truthful email request instead of a broken link.

## Portfolio guide limitations and privacy

The guide uses a fixed set of responses grounded in the public portfolio. It is not a generative model, does not send visitor questions to a server and has a local rate limit. The optional `@google/model-viewer` script is requested from jsDelivr only after the visitor clicks to open a 3D model. A static image and original CAD links remain when the external script is unavailable.

## Preview and QA

Open with any static HTTP server and test multiple screen sizes. `index.html` links to assets already tracked by the repository; do not remove these originals. Images in the full-screen lightbox show real project screenshots, never generated diagrams.
