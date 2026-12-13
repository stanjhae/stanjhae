import Link from 'next/link';
import { mdiArrowRight, mdiArrowTopRight } from '@mdi/js';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { Poster } from '@/components/primitives/Poster';
import { Head, Entries, SeriesEssays } from '@/components/Editorial';
import { catalogue, href, when, dateLabel } from '@/data/catalogue';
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
          <Box as="section" className="spotlight" key={entry.id}>
            <Poster entry={entry} />
            <Box>
              <Box as="p" className="label">
                Essay series
              </Box>
              <Box as="h2" className="title">
                {entry.title}
              </Box>
              <Box as="p">{entry.description}</Box>
              <SeriesEssays series={entry.id} />
              <Link href={href(entry)} className="action">
                Explore the series <Icon path={mdiArrowRight} />
              </Link>
            </Box>
          </Box>
        ))}
      <Entries
        title="Recent writing"
        entries={words.filter((e) => e.type !== 'series' && !e.original && !e.series)}
      />
      <Link className="question notebook-link" href="/fragments">
        <Box as="span" className="label">
          Public notebook
        </Box>
        <Box as="h2">Fragments</Box>
        <Icon path={mdiArrowRight} />
      </Link>
      <Box as="section" className="archive-notes">
        <Box as="h2" className="label accent">
          From the archive
        </Box>
        {words
          .filter((w) => w.original)
          .map((w) => (
            <Link href={href(w)} key={w.id} className="archive-item">
              <Box as="span" className="label">
                {dateLabel({ date: w.published })}
              </Box>
              <Box>
                <Box as="h3">{w.title}</Box>
                <Box as="p">{w.description}</Box>
              </Box>
              <Icon path={mdiArrowTopRight} />
            </Link>
          ))}
      </Box>
      <Box as="a" className="action" href={identity.medium}>
        Stanjhae Writes on Medium <Icon path={mdiArrowTopRight} />
      </Box>
    </Box>
  );
}
