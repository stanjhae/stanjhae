import Link from 'next/link';
import { mdiArrowTopRight } from '@mdi/js';
import { catalogue, dateLabel, href, kinds, when, type Entry } from '@/data/catalogue';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';

export function Head({
  first,
  last,
  description,
}: {
  first: string;
  last: string;
  description?: string;
}) {
  return (
    <Box as="header" className="inner-head">
      <Box as="h1">
        {first} <Box as="em">{last}</Box>
      </Box>
      {description && <Box as="p">{description}</Box>}
    </Box>
  );
}
export function Entries({ entries, title }: { entries: Entry[]; title?: string }) {
  if (!entries.length) return null;
  return (
    <Box as="section" className="entries">
      {title && (
        <Box as="h2" className="label">
          {title}
        </Box>
      )}
      {entries.map((entry) => (
        <Link className="entry-row" href={href(entry)} key={entry.id}>
          <Box as="span" className="label">
            {dateLabel({ date: when(entry) }) || entry.stage || entry.tags[0]}
          </Box>
          <Box as="h2">{entry.title}</Box>
          <Box as="span" className="label">
            {kinds[entry.type]}
          </Box>
          <Icon path={mdiArrowTopRight} />
        </Link>
      ))}
    </Box>
  );
}

export function SeriesEssays({ series }: { series: string }) {
  const essays = catalogue
    .filter((item) => item.series === series && item.type === 'essay')
    .sort((a, b) => (a.published ?? '').localeCompare(b.published ?? ''));
  return essays.map((essay, index) => (
    <Box
      as="a"
      className="series-essay"
      key={essay.id}
      href={essay.body?.length ? href(essay) : (essay.links?.[0]?.url ?? href(essay))}
    >
      <Box as="span" className="label accent">
        Essay {String(index + 1).padStart(2, '0')} ·{' '}
        {essay.body?.length
          ? 'Read here'
          : (essay.links?.[0]?.label ?? dateLabel({ date: essay.published }))}
      </Box>
      <Box as="span">
        {essay.title} <Icon path={mdiArrowTopRight} />
      </Box>
    </Box>
  ));
}
