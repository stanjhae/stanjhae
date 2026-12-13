import type { Entry } from './catalogue';

const archive: Pick<
  Entry,
  'id' | 'slug' | 'title' | 'published' | 'description' | 'body' | 'tags' | 'related'
>[] = [
  {
    id: 'earth-withdraw',
    slug: 'earth-2-withdrawals',
    title: 'How To Withdraw Credits From Earth 2.io',
    published: '2021-01-08',
    tags: ['Virtual worlds', 'Money'],
    related: ['earth-survival', 'hour'],
    description: 'The strangest boundary in a virtual world is the one you cross on the way out.',
    body: [
      'The last piece in this run of guides followed a balance from the screen back to a bank account. In January 2021, the first step was an email.',
      'After all that talk of buying a piece of another planet, the reader still had to sit down and write to somebody on this one.',
    ],
  },
  {
    id: 'earth-survival',
    slug: 'earth-2-survival',
    title: '20 Tips For Surviving On Earth 2.io',
    published: '2021-01-07',
    tags: ['Virtual worlds', 'Games'],
    related: ['earth-withdraw', 'moonfire'],
    description:
      'A field guide to a place where the other players helped decide what the map was worth.',
    body: [
      'Some of the twenty tips were about numbers and timing. Others were about naming a plot, looking at a neighbour’s profile or getting to know the people in a community.',
      'One suggestion stands out now. Look for places that mean something to somebody. A grid can make two patches of ground look identical. A childhood memory can make one of them irreplaceable.',
    ],
  },
  {
    id: 'earth-income',
    slug: 'earth-2-economy',
    title: '7 Ways To Make Money On Earth 2.io',
    published: '2021-01-06',
    tags: ['Virtual worlds', 'Economics'],
    related: ['earth-survival', 'economy', 'aura-engine'],
    description: 'A snapshot of the little economy taking shape around a digital map.',
    body: [
      'There were two economies in this story. Inside the map, players traded plots and imagined what rent or resources might be worth. Outside it, people made videos and wrote guides for newcomers.',
      'The guide itself belonged to that second economy. A world could still be under construction and already have a publishing industry.',
    ],
  },
  {
    id: 'earth-land',
    slug: 'earth-2-land',
    title: 'How To Buy Land On Earth 2.io In 4 Easy Steps',
    published: '2021-01-05',
    tags: ['Virtual worlds', 'Ownership'],
    related: ['earth-income', 'hour'],
    description:
      'Four steps from looking at a familiar place on a map to holding its digital counterpart.',
    body: [
      'The original walkthrough took readers from opening an account to selecting tiles. The mechanics were simple enough to explain with a few screenshots.',
      'What the guide couldn’t do was pick a place for you. Given a second copy of the world and a search box, where do you go first?',
    ],
  },
  {
    id: 'earth',
    slug: 'earth-2',
    title: 'All You Need To Know About Earth 2.io',
    published: '2021-01-02',
    tags: ['Virtual worlds', 'Ownership'],
    related: ['earth-land', 'hour', 'economy'],
    description:
      'In January 2021, a second copy of the planet was going up for sale one tile at a time.',
    body: [
      'Earth 2 put a grid over a map of the world and let people buy the squares. The first guide introduced the premise and the early community forming around it.',
      'It’s worth reading the next four pieces in order. In less than a week, the question went from “What is this place?” to “How do I get my money out?”',
    ],
  },
  {
    id: 'economy',
    slug: 'a-satirical-economy',
    title: 'A Satirical Economy. Penipsode One.',
    published: '2020-10-30',
    tags: ['Satire', 'Economics'],
    related: ['earth', 'hour'],
    description: 'What if the dollar outlived everyone’s predictions of its demise?',
    body: [
      { quote: 'Imagine the dollar survives. Who would the survivors be?' },
      'The satire starts with the race to become the first trillionaire. Then it takes a detour into a future where a person might change bodies as casually as switching devices.',
      'The jump is shorter than it sounds. Think of a day spent in one chair, visiting a hundred places and arguing with people you’ve never met. Which part of you stayed in the chair?',
    ],
  },
];
const originals: Record<string, string> = {
  'earth-withdraw': 'how-to-withdraw-credits-from-earth-2-io-5c0fdd786ceb',
  'earth-survival': '20-tips-for-surviving-on-earth-2-io-a2218eda5da9',
  'earth-income': '7-ways-to-make-money-on-earth-2-io-46aa9f7577b5',
  'earth-land': 'how-to-buy-land-on-earth-2-io-fa8c80499a3c',
  earth: 'happy-new-year-and-happy-new-earth-2-5f6105d4df1e',
};
export const writing: Entry[] = archive.map((note) => ({
  ...note,
  section: 'words',
  status: 'published',
  visibility: 'public',
  type: 'essay',
  original:
    note.id === 'economy'
      ? 'https://stanjhae.medium.com/a-satirical-economy-penipsode-one-cf3c6c875e07'
      : 'https://medium.com/welcometoearth2/' + originals[note.id],
}));
