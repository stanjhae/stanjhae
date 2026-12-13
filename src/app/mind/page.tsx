import { Head } from '@/components/Editorial';
import { Box } from '@/components/primitives/Box';
import { InterestMap } from '@/components/primitives/InterestMap';
import { interests } from '@/data/interests';
import { meta } from '@/lib/metadata';

export const metadata = meta({
  title: 'The Mind',
  description: 'A map of the things I think about, make and hear.',
  path: '/mind',
});
export default function Mind() {
  return (
    <Box className="wrap inner">
      <Head
        first="The"
        last="Mind"
        description="Pick a subject. Move one place around the circle and see which piece follows you."
      />
      <InterestMap subjects={interests} />
    </Box>
  );
}
