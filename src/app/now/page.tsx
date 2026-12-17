import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
import { Head } from '@/components/Editorial';
import { identity } from '@/data/identity';
import { dateLabel, lately, href, when } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Things I’m Doing',
  description: 'Send for the Cavalry, building Hiitown, animated stories and essays.',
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
          <Box as="p">17 December 2026</Box>
        </Box>
        <Box className="reading">
          <Box as="p">I left my role as CTO at OXygean on 1 December.</Box>
          <Box as="p">
            Somewhere between{' '}
            {identity.availableForWork && (
              <>
                looking for my next <Link href="/cv">engineering role</Link>,{' '}
              </>
            )}
            working on <Link href="/ventures/hiitown">Hiitown</Link> and deciding which unfinished
            idea to pick up next, I turned my CV into a rap song. It’s called{' '}
            <Link href="/sound/send-for-the-cavalry">Send for the Cavalry</Link>.
          </Box>
          <Box as="p">
            I’m also experimenting with animated stories through{' '}
            <Link href="/ventures/oops-n-stuff">Oops N Stuff</Link> and writing an essay series
            called <Link href="/words/on-the-nature-of-things">On the Nature of Things</Link>.
          </Box>
          <Box as="p">My browser has an unreasonable number of tabs open.</Box>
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
