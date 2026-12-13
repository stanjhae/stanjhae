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
- Email requests use a pre-addressed draft pending a hosted signup provider. The site does not store email addresses or automate list management.
- Production build, lint, type checks and 27 tests passed. Local Chrome checked all 35 public URLs at desktop, tablet and mobile widths, canonicals, filtering, email request parameters, feed copy, navigation, related discovery, legacy redirects, contact draft and theme switching. No automated axe WCAG 2.0/2.1 A or AA violations on the 35 desktop pages or the additional mobile dark-theme sample. RSS and sitemap parse as XML.
- Deployment target is the existing Vercel project, with approval to deploy the tested second pass. GitHub main remains unchanged.
