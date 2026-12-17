import { getDeployment } from './deployments';
import { projectArchive } from './project-archive';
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
    poster?: 'ticket' | 'oops' | 'record' | 'book';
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
export const cavalry = {
  id: 'send-for-the-cavalry',
  featuredOnHomepage: 1,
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
    featuredOnHomepage: 25,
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
    related: ['aura-engine', 'send-for-the-cavalry'],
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
      'I founded Hiitown to help organisers sell tickets directly to their audiences. The marketplace now operates in The Gambia and Liberia. I built the checkout, ticket delivery and check-in systems used by customers and organisers.',
      { heading: 'From payment to admission' },
      'The same ticket needs to reach a buyer on their phone and work at a venue with a queue outside. Buyers can receive a ticket on WhatsApp or save it in Apple Wallet. At the door, staff scan its QR code.',
      {
        flow: [
          'Web or mobile checkout',
          'Shared payments API',
          'Stripe, Paystack or ModemPay',
          'Payment confirmation by webhook',
          'Ticket delivery and QR check-in',
        ],
      },
      { heading: 'What happens if checkout times out?' },
      'A payment can succeed even when the buyer never sees the confirmation. If the buyer taps again, the system needs to recognise that the second request belongs to the same purchase.',
      'I built one checkout API for the Next.js site and the React Native app. The payment providers send updates through webhooks. A retry of the same purchase reuses the existing order, so a lost response doesn’t create a second order.',
      { heading: 'One checkout, different storefronts' },
      'Partner brands needed distinct storefronts. Giving each one a separate checkout would have meant maintaining the same payment logic in several places. I kept accounts and payments shared and used Fastify on Cloud Run to serve the different brands.',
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
    description:
      'Eight badly behaved robots, an animated YouTube series and a growing collection of ideas for what happens when you give the audience the controls.',
    status: 'published',
    visibility: 'public',
    stage: 'Active',
    tags: ['Entertainment', 'Storytelling'],
    related: ['economy'],
    featured: 2,
    presentation: { poster: 'oops' },
    links: [
      { label: 'Watch and subscribe on YouTube', url: 'https://www.youtube.com/@oopsnstufftv' },
    ],
    body: [
      'Meet the Oopsies introduces the whole crew in a minute and forty-one seconds. The next idea is to let the audience make some of the decisions.',
      'In a video, I get to decide who opens the door. In a game, you might walk straight past it. What does the character on the other side do then?',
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
];

export function accessible({ entry }: { entry: Entry }) {
  return entry.status === 'published' && entry.visibility !== 'private';
}
export function listed({ entry }: { entry: Entry }) {
  return accessible({ entry }) && entry.visibility === 'public';
}
export const available = records.filter((entry) => accessible({ entry }));
export const catalogue = available.filter((entry) => listed({ entry }));
export const rabbitHoleEntries = catalogue.filter(
  (entry) =>
    entry.body?.length ||
    entry.id === cavalry.id ||
    (entry.type === 'essay' && entry.links?.length),
);
export function selectHomepage({ entries }: { entries: Entry[] }) {
  const ranked = entries
    .filter((entry) => listed({ entry }) && entry.featuredOnHomepage !== undefined)
    .sort((a, b) => a.featuredOnHomepage! - b.featuredOnHomepage!);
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
      ...catalogue.filter((item) => item.series === entry.id).map((item) => item.id),
    ]),
  ];
  return ids.flatMap((id) => catalogue.filter((item) => item.id === id && item.id !== entry.id));
}
