import Link from 'next/link';
import Image from 'next/image';
import { mdiArrowRight, mdiArrowBottomRight } from '@mdi/js';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { Cover } from '@/components/Cover';
import { Selection } from '@/components/Selection';
import { Feed } from '@/components/Feed';
import { Follow } from '@/components/Follow';

import { dateLabel, href, lately, kinds, when } from '@/data/catalogue';
import { meta } from '@/lib/metadata';

export const metadata = meta({
  title: 'stanjhae. A person, in progress.',
  description: 'Some things I think about. Some things I make. Some things I’m still figuring out.',
  path: '/',
});
export default function Index() {
  return (
    <>
      <Cover />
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
      <Feed
        rows={lately.map((entry) => ({
          url: href(entry),
          title: entry.title,
          date: dateLabel({ date: when(entry) }),
          label: kinds[entry.type],
        }))}
      />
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
      <Follow />
    </>
  );
}
