import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

const scanlineVariants = cva('pointer-events-none absolute inset-0', {
  variants: {
    variant: {
      scanlines: 'console-scanlines',
      grain: 'console-grain',
      grid: 'console-grid',
      both: 'console-scanlines',
    },
    intensity: {
      subtle: 'opacity-[0.18]',
      medium: 'opacity-35',
      strong: 'opacity-60',
    },
    rounded: {
      true: 'rounded-panel',
      false: '',
    },
  },
  defaultVariants: { variant: 'scanlines', intensity: 'subtle', rounded: false },
});

export interface ScanlineProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    VariantProps<typeof scanlineVariants> {
  className?: string;
}

/**
 * Decorative CRT treatment.
 *
 * Purely presentational: `aria-hidden` and `pointer-events-none`, absolutely
 * positioned, so it must sit inside a positioned ancestor. `variant="both"`
 * layers grain over scanlines.
 *
 *   <Box className="relative">
 *     <Scanline variant="both" intensity="subtle" />
 *   </Box>
 */
export function Scanline({ variant = 'scanlines', intensity, rounded, className, ...rest }: ScanlineProps) {
  return (
    <span aria-hidden className={cn(scanlineVariants({ variant, intensity, rounded }), className)} {...rest}>
      {variant === 'both' ? (
        <span aria-hidden className="console-grain pointer-events-none absolute inset-0" />
      ) : null}
    </span>
  );
}
