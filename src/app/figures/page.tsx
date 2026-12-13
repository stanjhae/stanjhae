import Link from 'next/link';
import Image from 'next/image';
import { mdiArrowRight } from '@mdi/js';
import { Head } from '@/components/Editorial';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { figures } from '@/data/figures';
import { meta } from '@/lib/metadata';

export const metadata = meta({
  title: 'The Figures',
  description: 'A growing collection of the collages on stanjhae.com.',
  path: '/figures',
  image: '/art/mind.webp',
});
export default function Figures() {
  return (
    <Box className="wrap inner">
      <Head
        first="The"
        last="Figures"
        description="A collection of the collages that take turns on the front page."
      />
      {figures.map(({ number, name, alt, file, note, path, link }, index) => (
        <Box as="section" key={file} id={file} className="spotlight figure-plate">
          <Image
            src={'/art/' + file + '.webp'}
            alt={alt}
            width={1024}
            height={1024}
            sizes="(max-width:740px) 89vw, 40vw"
            preload={index === 0}
            className="sound-art"
          />
          <Box>
            <Box as="p" className="label accent">
              Fig. {number} / Collage
            </Box>
            <Box as="h2" className="title">
              {name}
            </Box>
            <Box as="p">{note}</Box>
            {path === '/rabbit-hole' ? (
              <Box as="a" href={path} className="action">
                {link}
                <Icon path={mdiArrowRight} />
              </Box>
            ) : (
              <Link href={path} className="action">
                {link}
                <Icon path={mdiArrowRight} />
              </Link>
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
