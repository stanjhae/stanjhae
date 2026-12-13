import Link from 'next/link';
import { mdiArrowRight, mdiArrowTopRight } from '@mdi/js';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { Poster } from '@/components/primitives/Poster';
import { Head, Entries } from '@/components/Editorial';
import { catalogue, href, when } from '@/data/catalogue';
import { identity } from '@/data/identity';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Things I Think',
  description: 'Stanjhae Writes. Philosophy, satire and observations on human nature.',
  path: '/words',
});
export default function Words() {
  const words = catalogue
    .filter((e) => e.section === 'words')
    .sort((a, b) => (when(b) ?? '').localeCompare(when(a) ?? ''));
  return (
    <Box className="wrap inner">
      <Head
        first="Things I"
        last="Think"
        description="Stanjhae Writes. Essays, observations and the occasional detour into satire."
      />
      {words
        .filter((e) => e.type === 'series')
        .map((entry) => (
          <Link className="spotlight" key={entry.id} href={href(entry)}>
            <Poster entry={entry} />
            <Box>
              <Box as="p" className="label">
                Essay series
              </Box>
              <Box as="h2" className="title">
                {entry.title}
              </Box>
              <Box as="p">{entry.description}</Box>
              <Box as="span" className="action">
                Explore the series <Icon path={mdiArrowRight} />
              </Box>
            </Box>
          </Link>
        ))}
      <Entries title="From the archive" entries={words.filter((e) => e.type !== 'series')} />
      <Box as="a" className="action" href={identity.medium}>
        More on Medium <Icon path={mdiArrowTopRight} />
      </Box>
    </Box>
  );
}
