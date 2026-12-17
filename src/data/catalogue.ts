import { projectArchive } from './project-archive';
import { fragments } from './fragments';
import { notes } from './notes';
import { essays } from './essays';
import { writing } from './writing';
import type { Route } from 'next';

export const kinds = {
  venture: 'Venture',
  experiment: 'Experiment',
  essay: 'Essay',
  music: 'Music',
  update: 'Update',
  observation: 'Observation',
  fragment: 'Fragment',
  series: 'Series',
  project: 'Project',
  announcement: 'Announcement',
};
export type Kind = keyof typeof kinds;
export type Section = 'ventures' | 'words' | 'sound' | 'now' | 'fragments';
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
  original?: string;
  published?: string;
  updated?: string;
  // Event dates can have less precision than publication dates.
  activity?: string;
  stage?: 'Active' | 'Emerging' | 'Prototype' | 'Concept' | 'Released' | 'Past';
  role?:
    | 'Founder'
    | 'Co-founder'
    | 'Contributor'
    | 'Founding engineer'
    | 'Creator'
    | 'Collaborator'
    | 'Adviser';
  tags: string[];
  topics?: string[];
  retirement?: { reason: string };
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
export const cavalry = {
  id: 'send-for-the-cavalry',
  slug: 'send-for-the-cavalry',
  title: 'Send for the Cavalry',
  description: 'I was going to attach my CV. I got a little carried away.',
  section: 'sound',
  type: 'music',
  status: 'published',
  visibility: 'public',
  activity: '2026-12',
  tags: ['Rap', 'Engineering'],
  seo: { image: '/art/cavalry.jpg' },
  related: ['hiitown'],
} satisfies Entry;
const records: Entry[] = [
  cavalry,
  {
    id: 'love',
    slug: 'everything-is-conditional-on-love',
    title: 'Everything Is Conditional on Love',
    description: 'Does love follow our reasons, or do our reasons follow love?',
    section: 'words',
    type: 'essay',
    series: 'nature',
    published: '2026-12-13',
    status: 'published',
    visibility: 'public',
    tags: ['Philosophy', 'Love'],
    links: [
      {
        label: 'Read on Medium',
        url: 'https://stanjhae.medium.com/everything-is-conditional-on-love-16ea0236e224',
      },
    ],
  },
  ...notes,
  ...fragments,
  ...projectArchive,
  ...essays,
  ...writing,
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
      'Event organisers can sell tickets online, send them by WhatsApp and scan QR codes at the door.',
    status: 'published',
    visibility: 'public',
    role: 'Founder',
    activity: '2022',
    updated: '2026-12-13',
    stage: 'Active',
    tags: ['Local commerce', 'Events', 'Africa'],
    related: ['squad', 'food', 'trippa', 'hour'],
    featured: 1,
    presentation: { poster: 'ticket' },
    links: [
      { label: 'Visit Hiitown', url: 'https://hiitown.com' },
      { label: 'Hiitown in The Gambia', url: 'https://hiitown.com/gambia' },
      { label: 'Hiitown in Liberia', url: 'https://hiitown.com/liberia' },
    ],
    body: [
      'I founded Hiitown in 2022. It brings together some very ordinary decisions. Where are we going? Who’s coming? Has anybody eaten?',
      { heading: 'One ticket, two sides' },
      'On one side, someone scrolling through events in Banjul or Kololi. On the other, an organiser trying to get a queue of people through a door. A ticket has to work for both.',
      'I built the path between them. You can buy your ticket online and have it sent to WhatsApp or save it in Apple Wallet. At the venue, the organiser scans a QR code. Hiitown has handled more than 15,000 tickets across over 100 events.',
      { heading: 'Who’s coming?' },
      'Choosing an event is one decision. Getting four people to make it is quite another. Hiitown lets friends form a squad around an event and set a goal together. The group has something more useful to go on than four versions of “I might come.”',
      { heading: 'Beyond the venue' },
      'A restaurant has a different problem. The menu changes, the kitchen needs to know when to start, and somebody has to get the food to the right door. Hiitown connects the menu, order and delivery. Local shops can put their stock in front of the same people looking for a place to go.',
      { heading: 'In Liberia' },
      'You can look for an event in Monrovia or somewhere to eat in Paynesville. If you order food through our pilot in Monrovia, you pay in cash when it arrives.',
      { heading: 'After checkout' },
      'The restaurant knows the order. The courier needs a destination. The person who ordered wants to know where lunch is. The tracking and dispatch work has to keep those three versions of the same trip in agreement.',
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
    description: 'Watch our original characters come to life in stories on YouTube.',
    status: 'published',
    visibility: 'public',
    stage: 'Active',
    tags: ['Entertainment', 'Storytelling'],
    related: ['moonfire', 'economy', 'ravevar'],
    featured: 2,
    presentation: { poster: 'oops' },
    links: [
      { label: 'Watch and subscribe on YouTube', url: 'https://www.youtube.com/@oopsnstufftv' },
    ],
    body: [
      'How far can a character travel once the video ends?',
      'We’re publishing on YouTube. I like the idea that someone you met in a story might turn up in a game one day and remember you.',
      { heading: 'Handing over the controls' },
      'In a video, I get to decide who opens the door. In a game, you might walk straight past it. What does the character on the other side do then?',
    ],
  },
  {
    id: 'hour',
    slug: 'own-this-hour',
    section: 'ventures',
    type: 'experiment',
    title: 'Own This Hour',
    description:
      'Bid on a public clock in Dubai to hold the rest of the hour until someone outbids you.',
    status: 'published',
    visibility: 'public',
    tags: ['Time', 'Auctions'],
    featured: 3,
    presentation: { poster: 'hour' },
    links: [{ label: 'See the clock', url: 'https://ownthishour.com' }],
    related: ['last', 'earth'],
    body: [
      'A public clock in Dubai has one hour up for grabs. The highest bidder holds it until someone outbids them or the next hour begins.',
      'At twelve, there’s a whole hour left to own. By half past, the clock is offering half as much. How much is it worth if somebody else wants it too?',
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
      'Once somebody replies, the previous winner has paid to be wrong about one thing. They didn’t get the last word.',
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
    id: 'nature',
    slug: 'on-the-nature-of-things',
    section: 'words',
    type: 'series',
    title: 'On the Nature of Things',
    description: 'Essays on human nature and the ideas we take for granted.',
    status: 'published',
    visibility: 'public',
    stage: 'Active',
    tags: ['Philosophy'],
    presentation: { poster: 'book' },
    related: ['economy'],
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
      ...catalogue
        .filter((item) => item.type === 'fragment' && item.related?.[0] === entry.id)
        .map((item) => item.id),
      ...catalogue.filter((item) => item.series === entry.id).map((item) => item.id),
    ]),
  ];
  return ids.flatMap((id) => catalogue.filter((item) => item.id === id && item.id !== entry.id));
}
