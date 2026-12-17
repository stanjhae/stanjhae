import { CavalryNotes } from '@/components/CavalryNotes';
import { Recording } from '@/components/Recording';
import { Box } from '@/components/primitives/Box';
import { Head } from '@/components/Editorial';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Music',
  description:
    'Send for the Cavalry by Stanjhae Orji. Watch the video and read the lyrics and production credits.',
  path: '/sound',
  image: '/art/cavalry.jpg',
});
export default function Sound() {
  return (
    <Box className="wrap inner">
      <Head first="" last="Music" />
      <Recording placement="feed" />
      <CavalryNotes />
    </Box>
  );
}
