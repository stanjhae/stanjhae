import { getDeployment } from './deployments';
import { identity } from './identity';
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
  | { flow: string[] }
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
  stage?: 'Active' | 'Emerging' | 'Prototype' | 'Concept' | 'Released' | 'Past' | 'Archived';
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
  // Public entries opt in by editorial rank. Archive dates are independent.
  featuredOnHomepage?: number;
  homepageCategory?: string;
  seo?: { title?: string; description?: string; image?: string };
  presentation?: {
    poster?: 'ticket' | 'oops' | 'hour' | 'record' | 'book';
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

const hiitownStart = getDeployment({ id: 'hiitown-founding-engineer' })!.start;
const appStore = 'https://apps.apple.com/us/app/hiitown/id1540507642';
export const cavalry = {
  id: 'send-for-the-cavalry',
  featuredOnHomepage: 70,
  slug: 'send-for-the-cavalry',
  title: 'Send for the Cavalry',
  description: 'I was going to attach my CV. I got a little carried away.',
  section: 'sound',
  type: 'music',
  status: 'published',
  visibility: 'public',
  published: '2026-12-17',
  tags: ['Rap', 'Engineering'],
  seo: { image: '/art/cavalry.jpg' },
  related: ['hiitown'],
} satisfies Entry;
const records: Entry[] = [
  cavalry,
  {
    id: 'love',
    featuredOnHomepage: 10,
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
    featuredOnHomepage: 20,
    slug: 'hiitown',
    section: 'ventures',
    type: 'venture',
    title: 'Hiitown',
    description:
      'Event organisers can sell tickets online, send them by WhatsApp and scan QR codes at the door.',
    status: 'published',
    visibility: 'public',
    role: 'Founder',
    activity: hiitownStart.year + '-' + String(hiitownStart.month).padStart(2, '0'),
    updated: '2026-12-13',
    stage: 'Active',
    tags: ['Local commerce', 'Events', 'Africa'],
    related: ['squad', 'food', 'trippa', 'hour'],
    featured: 1,
    media: {
      src: '/art/hiitown-gambia.jpg',
      alt: 'Hiitown’s public marketplace in The Gambia with Events, Food and Shops in the navigation',
    },
    links: [
      { label: 'Visit Hiitown', url: 'https://hiitown.com' },
      { label: 'Hiitown in The Gambia', url: 'https://hiitown.com/gambia' },
      { label: 'Hiitown in Liberia', url: 'https://hiitown.com/liberia' },
    ],
    body: [
      'I founded Hiitown to bring together some very ordinary decisions. Where are we going? Who’s coming? Has anybody eaten?',
      { heading: 'One ticket, two sides' },
      'On one side, someone scrolling through events in Banjul or Kololi. On the other, an organiser trying to get a queue of people through a door. A ticket has to work for both.',
      'I built the path between them. You can buy your ticket online and have it sent to WhatsApp or save it in Apple Wallet. At the venue, the organiser scans a QR code. Hiitown has handled more than 15,000 tickets across over 100 events.',
      { heading: 'What happens if checkout times out?' },
      'A payment can go through even when the buyer never sees the confirmation. If they tap again, the system needs to recognise a retry of the same purchase.',
      'I built a single checkout API for the Next.js site and React Native app. Stripe, Paystack and ModemPay send payment updates through webhooks. The API treats a repeated request for the same purchase as a retry, so the buyer can try again without starting a second order.',
      { heading: 'One checkout, different storefronts' },
      'Partner brands needed their own storefronts. Rebuilding accounts and payments for each one would also mean maintaining several versions of the same checkout. I kept those services shared and used Fastify on Cloud Run to serve the different brands.',
      { heading: 'Who’s coming?' },
      'Choosing an event is one decision. Getting four people to make it is quite another. Hiitown lets friends form a squad around an event and set a goal together. The group has something more useful to go on than four versions of “I might come.”',
      { heading: 'Beyond the venue' },
      'A restaurant has a different problem. The menu changes, the kitchen needs to know when to start, and somebody has to get the food to the right door. Hiitown connects the menu, order and delivery. Local shops can put their stock in front of the same people looking for a place to go.',
      { heading: 'In Liberia' },
      'You can look for an event in Monrovia or somewhere to eat in Paynesville. If you order food through our pilot in Monrovia, you pay in cash when it arrives.',
      { heading: 'After checkout' },
      'The restaurant knows the order. The courier needs a destination. The person who ordered wants to know where lunch is. The tracking and dispatch work has to keep those three versions of the same trip in agreement.',
      'For rides, parcels and errands, I used Cloud Tasks to retry dispatch and built courier tracking so customers could follow the trip.',
    ],
  },
  {
    id: 'oops',
    featuredOnHomepage: 30,
    homepageCategory: 'Entertainment',
    slug: 'oops-n-stuff',
    section: 'ventures',
    type: 'venture',
    title: 'Oops N Stuff',
    description: 'Watch our original characters come to life in stories on YouTube.',
    status: 'published',
    visibility: 'public',
    stage: 'Active',
    tags: ['Entertainment', 'Storytelling'],
    related: ['moonfire', 'economy'],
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
      'An archived experiment in which people bid for the time left on a public clock in Dubai.',
    status: 'published',
    visibility: 'public',
    tags: ['Time', 'Auctions'],
    featured: 3,
    presentation: { poster: 'hour' },
    stage: 'Archived',
    related: ['earth'],
    body: [
      'The auction is offline. When it ran, the highest bidder held the clock until someone outbid them or a new hour began.',
      'At twelve, a bid could buy a whole hour. By half past, the same bid bought half as much. What would you pay if somebody else wanted it too?',
      'At 12:59 you could end up the proud owner of a very expensive minute.',
    ],
  },
  {
    id: 'moonfire',
    featuredOnHomepage: 60,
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
export function selectHomepage({ entries, hiring }: { entries: Entry[]; hiring: boolean }) {
  const ranked = entries
    .filter((entry) => listed({ entry }) && entry.featuredOnHomepage !== undefined)
    .sort((a, b) => a.featuredOnHomepage! - b.featuredOnHomepage!);
  const release = hiring && ranked.find((entry) => entry.id === identity.cvReleaseId);
  if (release) return [release, ...ranked.filter((entry) => entry.id !== release.id)].slice(0, 8);
  return ranked.slice(0, 8);
}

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
