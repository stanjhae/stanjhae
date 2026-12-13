'use client';
import { useState } from 'react';
import Image from 'next/image';
import { mdiArrowDown, mdiArrowLeft, mdiArrowRight } from '@mdi/js';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';

import Link from 'next/link';
import { figures as plates } from '@/data/figures';
import { Wordmark } from './primitives/Wordmark';

export function Cover() {
  const [index, select] = useState(0);
  const plate = plates[index];
  return (
    <Box as="section" aria-label="Introduction" className="wrap cover">
      <Box className="intro">
        <Box as="h1">
          <Wordmark />
        </Box>
        <Box as="p" className="statement">
          I have no intention
          <Box as="br" /> of being just <Box as="em">one thing.</Box>
        </Box>
        <Box as="p" className="support">
          Some things I think about. Some things I make.
          <Box as="br" /> Some things I’m still figuring out.
        </Box>
      </Box>
      <Box className="plate">
        <Image
          key={plate.file}
          src={'/art/' + plate.file + '.webp'}
          width={1254}
          height={1254}
          sizes="(max-width: 740px) 82vw, 46vw"
          alt={plate.alt}
          preload={index === 0}
          loading={index === 0 ? undefined : 'eager'}
        />
      </Box>
      <Box className="cover-foot">
        <Box as="a" href="#selected" className="scroll label">
          <Icon path={mdiArrowDown} /> Scroll to explore
        </Box>
        <Box className="caption" as="fieldset" aria-label="Cover artwork">
          <Box as="p" aria-live="polite" className="label">
            <Link
              href={{ pathname: '/figures', hash: plate.file }}
              className="plate-link"
              aria-label={'Fig. ' + plate.number + ' · ' + plate.name + ' — The Figures'}
            >
              Fig. {plate.number} <Box as="span" /> {plate.name}
            </Link>
          </Box>
          <Box
            as="button"
            aria-label="Previous artwork"
            onClick={() => select((index + plates.length - 1) % plates.length)}
          >
            <Icon path={mdiArrowLeft} />
          </Box>
          <Box
            as="button"
            aria-label="Next artwork"
            onClick={() => select((index + 1) % plates.length)}
          >
            <Icon path={mdiArrowRight} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
