# Implementation and verification

## Decisions

1. Cloned a clean main at `326f797` and created `redesign/living-archive`. All 117 original tests passed before changes. The original routes were a console, a role timeline, a product registry, a skills index and a mailto composer. The only file in public was a CV with direct contact details.
2. Retained App Router, TypeScript, Tailwind, typed routes, security headers, preview indexing safeguards, validated mailto handoff and career data. Replaced the console UI, WebGL, boot sequence, shortcuts and sound effects. Their tests and dependencies retired with those features. Source remains in Git history.
3. Built a responsive cover with three manual plates, concept posters, selected work, Lately, random discovery, RSS and the closing signature. Internal pages share the catalogue, canonical URLs, reading typography and related entries. The original employment history is on the printable CV.
4. Redirected /deployments and the former PDF to /cv, /systems to /cv#builds, /arsenal to /cv#skills and /comms to /about#contact. Old icon and sharing URLs also redirect. No production changes or remote pushes.
5. Refreshed all direct and development dependencies against npm latest. Recreated the lockfile and verified a clean install. Next 16.5.1, React 19.3.1, TypeScript 7.0.2, Tailwind 4.3.5 and Vitest 5.1.2. The Next ESLint preset still requires the TypeScript 6 API and its React plugin caps ESLint at 9. Switched to Oxlint with Next.js, React, accessibility, imports and TypeScript rules. Type checking runs separately.

## Checks on 13 December 2026

| Check | Result |
| --- | --- |
| Install and dependency review | Clean npm ci with scripts disabled. npm outdated has no direct entries. npm audit found 0 known vulnerabilities. Indirect packages stay within parent constraints. Tailwind's optional WASM package bundles wasm-runtime, wasm-util and tslib. |
| Lint, route types, TypeScript and Vitest | Passed. 23 tests in 7 suites cover publication gates, catalogue links and dates, RSS, sitemap, private analytics defaults, security headers, mail, hosts and CV data. |
| Production build | Passed with 19 public HTML routes, comprising 7 indexes and 12 entries. Random discovery and optional count requests run on demand. |
| Browser | Headless Chrome. All 19 canonical URLs returned 200 with sharing metadata. No horizontal overflow at 320, 390, 820 or 1440 px. Also reviewed the homepage at 1024 and 1366 px. |
| Accessibility | No automated axe WCAG 2.0/2.1 A or AA violations on the 19 desktop pages, plus mobile and dark home checks. Verified the skip link, mobile menu Escape, reduced motion, cover controls and filtering. Manual screen reader and physical device testing remain outside this run. |
| Interactions | Verified RSS URL copy, theme switch, mobile navigation, non-repeating Rabbit Hole, contact validation and creation of an email draft. No mail sent. |
| Discovery and privacy | XML parser accepted RSS and sitemap. Checked robots, redirects, missing URLs and private draft 404s. No draft titles or former phone number in public HTML. |
| Performance sample | One local unthrottled 1366 × 768 Chrome load with default motion. About 565 KiB transferred, 38 KB cover image, 0 third-party requests, 564 ms largest contentful paint and 0 observed layout shift. Field performance depends on the production host, network and device. |

The first dev screenshot harness changed image loading attributes before hydration. The final run scrolls images into view without mutating attributes. No browser errors were logged on the production run.

## Content pass following launch feedback, 13 December 2026

- Confirmed the OXygean end date with the owner. Updated both the CV and the product description. Added Hiitown’s verified Liberia presence without assigning an unverified launch date.
- Added eight earlier projects, all six public Medium stories as reading notes with source links, two dated updates, a personal biography, The Unfinished and The Timeline. Skipped music changes by request. No projects have been labelled abandoned without confirmation.
- This pass used an email draft for manual subscription requests, replaced in the following pass.
- Production build, lint, type checks and 27 tests passed. Local Chrome checked all 35 public URLs at desktop, tablet and mobile widths, canonicals, filtering, email request parameters, feed copy, navigation, related discovery, legacy redirects, contact draft and theme switching. No automated axe WCAG 2.0/2.1 A or AA violations on the 35 desktop pages or the additional mobile dark-theme sample. RSS and sitemap parse as XML.
- Deployment target is the existing Vercel project, with approval to deploy the tested second pass. This content pass was subsequently pushed to GitHub main.

## Publication and subscriptions, 13 December 2026

- Linked Hiitown, the Oops N Stuff channel and the first essay in On the Nature of Things. The six earlier archive notes remain available. Updated career and project records across all generated surfaces.
- Added private Blob signup and retained RSS. See the README for handling unsubscribe requests. The Blob SDK pulls in a CLI package with an older Zod pin. The scoped npm override reuses the app’s patched Zod 4 release.
- Confirmed playback and automatic pause between two temporary 26-second clips in Chrome at 320 px. Removed test files before building.
- Clean install, audit, lint, typecheck, 31 tests and production build passed. Checked 35 local pages for canonical URLs, responsive layout and automated accessibility issues. Tested the print view, PDF generation, feed copy, email validation, storage failure, theme switch, navigation and discovery. Eight additional mobile dark-theme pages passed automated axe checks.

## Studio additions and audit, 13 December 2026

- Audited 35 public pages before the changes. At 320 px mobile captions were 10 px and filters were 38 px tall. Captions now start at 12 px, mobile feed labels at 13 px and both filters and carousel buttons are at least 44 px tall. The primary navigation and hero composition remain in place.
- Checked the responsive layouts, keyboard skip and menu controls, gallery anchors, theme switching, RSS, URL copying, contact draft, related work, random discovery, filter controls and timeline. Automated Chrome axe checks cover desktop pages plus a mobile dark-mode sample. Physical devices, assistive technology and field performance remain untested.
- The unthrottled 1366 × 768 local Chrome homepage transferred about 576 KiB before and after. No third-party requests or layout shift were observed. These samples are specific to the local preview.
- A live mobile signup test submitted two case variants of one reserved address. One private record existed, anonymous retrieval returned 403 and the test record was removed. Mailing is manual. No email was sent.
- Verified native essay rendering, retirement notes and two 26-second test recordings in an isolated copy. Playback continued on mobile navigation from Sound to Words. No recordings or test articles were included in the build. The published series opener still points to Medium.
- Checked career dates against the existing records and the confirmed OXygean end date. Kept the supplied attribution and partial dates. A4 print uses 15 mm margins and keeps each role together.
