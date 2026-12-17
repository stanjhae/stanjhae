import { Recording } from '@/components/Recording';
import Link from 'next/link';
import Image from 'next/image';
import { mdiArrowRight, mdiArrowBottomRight } from '@mdi/js';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { Cover } from '@/components/Cover';
import { Selection } from '@/components/Selection';
import { Feed } from '@/components/Feed';

import { identity } from '@/data/identity';
import { orderFeed } from '@/data/campaign';
import { catalogue, dateLabel, href, lately, kinds, when } from '@/data/catalogue';
import { meta } from '@/lib/metadata';

export const metadata = meta({
  title: 'Stanjhae Orji — Engineer, Founder, Musician & Writer',
  description:
    'I make things. Some run on code. Some run on beats. Some are just thoughts that got out of hand.',
  path: '/',
});
export default function Index() {
  const project = catalogue.find(
    (entry) => entry.id === identity.currentProjectId && entry.stage === 'Active',
  );
  return (
    <>
      <Cover />
      {project && (
        <Link className="building wrap" href={href(project)}>
          <Box as="strong">Currently building</Box> · {project.title} — Helping organisers sell
          tickets to their own audience. ↗
        </Link>
      )}
      <Feed
        recording={<Recording placement="feed" />}
        rows={orderFeed({ entries: lately, available: identity.availableForWork }).map((entry) => ({
          id: entry.id,
          url: href(entry),
          title: entry.title,
          date: dateLabel({ date: when(entry) }),
          label: kinds[entry.type],
        }))}
      />

      <Box as="section" id="selected" className="night">
        <Box className="wrap pad">
          <Box className="section-heading">
            <Box as="h2">
              Selected <Box as="em">creations</Box>
            </Box>
            <Link className="action" href="/ventures">
              All creations <Icon path={mdiArrowRight} />
            </Link>
          </Box>
          <Selection includeStudio />
        </Box>
      </Box>
      <Box as="a" className="burrow wrap" href="/rabbit-hole">
        <Image
          src="/art/hare.webp"
          alt=""
          width={900}
          height={900}
          sizes="(max-width:740px) 90vw, 39vw"
        />
        <Box>
          <Box as="p" className="label">
            Leave it to chance
          </Box>
          <Box as="h2">
            The Rabbit
            <Box as="br" />
            <Box as="em">Hole</Box> <Icon path={mdiArrowBottomRight} />
          </Box>
          <Box as="span" className="action">
            Take me somewhere random
          </Box>
        </Box>
      </Box>
    </>
  );
}
