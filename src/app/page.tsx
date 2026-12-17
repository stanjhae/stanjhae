import Image from 'next/image';
import { mdiArrowBottomRight } from '@mdi/js';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { Cover } from '@/components/Cover';
import { SelectedWork } from '@/components/SelectedWork';
import { meta } from '@/lib/metadata';

export const metadata = meta({
  title: 'Stanjhae Orji — Engineer, Founder, Musician & Writer',
  description:
    'I make things. Some run on code. Some run on beats. Some are just thoughts that got out of hand.',
  path: '/',
});
export default function Index() {
  return (
    <>
      <Cover />
      <SelectedWork />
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
