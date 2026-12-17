import Link from 'next/link';
import { mdiArrowTopRight } from '@mdi/js';
import { featured, href, kinds } from '@/data/catalogue';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { Poster } from './primitives/Poster';

export function Selection() {
  return (
    <Box className="selection">
      {featured.map((entry) => (
        <Link key={entry.id} href={href(entry)}>
          <Poster entry={entry} />
          <Box className="credit">
            <Box as="h3">{entry.title}</Box>
            <Icon path={mdiArrowTopRight} />
          </Box>
          <Box as="p" className="label">
            {kinds[entry.type]} &nbsp;/&nbsp; {entry.tags[0]}
          </Box>
          <Box as="p" className="creation-note">
            {entry.description}
          </Box>
        </Link>
      ))}
    </Box>
  );
}
