import type { Entry } from './catalogue';
import { getSystem } from './systems';

// The career records supply titles and the original precision of each date.
// Contributor is deliberately distinct from founder and from employment.
const notes: {
  id: string;
  topic: string;
  description: string;
  body: NonNullable<Entry['body']>;
  related: string[];
  role?: Entry['role'];
  featuredOnHomepage?: number;
}[] = [
  {
    id: 'oxygen-local-brain',
    topic: 'Language',
    description: 'Can a phone pick up on the difference between a complaint and a question?',
    body: [
      'I tried to give a small language model three jobs. Read the mood of a message, work out what the sender wants, then pick a reply from a set of sixteen.',
      'I fine-tuned DistilBERT for the experiment. The aim was to run it on a device. It stayed a prototype and never handled production messages for OXygean.',
    ],
    related: ['moonfire'],
  },
  {
    id: 'trippa',
    featuredOnHomepage: 40,
    topic: 'Commerce',
    description:
      'Shoppers can get quotes from Nigerian carriers at checkout on Shopify and WooCommerce.',
    body: [
      'A shop sells a product. A carrier sells the trip from the shop to your door. Somewhere between the two, a customer wants to know what the whole thing will cost.',
      'I worked on the Shopify app and WooCommerce plugin that brought carrier quotes into the store and passed orders along for dispatch.',
      { heading: 'From a quote to a delivery' },
      'At checkout, the store needs a price for the trip. Once the shopper places the order, the carrier needs the details to fulfil it. Trippa handled both steps across two different store platforms.',
      {
        flow: [
          'Shopify or WooCommerce checkout',
          'Trippa requests a carrier quote',
          'The store displays the delivery price',
          'Confirmed order goes to dispatch',
        ],
      },
    ],
    related: ['hiitown', 'lifify'],
  },
  {
    id: 'aura-engine',
    featuredOnHomepage: 50,
    topic: 'Online communities',
    description:
      'A language model scored Twitter posts to calculate community rewards on Algorand.',
    body: [
      'The Aura Engine used OpenAI to score posts on Twitter. The score was only one input to a rewards system. The system also needed a record of each contribution and a way to connect that activity to staking.',
      { heading: 'Where the model stopped' },
      'The model evaluated the text. An off-chain ledger recorded the resulting SAURA scores. The staking interface on Algorand used that record to weight rewards by engagement.',
      {
        flow: [
          'Twitter posts',
          'Language model scoring',
          'Off-chain SAURA ledger',
          'Engagement-weighted rewards on Algorand',
        ],
      },
      { heading: 'The incentive problem' },
      'There’s a question hiding in the scoring. If people know what earns a reward, how long before they start writing for the scorer?',
    ],
    related: ['earth-income'],
  },
  {
    id: 'wealthview-web',
    role: 'Adviser',
    topic: 'Property',
    description: 'A Dubai property catalogue that connects an enquiry to the people handling it.',
    body: [
      'I advised Wealthview Real Estate as a CTO consultant. I designed how the property catalogue and customer database would connect so an agent could trace an enquiry to its listing. The catalogue covered both planned developments and existing homes.',
      'My role also covered delivery planning, automated testing, security reviews and release checks. The engineering team used those standards to prepare changes for production.',
    ],
    related: ['earth-land'],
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
  ({ id, topic, description, body, related, role, featuredOnHomepage }) => {
    const source = getSystem({ id });
    if (!source?.date) throw new Error('Missing project date for ' + id);
    const { year, month } = source.date;
    const prototype = source.status === 'prototype';
    return {
      id,
      slug: id,
      featuredOnHomepage,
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
