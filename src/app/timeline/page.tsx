import { Box } from '@/components/primitives/Box';
import { Head, Entries } from '@/components/Editorial';
import { lately, when } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'The Timeline',
  description: 'Writing, projects and milestones through the years.',
  path: '/timeline',
});
export default function Timeline() {
  const years = Array.from(new Set(lately.map((e) => when(e)!.slice(0, 4))));
  return (
    <Box className="wrap inner timeline">
      <Head
        first="The"
        last="Timeline"
        description="Years in which things happened. Some of them even in the order I intended."
      />
      <Box as="nav" aria-label="Jump to year" className="years">
        {years.map((year) => (
          <Box as="a" key={year} href={'#year-' + year}>
            {year}
          </Box>
        ))}
      </Box>
      {years.map((year) => (
        <Box key={year} id={'year-' + year}>
          <Entries title={year} entries={lately.filter((e) => when(e)!.startsWith(year))} />
        </Box>
      ))}
    </Box>
  );
}
