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
    id: 'aura-engine',
    featuredOnHomepage: 50,
    topic: 'Online communities',
    description: 'I connected posts on X to an AI scoring system and an off-chain reward ledger.',
    body: [
      { heading: 'Which post gets scored?' },
      'Someone could flag a post by mentioning the bot in a reply. The reply and the original post had different authors. Scoring the reply would reward the person who spotted the work for the words of the person who created it.',
      'I worked on the X integration, post synchronisation and the off-chain SAURA ledger. The integration looked up the parent post and submitted its text to OpenAI. If the parent was unavailable, the mention itself became the input.',
      { heading: 'From a score to a reward' },
      'The analysis recorded emotion, creativity and resonance. The service rounded the overall score to a whole number between 0 and 100. Application code then calculated the reward and split it between the creator, the person who flagged the post and the treasury.',
      {
        flow: [
          'Mention on X',
          'Original post lookup',
          'Model evaluation',
          'Reward calculation',
          'Off-chain SAURA ledger',
        ],
      },
      'The ledger tracked credits and debits in integer units. The Algorand staking interface was a separate part of the project. A credit could appear in the ledger before any funds moved on-chain.',
      { heading: 'When two people flag the same post' },
      'Two replies can point to the same original. I used the ID of the scored post and the recipient’s role to identify each ledger entry. A second mention could produce another analysis, but it couldn’t insert another creator credit for the same post into that ledger.',
      'That handles repeated references to one post. It leaves a harder problem when someone publishes nearly identical text under different IDs.',
      {
        quote:
          'If people know what earns a reward, how long before they start writing for the scorer?',
      },
    ],
    related: ['earth-income'],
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
