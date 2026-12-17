import Link from 'next/link';
import Image from 'next/image';
import { mdiArrowTopRight } from '@mdi/js';
import { catalogue, featured, href, kinds } from '@/data/catalogue';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { Poster } from './primitives/Poster';

export function Selection({ includeStudio = false }: { includeStudio?: boolean }) {
  const series = catalogue.find((entry) => entry.id === 'nature');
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
      {includeStudio && series && (
        <Link href={href(series)} className="studio">
          <Poster entry={series} />
          <Box className="credit">
            <Box as="h3">{series.title}</Box>
            <Icon path={mdiArrowTopRight} />
          </Box>
          <Box as="p" className="label">
            Writing &nbsp;/&nbsp; Essay series
          </Box>
          <Box as="p" className="creation-note">
            Read essays about love and the reasons we give for it.
          </Box>
        </Link>
      )}
      {includeStudio && (
        <Link href="/sound" className="studio">
          <Box className="poster" data-poster="record">
            <Image
              src="/art/sound.webp"
              width={900}
              height={900}
              sizes="(max-width:740px) 75vw, 32vw"
              alt=""
            />
          </Box>
          <Box className="credit">
            <Box as="h3">Stanjhae Music</Box>
            <Icon path={mdiArrowTopRight} />
          </Box>
          <Box as="p" className="label">
            Sound &nbsp;/&nbsp; Production
          </Box>
          <Box as="p" className="creation-note">
            Browse my recordings and the story behind each release.
          </Box>
        </Link>
      )}
    </Box>
  );
}
