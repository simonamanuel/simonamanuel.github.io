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

## December 13, 2026: Portfolio guide removal

- Removed the visible floating “Ask about my work” interface from the homepage and disabled automatic insertion on project pages.
- Removed the guide's prewritten question-answer table, interaction handlers and dedicated styles, preserving independent navigation, filters, project viewers and the SignalForge interactive lab.
- Added a regression check that the portfolio does not reintroduce guide-specific UI or code.
- Historical verification notes above describe the state at the time they were written and do not imply that the guide remains enabled.
- The uploaded reference video was inspected directly. Its defining elements are an ivory/green editorial layout, serif headline typography, strict grid, project-detail overlays and scroll-driven stacking. The chat-style sidebar shown in the reference is intentionally excluded.

## December 13, 2026: Ivory-first editorial page and project stacking

- Rechecked the uploaded video: the website canvas is predominantly warm cream/off-white with green typography and controls, not a full-page green fill.
- Added `editorial-stack.css` after the existing shared stylesheet, preserving light/dark mode and all original project evidence.
- Updated the light-theme homepage contact and footer surfaces to ivory; kept dark-green accents on important controls.
- Added a progressive CSS sticky layout for eight project cards on tall desktop screens, with reduced-motion and narrow-viewport fallbacks. The expanded case-study state disables stacking.
- Set the first-visit theme to ivory/light while retaining explicit localStorage dark-mode preference across all ten HTML pages.
- Added automated source checks for the cream surfaces, all eight projects, the link/filters, reduced-motion handling and first-visit theme. Actual browser-based visual and interaction checks still need confirmation by CI or a rendered-browser pass.

## December 2026: Video-matched neutral palette correction

- Re-opened the actual attached TikTok recording and examined frames showing the header, compact project list, expanded project details, experience list, capability grid and technical work section. The page is overwhelmingly cream with neutral text; green is used lightly.
- Replaced the shared green-biased text/surface tokens with cream/charcoal/neutral grey and retained green only as a restrained accent.
- Rebuilt the earlier overlarge desktop sticky cards as more faithful compact engineering-project rows and removed the green hero and green 3D-panel backplates.
- Retained authentic project media, all eight project entries, project filters, expandable technical notes, links and SignalForge interactive lab.
- The video does not demonstrate a mandatory full-page green aesthetic or the oversized sticky project cards previously implemented. The redesigned layout follows the visible source evidence instead.
- Automated tests check the cream/charcoal tokens, project list structure, neutral model viewer and responsive behaviour. Full browser-based visual comparison remains a separate validation step.

## December 14, 2026: Public typography cleanup

- Removed decorative diagonal arrows and directional glyphs from link labels and navigation, replaced em dashes in displayed titles/captions, and simplified the header wordmark.
- Replaced the theme toggle's Unicode sun/moon symbols with labelled Dark/Light text while retaining the existing state persistence and accessibility labelling.
- Replaced decorative MailRover checkmarks with numbered evidence entries and removed a redundant checkmark from the analogue video case-study note.
- Preserved arrows denoting the actual order of engineering signal paths and flow diagrams, legitimate measurement ranges, arithmetic operators and existing technical evidence.
- Bumped shared stylesheet/script URLs so returning visitors receive the updated public typography rather than stale cached content.
- Added static tests against the removed decorative glyphs and checked that the same ten project/home pages and underlying engineering artifacts are preserved.
