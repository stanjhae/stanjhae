import type { Entry } from './catalogue';
import { getSystem } from './systems';

// The career records supply titles and the original precision of each date.
// Contributor is deliberately distinct from founder and from employment.
const notes: {
  id: string;
  topic: string;
  description: string;
  body: string[];
  related: string[];
  role?: Entry['role'];
}[] = [
  {
    id: 'oxygen-local-brain',
    topic: 'Language',
    description: 'Can a phone pick up on the difference between a complaint and a question?',
    body: [
      'I tried to give a small language model three jobs. Read the mood of a message, work out what the sender wants, then pick a reply from a set of sixteen.',
      'I fine-tuned DistilBERT for the experiment. The aim was to run it on a device. It stayed a prototype and never handled production messages for OXygean.',
    ],
    related: ['last', 'moonfire'],
  },
  {
    id: 'trippa',
    topic: 'Commerce',
    description: 'Getting a delivery quote from a Nigerian carrier without leaving the checkout.',
    body: [
      'A shop sells a product. A carrier sells the trip from the shop to your door. Somewhere between the two, a customer wants to know what the whole thing will cost.',
      'I worked on the Shopify app and WooCommerce plugin that brought carrier quotes into the store and passed orders along for dispatch.',
    ],
    related: ['hiitown', 'lifify'],
  },
  {
    id: 'aura-engine',
    topic: 'Online communities',
    description: 'What counts as a contribution to an online conversation?',
    body: [
      'The Aura Engine took posts on Twitter and used a language model to score them. Those scores went into a ledger that connected engagement to rewards on Algorand.',
      'There’s a question hiding in the scoring. If people know what earns a reward, how long before they start writing for the scorer?',
    ],
    related: ['last', 'earth-income'],
  },
  {
    id: 'creator-aje',
    topic: 'Publishing',
    description: 'A publishing site with some unlikely relatives in ticketing and delivery.',
    body: [
      'The Creator Aje has its own identity. Underneath, its publishing tools share a home with the code that powers Hiitown.',
      'The parts that travelled well were small ones, like the way a page describes itself to a search engine or an editor adds a photograph to a story.',
    ],
    related: ['hiitown', 'wealthview-web'],
  },
  {
    id: 'wealthview-web',
    role: 'Adviser',
    topic: 'Property',
    description: 'A Dubai property catalogue that connects an enquiry to the people handling it.',
    body: [
      'As a technical adviser to Wealthview Real Estate, I helped plan how listings and the customer database would fit together. The catalogue covered both planned developments and existing homes.',
      'The work included setting up a delivery plan and the checks the team would use when publishing changes.',
    ],
    related: ['creator-aje', 'earth-land'],
  },
  {
    id: 'quickmed',
    topic: 'Health',
    description: 'Five people in Budapest, one healthcare idea and a working web prototype.',
    body: [
      'I led a team of five through the first working version of QuickMed. My part was coordinating the technical work and getting the pieces into a web prototype we could use together.',
    ],
    related: ['moonfire', 'lifify'],
  },
  {
    id: 'lifify',
    topic: 'Travel',
    description: 'An early collaboration on a mobile product for travel and logistics.',
    body: [
      'I worked on both ends of Lifify. Some of the logic lived on the phone, and some lived in the services the app talked to.',
      'A few years later, the question of how to get something from one place to another turned up again, this time in a shopping cart.',
    ],
    related: ['trippa', 'hiitown'],
  },
  {
    id: 'drone-delivery',
    topic: 'Hardware',
    description: 'An early hardware experiment in keeping a delivery drone level and on course.',
    body: [
      'Before a parcel can go anywhere, the machine carrying it has to know which way it’s pointing. I worked on levelling, heading and the readings coming back from the device.',
      'The prototype used Arduino, STM32 and Express. Years later, I came back to delivery from the other end, working on the software that assigns a trip to a courier.',
    ],
    related: ['hiitown', 'trippa'],
  },
];
export const projectArchive: Entry[] = notes.map(
  ({ id, topic, description, body, related, role }) => {
    const source = getSystem({ id });
    if (!source?.date) throw new Error('Missing project date for ' + id);
    const { year, month } = source.date;
    const prototype = source.status === 'prototype';
    return {
      id,
      slug: id,
      section: 'ventures',
      title: source.name,
      description,
      body,
      related,
      status: 'published',
      visibility: 'public',
      tags: [topic],
      type: prototype ? 'experiment' : 'project',
      stage: prototype ? 'Prototype' : 'Past',
      role: role ?? 'Contributor',
      activity: month ? year + '-' + String(month).padStart(2, '0') : String(year),
    };
  },
);
