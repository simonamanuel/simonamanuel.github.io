# Portfolio release QA, December 11, 2026

## Publication
The editorial redesign was committed to the site's GitHub Pages repository. The GitHub Pages deployment for the redesign completed successfully.

## Checks performed
- All nine HTML pages were checked for broken internal section links and missing tracked local assets. The original project assets remained intact.
- Headless Chromium homepage checks at widths of 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels found no horizontal overflow or uncaught JavaScript errors.
- Project filters, expandable details, navigation, the theme switcher, portfolio guide and keyboard-operated image lightbox were exercised.
- The 3D model selector was tested with an instrumented custom-element stub, confirming that it switches between the closed enclosure, exploded enclosure and PCB model.
- Simulated failure of the optional 3D viewer CDN leaves the CAD fallback accessible and allows retry.
- All three GLB files were parsed separately. The case has 156 × 128 × 42.5 mm extents; the exploded case has a 67.5 mm overall height; and the PCB assembly has 140 × 100 mm extents.
- Corrected small-text contrast in the project-page dark theme and improved resilience of the optional 3D loader.

## Remaining limitations
- Live network-connected WebGL rendering of the external model-viewer dependency was not checked. The GLB geometry, model-selection logic and fallback were checked independently.
- Desktop and mobile automation used Chromium. Safari and Firefox have not been tested.
- The portfolio guide is an offline, prewritten, source-grounded guide, not a hosted generative model. It does not transmit questions or store private credentials.
- The résumé is available by email request; no public download has been published.
- The reference video could not be found among available files, so the design follows the stated editorial requirements rather than claiming to replicate the video.
- Website verification does not change the independent fabrication, power, timing or physical-test limitations disclosed on the engineering project pages.

## Maintaining the site
For any new project or result, update its project page, homepage listing, guide facts and sitemap together. Recheck mobile navigation, image assets and accessibility after editing shared styles.

## December 11, 2026: SignalForge portfolio lab addition

- Added a scoped and source-grounded browser acquisition illustration on the existing SignalForge page; project design source and manufacturing files were not modified.
- Verified script syntax and exercised the interactive controls in a mock-DOM execution harness. The checks covered initial SVG chart creation, 256 waveform vertices, bypass equivalence, filter selection, channel/frequency changes, trigger threshold and edge selection.
- Audited all local HTML references and anchors, then repaired 15 legacy links to the homepage project section across seven existing case-study pages.
- Added dependency-free Node tests for the lab and local site links and configured a GitHub Actions regression workflow. Browser rendering and end-to-end CI status still require verification after integration.
- All generated waveforms are browser simulations; no new RTL or physical SignalForge verification was performed.
