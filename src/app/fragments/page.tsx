import Link from 'next/link';
import { mdiArrowTopRight } from '@mdi/js';
import { Head } from '@/components/Editorial';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { catalogue, dateLabel, href } from '@/data/catalogue';
import { meta } from '@/lib/metadata';

export const metadata = meta({
  title: 'Fragments',
  description: 'A public notebook of questions and observations.',
  path: '/fragments',
});
export default function Fragments() {
  const entries = catalogue
    .filter((item) => item.type === 'fragment')
    .sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''));
  return (
    <Box className="wrap inner">
      <Head
        first=""
        last="Fragments"
        description="Questions and loose ends I keep finding in the middle of other things."
      />
      {entries.map((entry) => (
        <Box as="article" key={entry.id} className="spread fragment">
          <Box>
            <Box as="p" className="label accent">
              {dateLabel({ date: entry.published })} / {entry.tags[0]}
            </Box>
            <Box as="h2">{entry.title}</Box>
          </Box>
          <Box>
            <Box as="p" className="standfirst">
              {entry.description}
            </Box>
            <Link
              href={href(entry)}
              className="action"
              aria-label={'Follow the thought · ' + entry.title}
            >
              Follow the thought <Icon path={mdiArrowTopRight} />
            </Link>
          </Box>
        </Box>
      ))}
      <Link href="/mind" className="action">
        Explore The Mind →
      </Link>
    </Box>
  );
}
