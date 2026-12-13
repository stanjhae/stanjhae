import { Box } from '@/components/primitives/Box';
import { Entries, Head } from '@/components/Editorial';
import { Selection } from '@/components/Selection';
import Link from 'next/link';
import { catalogue, lately } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Things I Make',
  description: 'Businesses, worlds in the making and experiments you can play with.',
  path: '/ventures',
});
export default function Make() {
  return (
    <Box className="wrap inner">
      <Head
        first="Things I"
        last="Make"
        description="A ticket, a game, the last word. Sometimes the question is whether anyone will pay for an hour."
      />
      <Selection />
      <Entries
        title="More to explore"
        entries={catalogue.filter(
          (e) =>
            e.section === 'ventures' &&
            !e.featured &&
            !['Past', 'Prototype'].includes(e.stage ?? ''),
        )}
      />
      <Entries
        title="Prototypes"
        entries={lately.filter((e) => e.section === 'ventures' && e.stage === 'Prototype')}
      />
      <Entries
        title="Past contributions & advisory work"
        entries={lately.filter((e) => e.section === 'ventures' && e.stage === 'Past')}
      />
      <Link href="/unfinished" className="action">
        See what’s still taking shape →
      </Link>
    </Box>
  );
}
