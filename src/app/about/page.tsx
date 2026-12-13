import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
import { Composer } from '@/components/primitives/Composer';
import { Head } from '@/components/Editorial';
import { meta } from '@/lib/metadata';
import { identity } from '@/data/identity';
export const metadata = meta({
  title: 'Who I Am',
  description: 'Chijindu Stanley Orji. A person, in progress.',
  path: '/about',
});
export default function About() {
  return (
    <Box className="wrap inner">
      <Head first="A person," last="in progress." />
      <Box className="spread">
        <Box as="h2" className="label">
          Who I Am
        </Box>
        <Box className="reading">
          <Box as="p">I’m {identity.name}. I go by stanjhae.</Box>
          <Box as="p">
            I’ve spent over a decade building software. These days I’m interested in what happens
            after I build something. Who uses it? Will they pay for it? Do I still want to be
            running it ten years from now?
          </Box>
          <Box as="p">
            Sometimes that leads to a business like <Link href="/ventures/hiitown">Hiitown</Link>.
            Sometimes it leads to an auction for{' '}
            <Link href="/ventures/last-word">the last word</Link>.
          </Box>
          <Box as="p">
            I also make music, write about human nature and think about fictional worlds. I’m giving
            all of those things a place to live here.
          </Box>
          <Link className="action" href="/cv">
            Professional history →
          </Link>
        </Box>
      </Box>
      <Box as="section" id="contact" className="spread">
        <Box as="h2" className="label">
          Get in touch
        </Box>
        <Box>
          <Box as="p" className="standfirst">
            For creative collaborations, partnerships, investment or sponsorship, write to me.
          </Box>
          <Box className="actions">
            <Box as="a" href={'mailto:' + identity.email} className="action">
              {identity.email}
            </Box>
            <Box as="a" href={identity.github} className="action">
              GitHub ↗
            </Box>
            <Box as="a" href={identity.linkedin} className="action">
              LinkedIn ↗
            </Box>
          </Box>
          <Composer />
        </Box>
      </Box>
    </Box>
  );
}
