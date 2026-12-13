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
3. Set `published` only for a known publication day in YYYY-MM-DD format. Use `activity` for an event at year, month or day precision, and `updated` for a real revision date. Lately sorts on publication, event or release date. Undated records still have pages and RSS entries.
4. Use strings in `body` for paragraphs. Other blocks support headings, quotes and local images with alt text. Use `media` for a genuine cover, `links` for external sources, and `seo` for overrides. Set a numerical `featured` order for the homepage selection. The opening three positions have bespoke layouts.
5. For a music entry, set the section to sound, type to music and add `release` with the format, credits and date as known. Use local audio plus a WebVTT captions file and language code. Only include authorised lyrics. Put streaming links in `links`.
6. After approval, set status to published and visibility to public. Run the checks above and review both the entry and the generated feed. Never change an established slug without a redirect.

## Updates and archives

Add dated updates to `src/data/notes.ts` and revise the dated introduction in `src/app/now/page.tsx` when the focus changes. The timeline and filterable feed update from the same catalogue. Earlier project notes in `src/data/project-archive.ts` draw their titles and dates from the existing career records. Series essays link directly to the first URL in their `links` array and appear in publication order. Public Medium archive notes live in `src/data/writing.ts`. To replace a reading note with an approved local original, provide the complete body, remove the original flag and preserve the source as an external link. Keep the slug stable.

## Sound previews

Add only authorised, pre-cut 25–30 second MP3 clips in `public/audio/`. The full file is publicly downloadable. Add matching English WebVTT captions beside each clip using the same basename and the `.vtt` extension. Rebuild to reveal each player.

- `food-for-thought.mp3` and `coming-out.mp3` appear on the Stanjhae Music card.
- `what-i-meant.mp3` appears with RAVEVAR in the In the works section.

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
