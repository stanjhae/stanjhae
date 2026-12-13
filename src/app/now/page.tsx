import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
import { Head } from '@/components/Editorial';
import { dateLabel, lately, href, when } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Things I’m Doing',
  description:
    'Notes on leaving OXygean, building Hiitown in The Gambia and Liberia, and making room for new ideas.',
  path: '/now',
});
export default function Now() {
  const changes = lately.filter((e) => e.section === 'now');
  return (
    <Box className="wrap inner">
      <Head
        first="Things I’m"
        last="Doing"
        description="An occasional record of what’s been taking up space in my head."
      />
      <Box as="section" className="spread now-note">
        <Box>
          <Box as="h2" className="label accent">
            On my desk
          </Box>
          <Box as="p">13 December 2026</Box>
        </Box>
        <Box className="reading">
          <Box as="p">
            I’ve just given this site a new front door. Now I have to decide what to put in all
            these rooms.
          </Box>
          <Box as="p">
            <Link href="/ventures/hiitown">Hiitown</Link> is in Liberia as well as The Gambia. I’m
            thinking about how someone in Monrovia finds a place to eat, and how the person running
            that place gets found.
          </Box>
          <Box as="p">
            I’m also wondering which <Link href="/ventures/oops-n-stuff">Oops N Stuff</Link>{' '}
            characters would survive a move from a video into a game. That question has some
            competition from <Link href="/words/on-the-nature-of-things">an essay series</Link> and{' '}
            <Link href="/sound/ravevar">an idea for a record label</Link>.
          </Box>
          <Link className="action" href="/unfinished">
            The Unfinished →
          </Link>
        </Box>
      </Box>
      <Box as="section" className="archive-notes">
        <Box as="h2" className="label accent">
          Recent changes
        </Box>
        {changes.map((e) => (
          <Link key={e.id} href={href(e)} className="archive-item">
            <Box as="span" className="label">
              {dateLabel({ date: when(e) })}
            </Box>
            <Box>
              <Box as="h3">{e.title}</Box>
              <Box as="p">{e.description}</Box>
            </Box>
            <Box as="span">↗</Box>
          </Link>
        ))}
      </Box>
    </Box>
  );
}
