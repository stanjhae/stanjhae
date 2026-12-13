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
            In 2020 I wrote a <Link href="/words/a-satirical-economy">satire about money</Link>. A
            couple of months later I was explaining how to buy land on a planet that didn’t exist. I
            was quite serious the second time.
          </Box>
          <Box as="p">
            I keep coming back to the things people agree to believe in. A border. A currency. The
            idea that winning an argument means getting{' '}
            <Link href="/ventures/last-word">the last word</Link>. I put that last one up for
            auction.
          </Box>
          <Box as="p">
            Then there’s <Link href="/ventures/hiitown">Hiitown</Link>. Somebody has bought a
            ticket. There’s a queue behind them. The person at the door needs to know if it’s valid.
            I love how little room that leaves for philosophy.
          </Box>
          <Box as="p">
            I’ve spent over a decade writing software, and I still want to make music, write essays
            and invent characters who have problems I’ve never had. Sometimes I want a single
            answer. Sometimes I want to spend all afternoon finding a better question.
          </Box>
          <Box as="p">That’s about as close as I can get to a biography for now.</Box>
          <Link className="action" href="/mind">
            Explore the connections →
          </Link>
          <Link className="action" href="/timeline">
            Follow the thread through the years →
          </Link>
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
