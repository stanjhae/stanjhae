# Content and artwork review

## Editorial follow-up

| Area | Working material and decision for review |
| --- | --- |
| Identity | Review the new first-person copy on About, Now and the project pages. The marble figure is a visual metaphor. It does not depict Stanley. |
| Hiitown | Founder attribution, 2022 start, ticket and event counts come from the previous CV data. Confirm the figures are still current. Supply approved branding, local photography or product imagery to replace the development ticket illustration. |
| Oops N Stuff | The illustrated lettering and eyes are development concept art. Supply the official logo, character art, channel link, credits and precise ownership wording. No character or game release is claimed. |
| Experiments | CSS clock and typographic posters are editorial stand-ins. Send approved screenshots, dates and role credits if available. |
| Playdate and Fashion Leaderboard | Private catalogue stubs only. Confirm canonical links, a description, ownership or contribution, dates and whether still involved. OHMS is attributed as founding engineer without an equity claim. |
| Writing | All six stories in the public Medium feed have local reading notes linking to the originals. Supply authorised local article text and series order when ready. No unpublished essay text or title appears in the site. On the Nature of Things is presented as an emerging series with a concept cover. |
| Music | Supply masters or authorised previews, cover files, captions, release titles and dates, credits, platform URLs and lyric rights. The vinyl collage is editorial art. RAVEVAR is described as a label concept. |
| CV and contact | The OXygean role ended on 1 December 2026, confirmed directly by Stanley. Review the remaining open-ended roles, the existing public email and social links. The old PDF contains a phone number and is excluded from the new public tree. Supply a sanitised PDF if a fixed download is preferred to printing /cv. |
| Distribution | RSS works now. Email requests go to the public contact address for manual processing. To automate signup, set NEWSLETTER_SIGNUP_URL to a hosted subscription page that handles confirmation and unsubscribe requests. Section counts are disabled unless explicitly configured. |

## Sources

- The original repository at 326f797 provides CV records, education, projects, roles and contact details. The supplied brief provides the identity, interests, section names, new concepts and intended direction.
- [Hiitown in The Gambia](https://hiitown.com/gambia), [Hiitown in Liberia](https://hiitown.com/liberia) and [version history](https://apps.apple.com/us/app/hiitown/id1540507642) inform the business profile and two activity dates. The feed uses the App Store dates of versions 2.0.0 and 2.0.6.
- [Last Word](https://lastword.rocks) and [Own This Hour](https://ownthishour.com/about) provide the public mechanics. No transient bids or participant data were copied.
- The [author feed](https://medium.com/feed/@stanjhae) supplied the six story titles, links and dates. Each item links to its specific source.
- [A Satirical Economy](https://stanjhae.medium.com/a-satirical-economy-penipsode-one-cf3c6c875e07) and [Earth 2](https://medium.com/welcometoearth2/happy-new-year-and-happy-new-earth-2-5f6105d4df1e) provide publication dates and originals. The brief quotation links back to its author.
- Inter and Newsreader are self-hosted Latin variable fonts with their OFL notices in src/app/fonts.

## Illustration provenance

Three original editorial collages were made with the built-in image generation tool and encoded as WebP in public/art. The social image in public/share.png uses the first cover composition. Posters are authored in src/components/primitives/Poster.tsx. No stock photographs were used.

The final prompts each combine the following shared direction with one subject.

Square standalone editorial artwork, for an experimental independent art magazine. Hand cut surrealist photomontage, a very striking graphic iconic silhouette, sophisticated Swiss art direction. Isolate the whole collage on perfectly pure white (#ffffff) flat ground. All edges of the collage entirely visible with narrow white margins on all sides. Use ONLY black and white grainy analog photographs, very deep blacks, Xerox stipple and detailed visible newsprint halftone, with ONE large solid deep crimson red sun disc behind the subject, slightly offset to upper right. One or two very fine black ink pencil elliptical orbit lines at an oblique angle around the assemblage, a few scattered little ink speckles. Gritty analog screen print textures. No shadows on background. Absolutely no typography, no letters, no border, no watermark, no UI.

### public/art/mind.webp

Subject: a huge black and white photographic cutout of a classical antique Roman marble sculpture of a curly-haired male head in three quarter view looking LEFT, dignified slightly upturned, expressive carved eye, beautifully detailed strong light on the nose, dramatic dark shadows, broken off at the lower neck with a ragged diagonal torn paper edge. Surreal twist: the top third of his head is cut open at an angle just above the brow, with a very prominent fluffy black and white cumulus cloud formation billowing out of the opening in place of the top of his head, overlapping and obscuring part of the red circle. Small flock of 5 photographic black birds flying away at top left. A few offset misregistered horizontal torn paper slivers crossing his lower neck. Carefully composed, bold and poetic.

### public/art/hare.webp

Subject: a giant black and white wild hare leaping to the LEFT in mid air, in profile, long ears flowing backwards, highly detailed fur, anatomically natural dynamic outstretched legs, over a jagged mountain range cut from a black and white alpine photograph with ripped paper edges. Like a dream, surreal scale. The red sun is large and mostly visible.

### public/art/sound.webp

Subject: a gigantic black vinyl LP record angled in perspective, floating like a flying saucer with beautifully detailed etched grooves, seen from above, with a paper white blank center label. Below the vinyl are enormous black and white curling foamy ocean waves like a storm crossing over the record's lower rim, sharply cut out and ending in a torn paper bottom edge. Surreal scale. Two tiny seagulls.
