import { catalogue, href } from './catalogue';

// Adjacent interests share a piece. Keep the six positions in reading order.
const subjects = [
  { name: 'Ideas', ids: ['love', 'nature', 'economy', 'first-artist'] },
  { name: 'Money', ids: ['economy', 'earth-income', 'hour'] },
  { name: 'Play', ids: ['hour', 'moonfire', 'oops'] },
  { name: 'Stories', ids: ['oops', 'creator-aje', 'last'] },
  { name: 'Places', ids: ['creator-aje', 'hiitown', 'second-map'] },
  { name: 'Music', ids: ['hiitown', 'ravevar', 'first-artist'] },
];
export const interests = subjects.map(({ name, ids }) => ({
  name,
  items: ids.flatMap((id) => {
    const entry = catalogue.find((item) => item.id === id);
    return entry ? [{ title: entry.title, path: href(entry) }] : [];
  }),
}));
