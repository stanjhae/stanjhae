import { Preview } from '@/components/Preview';
import Link from 'next/link';
import Image from 'next/image';
import { Box } from '@/components/primitives/Box';
import { Entries, Head } from '@/components/Editorial';
import { catalogue } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Things I Hear',
  description: 'Stanjhae Music and the beginnings of RAVEVAR.',
  path: '/sound',
});
export default function Sound() {
  const sound = catalogue.filter((e) => e.section === 'sound');
  return (
    <Box className="wrap inner">
      <Head first="Things I" last="Hear" />
      <Box className="spotlight">
        <Image
          src="/art/sound.webp"
          className="sound-art"
          alt="A vinyl record suspended over a breaking wave"
          width={1024}
          height={1024}
          sizes="(max-width:740px) 90vw,40vw"
          preload
        />
        <Box>
          <Box as="p" className="label">
            Music production
          </Box>
          <Box as="h2" className="title">
            Stanjhae Music
          </Box>
          <Box as="p">
            The part of my life measured in bars. I’m also exploring what it would take to run an
            independent label.
          </Box>
          <Preview track="food-for-thought" />
          <Preview track="coming-out" />
        </Box>
      </Box>
      <Entries title="Releases" entries={sound.filter((e) => e.type === 'music')} />
      <Entries title="In the works" entries={sound.filter((e) => e.type !== 'music')} />
      <Preview track="what-i-meant" />
      <Link className="action mt-8" href="/fragments/the-first-artist">
        Read the fragment · The first artist →
      </Link>
    </Box>
  );
}
