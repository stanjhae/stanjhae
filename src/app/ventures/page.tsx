import { Box } from '@/components/primitives/Box';
import { Entries, Head } from '@/components/Editorial';
import { Selection } from '@/components/Selection';
import { catalogue } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Things I Make',
  description: 'Hiitown, Oops N Stuff and The Aura Engine.',
  path: '/ventures',
});
export default function Make() {
  return (
    <Box className="wrap inner">
      <Head
        first="Things I"
        last="Make"
        description="A marketplace, an animated series and a way to reward online contributions."
      />
      <Selection />
      <Entries
        title="AI and blockchain"
        entries={catalogue.filter((entry) => entry.section === 'ventures' && !entry.featured)}
      />
    </Box>
  );
}
