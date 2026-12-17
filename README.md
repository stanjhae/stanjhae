# stanjhae.

An independent publishing site for creations, writing, music and an evolving record of activity. Built with Next.js App Router, React, TypeScript, Tailwind and local fonts.

## Run locally

Use Node 24. Tested on 24.23.0. Install with `npm ci`, then run `npm run dev`. The site builds without credentials. Saving subscriptions requires a private Blob store.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3187
```

The preview is [local](http://127.0.0.1:3187). Rebuild and restart after editing content in production mode. The development server watches files automatically.

## Publish a piece

1. Add an object matching `Entry` in [the catalogue](src/data/catalogue.ts). Choose a stable ID and a unique lowercase slug. Link entries by ID in `related` or point `series` at a series ID. The section sets the first URL segment, independent of content type.
2. Use `status: 'draft'` and `visibility: 'private'` while working locally. Keep secrets, confidential work and personal drafts out of a public Git repository and out of `public/`. Unlisted items are accessible by direct URL and receive noindex. They stay out of lists, related links, random discovery, RSS and the sitemap.
3. Set `published` only for a known publication day in YYYY-MM-DD format. Use `activity` for an event at year, month or day precision, and `updated` for a real revision date. The timeline sorts on publication, event or release date. Undated records still have pages and RSS entries.
4. Use strings in `body` for paragraphs. Other blocks support headings, quotes and local images with alt text. Use `media` for a genuine cover, `links` for external sources, and `seo` for overrides. Set `featured` for the illustrated /ventures selection. Use a separate numeric `featuredOnHomepage` rank for Selected Work, including in `project-archive.ts`. Lower ranks appear first. Choose six to eight public entries. Omit the rank for archive-only content. The campaign moves the musical CV to the front only if selected.
5. For a music entry, set the section to sound, type to music and add `release` with the format, credits and date as known. Use local audio plus a WebVTT captions file and language code. Only include authorised lyrics. Put streaming links in `links`.
6. After approval, set status to published and visibility to public. Run the checks above and review both the entry and the generated feed. Never change an established slug without a redirect.

## Updates and archives

Add dated updates to `src/data/notes.ts` and revise the dated introduction in `src/app/now/page.tsx` when the focus changes. The full timeline uses dated public entries independently of homepage curation. Earlier project notes in `src/data/project-archive.ts` draw their titles and dates from the existing career records. Series entries appear in publication order. External essays link to their first URL. Full essays open locally, with distribution links below the body. Public Medium archive notes live in `src/data/writing.ts`. To replace a reading note with an approved local original, provide the complete body, remove the original flag and preserve the source as an external link. Keep the slug stable.

## Studio sections

- Put finished local essays in the typed `originals` list in `src/data/essays.ts`. Set the slug, publication date, title, description, tags and a non-empty body. Set `series` to `nature` for On the Nature of Things. The builder adds the byline, reading estimate, section, type and publication settings. Entries here are public. Keep drafts outside Git. The first essay remains on Medium by request.
- Add short pieces to `src/data/fragments.ts`. Use the notebook date for `published`, the thought itself for `description` and its source as the first related ID. Other related IDs can link across subjects. The notebook, timeline, discovery and RSS use the same public records.
- Add the next numbered WebP collage in `public/art` and its title, alt text, note and destination to `src/data/figures.ts`. Use a stable file stem to keep deep links working. The cover and Figures page share this list. The standalone, outlined SVG signatures are in `public/brand`. Use the paper variants on dark backgrounds.
- Edit the six subjects in `src/data/interests.ts` to change The Mind. Neighbouring subjects share work. The map only receives public titles and paths.
- On The Unfinished, The Graveyard appears only when a public project has an explicit `retirement.reason`. Use a confirmed explanation from the owner. Past roles and prototypes alone never trigger inclusion.

## Sound previews

Add only authorised, pre-cut 25–30 second MP3 clips in `public/audio/`. The full file is publicly downloadable. Add matching English WebVTT captions beside each clip using the same basename and the `.vtt` extension. Rebuild to reveal each play button. One native audio player stays mounted during Next.js navigation. Full document loads and external links end playback. No player mounts until audio is available.

- `coming-out.mp3` appears on the Stanjhae Music card.
- `what-i-meant.mp3` appears below the music listings.

## Follow the evolution

The production project connects a private Vercel Blob store via the server-only `BLOB_READ_WRITE_TOKEN`. Local and preview builds report unavailable if no store is configured. Use a separate private store for development. The server validates addresses, trims and lowercases them, and stores one JSON object per address with a signup timestamp and source. Repeated submissions preserve the original record.

Use the private store’s dashboard to manage the list. Record names are `subscribers/<sha256>.json` using the hexadecimal SHA-256 digest of the normalized address in UTF-8. To honour unsubscribe emails, verify the matching record and delete it before the next mailing. Keep addresses and exports private. Confirmation, distribution and unsubscribe processing are manual. No emails are sent by this application.

## Structure

- [Navigation](src/data/navigation.ts) defines the six top-level links and the CV. The [shared entry route](src/app/%5Bsection%5D/%5Bslug%5D/page.tsx) builds public and unlisted records. Future sections can extend the Section type and navigation alongside their index page.
- [Career records](src/data/deployments.ts), [ventures](src/data/ventures.ts), [skills](src/data/arsenal.ts), [builds](src/data/systems.ts) and [education](src/data/education.ts) feed the printable CV. Keep the original precision of role dates.
- [Global CSS](src/app/globals.css) holds paper and dark theme tokens, responsive layout, print and reduced motion rules. Use Box for semantic layout, Icon for MDI glyphs and the primitives directory for editorial art and native controls.
- [Next configuration](next.config.ts) keeps legacy redirects and security headers. The canonical origin defaults to www.stanjhae.com. NEXT_PUBLIC_SITE_URL can override it. Vercel previews remain noindex. GOOGLE_SITE_VERIFICATION remains optional.
- RSS covers every public item. Email signup stores consent separately from contact drafts. The contact action validates fields and produces a mailto link. It never sends or stores the draft.
- Analytics are off. Setting COUNT_SECTIONS=1 at build time and runtime enables first-party section counts in server logs. The application logs a fixed event and a top-level section, with no query strings, entry slugs or visitor IDs. It respects DNT and GPC. Check the host's own logging policy separately before enabling it.

See [implementation and QA](IMPLEMENTATION.md) and [asset and content requirements](ASSETS.md).

## CV and hiring

Edit `availableForWork` in [identity.ts](src/data/identity.ts), then rebuild and deploy. Turning it off keeps the CV, general contact and founder history, restores the manual order in Selected Work and moves the musical CV below the experience ledger. Hiitown uses its existing featured rank and active stage. The recording uses its YouTube publication date.

Use `cvReleaseUrl` for the full YouTube recording and `cvShortUrl` for the separate Short. Only the full version plays inline. The empty setting serves the artwork with a written experience link. Verify playback, captions and full screen on a phone before announcing the track.

The downloadable CV is an evergreen print of /cv. After career edits, print in Chrome to A4 at 100% with headers and footers off, 14 mm vertical and 15 mm side margins. Replace `public/Chijindu-Stanley-Orji-CV.pdf` and verify page breaks, dates and email. Changing availability alone needs no new PDF.
