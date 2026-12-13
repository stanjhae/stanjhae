import { Box } from '@/components/primitives/Box';
import { Entries, Head } from '@/components/Editorial';
import { catalogue, lately, href } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
import Link from 'next/link';
import { mdiArrowTopRight } from '@mdi/js';
import { Icon } from '@/components/primitives/Icon';
export const metadata = meta({
  title: 'Things I’m Doing',
  description: 'Where my attention is going, from Hiitown to independent music.',
  path: '/now',
});
const focus = [
  {
    id: 'hiitown',
    text: 'Building a business around how people in The Gambia go out, eat and shop.',
  },
  { id: 'oops', text: 'Thinking about how a character can move from a YouTube story to a game.' },
  { id: 'nature', text: 'Working on a series of philosophical essays about human nature.' },
  { id: 'ravevar', text: 'Exploring the idea of an independent record label.' },
];
export default function Now() {
  return (
    <Box className="wrap inner">
      <Head
        first="Things I’m"
        last="Doing"
        description="Where my attention is going at the moment."
      />
      {focus.map(({ id, text }) => {
        const entry = catalogue.find((e) => e.id === id);
        return (
          entry && (
            <Link key={entry.id} className="focus-row" href={href(entry)}>
              <Box as="h2">{entry.title}</Box>
              <Box as="p">{text}</Box>
              <Icon path={mdiArrowTopRight} />
            </Link>
          )
        );
      })}
      <Entries title="Recent changes" entries={lately.filter((e) => e.section === 'now')} />
    </Box>
  );
}
