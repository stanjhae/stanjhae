import { catalogue, href } from './catalogue';

// Adjacent interests share a piece. Keep the six positions in reading order.
const subjects = [
  { name: 'Ideas', ids: ['love', 'nature', 'economy', 'first-artist'] },
  { name: 'Money', ids: ['economy', 'earth-income', 'aura-engine'] },
  { name: 'Play', ids: ['earth-income', 'earth-survival', 'oops'] },
  { name: 'Stories', ids: ['oops', 'love', 'second-map'] },
  { name: 'Places', ids: ['earth-land', 'hiitown', 'second-map'] },
  { name: 'Music', ids: ['hiitown', 'send-for-the-cavalry', 'first-artist'] },
];
export const interests = subjects.map(({ name, ids }) => ({
  name,
  items: ids.flatMap((id) => {
    const entry = catalogue.find((item) => item.id === id);
    return entry ? [{ title: entry.title, path: href(entry) }] : [];
  }),
}));
