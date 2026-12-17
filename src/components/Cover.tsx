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
  const plate = plates[index - 1];
  return (
    <Box as="section" aria-label="Introduction" className="wrap cover">
      <Box className="intro">
        <Box as="h1">
          <Wordmark />
        </Box>
        <Box as="p" className="by-name">
          Stanjhae Orji · Engineer, founder, musician and writer
        </Box>
        <Box as="p" className="statement">
          I make <Box as="em">things.</Box>
        </Box>
        <Box as="p" className="support">
          Some run on code. Some run on beats. <Box as="br" />
          Some are just thoughts that got out of hand.
        </Box>
        <Box className="actions">
          <Link href="#selected" className="action">
            See what I’m building <Icon path={mdiArrowDown} />
          </Link>
          <Link href="/cv" className="action">
            View my CV <Icon path={mdiArrowRight} />
          </Link>
        </Box>
      </Box>
      {!plate ? (
        <Box className="portrait">
          <Image
            src="/art/portrait.webp"
            alt="Stanjhae smiling, hands on hips"
            width={230}
            height={575}
            unoptimized
            preload
          />
        </Box>
      ) : (
        <Box className="plate">
          <Image
            key={plate.file}
            src={'/art/' + plate.file + '.webp'}
            width={1254}
            height={1254}
            sizes="(max-width: 740px) 82vw, 46vw"
            alt={plate.alt}
            loading="eager"
          />
        </Box>
      )}
      <Box className="cover-foot">
        <Box className="caption" as="fieldset" aria-label="Cover artwork">
          <Box as="p" aria-live="polite" className="label">
            {!plate ? (
              <Link className="plate-link" href="/about">
                Self-portrait <Box as="span" /> Stanjhae
              </Link>
            ) : (
              <Link
                href={{ pathname: '/figures', hash: plate.file }}
                className="plate-link"
                aria-label={'Fig. ' + plate.number + ' · ' + plate.name + ' — The Figures'}
              >
                Fig. {plate.number} <Box as="span" /> {plate.name}
              </Link>
            )}
          </Box>
          <Box
            as="button"
            aria-label="Previous artwork"
            onClick={() => select((index + plates.length) % (plates.length + 1))}
          >
            <Icon path={mdiArrowLeft} />
          </Box>
          <Box
            as="button"
            aria-label="Next artwork"
            onClick={() => select((index + 1) % (plates.length + 1))}
          >
            <Icon path={mdiArrowRight} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
