import type { Entry } from './catalogue';

// The dates refer to the notebook entries. Each of these first three excerpts
// links back to the published page where it appeared.
export const fragments: Entry[] = [
  {
    id: 'the-scorer',
    slug: 'writing-for-the-scorer',
    section: 'fragments',
    type: 'fragment',
    title: 'Writing for the scorer',
    description:
      'If people know what earns a reward, how long before they start writing for the scorer?',
    status: 'published',
    visibility: 'public',
    published: '2026-12-13',
    tags: ['Incentives'],
    related: ['aura-engine', 'last'],
  },
  {
    id: 'first-artist',
    slug: 'the-first-artist',
    section: 'fragments',
    type: 'fragment',
    title: 'The first artist',
    description: 'What would I want from a record label if I were its first artist?',
    status: 'published',
    visibility: 'public',
    published: '2026-12-13',
    tags: ['Music'],
    related: ['ravevar', 'creator-aje'],
  },
  {
    id: 'second-map',
    slug: 'a-second-map',
    section: 'fragments',
    type: 'fragment',
    title: 'A second map',
    description: 'Given a second copy of the world and a search box, where do you go first?',
    status: 'published',
    visibility: 'public',
    published: '2026-12-13',
    tags: ['Ownership'],
    related: ['earth-land', 'hour'],
  },
];
