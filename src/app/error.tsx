'use client';
import { Box } from '@/components/primitives/Box';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Box className="wrap pad">
      <Box as="h1" className="title">
        Something went wrong.
      </Box>
      <Box as="button" className="action" onClick={reset}>
        Try again
      </Box>
    </Box>
  );
}
