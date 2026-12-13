import type { Route } from 'next';

export const kinds = {
  venture: 'Venture',
  experiment: 'Experiment',
  essay: 'Essay',
  music: 'Music',
  update: 'Update',
  observation: 'Observation',
  series: 'Series',
  project: 'Project',
  announcement: 'Announcement',
};
export type Kind = keyof typeof kinds;
export type Section = 'ventures' | 'words' | 'sound' | 'now';
export type Block =
  | string
  | { heading: string }
  | { quote: string }
  | { image: string; alt: string; caption?: string };
export type Entry = {
  id: string;
  slug: string;
  section: Section;
  title: string;
  description: string;
  type: Kind;
  status: 'draft' | 'published' | 'archived';
  visibility: 'public' | 'unlisted' | 'private';
  published?: string;
  updated?: string;
  // Event dates can have less precision than publication dates.
  activity?: string;
  stage?: 'Active' | 'Emerging' | 'Prototype' | 'Concept' | 'Released' | 'Past';
  role?:
    'Founder' | 'Co-founder' | 'Contributor' | 'Founding engineer' | 'Creator' | 'Collaborator';
  tags: string[];
  topics?: string[];
  related?: string[];
  series?: string;
  media?: { src: string; alt: string };
  links?: { label: string; url: string }[];
  featured?: number;
  seo?: { title?: string; description?: string; image?: string };
  presentation?: {
    poster?: 'ticket' | 'oops' | 'hour' | 'record' | 'book' | 'last';
    dropCap?: boolean;
  };
  release?: {
    audio?: { src: string; captions: string; language: string };
    credits?: string;
    lyrics?: string;
    format: string;
    date?: string;
  };
  body?: Block[];
};

const appStore = 'https://apps.apple.com/us/app/hiitown/id1540507642';
const records: Entry[] = [
  // Hold these names out of all public surfaces until there is a confirmed role and description.
  {
    id: 'playdate',
    slug: 'playdate',
    section: 'ventures',
    type: 'project',
    title: 'Playdate',
    description: '',
    status: 'draft',
    visibility: 'private',
    tags: [],
  },
  {
    id: 'fashion-leaderboard',
    slug: 'fashion-leaderboard',
    section: 'ventures',
    type: 'project',
    title: 'Fashion Leaderboard',
    description: '',
    status: 'draft',
    visibility: 'private',
    tags: [],
  },
  {
    id: 'hiitown',
    slug: 'hiitown',
    section: 'ventures',
    type: 'venture',
    title: 'Hiitown',
    description:
      'A night out in The Gambia, from finding the gig to getting through the door. And something to eat afterwards.',
    status: 'published',
    visibility: 'public',
    role: 'Founder',
    stage: 'Active',
    tags: ['Local commerce', 'Events', 'Africa'],
    related: ['squad', 'food', 'hour'],
    featured: 1,
    presentation: { poster: 'ticket' },
    links: [{ label: 'Explore Hiitown', url: 'https://hiitown.com/gambia' }],
    body: [
      'I founded Hiitown in 2022. It brings together some very ordinary decisions. Where are we going? Who’s coming? Has anybody eaten?',
      { heading: 'One ticket, two sides' },
      'On one side, someone scrolling through events in Banjul or Kololi. On the other, an organiser trying to get a queue of people through a door. A ticket has to work for both.',
      'I built the path between them. You can pay online, receive a ticket on WhatsApp or keep it in Apple Wallet. At the venue, the organiser scans a QR code. Hiitown has handled more than 15,000 tickets across over 100 events.',
      { heading: 'Beyond the venue' },
      'A restaurant has a different problem. The menu changes, the kitchen needs to know when to start, and somebody has to get the food to the right door. Hiitown connects the menu, order and delivery. Local shops can put their stock in front of the same people looking for a place to go.',
      { heading: 'Under the counter' },
      'The same business stretches into dispatch for rides, parcels and errands. I built shared payment and account services, courier tracking and a way for partners to run independently branded products on the same infrastructure.',
    ],
  },
  {
    id: 'oops',
    slug: 'oops-n-stuff',
    section: 'ventures',
    type: 'venture',
    title: 'Oops N Stuff',
    description: 'An entertainment universe in the making. YouTube is the starting point.',
    status: 'published',
    visibility: 'public',
    stage: 'Emerging',
    tags: ['Entertainment', 'Storytelling'],
    related: ['moonfire', 'economy'],
    featured: 2,
    presentation: { poster: 'oops' },
    body: [
      'How far can a character travel once the video ends?',
      'The ambition for Oops N Stuff is to give characters a life across stories, games and whatever other formats suit them. For now, that world is taking shape.',
    ],
  },
  {
    id: 'hour',
    slug: 'own-this-hour',
    section: 'ventures',
    type: 'experiment',
    title: 'Own This Hour',
    description: 'What would you pay for the rest of this hour?',
    status: 'published',
    visibility: 'public',
    tags: ['Time', 'Auctions'],
    featured: 3,
    presentation: { poster: 'hour' },
    links: [{ label: 'See the clock', url: 'https://ownthishour.com' }],
    related: ['last', 'earth'],
    body: [
      'A public clock in Dubai has one hour up for grabs. The highest bidder holds it until someone outbids them or the next hour begins.',
      'Bid at 12:59 and you might find yourself the proud owner of a very expensive minute.',
    ],
  },
  {
    id: 'last',
    slug: 'last-word',
    section: 'ventures',
    type: 'experiment',
    title: 'Last Word',
    description: 'One message at a time. Whoever pays more gets the last word.',
    status: 'published',
    visibility: 'public',
    tags: ['Auctions', 'Language'],
    related: ['hour', 'economy'],
    presentation: { poster: 'last' },
    links: [{ label: 'See who’s winning', url: 'https://lastword.rocks' }],
    body: [
      'There’s a throne, a price and a graveyard. A new bid replaces the reigning message. The old one gets a tombstone recording how long it lasted.',
      'The price of having the last word keeps going up.',
    ],
  },
  {
    id: 'moonfire',
    slug: 'tales-by-moonfire',
    section: 'ventures',
    type: 'experiment',
    title: 'Tales by Moonfire',
    description: 'A survival strategy game set in a post-apocalyptic Africa.',
    status: 'published',
    visibility: 'public',
    stage: 'Prototype',
    activity: '2025',
    tags: ['Games', 'Fiction'],
    related: ['oops', 'earth'],
    body: [
      'A 2D experiment in telling a story through the people and resources you have left. The Unity prototype brings character, resource and narrative systems together on a phone screen.',
    ],
  },
  {
    id: 'ohms',
    slug: 'ohms',
    section: 'ventures',
    type: 'project',
    title: 'OHMS',
    description: 'A dating product built around verifying the human on the other side.',
    status: 'published',
    visibility: 'public',
    role: 'Founding engineer',
    activity: '2026-07',
    tags: ['Identity', 'Dating'],
    related: ['last'],
    body: [
      'I joined the project as founding engineer. My work spans the mobile app, the web experience and the tools for the people running it, with shared services for chat and payments.',
    ],
  },
  {
    id: 'nature',
    slug: 'on-the-nature-of-things',
    section: 'words',
    type: 'series',
    title: 'On the Nature of Things',
    description: 'An essay series in progress on human nature and the ideas we take for granted.',
    status: 'published',
    visibility: 'public',
    stage: 'Emerging',
    tags: ['Philosophy'],
    presentation: { poster: 'book' },
    related: ['economy'],
  },
  {
    id: 'economy',
    slug: 'a-satirical-economy',
    section: 'words',
    type: 'essay',
    title: 'A Satirical Economy. Penipsode One.',
    description:
      'A satire about the dollar, the first trillionaire and a future in which consciousness might be transferable.',
    status: 'published',
    visibility: 'public',
    published: '2020-10-30',
    tags: ['Satire', 'Economics'],
    related: ['earth', 'hour'],
    body: [{ quote: 'Imagine the dollar survives. Who would the survivors be?' }],
    links: [
      {
        label: 'Read the essay on Medium',
        url: 'https://stanjhae.medium.com/a-satirical-economy-penipsode-one-cf3c6c875e07',
      },
    ],
  },
  {
    id: 'earth',
    slug: 'earth-2',
    section: 'words',
    type: 'essay',
    title: 'All You Need To Know About Earth 2.io',
    description:
      'A look back at the early days of Earth 2, where a second copy of the planet went up for sale one tile at a time.',
    status: 'published',
    visibility: 'public',
    published: '2021-01-02',
    tags: ['Virtual worlds'],
    related: ['hour', 'economy'],
    links: [
      {
        label: 'Read the archive on Medium',
        url: 'https://medium.com/welcometoearth2/happy-new-year-and-happy-new-earth-2-5f6105d4df1e',
      },
    ],
  },
  {
    id: 'ravevar',
    slug: 'ravevar',
    section: 'sound',
    type: 'project',
    title: 'RAVEVAR',
    description: 'An idea for an independent music label.',
    status: 'published',
    visibility: 'public',
    stage: 'Concept',
    tags: ['Music', 'Independent labels'],
    presentation: { poster: 'record' },
    related: ['oops', 'hiitown'],
    body: [
      'Stanjhae Music is where I make music. RAVEVAR is the name I’m exploring for the label side of that work.',
    ],
  },
  {
    id: 'squad',
    slug: 'hiitown-squads',
    section: 'now',
    type: 'update',
    title: 'Going out together on Hiitown',
    description:
      'Hiitown 2.0.6 added squads. Friends can group up around an event and set a goal together.',
    status: 'published',
    visibility: 'public',
    activity: '2026-05-15',
    tags: ['Hiitown', 'Events'],
    related: ['hiitown', 'food'],
    links: [{ label: 'View release history', url: appStore }],
  },
  {
    id: 'food',
    slug: 'hiitown-food',
    section: 'now',
    type: 'update',
    title: 'Hiitown takes food orders',
    description:
      'Version 2.0 brought restaurant menus, orders and delivery tracking into the same app as event tickets.',
    status: 'published',
    visibility: 'public',
    activity: '2026-02-08',
    tags: ['Hiitown', 'Commerce'],
    related: ['hiitown', 'squad'],
    links: [{ label: 'View release history', url: appStore }],
  },
];

export function accessible({ entry }: { entry: Entry }) {
  return entry.status === 'published' && entry.visibility !== 'private';
}
export function listed({ entry }: { entry: Entry }) {
  return accessible({ entry }) && entry.visibility === 'public';
}
export const available = records.filter((entry) => accessible({ entry }));
export const catalogue = available.filter((entry) => listed({ entry }));
export const featured = catalogue
  .filter((entry) => entry.featured)
  .sort((a, b) => a.featured! - b.featured!);
export function href({ section, slug }: Pick<Entry, 'section' | 'slug'>): Route {
  return `/${section}/${slug}` as Route;
}
export function when({ published, activity, release }: Entry) {
  return published ?? activity ?? release?.date;
}
export function dateLabel({ date }: { date?: string }) {
  if (!date) return '';
  if (date.length === 4) return date;
  return new Date(date).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: date.length > 7 ? 'numeric' : undefined,
  });
}
export const lately = catalogue
  .filter((entry) => when(entry))
  .sort((a, b) => when(b)!.localeCompare(when(a)!));
export function connections({ entry }: { entry: Entry }) {
  const ids = [
    ...new Set([
      ...(entry.related ?? []),
      entry.series,
      ...catalogue.filter((item) => item.series === entry.id).map((item) => item.id),
    ]),
  ];
  return ids.flatMap((id) => catalogue.filter((item) => item.id === id && item.id !== entry.id));
}
