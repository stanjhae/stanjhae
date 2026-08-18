import { Box, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';

export interface GlobeSkeletonProps {
  className?: string;
}

/**
 * Placeholder for the globe while its chunk and the atlas are in flight.
 *
 * Occupies exactly the same box as the real thing — the page sets the aspect
 * ratio on both — so nothing shifts when the canvas swaps in. It is also what a
 * visitor with JavaScript disabled sees, hence the readable caption rather than
 * a shimmer.
 */
export function GlobeSkeleton({ className }: GlobeSkeletonProps) {
  return (
    <Box className={cn('relative w-full', className)}>
      <VStack
        align="center"
        justify="center"
        gap="lg"
        className="absolute inset-0"
        aria-hidden
      >
        <Box className="aspect-square w-[62%] rounded-pill border border-dashed border-line" />
      </VStack>
      <VStack align="center" justify="center" className="absolute inset-0">
        <Text variant="label" tone="faint" as="span">
          Acquiring atlas
        </Text>
      </VStack>
    </Box>
  );
}
