import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
export default function Missing() {
  return (
    <Box className="wrap pad">
      <Box as="h1" className="title">
        Nothing here.
      </Box>
      <Link href="/" className="action">
        Back to the index
      </Link>
    </Box>
  );
}
