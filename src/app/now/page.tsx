import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
import { Head } from '@/components/Editorial';
import { identity } from '@/data/identity';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Now',
  description: 'What I’m working on in December 2026.',
  path: '/now',
});
export default function Now() {
  const pursuits = [
    ...(identity.availableForWork
      ? [
          {
            title: 'My next engineering role',
            path: '/cv',
            update:
              'I’m looking for a role where I can lead a team and still write code. Somewhere along the way, I turned my CV into a rap song.',
          } as const,
        ]
      : []),
    {
      title: 'Hiitown',
      path: '/ventures/hiitown',
      update:
        'I’m working on the ticketing side of Hiitown, from buying a ticket on your phone to getting through the door with a QR code.',
    },
    {
      title: 'Oops N Stuff',
      path: '/ventures/oops-n-stuff',
      update:
        'The eight Oopsies are on YouTube. Now I’m figuring out which decisions in their stories to hand over to the audience.',
    },
    {
      title: 'On the Nature of Things',
      path: '/words/on-the-nature-of-things',
      update:
        'I’m writing a series of essays about human nature. I started with a question about love. Do we love people for the reasons we give, or do the reasons come later?',
    },
  ] as const;
  return (
    <Box className="wrap inner">
      <Head first="" last="Now" description="17 December 2026" />
      {pursuits.map(({ title, path, update }) => (
        <Box as="section" key={path} className="spread now-note">
          <Box as="h2">
            <Link href={path}>{title} ↗</Link>
          </Box>
          <Box className="reading">
            <Box as="p">{update}</Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
